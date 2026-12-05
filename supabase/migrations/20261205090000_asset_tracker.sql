-- Asset Tracker: one register for staff equipment (laptops, phones, vehicles,
-- tools) and plant / warehouse equipment (machines, tanks, forklifts, safety).
--
--   * Admin and HR add assets, issue and take back items, record repairs and
--     services, and decide employees' requests.
--   * Employees see the items they hold, report a problem or ask for an item.
--   * Every change to an asset is written to its history.
--   * Warranty, insurance and service dates are flagged 30 days ahead.
-- Everything is read and written through the functions below.
-- Run after 20261204100000_hr_role.sql.
-- Rollback: supabase/rollback/20261205090000_asset_tracker_down.sql

BEGIN;

CREATE TABLE IF NOT EXISTS public.assets (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tag              text NOT NULL UNIQUE CHECK (tag ~ '^[A-Z0-9-]{2,30}$'),
  name             text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
  class            text NOT NULL CHECK (class IN ('staff', 'plant')),
  category         text NOT NULL CHECK (category IN ('laptop', 'phone', 'sim', 'vehicle', 'tool', 'machine', 'tank', 'forklift', 'safety', 'furniture', 'other')),
  serial_no        text CHECK (serial_no IS NULL OR length(serial_no) <= 100),
  location         text CHECK (location IS NULL OR length(location) <= 120),
  status           text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'in_repair', 'retired', 'lost')),
  condition        text NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'good', 'fair', 'poor')),
  holder_id        uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  assigned_on      date,
  purchase_date    date,
  purchase_cost    numeric(12, 3) CHECK (purchase_cost IS NULL OR purchase_cost >= 0),
  supplier         text CHECK (supplier IS NULL OR length(supplier) <= 120),
  warranty_until   date,
  insurance_until  date,
  service_due      date,
  notes            text CHECK (notes IS NULL OR length(notes) <= 2000),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'assigned') = (holder_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS assets_holder ON public.assets (holder_id);

CREATE TABLE IF NOT EXISTS public.asset_history (
  id             bigserial PRIMARY KEY,
  asset_id       uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  action         text NOT NULL CHECK (action IN ('added', 'changed', 'issued', 'returned', 'repair', 'available', 'retired', 'lost', 'serviced', 'problem')),
  employee_name  text,          -- kept as text so it survives the employee record
  note           text,
  actor_name     text,
  at             timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS asset_history_asset ON public.asset_history (asset_id, at DESC);

CREATE TABLE IF NOT EXISTS public.asset_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id    uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  kind           text NOT NULL CHECK (kind IN ('item', 'problem')),
  asset_id       uuid REFERENCES public.assets(id) ON DELETE SET NULL,
  title          text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 150),
  details        text CHECK (details IS NULL OR length(details) <= 2000),
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  decision_note  text CHECK (decision_note IS NULL OR length(decision_note) <= 1000),
  decided_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  decided_at     timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS asset_requests_mine ON public.asset_requests (employee_id, created_at DESC);
CREATE INDEX IF NOT EXISTS asset_requests_status ON public.asset_requests (status, created_at DESC);

ALTER TABLE public.assets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.assets, public.asset_history, public.asset_requests FROM anon, authenticated;

ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_kind_check;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_kind_check
  CHECK (kind IN ('message', 'report', 'leave', 'attendance', 'project', 'asset'));

INSERT INTO public.rbac_permissions (key, area, label, description, sort_order, grp, page, tab, action_label, kind, sensitive) VALUES
  ('portal.assets.view',    'admin',  'Asset Tracker: View',             'See every asset, who holds it, its history and requests.', 480, 'Asset Tracker',   'Asset Tracker', NULL,       'View',             'page',   false),
  ('portal.assets.edit',    'admin',  'Asset Tracker: Manage',           'Add, change, issue, take back and delete assets.',         481, 'Asset Tracker',   'Asset Tracker', NULL,       'Manage',           'action', false),
  ('portal.assets.approve', 'admin',  'Asset Tracker: Decide requests',  'Approve or reject employees'' requests.',                  482, 'Asset Tracker',   'Asset Tracker', 'Requests', 'Approve / reject', 'action', false),
  ('emp.assets.view',       'portal', 'My Assets: View and request',     'See own items, report a problem, ask for an item.',        630, 'Employee Portal', 'My Assets',     NULL,       'View and request', 'page',   false)
ON CONFLICT (key) DO NOTHING;
INSERT INTO public.rbac_role_permissions (role_key, permission_key)
SELECT r, p FROM unnest(ARRAY['admin', 'hr']) r,
                 unnest(ARRAY['portal.assets.view', 'portal.assets.edit', 'portal.assets.approve']) p
ON CONFLICT DO NOTHING;
INSERT INTO public.rbac_role_permissions (role_key, permission_key) VALUES ('employee', 'emp.assets.view')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Helpers (internal)
-- ---------------------------------------------------------------------------
-- When an employee record is deleted, their items become available again.
CREATE OR REPLACE FUNCTION public._trg_asset_holder()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF NEW.holder_id IS NULL THEN
    IF NEW.status = 'assigned' THEN NEW.status := 'available'; END IF;
    NEW.assigned_on := NULL;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS asset_holder ON public.assets;
CREATE TRIGGER asset_holder BEFORE UPDATE ON public.assets FOR EACH ROW EXECUTE FUNCTION public._trg_asset_holder();

CREATE OR REPLACE FUNCTION public._asset_log(_asset uuid, _action text, _emp uuid, _note text)
RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  INSERT INTO public.asset_history (asset_id, action, employee_name, note, actor_name)
  VALUES (_asset, _action, (SELECT full_name FROM public.employees WHERE id = _emp),
          nullif(left(btrim(coalesce(_note, ''), E' \t\r\n'), 1000), ''), public._user_name(auth.uid()));
$$;

CREATE OR REPLACE FUNCTION public._asset_json(a public.assets)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT to_jsonb(a) - 'created_at' - 'updated_at' || jsonb_build_object(
    'holder', (SELECT full_name FROM public.employees WHERE id = a.holder_id),
    'holder_code', (SELECT employee_code FROM public.employees WHERE id = a.holder_id),
    -- dates that are past or within 30 days (nothing for retired or lost items)
    'due', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', d.kind, 'date', d.day, 'overdue', d.day < public._att_date(now())) ORDER BY d.day)
              FROM (VALUES ('warranty', a.warranty_until), ('insurance', a.insurance_until), ('service', a.service_due)) d(kind, day)
             WHERE d.day <= public._att_date(now()) + 30 AND a.status NOT IN ('retired', 'lost')), '[]'::jsonb));
