-- Asset Tracker: company assets (office, accommodation, subscriptions, licences),
-- sharing between several employees, renewal dates and a starter list.
--
--   * An asset with "seats" is shared: up to that many employees use it at once.
--     It stays 'available' (holder_id NULL); the users are in asset_shares.
--   * renews_on (rent, subscription, licence) is flagged 30 days ahead.
--   * Employees do not see who else shares an item, only how many.
-- Run after 20261205100000_dashboard_users.sql.
-- Rollback: supabase/rollback/20261205110000_asset_sharing_defaults_down.sql

BEGIN;

ALTER TABLE public.assets DROP CONSTRAINT IF EXISTS assets_class_check;
ALTER TABLE public.assets ADD CONSTRAINT assets_class_check CHECK (class IN ('staff', 'plant', 'company'));
ALTER TABLE public.assets DROP CONSTRAINT IF EXISTS assets_category_check;
ALTER TABLE public.assets ADD CONSTRAINT assets_category_check CHECK (category IN
  ('laptop', 'phone', 'sim', 'vehicle', 'tool', 'machine', 'tank', 'forklift', 'safety', 'furniture',
   'office', 'accommodation', 'subscription', 'licence', 'other'));
ALTER TABLE public.assets ADD COLUMN IF NOT EXISTS seats int CHECK (seats IS NULL OR seats BETWEEN 2 AND 500);
ALTER TABLE public.assets ADD COLUMN IF NOT EXISTS renews_on date;

CREATE TABLE IF NOT EXISTS public.asset_shares (
  asset_id     uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  employee_id  uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  since        date NOT NULL,
  PRIMARY KEY (asset_id, employee_id)
);
CREATE INDEX IF NOT EXISTS asset_shares_employee ON public.asset_shares (employee_id);
ALTER TABLE public.asset_shares ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.asset_shares FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public._asset_json(a public.assets)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT to_jsonb(a) - 'created_at' - 'updated_at' || jsonb_build_object(
    'holder', (SELECT full_name FROM public.employees WHERE id = a.holder_id),
    'holder_code', (SELECT employee_code FROM public.employees WHERE id = a.holder_id),
    'sharers', coalesce((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'full_name', e.full_name, 'employee_code', e.employee_code, 'since', s.since)
                  ORDER BY e.full_name)
                 FROM public.asset_shares s JOIN public.employees e ON e.id = s.employee_id WHERE s.asset_id = a.id), '[]'::jsonb),
    'shared_count', (SELECT count(*) FROM public.asset_shares WHERE asset_id = a.id),
    -- dates that are past or within 30 days (nothing for retired or lost items)
    'due', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', d.kind, 'date', d.day, 'overdue', d.day < public._att_date(now())) ORDER BY d.day)
              FROM (VALUES ('warranty', a.warranty_until), ('insurance', a.insurance_until), ('service', a.service_due), ('renewal', a.renews_on)) d(kind, day)
             WHERE d.day <= public._att_date(now()) + 30 AND a.status NOT IN ('retired', 'lost')), '[]'::jsonb));
$$;

-- Gives an available asset to an active employee, or adds them to a shared one.
CREATE OR REPLACE FUNCTION public._asset_issue(_id uuid, _emp uuid, _note text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _a public.assets;
BEGIN
  SELECT * INTO _a FROM public.assets WHERE id = _id FOR UPDATE;
  IF _a.id IS NULL THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
  IF _a.status <> 'available' THEN RAISE EXCEPTION 'Only an available asset can be issued.' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employees WHERE id = _emp AND active) THEN
    RAISE EXCEPTION 'Choose an active employee.' USING ERRCODE = '22023';
  END IF;
  IF _a.seats IS NULL THEN
    UPDATE public.assets SET status = 'assigned', holder_id = _emp, assigned_on = public._att_date(now()), updated_at = now() WHERE id = _id;
  ELSE
    IF EXISTS (SELECT 1 FROM public.asset_shares WHERE asset_id = _id AND employee_id = _emp) THEN
      RAISE EXCEPTION 'This employee already shares this item.' USING ERRCODE = '23505';
    END IF;
    IF (SELECT count(*) FROM public.asset_shares WHERE asset_id = _id) >= _a.seats THEN
      RAISE EXCEPTION 'All places on this item are taken.' USING ERRCODE = '22023';
    END IF;
    INSERT INTO public.asset_shares (asset_id, employee_id, since) VALUES (_id, _emp, public._att_date(now()));
  END IF;
  PERFORM public._asset_log(_id, 'issued', _emp, _note);
  PERFORM public._notify(_emp, 'asset', 'An item was issued to you', _a.tag || ' · ' || _a.name, '/portal/assets');
