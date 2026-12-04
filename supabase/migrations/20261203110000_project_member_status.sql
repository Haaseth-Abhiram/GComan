-- Employee Portal: people on a project can update its status.
-- Cancelling, and reopening a cancelled project, stays with Projects: Manage.
-- Run after 20261127130000_projects.sql.
-- Rollback: supabase/rollback/20261203110000_project_member_status_down.sql

BEGIN;

CREATE OR REPLACE FUNCTION public.proj_set_status(_id uuid, _status text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  _p     public.projects;
  _admin boolean := public.rbac_can('portal.projects.edit');
BEGIN
  SELECT * INTO _p FROM public.projects WHERE id = _id FOR UPDATE;
  IF _p.id IS NULL OR NOT (_admin OR (public._proj_is_member(_id) AND public.rbac_can('emp.projects.view'))) THEN
    RAISE EXCEPTION 'You are not on this project.' USING ERRCODE = '42501';
  END IF;
  IF coalesce(_status, '') NOT IN ('planning', 'in_progress', 'on_hold', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid status.' USING ERRCODE = '22023';
  END IF;
  IF NOT _admin AND (_status = 'cancelled' OR _p.status = 'cancelled') THEN
    RAISE EXCEPTION 'Only an admin can cancel or reopen a project.' USING ERRCODE = '42501';
  END IF;
  IF _p.status <> _status THEN
    UPDATE public.projects SET status = _status, updated_at = now() WHERE id = _id;
    INSERT INTO public.project_updates (project_id, author_id, body)
    VALUES (_id, auth.uid(), 'Status changed to ' || replace(_status, '_', ' ') || '.');
  END IF;
  RETURN public.proj_get(_id);
END;
$$;

REVOKE ALL ON FUNCTION public.proj_set_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.proj_set_status(uuid, text) TO authenticated;

COMMIT;
