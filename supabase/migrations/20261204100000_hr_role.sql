-- A fifth role, HR: runs the HR Portal (employees, attendance, leave, daily
-- reports and notifications). No website, sales or Settings pages.
-- Rollback: supabase/rollback/20261204100000_hr_role_down.sql
-- Run the whole file once in the Supabase SQL editor.

BEGIN;

ALTER TABLE public.rbac_roles DROP CONSTRAINT IF EXISTS rbac_roles_four_only;
ALTER TABLE public.rbac_roles ADD CONSTRAINT rbac_roles_four_only
  CHECK (key IN ('super_admin', 'admin', 'hr', 'manager', 'employee'));

INSERT INTO public.rbac_roles (key, name, description, area, sort_order, implicit, builtin, active)
VALUES ('hr', 'HR', 'Runs the HR Portal: employees, attendance, leave, daily reports and notifications.',
        'admin', 30, false, true, true)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.rbac_role_permissions (role_key, permission_key)
SELECT 'hr', p.key FROM public.rbac_permissions p
 WHERE p.area = 'admin' AND p.active AND p.key LIKE 'portal.%' AND p.key NOT LIKE 'portal.projects.%'
ON CONFLICT DO NOTHING;

INSERT INTO public.rbac_role_scopes (role_key, resource, scope)
SELECT 'hr', s.key, 'all' FROM public.rbac_scope_resources s WHERE 'all' = ANY (s.scopes)
ON CONFLICT DO NOTHING;

-- An HR login can only be reset, blocked or removed by an Admin or a Super Admin;
-- an Admin login still only by a Super Admin.
CREATE OR REPLACE FUNCTION public._portal_assert_can_manage_login(_uid uuid)
RETURNS void
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF _uid IS NULL OR public.has_role(auth.uid(), 'admin') THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.rbac_user_roles WHERE user_id = _uid AND role_key = 'admin') THEN
    RAISE EXCEPTION 'Only a Super Admin can do this to an Admin''s account.' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM public.rbac_user_roles WHERE user_id = _uid AND role_key = 'hr')
     AND NOT EXISTS (SELECT 1 FROM public.rbac_user_roles WHERE user_id = auth.uid() AND role_key = 'admin') THEN
    RAISE EXCEPTION 'Only an Admin or a Super Admin can do this to an HR account.' USING ERRCODE = '42501';
  END IF;
END;
$$;

-- HR gets the same inbox messages as Admins (leave to approve, reports submitted).
CREATE OR REPLACE FUNCTION public._notify_admins(_about uuid, _kind text, _title text, _body text, _link text)
RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public._notify(e.id, _kind, _title, _body, _link)
    FROM public.employees e
   WHERE e.active AND e.id IS DISTINCT FROM _about
     AND EXISTS (SELECT 1 FROM public.rbac_user_roles ur WHERE ur.user_id = e.user_id AND ur.role_key IN ('admin', 'hr'));
$$;

COMMIT;