END;
$$;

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
    IF _used > 0 AND (_seats IS NULL OR _seats < _used) THEN
      RAISE EXCEPTION '% people share this item. Remove some first.', _used USING ERRCODE = '22023';
    END IF;
    IF _seats IS NOT NULL AND EXISTS (SELECT 1 FROM public.assets WHERE id = _aid AND holder_id IS NOT NULL) THEN
      RAISE EXCEPTION 'Take the item back before sharing it.' USING ERRCODE = '22023';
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

CREATE OR REPLACE FUNCTION public.asset_admin_action(_id uuid, _action text, _p jsonb DEFAULT '{}'::jsonb)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _a    public.assets;
  _note text := _p->>'note';
  _cond text := nullif(_p->>'condition', '');
  _emp  uuid := nullif(_p->>'employee_id', '')::uuid;
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  SELECT * INTO _a FROM public.assets WHERE id = _id FOR UPDATE;
  IF _a.id IS NULL THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
  IF _cond IS NOT NULL THEN UPDATE public.assets SET condition = _cond, updated_at = now() WHERE id = _id; END IF;

  IF _action = 'issue' THEN
    PERFORM public._asset_issue(_id, _emp, _note);
  ELSIF _action = 'return' THEN
    IF _a.seats IS NULL THEN
      IF _a.status <> 'assigned' THEN RAISE EXCEPTION 'This asset is not issued to anyone.' USING ERRCODE = '22023'; END IF;
      _emp := _a.holder_id;
      UPDATE public.assets SET status = 'available', holder_id = NULL, updated_at = now() WHERE id = _id;
    ELSE
      DELETE FROM public.asset_shares WHERE asset_id = _id AND employee_id = _emp;
      IF NOT FOUND THEN RAISE EXCEPTION 'Choose a person who shares this item.' USING ERRCODE = '22023'; END IF;
    END IF;
    PERFORM public._asset_log(_id, 'returned', _emp, _note);
    PERFORM public._notify(_emp, 'asset', 'An item was taken back', _a.tag || ' · ' || _a.name, '/portal/assets');
  ELSIF _action IN ('repair', 'available', 'retired', 'lost') THEN
    IF _action = 'available' AND _a.status IN ('available', 'assigned') THEN
      RAISE EXCEPTION 'Use Return for an issued asset.' USING ERRCODE = '22023';
    END IF;
    -- a shared item that is retired or lost has no users any more; a repair keeps them
    IF _action IN ('retired', 'lost') THEN DELETE FROM public.asset_shares WHERE asset_id = _id; END IF;
    UPDATE public.assets SET status = CASE _action WHEN 'repair' THEN 'in_repair' ELSE _action END, holder_id = NULL, updated_at = now() WHERE id = _id;
    PERFORM public._asset_log(_id, _action, _a.holder_id, _note);
  ELSIF _action = 'serviced' THEN
    UPDATE public.assets SET service_due = nullif(_p->>'service_due', '')::date, updated_at = now() WHERE id = _id;
    PERFORM public._asset_log(_id, 'serviced', NULL, _note);
  ELSE
    RAISE EXCEPTION 'Unknown action.' USING ERRCODE = '22023';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.asset_admin_delete(_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  IF EXISTS (SELECT 1 FROM public.assets WHERE id = _id AND status = 'assigned')
     OR EXISTS (SELECT 1 FROM public.asset_shares WHERE asset_id = _id) THEN
    RAISE EXCEPTION 'Take the item back before deleting it.' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.assets WHERE id = _id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.asset_mine()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _e public.employees := public._att_me();
BEGIN
  PERFORM public.rbac_require('emp.assets.view');
  RETURN jsonb_build_object(
    -- no purchase price, supplier, notes or names of other users for employees
    'assets', coalesce((SELECT jsonb_agg(public._asset_json(a) - 'purchase_cost' - 'supplier' - 'notes' - 'sharers'
                   || CASE WHEN s.since IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('assigned_on', s.since) END ORDER BY a.tag)
                 FROM public.assets a
                 LEFT JOIN public.asset_shares s ON s.asset_id = a.id AND s.employee_id = _e.id
                 WHERE a.holder_id = _e.id OR s.employee_id IS NOT NULL), '[]'::jsonb),
    'requests', coalesce((SELECT jsonb_agg(public._asset_request_json(r) ORDER BY r.created_at DESC)
                 FROM (SELECT * FROM public.asset_requests WHERE employee_id = _e.id ORDER BY created_at DESC LIMIT 50) r), '[]'::jsonb));
END;
$$;

CREATE OR REPLACE FUNCTION public.asset_request(_p jsonb)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _e     public.employees := public._att_me();
  _kind  text := _p->>'kind';
  _asset uuid := nullif(_p->>'asset_id', '')::uuid;
  _title text := btrim(coalesce(_p->>'title', ''), E' \t\r\n');
BEGIN
  PERFORM public.rbac_require('emp.assets.view');
  IF coalesce(_kind, '') NOT IN ('item', 'problem') THEN RAISE EXCEPTION 'Invalid request.' USING ERRCODE = '22023'; END IF;
  IF length(_title) NOT BETWEEN 1 AND 150 THEN RAISE EXCEPTION 'Write a short title (up to 150 characters).' USING ERRCODE = '22023'; END IF;
  IF length(coalesce(_p->>'details', '')) > 2000 THEN RAISE EXCEPTION 'Details can have at most 2000 characters.' USING ERRCODE = '22023'; END IF;
  IF _kind = 'item' THEN
    _asset := NULL;
  ELSIF NOT EXISTS (SELECT 1 FROM public.assets WHERE id = _asset AND holder_id = _e.id)
    AND NOT EXISTS (SELECT 1 FROM public.asset_shares WHERE asset_id = _asset AND employee_id = _e.id) THEN
    RAISE EXCEPTION 'You can only report a problem with an item you hold.' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(*) FROM public.asset_requests WHERE employee_id = _e.id AND status = 'pending') >= 20 THEN
    RAISE EXCEPTION 'You have too many open requests.' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.asset_requests (employee_id, kind, asset_id, title, details)
  VALUES (_e.id, _kind, _asset, _title, nullif(btrim(coalesce(_p->>'details', ''), E' \t\r\n'), ''));
  IF _kind = 'problem' THEN PERFORM public._asset_log(_asset, 'problem', _e.id, _title); END IF;
  PERFORM public._notify_admins(_e.id, 'asset',
    _e.full_name || CASE WHEN _kind = 'item' THEN ' asked for an item' ELSE ' reported a problem' END, _title, '/admin/assets');
  RETURN public.asset_mine();
