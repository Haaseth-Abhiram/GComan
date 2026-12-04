-- People a daily report can be emailed to: the admins and active employees.
-- Employees can only read their own row in public.employees, so this returns
-- just name, role and email, and only to people who can write reports.
-- Run after 20261127110000_daily_reports.sql.
-- Rollback: supabase/rollback/20261203100000_report_mail_people_down.sql

CREATE OR REPLACE FUNCTION public.report_mail_people()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public.rbac_require('emp.reports.create');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('name', name, 'role', role, 'email', email) ORDER BY rank, name)
    FROM (
      SELECT coalesce(e.full_name, u.raw_user_meta_data->>'name', u.email) AS name,
             u.email::text AS email,
             CASE
               WHEN e.id = me.reporting_manager_id THEN 'Reporting manager'
               WHEN public.has_role(u.id, 'admin') THEN 'Admin'
               ELSE coalesce(nullif(e.designation, ''), 'Employee')
             END AS role,
             CASE
               WHEN e.id = me.reporting_manager_id THEN 1
               WHEN public.has_role(u.id, 'admin') THEN 2
               ELSE 3
             END AS rank
      FROM auth.users u
      LEFT JOIN public.employees e ON e.user_id = u.id
      LEFT JOIN public.employees me ON me.user_id = auth.uid()
      WHERE u.id <> auth.uid()
        AND u.email IS NOT NULL
        AND (e.active OR (e.id IS NULL AND public.has_role(u.id, 'admin')))
    ) people
  ), '[]'::jsonb);
END;
$$;

REVOKE ALL ON FUNCTION public.report_mail_people() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_mail_people() TO authenticated;
