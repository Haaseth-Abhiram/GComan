-- Settings "Add user" (dashboard logins). Runs in one transaction that is rolled back.
--   psql "$SUPABASE_DB_URL" -At -f supabase/tests/dashboard_users_test.sql
-- Each line prints "PASS ..." or "FAIL ...".

\set ON_ERROR_STOP 1
\set QUIET 1
BEGIN;

CREATE FUNCTION pg_temp.as_user(_uid uuid, _sql text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE _r text;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', _uid, 'role', 'authenticated')::text, true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  BEGIN
    EXECUTE _sql INTO _r;
    EXECUTE 'RESET ROLE';
    RETURN coalesce(_r, 'ok');
  EXCEPTION WHEN OTHERS THEN
    EXECUTE 'RESET ROLE';
    RETURN 'ERROR: ' || SQLERRM;
  END;
END $$;
CREATE FUNCTION pg_temp.expect(_label text, _got text, _want text) RETURNS text LANGUAGE sql AS $$
  SELECT CASE WHEN _got = _want THEN 'PASS ' ELSE 'FAIL ' END || _label || ' → ' || coalesce(_got, 'null');
$$;
CREATE FUNCTION pg_temp.refused(_label text, _got text) RETURNS text LANGUAGE sql AS $$
  SELECT CASE WHEN _got LIKE 'ERROR:%' THEN 'PASS refused: ' ELSE 'FAIL not refused: ' END || _label || ' → ' || _got;
$$;

SELECT id AS super FROM auth.users WHERE email = 'admin@gcoman.com' \gset
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"D1","full_name":"D Staff","email":"d.staff@du.test","password":"Test1234x","roles":[]}')::text $q$) AS staff_emp \gset
SELECT user_id AS staff FROM employees WHERE id = :'staff_emp' \gset

SELECT pg_temp.refused('employee cannot add a user', pg_temp.as_user(:'staff', $q$ SELECT rbac_admin_add_user('{"full_name":"X","email":"x@du.test","password":"Test1234x","roles":["hr"]}')::text $q$));
SELECT pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"D Admin","email":"d.admin@du.test","password":"Test1234x","roles":["admin"]}')::text $q$) AS adm \gset
SELECT pg_temp.as_user(:'adm', $q$ SELECT rbac_admin_add_user('{"full_name":"D Hr","email":"d.hr@du.test","password":"Test1234x","roles":["hr"]}')::text $q$) AS hr \gset
SELECT pg_temp.refused('Admin cannot add an Admin', pg_temp.as_user(:'adm', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"Test1234x","roles":["admin"]}')::text $q$));
SELECT pg_temp.refused('Admin cannot add a Super Admin', pg_temp.as_user(:'adm', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"Test1234x","roles":["super_admin"]}')::text $q$));
SELECT pg_temp.refused('HR cannot add users', pg_temp.as_user(:'hr', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"Test1234x","roles":["hr"]}')::text $q$));
SELECT pg_temp.refused('email already used', pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"D.STAFF@du.test","password":"Test1234x","roles":["hr"]}')::text $q$));
SELECT pg_temp.refused('weak password', pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"abc","roles":["hr"]}')::text $q$));
SELECT pg_temp.refused('needs a role', pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"Test1234x","roles":[]}')::text $q$));
SELECT pg_temp.refused('employee role cannot be chosen', pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"Y","email":"y@du.test","password":"Test1234x","roles":["employee"]}')::text $q$));
SELECT pg_temp.expect('HR has the HR role', pg_temp.as_user(:'hr', $q$ SELECT rbac_my_access()->'roles'->0->>'key' $q$), 'hr');
SELECT pg_temp.expect('HR may open the admin panel', pg_temp.as_user(:'hr', $q$ SELECT rbac_my_access()->>'admin_pages' $q$), 'true');
SELECT pg_temp.expect('HR must change the password', pg_temp.as_user(:'hr', $q$ SELECT rbac_my_access()->'account'->>'must_change_password' $q$), 'true');
SELECT pg_temp.expect('HR sees employees', pg_temp.as_user(:'hr', $q$ SELECT (jsonb_array_length(to_jsonb(array(SELECT admin_list_employees()))) > 0)::text $q$), 'true');
SELECT pg_temp.expect('HR changes the password', pg_temp.as_user(:'hr', $q$ SELECT my_change_password('Test1234x', 'Newpass123')::text $q$), '');
SELECT pg_temp.expect('no longer asked', pg_temp.as_user(:'hr', $q$ SELECT rbac_my_access()->'account'->>'must_change_password' $q$), 'false');
SELECT pg_temp.expect('listed as a dashboard user', pg_temp.as_user(:'super', format($q$ SELECT u->>'dashboard' FROM jsonb_array_elements(rbac_admin_users()) u WHERE u->>'user_id' = %L $q$, :'hr')), 'true');
SELECT pg_temp.refused('dashboard user cannot be made Manager', pg_temp.as_user(:'super', format($q$ SELECT rbac_admin_set_user_roles(%L, ARRAY['manager'])::text $q$, :'hr')));
SELECT pg_temp.expect('roles can be removed', pg_temp.as_user(:'super', format($q$ SELECT rbac_admin_set_user_roles(%L, ARRAY[]::text[])::text $q$, :'hr')), '');
SELECT pg_temp.expect('then no admin panel', pg_temp.as_user(:'hr', $q$ SELECT rbac_my_access()->>'admin_pages' $q$), 'false');
SELECT pg_temp.as_user(:'super', $q$ SELECT rbac_admin_add_user('{"full_name":"D Boss","email":"d.boss@du.test","password":"Test1234x","roles":["super_admin"]}')::text $q$) AS boss \gset
SELECT pg_temp.expect('new Super Admin', pg_temp.as_user(:'boss', $q$ SELECT rbac_my_access()->>'is_super_admin' $q$), 'true');
SELECT pg_temp.expect('employees are unchanged', pg_temp.as_user(:'staff', $q$ SELECT rbac_my_access()->>'admin_pages' $q$), 'false');

ROLLBACK;
