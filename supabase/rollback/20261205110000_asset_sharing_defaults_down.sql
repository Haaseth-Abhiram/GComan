-- Undo 20261205110000_asset_sharing_defaults.sql. THIS DELETES all sharing records,
-- renewal dates and every company / office / accommodation / subscription / licence
-- asset. Back up first. Starter-list staff and plant items stay.
-- After this, run the CREATE OR REPLACE FUNCTION statements for _asset_json,
-- _asset_issue, asset_admin_save, asset_admin_action, asset_admin_delete,
-- asset_mine and asset_request from 20261205090000_asset_tracker.sql again.
BEGIN;
DELETE FROM public.assets WHERE class = 'company' OR category IN ('office', 'accommodation', 'subscription', 'licence');
DROP TABLE IF EXISTS public.asset_shares;
ALTER TABLE public.assets DROP COLUMN IF EXISTS seats, DROP COLUMN IF EXISTS renews_on;
ALTER TABLE public.assets DROP CONSTRAINT IF EXISTS assets_class_check;
ALTER TABLE public.assets ADD CONSTRAINT assets_class_check CHECK (class IN ('staff', 'plant'));
ALTER TABLE public.assets DROP CONSTRAINT IF EXISTS assets_category_check;
ALTER TABLE public.assets ADD CONSTRAINT assets_category_check CHECK (category IN
  ('laptop', 'phone', 'sim', 'vehicle', 'tool', 'machine', 'tank', 'forklift', 'safety', 'furniture', 'other'));
COMMIT;
