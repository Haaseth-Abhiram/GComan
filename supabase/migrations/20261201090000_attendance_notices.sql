-- Employee Portal: attendance notifications.
--   * "You did not punch in on …" for the last working day with no attendance
--     (skips weekly off, holidays and full-day leave). Sent together with the
--     daily punch-in reminder, so switching that reminder off switches this off.
--   * A reminder that is no longer true is removed, so people do not see two
--     notifications about the same thing:
--       "You have not punched in today"  goes when they punch in
--       "You are still punched in"       goes when the session is closed
--         (after an automatic punch-out only "You missed punching out" remains)
-- Needs 20261127160000_reminders.sql.
-- Safe to run more than once. Rollback: supabase/rollback/20261201090000_attendance_notices_down.sql

BEGIN;

-- ---------------------------------------------------------------------------
-- Missed punch-in on the last working day
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._notify_missed_day()
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _today date := public._att_date(now());
  _e     record;
  _d     date;
  _off   jsonb;
  _n     int := 0;
BEGIN
  -- Nobody is counted on the day their account was made, or before they joined.
  FOR _e IN SELECT e.id, greatest(public._att_date(e.created_at) + 1, e.joined_on) AS since
              FROM public.employees e
             WHERE e.active AND public.rbac_user_can(e.user_id, 'emp.attendance.create')
  LOOP
    FOR _back IN 1..14 LOOP
      _d := _today - _back;
      EXIT WHEN _d < _e.since;
      _off := public._day_off(_e.id, _d);
      -- A half day of leave is still a working day.
      CONTINUE WHEN _off IS NOT NULL AND NOT coalesce((_off->>'half_day')::boolean, false);
      IF NOT EXISTS (SELECT 1 FROM public.attendance_sessions a WHERE a.employee_id = _e.id AND a.work_date = _d) THEN
        _n := _n + public._notify_system(_e.id, 'attendance', 'You did not punch in on ' || to_char(_d, 'DD Mon YYYY'),
          'It was a working day and no attendance was recorded. If you worked, request a correction. If you were away, apply for leave.',
          '/portal/attendance', 'missed_in:' || _d::text);
      END IF;
      EXIT;   -- only the latest working day
    END LOOP;
  END LOOP;
  RETURN _n;
END;
$$;

-- Same as before, plus the missed punch-in check with the punch-in reminder.
CREATE OR REPLACE FUNCTION public.reminders_run_due()
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _local timestamp := now() AT TIME ZONE (public._att_settings()).timezone;
  _s     public.reminder_settings;
  _n     int := 0;
BEGIN
  PERFORM public._att_close_overdue(NULL);   -- so "missed punch-out" arrives on time
  FOR _s IN SELECT * FROM public.reminder_settings
             WHERE enabled AND extract(isodow FROM _local)::smallint = ANY (days) AND _local::time >= send_at
               AND (last_run IS NULL OR last_run < _local::date)
             ORDER BY send_at FOR UPDATE SKIP LOCKED
  LOOP
    _n := _n + public._reminder_send(_s.kind);
    IF _s.kind = 'punch_in' THEN
      _n := _n + public._notify_missed_day();
    END IF;
    UPDATE public.reminder_settings SET last_run = _local::date WHERE kind = _s.kind;
  END LOOP;
  RETURN _n;
END;
$$;

-- ---------------------------------------------------------------------------
-- Remove reminders that are no longer true
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._trg_clear_attendance_notices()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  BEGIN
    IF TG_OP = 'INSERT' THEN
      -- Also covers a past day added by an approved correction.
      DELETE FROM public.notifications
       WHERE employee_id = NEW.employee_id
         AND dedupe_key IN ('punch_in:' || NEW.work_date::text, 'missed_in:' || NEW.work_date::text);
    END IF;
    IF NEW.punch_out_at IS NOT NULL THEN
      DELETE FROM public.notifications
       WHERE employee_id = NEW.employee_id AND dedupe_key = 'punch_out:' || NEW.work_date::text;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'attendance notices not cleared: %', SQLERRM;   -- never stop a punch
  END;
  RETURN NULL;
END;
$$;
DROP TRIGGER IF EXISTS clear_attendance_notices ON public.attendance_sessions;
CREATE TRIGGER clear_attendance_notices AFTER INSERT OR UPDATE OF punch_out_at ON public.attendance_sessions
  FOR EACH ROW EXECUTE FUNCTION public._trg_clear_attendance_notices();

REVOKE ALL ON FUNCTION public._notify_missed_day(), public.reminders_run_due(), public._trg_clear_attendance_notices()
  FROM PUBLIC, anon, authenticated;

COMMIT;

NOTIFY pgrst, 'reload schema';

SELECT 'Attendance notifications' AS part,
       to_regprocedure('public._notify_missed_day()') IS NOT NULL AS ok;
