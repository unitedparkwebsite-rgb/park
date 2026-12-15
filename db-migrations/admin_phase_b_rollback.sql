-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE B ROLLBACK
-- Migration Rollback: admin_phase_b_rollback.sql
-- Status: PREPARED FOR MANUAL ROLLBACK ONLY (DO NOT AUTO-APPLY)
-- Description:
--   Reverts all schema changes introduced by admin_phase_b.sql.
-- ==============================================================================

drop table if exists public.admin_audit_log;

drop table if exists public.request_internal_notes;

drop index if exists public.idx_service_requests_active_created_at;

drop index if exists public.idx_service_requests_archived_at;

alter table public.service_requests
  drop column if exists archived_at;
