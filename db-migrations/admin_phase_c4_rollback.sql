begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C4 ROLLBACK
-- File: admin_phase_c4_rollback.sql
-- Status: EMERGENCY ROLLBACK ONLY (DO NOT RUN ON NORMAL SETUP)
-- ==============================================================================

drop policy if exists "partner_images_public_read" on storage.objects;

-- Delete bucket only if empty; if objects remain, empty the bucket in Storage UI first
delete from storage.buckets
where id = 'partner-images'
  and not exists (
    select 1 from storage.objects where bucket_id = 'partner-images'
  );

drop table if exists public.site_partners;

commit;
