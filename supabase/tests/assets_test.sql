-- Asset Tracker: rules and security. Runs in one transaction that is rolled back,
-- so it leaves no data behind.
--   psql "$SUPABASE_DB_URL" -At -f supabase/tests/assets_test.sql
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
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"A1","full_name":"A Staff","email":"a.staff@as.test","password":"Test1234x","roles":[]}')::text $q$) AS staff_emp \gset
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"A2","full_name":"A Other","email":"a.other@as.test","password":"Test1234x","roles":[]}')::text $q$) AS other_emp \gset
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"A3","full_name":"A Hr","email":"a.hr@as.test","password":"Test1234x","roles":["hr"]}')::text $q$) AS hr_emp \gset
SELECT user_id AS staff FROM employees WHERE id = :'staff_emp' \gset
SELECT user_id AS other FROM employees WHERE id = :'other_emp' \gset
SELECT user_id AS hr FROM employees WHERE id = :'hr_emp' \gset

-- ---- register ------------------------------------------------------------------
SELECT pg_temp.refused('employee cannot add assets', pg_temp.as_user(:'staff', $q$ SELECT asset_admin_save(NULL, '{"tag":"X-1","name":"X","class":"staff","category":"laptop"}')::text $q$));
SELECT pg_temp.refused('employee cannot list all assets', pg_temp.as_user(:'staff', $q$ SELECT asset_admin_list()::text $q$));
SELECT pg_temp.refused('tables are not readable directly', pg_temp.as_user(:'staff', $q$ SELECT count(*)::text FROM assets $q$));
SELECT pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, jsonb_build_object('tag','it-001','name','Laptop','class','staff','category','laptop','purchase_cost','350.5','warranty_until',(current_date + 10)::text))::text $q$) AS laptop \gset
SELECT pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"PL-001","name":"Forklift","class":"plant","category":"forklift","insurance_until":"2020-01-01"}')::text $q$) AS lift \gset
SELECT pg_temp.refused('tag is unique', pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"IT-001","name":"Copy","class":"staff","category":"laptop"}')::text $q$));
SELECT pg_temp.refused('unknown category', pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"Z-1","name":"Z","class":"staff","category":"boat"}')::text $q$));
SELECT pg_temp.expect('warranty in 10 days is flagged, not overdue', pg_temp.as_user(:'hr', format($q$ SELECT a->'due'->0->>'overdue' FROM jsonb_array_elements(asset_admin_list()->'assets') a WHERE a->>'id' = %L $q$, :'laptop')), 'false');
SELECT pg_temp.expect('old insurance date is overdue', pg_temp.as_user(:'hr', format($q$ SELECT a->'due'->0->>'overdue' FROM jsonb_array_elements(asset_admin_list()->'assets') a WHERE a->>'id' = %L $q$, :'lift')), 'true');

-- ---- issue and return ----------------------------------------------------------
SELECT pg_temp.expect('issue to an employee', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s","note":"new joiner"}')::text $q$, :'laptop', :'staff_emp')), '');
SELECT pg_temp.refused('cannot issue twice', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'laptop', :'other_emp')));
SELECT pg_temp.refused('cannot delete an issued item', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_delete(%L)::text $q$, :'laptop')));
SELECT pg_temp.expect('employee sees the item', pg_temp.as_user(:'staff', $q$ SELECT asset_mine()->'assets'->0->>'tag' $q$), 'IT-001');
SELECT pg_temp.expect('employee does not get the price', pg_temp.as_user(:'staff', $q$ SELECT (asset_mine()->'assets'->0 ? 'purchase_cost')::text $q$), 'false');
SELECT pg_temp.expect('someone else sees nothing', pg_temp.as_user(:'other', $q$ SELECT jsonb_array_length(asset_mine()->'assets')::text $q$), '0');
SELECT pg_temp.expect('employee was notified', (SELECT count(*)::text FROM notifications WHERE employee_id = :'staff_emp' AND kind = 'asset'), '1');

