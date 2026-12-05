-- Asset Tracker: the quantity of an item can be changed at any time, also while
-- it is issued. Quantity 1 is stored as seats NULL, 2 or more as seats.
-- Run after 20261205120000_asset_group_people.sql.
-- Rollback: run the asset_admin_save statement of 20261205110000 again.

BEGIN;

CREATE OR REPLACE FUNCTION public.asset_admin_save(_id uuid, _p jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _tag   text := upper(btrim(coalesce(_p->>'tag', '')));
  _name  text := btrim(coalesce(_p->>'name', ''));
  _aid   uuid := _id;
  _seats int  := nullif(_p->>'seats', '')::int;
  _used  int;
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  IF _tag !~ '^[A-Z0-9-]{2,30}$' THEN RAISE EXCEPTION 'Asset tag: 2-30 letters, numbers or dashes.' USING ERRCODE = '22023'; END IF;
  IF length(_name) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Enter the asset name.' USING ERRCODE = '22023'; END IF;
  IF _seats IS NOT NULL AND _seats NOT BETWEEN 2 AND 500 THEN
    RAISE EXCEPTION 'A shared item has 2 to 500 places.' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.assets WHERE tag = _tag AND id IS DISTINCT FROM _id) THEN
    RAISE EXCEPTION 'That asset tag is already used.' USING ERRCODE = '23505';
  END IF;
  IF _aid IS NULL THEN
    INSERT INTO public.assets (tag, name, class, category) VALUES (_tag, _name, _p->>'class', _p->>'category') RETURNING id INTO _aid;
    PERFORM public._asset_log(_aid, 'added', NULL, NULL);
  ELSE
    PERFORM 1 FROM public.assets WHERE id = _aid FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
    SELECT count(*) INTO _used FROM public.asset_shares WHERE asset_id = _aid;
    IF _used > coalesce(_seats, 1) THEN
      RAISE EXCEPTION '% people have this item. Remove some before lowering the quantity.', _used USING ERRCODE = '22023';
    END IF;
    -- raising the quantity of an issued item: its holder keeps one of them
    IF _seats IS NOT NULL THEN
      INSERT INTO public.asset_shares (asset_id, employee_id, since)
      SELECT id, holder_id, coalesce(assigned_on, public._att_date(now())) FROM public.assets WHERE id = _aid AND holder_id IS NOT NULL
      ON CONFLICT DO NOTHING;
      UPDATE public.assets SET status = 'available', holder_id = NULL, assigned_on = NULL WHERE id = _aid AND holder_id IS NOT NULL;
    -- back to a quantity of one while one person has it: they become the holder
    ELSIF _used = 1 THEN
      IF NOT EXISTS (SELECT 1 FROM public.assets WHERE id = _aid AND status = 'available') THEN
        RAISE EXCEPTION 'Put the item back in stock before changing the quantity to 1.' USING ERRCODE = '22023';
      END IF;
      UPDATE public.assets a SET status = 'assigned', holder_id = s.employee_id, assigned_on = s.since, seats = NULL
        FROM public.asset_shares s WHERE a.id = _aid AND s.asset_id = _aid;
      DELETE FROM public.asset_shares WHERE asset_id = _aid;
    END IF;
    PERFORM public._asset_log(_aid, 'changed', NULL, NULL);
  END IF;
  UPDATE public.assets SET tag = _tag, name = _name, class = _p->>'class', category = _p->>'category',
    serial_no = nullif(btrim(coalesce(_p->>'serial_no', '')), ''), location = nullif(btrim(coalesce(_p->>'location', '')), ''),
    condition = coalesce(nullif(_p->>'condition', ''), 'good'), purchase_date = nullif(_p->>'purchase_date', '')::date,
    purchase_cost = nullif(_p->>'purchase_cost', '')::numeric, supplier = nullif(btrim(coalesce(_p->>'supplier', '')), ''),
    warranty_until = nullif(_p->>'warranty_until', '')::date, insurance_until = nullif(_p->>'insurance_until', '')::date,
    service_due = nullif(_p->>'service_due', '')::date, renews_on = nullif(_p->>'renews_on', '')::date, seats = _seats,
    notes = nullif(btrim(coalesce(_p->>'notes', '')), ''), updated_at = now()
   WHERE id = _aid;
  RETURN _aid;
END;
$$;

COMMIT;