$$;

CREATE OR REPLACE FUNCTION public._asset_request_json(r public.asset_requests)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'id', r.id, 'kind', r.kind, 'title', r.title, 'details', r.details, 'status', r.status,
    'decision_note', r.decision_note, 'created_at', r.created_at, 'decided_at', r.decided_at, 'asset_id', r.asset_id,
    'asset', (SELECT tag || ' · ' || name FROM public.assets WHERE id = r.asset_id),
    'employee', (SELECT full_name FROM public.employees WHERE id = r.employee_id), 'employee_id', r.employee_id,
    'decided_by', CASE WHEN r.decided_by IS NULL THEN NULL ELSE public._user_name(r.decided_by) END);
$$;

-- Gives an available asset to an active employee.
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
  UPDATE public.assets SET status = 'assigned', holder_id = _emp, assigned_on = public._att_date(now()), updated_at = now() WHERE id = _id;
  PERFORM public._asset_log(_id, 'issued', _emp, _note);
  PERFORM public._notify(_emp, 'asset', 'An item was issued to you', _a.tag || ' · ' || _a.name, '/portal/assets');
END;
$$;

-- ---------------------------------------------------------------------------
-- Admin and HR
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.asset_admin_list()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('portal.assets.view');
  RETURN jsonb_build_object(
    'can_edit', public.rbac_can('portal.assets.edit'),
    'can_decide', public.rbac_can('portal.assets.approve'),
    'assets', coalesce((SELECT jsonb_agg(public._asset_json(a) ORDER BY (a.status IN ('retired', 'lost')), a.tag) FROM public.assets a), '[]'::jsonb),
    'requests', coalesce((SELECT jsonb_agg(public._asset_request_json(r) ORDER BY (r.status <> 'pending'), r.created_at DESC)
                  FROM (SELECT * FROM public.asset_requests ORDER BY (status <> 'pending'), created_at DESC LIMIT 200) r), '[]'::jsonb),
    'people', CASE WHEN public.rbac_can('portal.assets.edit') OR public.rbac_can('portal.assets.approve')
                   THEN coalesce((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'full_name', e.full_name, 'employee_code', e.employee_code)
                          ORDER BY e.full_name) FROM public.employees e WHERE e.active), '[]'::jsonb)
                   ELSE '[]'::jsonb END);
END;
$$;