END;
$$;

-- ---------------------------------------------------------------------------
-- Starter list. Placeholders: edit names, places, costs and dates, or delete.
-- An existing tag is left as it is.
-- ---------------------------------------------------------------------------
WITH added AS (
  INSERT INTO public.assets (tag, name, class, category, seats) VALUES
    ('IT-001',  'Laptop',                                   'staff',   'laptop',        NULL),
    ('PH-001',  'Company mobile phone',                     'staff',   'phone',         NULL),
    ('SIM-001', 'Company SIM and data plan',                'staff',   'sim',           NULL),
    ('VEH-001', 'Company car',                              'staff',   'vehicle',       NULL),
    ('SAF-001', 'Personal protective equipment (PPE) kit',  'staff',   'safety',        NULL),
    ('OFF-001', 'Office',                                   'company', 'office',        10),
    ('ACC-001', 'Staff accommodation (shared)',             'company', 'accommodation', 4),
    ('SUB-001', 'AI assistant subscription',                'company', 'subscription',  5),
    ('SUB-002', 'Email and office suite',                   'company', 'subscription',  10),
    ('SUB-003', 'Accounting and CRM software',              'company', 'subscription',  5),
    ('SUB-004', 'Website domain and hosting',               'company', 'subscription',  NULL),
    ('LIC-001', 'Commercial registration and permits',      'company', 'licence',       NULL),
    ('FLT-001', 'Forklift',                                 'plant',   'forklift',      NULL),
    ('TNK-001', 'Chemical storage tank',                    'plant',   'tank',          NULL),
    ('SAF-002', 'Chemical spill kit',                       'plant',   'safety',        NULL),
    ('SAF-003', 'Fire extinguishers',                       'plant',   'safety',        NULL)
  ON CONFLICT (tag) DO NOTHING
  RETURNING id
)
INSERT INTO public.asset_history (asset_id, action, note) SELECT id, 'added', 'Starter list' FROM added;

COMMIT;
