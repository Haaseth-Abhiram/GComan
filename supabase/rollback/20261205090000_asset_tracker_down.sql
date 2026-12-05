-- Undo 20261205090000_asset_tracker.sql. THIS DELETES all assets, their history,
-- asset requests and asset notifications. Back up first.
BEGIN;
DROP FUNCTION IF EXISTS public.asset_admin_list(), public.asset_admin_history(uuid), public.asset_admin_save(uuid, jsonb),
  public.asset_admin_action(uuid, text, jsonb), public.asset_admin_delete(uuid), public.asset_admin_decide(uuid, boolean, text, uuid),
  public.asset_mine(), public.asset_request(jsonb), public.asset_cancel_request(uuid),
  public._asset_log(uuid, text, uuid, text), public._asset_issue(uuid, uuid, text);
DROP FUNCTION IF EXISTS public._asset_json(public.assets), public._asset_request_json(public.asset_requests);
DROP TABLE IF EXISTS public.asset_requests, public.asset_history, public.assets;
DROP FUNCTION IF EXISTS public._trg_asset_holder();
DELETE FROM public.notifications WHERE kind = 'asset';
ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_kind_check;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_kind_check
  CHECK (kind IN ('message', 'report', 'leave', 'attendance', 'project'));
DELETE FROM public.rbac_permissions WHERE key IN
  ('portal.assets.view', 'portal.assets.edit', 'portal.assets.approve', 'emp.assets.view');
COMMIT;