-- ---- requests -------------------------------------------------------------------
SELECT pg_temp.refused('no problem report on another person''s item', pg_temp.as_user(:'other', format($q$ SELECT asset_request('{"kind":"problem","asset_id":"%s","title":"x"}')::text $q$, :'laptop')));
SELECT pg_temp.expect('holder reports a problem', pg_temp.as_user(:'staff', format($q$ SELECT asset_request('{"kind":"problem","asset_id":"%s","title":"Screen broken"}')->'requests'->0->>'status' $q$, :'laptop')), 'pending');
SELECT pg_temp.expect('HR was notified', (SELECT count(*)::text FROM notifications WHERE employee_id = :'hr_emp' AND kind = 'asset'), '1');
SELECT pg_temp.as_user(:'other', $q$ SELECT asset_request('{"kind":"item","title":"Need a forklift"}')::text $q$) AS ignored \gset
SELECT id AS req FROM asset_requests WHERE kind = 'item' \gset
SELECT pg_temp.refused('cannot cancel another person''s request', pg_temp.as_user(:'staff', format($q$ SELECT asset_cancel_request(%L)::text $q$, :'req')));
SELECT pg_temp.refused('employee cannot approve', pg_temp.as_user(:'other', format($q$ SELECT asset_admin_decide(%L, true)::text $q$, :'req')));
SELECT pg_temp.refused('rejecting needs a reason', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_decide(%L, false)::text $q$, :'req')));
SELECT pg_temp.expect('approve and issue at once', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_decide(%L, true, 'Here you go', %L)::text $q$, :'req', :'lift')), '');
SELECT pg_temp.expect('the item is now held', (SELECT status || ':' || (holder_id = :'other_emp')::text FROM assets WHERE id = :'lift'), 'assigned:true');
SELECT pg_temp.refused('a closed request stays closed', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_decide(%L, true)::text $q$, :'req')));

-- ---- repair, return, history, delete ------------------------------------------
SELECT pg_temp.expect('send for repair', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'repair', '{"condition":"poor"}')::text $q$, :'laptop')), '');
SELECT pg_temp.expect('in repair, no holder', (SELECT status || ':' || condition || ':' || (holder_id IS NULL)::text FROM assets WHERE id = :'laptop'), 'in_repair:poor:true');
SELECT pg_temp.expect('back in stock', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'available')::text $q$, :'laptop')), '');
SELECT pg_temp.refused('nothing to return', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'return')::text $q$, :'laptop')));
SELECT pg_temp.expect('history is kept', pg_temp.as_user(:'hr', format($q$ SELECT string_agg(h->>'action', ',' ORDER BY (h->>'id')::int) FROM jsonb_array_elements(asset_admin_history(%L)) h $q$, :'laptop')), 'added,issued,problem,repair,available');
DELETE FROM employees WHERE id = :'other_emp';
SELECT pg_temp.expect('deleting the holder frees the item', (SELECT status || ':' || (holder_id IS NULL)::text FROM assets WHERE id = :'lift'), 'available:true');
SELECT pg_temp.expect('delete an unused item', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_delete(%L)::text $q$, :'laptop')), '');

