-- Undo 20261201090000_attendance_notices.sql (notifications already sent stay).
BEGIN;

DROP TRIGGER IF EXISTS clear_attendance_notices ON public.attendance_sessions;
DROP FUNCTION IF EXISTS public._trg_clear_attendance_notices();

-- reminders_run_due() as it was in 20261127160000_reminders.sql.
CREATE OR REPLACE FUNCTION public.reminders_run_due()
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _local timestamp := now() AT TIME ZONE (public._att_settings()).timezone;
  _s     public.reminder_settings;
  _n     int := 0;
BEGIN
  PERFORM public._att_close_overdue(NULL);
  FOR _s IN SELECT * FROM public.reminder_settings
             WHERE enabled AND extract(isodow FROM _local)::smallint = ANY (days) AND _local::time >= send_at
               AND (last_run IS NULL OR last_run < _local::date)
             ORDER BY send_at FOR UPDATE SKIP LOCKED
  LOOP
    _n := _n + public._reminder_send(_s.kind);
    UPDATE public.reminder_settings SET last_run = _local::date WHERE kind = _s.kind;
  END LOOP;
  RETURN _n;
END;
$$;

DROP FUNCTION IF EXISTS public._notify_missed_day();

COMMIT;

NOTIFY pgrst, 'reload schema';
