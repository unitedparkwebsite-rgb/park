begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE E1 ROLLBACK (VISITOR ANALYTICS)
-- Migration: admin_phase_analytics_rollback.sql
-- Status: PREPARED FOR MANUAL EXECUTION ONLY IF ROLLBACK IS NEEDED
-- ==============================================================================

drop function if exists public.record_site_pageview(date, text, text, text, text, text);
drop table if exists public.site_analytics_visitors_daily;
drop table if exists public.site_analytics_referrers_daily;
drop table if exists public.site_analytics_pages_daily;
drop table if exists public.site_analytics_daily;

notify pgrst, 'reload schema';

commit;
