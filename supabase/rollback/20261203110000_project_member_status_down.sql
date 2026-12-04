-- Rollback of 20261203110000_project_member_status.sql
DROP FUNCTION IF EXISTS public.proj_set_status(uuid, text);
