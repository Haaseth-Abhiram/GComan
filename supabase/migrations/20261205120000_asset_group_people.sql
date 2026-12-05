-- Asset Tracker: add or remove a group of people on one asset in one step.
-- A one-person item (a company car, say) becomes shared when a group is added,
-- with as many places as there are people. An item that already has a number of
-- places keeps that limit. All or nothing: one refused person cancels the step.
-- Run after 20261205110000_asset_sharing_defaults.sql.
-- Rollback: supabase/rollback/20261205120000_asset_group_people_down.sql

BEGIN;

CREATE OR REPLACE FUNCTION public.asset_admin_people(_id uuid, _action text, _employees uuid[], _note text DEFAULT NULL, _condition text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _a     public.assets;
  _ids   uuid[] := ARRAY(SELECT DISTINCT x FROM unnest(_employees) x WHERE x IS NOT NULL);
  _n     int;
  _total int;
  _emp   uuid;
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  SELECT * INTO _a FROM public.assets WHERE id = _id FOR UPDATE;
  IF _a.id IS NULL THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
  _n := cardinality(_ids);
  IF _n NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Choose at least one person.' USING ERRCODE = '22023'; END IF;
  IF coalesce(_action, '') NOT IN ('issue', 'return') THEN RAISE EXCEPTION 'Unknown action.' USING ERRCODE = '22023'; END IF;
  IF nullif(_condition, '') IS NOT NULL THEN UPDATE public.assets SET condition = _condition, updated_at = now() WHERE id = _id; END IF;

  IF _action = 'return' THEN
    IF _a.seats IS NULL AND (_n <> 1 OR _a.holder_id IS DISTINCT FROM _ids[1]) THEN
      RAISE EXCEPTION 'Choose a person who holds this item.' USING ERRCODE = '22023';
    END IF;
    FOREACH _emp IN ARRAY _ids LOOP
      PERFORM public.asset_admin_action(_id, 'return', jsonb_build_object('employee_id', _emp, 'note', _note));
    END LOOP;
    RETURN;
  END IF;

  IF _a.seats IS NULL AND (_n > 1 OR _a.holder_id IS NOT NULL) THEN
    IF _a.status NOT IN ('available', 'assigned') THEN
      RAISE EXCEPTION 'Only an available or issued asset can be given to people.' USING ERRCODE = '22023';
    END IF;
    IF _a.holder_id = ANY (_ids) THEN RAISE EXCEPTION 'This employee already has this item.' USING ERRCODE = '23505'; END IF;
    _total := _n + (_a.holder_id IS NOT NULL)::int;
    IF _total > 500 THEN RAISE EXCEPTION 'A shared item has at most 500 places.' USING ERRCODE = '22023'; END IF;
    IF _a.holder_id IS NOT NULL THEN
      INSERT INTO public.asset_shares (asset_id, employee_id, since)
      VALUES (_id, _a.holder_id, coalesce(_a.assigned_on, public._att_date(now())));
    END IF;
    UPDATE public.assets SET seats = _total, status = 'available', holder_id = NULL, assigned_on = NULL, updated_at = now() WHERE id = _id;
  END IF;

  FOREACH _emp IN ARRAY _ids LOOP
    PERFORM public._asset_issue(_id, _emp, _note);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.asset_admin_people(uuid, text, uuid[], text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.asset_admin_people(uuid, text, uuid[], text, text) TO authenticated;

-- The company car is shared by 5 members. A current holder stays as one of them.
-- Safe to run again; a higher number of places is kept.
INSERT INTO public.asset_shares (asset_id, employee_id, since)
SELECT id, holder_id, coalesce(assigned_on, public._att_date(now())) FROM public.assets WHERE tag = 'VEH-001' AND holder_id IS NOT NULL
ON CONFLICT DO NOTHING;
UPDATE public.assets
   SET seats = greatest(coalesce(seats, 5), 5), holder_id = NULL,
       status = CASE WHEN status = 'assigned' THEN 'available' ELSE status END, updated_at = now()
 WHERE tag = 'VEH-001';

COMMIT;
