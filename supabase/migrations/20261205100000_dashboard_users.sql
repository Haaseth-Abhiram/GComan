-- Settings → Users & Roles → "Add user": logins for people who work only in the
-- admin dashboard (Super Admin, Admin, HR) and have no employee record.
--
--   * A Super Admin can add anyone. Someone else with "Users: assign roles" can
--     add HR users only (the existing rules for giving roles apply).
--   * They get a temporary password and must choose their own at first sign-in.
--   * Employees are still added on the Employee Master page.
-- Run after 20261205090000_asset_tracker.sql.
-- Rollback: supabase/rollback/20261205100000_dashboard_users_down.sql

BEGIN;

CREATE TABLE IF NOT EXISTS public.rbac_dashboard_users (
  user_id               uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  must_change_password  boolean NOT NULL DEFAULT true,
  created_by            uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at            timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.rbac_dashboard_users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rbac_dashboard_users FROM anon, authenticated;

-- A dashboard user without an employee record.
CREATE OR REPLACE FUNCTION public._rbac_is_dashboard_user(_user uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (SELECT 1 FROM public.rbac_dashboard_users WHERE user_id = _user)
     AND NOT EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user);
$$;

-- Stored roles now also count for dashboard users.
CREATE OR REPLACE FUNCTION public.rbac_roles_of(_user uuid)
RETURNS text[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT coalesce(array_agg(k ORDER BY r.sort_order), '{}')
  FROM (
    SELECT 'super_admin' AS k WHERE public.has_role(_user, 'admin')
    UNION SELECT ur.role_key FROM public.rbac_user_roles ur
          WHERE ur.user_id = _user
            AND (EXISTS (SELECT 1 FROM public.employees e WHERE e.user_id = _user AND e.active) OR public._rbac_is_dashboard_user(_user))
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
  IF NOT EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user AND active)
     AND NOT public._rbac_is_dashboard_user(_user) THEN RETURN 'none'; END IF;
  SELECT scope INTO _s FROM public.rbac_user_scopes WHERE user_id = _user AND resource = _resource;
  IF _s IS NOT NULL THEN RETURN _s; END IF;
  SELECT rs.scope INTO _s FROM public.rbac_role_scopes rs
   WHERE rs.resource = _resource AND rs.role_key = ANY (public.rbac_roles_of(_user))
   ORDER BY public._rbac_scope_rank(rs.scope) DESC LIMIT 1;
  RETURN coalesce(_s, 'none');
END;
$$;

-- As before, plus "account" for a dashboard user (name and temporary password).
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
    'account', (SELECT jsonb_build_object('full_name', coalesce(u.raw_user_meta_data->>'name', u.email),
                                          'must_change_password', d.must_change_password)
                  FROM public.rbac_dashboard_users d JOIN auth.users u ON u.id = d.user_id
                 WHERE d.user_id = _uid AND _emp.id IS NULL),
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
      'dashboard', e.id IS NULL AND d.user_id IS NOT NULL,
      'is_super_admin', public.has_role(u.id, 'admin'),
      'is_self', u.id = auth.uid(),
      'roles', coalesce((SELECT jsonb_agg(ur.role_key) FROM public.rbac_user_roles ur WHERE ur.user_id = u.id), '[]'::jsonb),
      'automatic', to_jsonb(array_remove(ARRAY[
          CASE WHEN e.active THEN 'employee' END,
          CASE WHEN e.active AND EXISTS (SELECT 1 FROM public.employees r WHERE r.reporting_manager_id = e.id AND r.active) THEN 'manager' END], NULL)),
      'overrides', (SELECT count(*) FROM public.rbac_user_overrides o WHERE o.user_id = u.id)
                   + (SELECT count(*) FROM public.rbac_user_scopes s WHERE s.user_id = u.id)
    ) AS x
    FROM auth.users u
    LEFT JOIN public.employees e ON e.user_id = u.id
    LEFT JOIN public.rbac_dashboard_users d ON d.user_id = u.id
    WHERE e.id IS NOT NULL OR d.user_id IS NOT NULL OR public.has_role(u.id, 'admin')) t), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_admin_set_user_roles(_user uuid, _roles text[])
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE _clean text[];
BEGIN
  PERFORM public.rbac_require('settings.users.edit');
  IF _user = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change your own roles. Ask another administrator.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.employees WHERE user_id = _user) AND NOT public._rbac_is_dashboard_user(_user) THEN
    RAISE EXCEPTION 'Only employees can be given roles. Add this person on the Employees page first.' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('rbac-roles', 0));
  _clean := public._portal_clean_roles(_roles);
  IF public._rbac_is_dashboard_user(_user) AND NOT _clean <@ ARRAY['admin', 'hr'] THEN
    RAISE EXCEPTION 'A dashboard user can only be Super Admin, Admin or HR.' USING ERRCODE = '22023';
  END IF;
  PERFORM public._portal_set_roles(_user, _clean);