-- ---- shared items ---------------------------------------------------------------
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"A4","full_name":"A Third","email":"a.third@as.test","password":"Test1234x","roles":[]}')::text $q$) AS third_emp \gset
SELECT pg_temp.as_user(:'super', $q$ SELECT admin_create_employee('{"employee_code":"A5","full_name":"A Fourth","email":"a.fourth@as.test","password":"Test1234x","roles":[]}')::text $q$) AS fourth_emp \gset
SELECT pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"T-ACC","name":"Flat","class":"company","category":"accommodation","seats":"2","renews_on":"2020-01-01"}')::text $q$) AS flat \gset
SELECT pg_temp.expect('first sharer', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'flat', :'staff_emp')), '');
SELECT pg_temp.refused('same person twice', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'flat', :'staff_emp')));
SELECT pg_temp.expect('second sharer', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'flat', :'third_emp')), '');
SELECT pg_temp.refused('no place left', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'flat', :'fourth_emp')));
SELECT pg_temp.refused('cannot delete a shared item in use', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_delete(%L)::text $q$, :'flat')));
SELECT pg_temp.refused('cannot stop sharing while in use', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_save(%L, '{"tag":"T-ACC","name":"Flat","class":"company","category":"accommodation"}')::text $q$, :'flat')));
SELECT pg_temp.expect('sharer sees it without other names', pg_temp.as_user(:'staff', $q$ SELECT (a ? 'sharers')::text || ':' || (a->>'shared_count') FROM jsonb_array_elements(asset_mine()->'assets') a WHERE a->>'tag' = 'T-ACC' $q$), 'false:2');
SELECT pg_temp.expect('old renewal date is overdue', pg_temp.as_user(:'hr', format($q$ SELECT a->'due'->0->>'kind' FROM jsonb_array_elements(asset_admin_list()->'assets') a WHERE a->>'id' = %L $q$, :'flat')), 'renewal');
SELECT pg_temp.expect('remove one sharer', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'return', '{"employee_id":"%s"}')::text $q$, :'flat', :'staff_emp')), '');
SELECT pg_temp.expect('one left', (SELECT count(*)::text FROM asset_shares WHERE asset_id = :'flat'), '1');

-- ---- a group at once ------------------------------------------------------------
SELECT pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"T-CAR","name":"Car","class":"staff","category":"vehicle"}')::text $q$) AS car \gset
SELECT pg_temp.expect('issue the car to one', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_people(%L, 'issue', ARRAY[%L]::uuid[])::text $q$, :'car', :'staff_emp')), '');
SELECT pg_temp.expect('add a group to the issued car', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_people(%L, 'issue', ARRAY[%L, %L]::uuid[])::text $q$, :'car', :'third_emp', :'fourth_emp')), '');
SELECT pg_temp.expect('car is now shared by three', (SELECT seats::text || ':' || (SELECT count(*) FROM asset_shares WHERE asset_id = :'car')::text FROM assets WHERE id = :'car'), '3:3');
SELECT pg_temp.refused('employee cannot add a group', pg_temp.as_user(:'staff', format($q$ SELECT asset_admin_people(%L, 'return', ARRAY[%L]::uuid[])::text $q$, :'car', :'third_emp')));
SELECT pg_temp.expect('remove a group', pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_people(%L, 'return', ARRAY[%L, %L]::uuid[])::text $q$, :'car', :'third_emp', :'fourth_emp')), '');
SELECT pg_temp.expect('one remains', (SELECT count(*)::text FROM asset_shares WHERE asset_id = :'car'), '1');

-- ---- quantity -------------------------------------------------------------------
SELECT pg_temp.as_user(:'hr', $q$ SELECT asset_admin_save(NULL, '{"tag":"T-LAP","name":"Laptops","class":"staff","category":"laptop"}')::text $q$) AS lap \gset
SELECT pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_action(%L, 'issue', '{"employee_id":"%s"}')::text $q$, :'lap', :'staff_emp')) AS ignored3 \gset
SELECT pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_save(%L, '{"tag":"T-LAP","name":"Laptops","class":"staff","category":"laptop","seats":"10"}')::text $q$, :'lap')) AS ignored4 \gset
SELECT pg_temp.expect('quantity raised while issued', (SELECT seats::text || ':' || status || ':' || (SELECT count(*) FROM asset_shares WHERE asset_id = :'lap')::text FROM assets WHERE id = :'lap'), '10:available:1');
SELECT pg_temp.as_user(:'hr', format($q$ SELECT asset_admin_save(%L, '{"tag":"T-LAP","name":"Laptops","class":"staff","category":"laptop"}')::text $q$, :'lap')) AS ignored5 \gset
SELECT pg_temp.expect('quantity back to one keeps the holder', (SELECT status || ':' || (holder_id = :'staff_emp')::text || ':' || (seats IS NULL)::text FROM assets WHERE id = :'lap'), 'assigned:true:true');

ROLLBACK;
