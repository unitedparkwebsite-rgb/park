begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C1 ROLLBACK
-- File: admin_phase_c1_rollback.sql
-- Status: PREPARED FOR MANUAL ROLLBACK ONLY (DO NOT AUTO-APPLY)
-- Description:
--   Reverts tables introduced by admin_phase_c1.sql.
-- ==============================================================================

drop table if exists public.site_social_links;

drop table if exists public.site_contact_settings;

commit;
