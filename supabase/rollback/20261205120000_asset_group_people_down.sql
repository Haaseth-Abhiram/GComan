-- Undo 20261205120000_asset_group_people.sql. No data is deleted; items that
-- became shared stay shared.
DROP FUNCTION IF EXISTS public.asset_admin_people(uuid, text, uuid[], text, text);