END;
$$;

-- _p: {"full_name": "...", "email": "...", "password": "...", "roles": ["super_admin" | "admin" | "hr", ...]}
CREATE OR REPLACE FUNCTION public.rbac_admin_add_user(_p jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _uid    uuid := gen_random_uuid();
  _name   text := btrim(coalesce(_p->>'full_name', ''), E' \t\r\n');
  _em     text := lower(trim(coalesce(_p->>'email', '')));
  _roles  text[] := ARRAY(SELECT DISTINCT x FROM jsonb_array_elements_text(coalesce(_p->'roles', '[]'::jsonb)) x);
  _stored text[];
  _super  boolean;
BEGIN
  PERFORM public.rbac_require('settings.users.edit');
  IF length(_name) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Enter the full name.' USING ERRCODE = '22023'; END IF;
  IF _em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(_em) > 254 THEN
    RAISE EXCEPTION 'Enter a valid email address.' USING ERRCODE = '22023';
  END IF;
  PERFORM public._portal_assert_password(_p->>'password');
  IF cardinality(_roles) = 0 OR NOT _roles <@ ARRAY['super_admin', 'admin', 'hr'] THEN
    RAISE EXCEPTION 'Choose Super Admin, Admin or HR.' USING ERRCODE = '22023';
  END IF;
  _super := 'super_admin' = ANY (_roles);
  IF _super AND NOT coalesce(public.has_role(auth.uid(), 'admin'), false) THEN
    RAISE EXCEPTION 'Only a Super Admin can add a Super Admin.' USING ERRCODE = '42501';
  END IF;
  _stored := public._portal_clean_roles(array_remove(_roles, 'super_admin'));
  PERFORM pg_advisory_xact_lock(hashtext('portal-email:' || _em));
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = _em) OR EXISTS (SELECT 1 FROM public.employees WHERE email = _em) THEN
    RAISE EXCEPTION 'A login with this email already exists. Use a different email.' USING ERRCODE = '23505';
  END IF;

  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', _uid, 'authenticated', 'authenticated', _em,
    extensions.crypt(_p->>'password', extensions.gen_salt('bf', 10)), now(),
    '', '', '', '',
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object('name', _name), now(), now()
  );
  INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  VALUES (_uid::text, _uid,
          jsonb_build_object('sub', _uid::text, 'email', _em, 'email_verified', true, 'phone_verified', false),
          'email', now(), now());

  INSERT INTO public.rbac_dashboard_users (user_id, created_by) VALUES (_uid, auth.uid());
  PERFORM public._portal_set_roles(_uid, _stored);
  IF _super THEN INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'admin') ON CONFLICT DO NOTHING; END IF;
  RETURN _uid;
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
  UPDATE public.rbac_dashboard_users SET must_change_password = false WHERE user_id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public._rbac_is_dashboard_user(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.rbac_admin_add_user(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rbac_admin_add_user(jsonb) TO authenticated;

COMMIT;
