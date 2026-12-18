begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C5 ROLLBACK
-- File: admin_phase_c5_rollback.sql
-- Status: EMERGENCY ROLLBACK ONLY (DO NOT RUN ON NORMAL SETUP)
-- ==============================================================================

drop table if exists public.site_texts;

commit;