CREATE OR REPLACE FUNCTION public.asset_admin_history(_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('portal.assets.view');
  RETURN coalesce((SELECT jsonb_agg(to_jsonb(h) - 'asset_id' ORDER BY h.at DESC, h.id DESC)
            FROM public.asset_history h WHERE h.asset_id = _id), '[]'::jsonb);
END;
$$;

-- Create (_id NULL) or change an asset. Holder and status change through the functions below.
CREATE OR REPLACE FUNCTION public.asset_admin_save(_id uuid, _p jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _tag  text := upper(btrim(coalesce(_p->>'tag', '')));
  _name text := btrim(coalesce(_p->>'name', ''));
  _aid  uuid := _id;
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  IF _tag !~ '^[A-Z0-9-]{2,30}$' THEN RAISE EXCEPTION 'Asset tag: 2-30 letters, numbers or dashes.' USING ERRCODE = '22023'; END IF;
  IF length(_name) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Enter the asset name.' USING ERRCODE = '22023'; END IF;
  IF EXISTS (SELECT 1 FROM public.assets WHERE tag = _tag AND id IS DISTINCT FROM _id) THEN
    RAISE EXCEPTION 'That asset tag is already used.' USING ERRCODE = '23505';
  END IF;
  IF _aid IS NULL THEN
    INSERT INTO public.assets (tag, name, class, category) VALUES (_tag, _name, _p->>'class', _p->>'category') RETURNING id INTO _aid;
    PERFORM public._asset_log(_aid, 'added', NULL, NULL);
  ELSIF NOT EXISTS (SELECT 1 FROM public.assets WHERE id = _aid) THEN
    RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002';
  ELSE
    PERFORM public._asset_log(_aid, 'changed', NULL, NULL);
  END IF;
  UPDATE public.assets SET tag = _tag, name = _name, class = _p->>'class', category = _p->>'category',
    serial_no = nullif(btrim(coalesce(_p->>'serial_no', '')), ''), location = nullif(btrim(coalesce(_p->>'location', '')), ''),
    condition = coalesce(nullif(_p->>'condition', ''), 'good'), purchase_date = nullif(_p->>'purchase_date', '')::date,
    purchase_cost = nullif(_p->>'purchase_cost', '')::numeric, supplier = nullif(btrim(coalesce(_p->>'supplier', '')), ''),
    warranty_until = nullif(_p->>'warranty_until', '')::date, insurance_until = nullif(_p->>'insurance_until', '')::date,
    service_due = nullif(_p->>'service_due', '')::date, notes = nullif(btrim(coalesce(_p->>'notes', '')), ''), updated_at = now()
   WHERE id = _aid;
  RETURN _aid;
END;
$$;

-- One action on one asset:
--   issue     give to _p.employee_id          return    take back
--   repair    send for repair                 available back in stock
--   retired   out of use                      lost      missing
--   serviced  service done; _p.service_due is the next date (may be empty)
-- _p.note and _p.condition are optional.
CREATE OR REPLACE FUNCTION public.asset_admin_action(_id uuid, _action text, _p jsonb DEFAULT '{}'::jsonb)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _a    public.assets;
  _note text := _p->>'note';
  _cond text := nullif(_p->>'condition', '');
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  SELECT * INTO _a FROM public.assets WHERE id = _id FOR UPDATE;
  IF _a.id IS NULL THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
  IF _cond IS NOT NULL THEN UPDATE public.assets SET condition = _cond, updated_at = now() WHERE id = _id; END IF;

  IF _action = 'issue' THEN
    PERFORM public._asset_issue(_id, nullif(_p->>'employee_id', '')::uuid, _note);
  ELSIF _action = 'return' THEN
    IF _a.status <> 'assigned' THEN RAISE EXCEPTION 'This asset is not issued to anyone.' USING ERRCODE = '22023'; END IF;
    UPDATE public.assets SET status = 'available', holder_id = NULL, updated_at = now() WHERE id = _id;
    PERFORM public._asset_log(_id, 'returned', _a.holder_id, _note);
    PERFORM public._notify(_a.holder_id, 'asset', 'An item was taken back', _a.tag || ' · ' || _a.name, '/portal/assets');
  ELSIF _action IN ('repair', 'available', 'retired', 'lost') THEN
    IF _action = 'available' AND _a.status IN ('available', 'assigned') THEN
      RAISE EXCEPTION 'Use Return for an issued asset.' USING ERRCODE = '22023';
    END IF;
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

-- For items added by mistake. An issued item must be returned first.
CREATE OR REPLACE FUNCTION public.asset_admin_delete(_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('portal.assets.edit');
  IF EXISTS (SELECT 1 FROM public.assets WHERE id = _id AND status = 'assigned') THEN
    RAISE EXCEPTION 'Take the item back before deleting it.' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.assets WHERE id = _id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found.' USING ERRCODE = 'P0002'; END IF;
END;
$$;

-- Approve or reject a request. Approving an item request may issue an asset at once.
CREATE OR REPLACE FUNCTION public.asset_admin_decide(_id uuid, _approve boolean, _note text DEFAULT NULL, _asset uuid DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _r public.asset_requests;
  _n text := nullif(btrim(coalesce(_note, ''), E' \t\r\n'), '');
BEGIN
  PERFORM public.rbac_require('portal.assets.approve');
  SELECT * INTO _r FROM public.asset_requests WHERE id = _id FOR UPDATE;
  IF _r.id IS NULL THEN RAISE EXCEPTION 'Request not found.' USING ERRCODE = 'P0002'; END IF;
  IF _r.status <> 'pending' THEN RAISE EXCEPTION 'This request is already closed.' USING ERRCODE = '22023'; END IF;
  IF _approve IS NULL THEN RAISE EXCEPTION 'Approve or reject.' USING ERRCODE = '22023'; END IF;
  IF NOT _approve AND _n IS NULL THEN RAISE EXCEPTION 'Write why it is rejected.' USING ERRCODE = '22023'; END IF;
  IF _approve AND _asset IS NOT NULL AND _r.kind = 'item' THEN
    PERFORM public.rbac_require('portal.assets.edit');
    PERFORM public._asset_issue(_asset, _r.employee_id, 'Requested: ' || _r.title);
  END IF;
  UPDATE public.asset_requests
     SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END, decision_note = left(_n, 1000),
         decided_by = auth.uid(), decided_at = now(), asset_id = coalesce(asset_id, CASE WHEN _approve THEN _asset END)
   WHERE id = _id;
  PERFORM public._notify(_r.employee_id, 'asset', 'Your asset request was ' || CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,
    _r.title || coalesce(': ' || _n, ''), '/portal/assets');
END;
$$;

-- ---------------------------------------------------------------------------
-- Employee
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.asset_mine()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _e public.employees := public._att_me();
BEGIN
  PERFORM public.rbac_require('emp.assets.view');
  RETURN jsonb_build_object(
    -- no purchase price or supplier for employees
    'assets', coalesce((SELECT jsonb_agg(public._asset_json(a) - 'purchase_cost' - 'supplier' - 'notes' ORDER BY a.tag)
                 FROM public.assets a WHERE a.holder_id = _e.id), '[]'::jsonb),
    'requests', coalesce((SELECT jsonb_agg(public._asset_request_json(r) ORDER BY r.created_at DESC)
                 FROM (SELECT * FROM public.asset_requests WHERE employee_id = _e.id ORDER BY created_at DESC LIMIT 50) r), '[]'::jsonb));
END;
$$;

-- _p: {"kind": "item" | "problem", "asset_id": "...", "title": "...", "details": "..."}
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
  ELSIF NOT EXISTS (SELECT 1 FROM public.assets WHERE id = _asset AND holder_id = _e.id) THEN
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

CREATE OR REPLACE FUNCTION public.asset_cancel_request(_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _e public.employees := public._att_me();
BEGIN
  PERFORM public.rbac_require('emp.assets.view');
  UPDATE public.asset_requests SET status = 'cancelled' WHERE id = _id AND employee_id = _e.id AND status = 'pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Only your own open request can be cancelled.' USING ERRCODE = '22023'; END IF;
  RETURN public.asset_mine();
END;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public._trg_asset_holder(), public._asset_log(uuid, text, uuid, text), public._asset_json(public.assets),
  public._asset_request_json(public.asset_requests), public._asset_issue(uuid, uuid, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.asset_admin_list(), public.asset_admin_history(uuid), public.asset_admin_save(uuid, jsonb),
  public.asset_admin_action(uuid, text, jsonb), public.asset_admin_delete(uuid), public.asset_admin_decide(uuid, boolean, text, uuid),
  public.asset_mine(), public.asset_request(jsonb), public.asset_cancel_request(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.asset_admin_list(), public.asset_admin_history(uuid), public.asset_admin_save(uuid, jsonb),
  public.asset_admin_action(uuid, text, jsonb), public.asset_admin_delete(uuid), public.asset_admin_decide(uuid, boolean, text, uuid),
  public.asset_mine(), public.asset_request(jsonb), public.asset_cancel_request(uuid)
  TO authenticated;

COMMIT;
