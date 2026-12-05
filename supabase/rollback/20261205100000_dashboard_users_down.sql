-- Undo 20261205100000_dashboard_users.sql. Dashboard-only logins stay in Supabase

-- Auth but lose their Admin / HR role (a Super Admin stays a Super Admin).

BEGIN;

CREATE OR REPLACE FUNCTION public.rbac_roles_of(_user uuid)
RETURNS text[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT coalesce(array_agg(k ORDER BY r.sort_order), '{}')
  FROM (
    SELECT 'super_admin' AS k WHERE public.has_role(_user, 'admin')
    UNION SELECT ur.role_key FROM public.rbac_user_roles ur
           JOIN public.employees e ON e.user_id = ur.user_id AND e.active
          WHERE ur.user_id = _user
    UNION SELECT 'employee' WHERE EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user AND active)
    UNION SELECT 'manager' WHERE EXISTS (
            SELECT 1 FROM public.employees m JOIN public.employees r ON r.reporting_manager_id = m.id AND r.active
             WHERE m.user_id = _user AND m.active)
  ) x JOIN public.rbac_roles r ON r.key = x.k AND r.active;
$$;

CREATE OR REPLACE FUNCTION public.rbac_user_scope(_user uuid, _resource text)
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _s text;
BEGIN
  IF _user IS NULL THEN RETURN 'none'; END IF;
  IF public.has_role(_user, 'admin') THEN RETURN 'all'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user AND active) THEN RETURN 'none'; END IF;
  SELECT scope INTO _s FROM public.rbac_user_scopes WHERE user_id = _user AND resource = _resource;
  IF _s IS NOT NULL THEN RETURN _s; END IF;
  SELECT rs.scope INTO _s FROM public.rbac_role_scopes rs
   WHERE rs.resource = _resource AND rs.role_key = ANY (public.rbac_roles_of(_user))
   ORDER BY public._rbac_scope_rank(rs.scope) DESC LIMIT 1;
  RETURN coalesce(_s, 'none');
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_my_access()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _uid   uuid := auth.uid();
  _roles text[];
  _emp   public.employees;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('is_super_admin', false, 'admin_pages', false, 'roles', '[]'::jsonb,
      'permissions', '[]'::jsonb, 'scopes', '{}'::jsonb, 'employee', null);
  END IF;
  _roles := public.rbac_roles_of(_uid);
  SELECT * INTO _emp FROM public.employees WHERE user_id = _uid;
  RETURN jsonb_build_object(
    'is_super_admin', public.has_role(_uid, 'admin'),
    'admin_pages', public.has_role(_uid, 'admin') OR EXISTS (
        SELECT 1 FROM public.rbac_permissions p WHERE p.area = 'admin' AND p.active AND public.rbac_user_can(_uid, p.key)),
    'roles', coalesce((SELECT jsonb_agg(jsonb_build_object('key', r.key, 'name', r.name, 'area', r.area) ORDER BY r.sort_order)
                         FROM public.rbac_roles r WHERE r.key = ANY (_roles)), '[]'::jsonb),
    'permissions', coalesce((SELECT jsonb_agg(p.key ORDER BY p.sort_order) FROM public.rbac_permissions p
                              WHERE p.active AND public.rbac_user_can(_uid, p.key)), '[]'::jsonb),
    'scopes', coalesce((SELECT jsonb_object_agg(s.key, public.rbac_user_scope(_uid, s.key)) FROM public.rbac_scope_resources s), '{}'::jsonb),
    'employee', CASE WHEN _emp.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id', _emp.id, 'employee_code', _emp.employee_code, 'full_name', _emp.full_name, 'email', _emp.email,
      'phone', _emp.phone, 'department', _emp.department, 'designation', _emp.designation, 'joined_on', _emp.joined_on,
      'proposal_code', _emp.proposal_code, 'active', _emp.active, 'must_change_password', _emp.must_change_password,
      'manager_name', (SELECT m.full_name FROM public.employees m WHERE m.id = _emp.reporting_manager_id)) END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_admin_users()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('settings.users.view');
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY (x->>'is_super_admin')::boolean DESC, x->>'full_name') FROM (
    SELECT jsonb_build_object(
      'user_id', u.id, 'email', u.email, 'last_sign_in_at', u.last_sign_in_at,
      'employee_id', e.id, 'employee_code', e.employee_code, 'department', e.department,
      'full_name', coalesce(e.full_name, u.raw_user_meta_data->>'name', u.email),
      'active', coalesce(e.active, true), 'proposal_code', e.proposal_code,
      'is_super_admin', public.has_role(u.id, 'admin'),
      'is_self', u.id = auth.uid(),
      'roles', coalesce((SELECT jsonb_agg(ur.role_key) FROM public.rbac_user_roles ur WHERE ur.user_id = u.id), '[]'::jsonb),
      'automatic', to_jsonb(array_remove(ARRAY[
          CASE WHEN e.active THEN 'employee' END,
          CASE WHEN e.active AND EXISTS (SELECT 1 FROM public.employees r WHERE r.reporting_manager_id = e.id AND r.active) THEN 'manager' END], NULL)),
      'overrides', (SELECT count(*) FROM public.rbac_user_overrides o WHERE o.user_id = u.id)
                   + (SELECT count(*) FROM public.rbac_user_scopes s WHERE s.user_id = u.id)
    ) AS x
    FROM auth.users u LEFT JOIN public.employees e ON e.user_id = u.id
    WHERE e.id IS NOT NULL OR public.has_role(u.id, 'admin')) t), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_admin_set_user_roles(_user uuid, _roles text[])
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('settings.users.edit');
  IF _user = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change your own roles. Ask another administrator.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user) THEN
    RAISE EXCEPTION 'Only employees can be given roles. Add this person on the Employees page first.' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('rbac-roles', 0));
  PERFORM public._portal_set_roles(_user, public._portal_clean_roles(_roles));
END;
$$;

CREATE OR REPLACE FUNCTION public.my_change_password(_current text, _new text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _hash text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in again.' USING ERRCODE = '42501'; END IF;
  IF EXISTS (SELECT 1 FROM public.employees WHERE user_id = auth.uid() AND NOT active) THEN
    RAISE EXCEPTION 'Your account has been disabled.' USING ERRCODE = '42501';
  END IF;
  SELECT encrypted_password INTO _hash FROM auth.users WHERE id = auth.uid();
  IF _hash IS NULL OR extensions.crypt(coalesce(_current, ''), _hash) <> _hash THEN
    PERFORM pg_sleep(1);
    RAISE EXCEPTION 'Your current password is incorrect.' USING ERRCODE = '22023';
  END IF;
  PERFORM public._portal_assert_password(_new);
  IF _new = _current THEN
    RAISE EXCEPTION 'Choose a new password that is different from the current one.' USING ERRCODE = '22023';
  END IF;
  UPDATE auth.users SET encrypted_password = extensions.crypt(_new, extensions.gen_salt('bf', 10)), updated_at = now()
   WHERE id = auth.uid();
  UPDATE public.employees SET must_change_password = false, updated_at = now() WHERE user_id = auth.uid();
END;
$$;

DELETE FROM public.rbac_user_roles WHERE user_id IN (SELECT d.user_id FROM public.rbac_dashboard_users d WHERE NOT EXISTS (SELECT 1 FROM public.employees e WHERE e.user_id = d.user_id));

DROP FUNCTION IF EXISTS public.rbac_admin_add_user(jsonb), public._rbac_is_dashboard_user(uuid);

DROP TABLE IF EXISTS public.rbac_dashboard_users;

COMMIT;

