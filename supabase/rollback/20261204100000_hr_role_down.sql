-- Undo 20261204100000_hr_role.sql. People lose the HR role. Run the whole file once.

BEGIN;

DELETE FROM public.rbac_user_roles WHERE role_key = 'hr';
DELETE FROM public.rbac_role_scopes WHERE role_key = 'hr';
DELETE FROM public.rbac_role_permissions WHERE role_key = 'hr';
DELETE FROM public.rbac_roles WHERE key = 'hr';

ALTER TABLE public.rbac_roles DROP CONSTRAINT IF EXISTS rbac_roles_four_only;
ALTER TABLE public.rbac_roles ADD CONSTRAINT rbac_roles_four_only
  CHECK (key IN ('super_admin', 'admin', 'manager', 'employee'));

CREATE OR REPLACE FUNCTION public._portal_assert_can_manage_login(_uid uuid)
RETURNS void
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF _uid IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin')
     AND EXISTS (SELECT 1 FROM public.rbac_user_roles WHERE user_id = _uid AND role_key = 'admin') THEN
    RAISE EXCEPTION 'Only a Super Admin can do this to an Admin''s account.' USING ERRCODE = '42501';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public._notify_admins(_about uuid, _kind text, _title text, _body text, _link text)
RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public._notify(e.id, _kind, _title, _body, _link)
    FROM public.employees e JOIN public.rbac_user_roles ur ON ur.user_id = e.user_id AND ur.role_key = 'admin'
   WHERE e.active AND e.id IS DISTINCT FROM _about;
$$;

COMMIT;
