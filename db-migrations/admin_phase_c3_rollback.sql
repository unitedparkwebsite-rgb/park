begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C3 ROLLBACK
-- File: admin_phase_c3_rollback.sql
-- Status: EMERGENCY ROLLBACK ONLY (DO NOT RUN ON NORMAL SETUP)
-- ==============================================================================

drop policy if exists "project_images_public_read" on storage.objects;

-- Delete bucket only if empty; if objects remain, empty the bucket in Storage UI first
delete from storage.buckets
where id = 'project-images'
  and not exists (
    select 1 from storage.objects where bucket_id = 'project-images'
  );

drop table if exists public.site_projects;

commit;
