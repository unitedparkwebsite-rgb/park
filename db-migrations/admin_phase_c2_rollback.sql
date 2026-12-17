begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C2 ROLLBACK
-- File: admin_phase_c2_rollback.sql
-- Status: EMERGENCY ROLLBACK ONLY (DO NOT RUN ON NORMAL SETUP)
-- ==============================================================================

drop policy if exists "article_images_public_read" on storage.objects;

-- Delete bucket only if empty; if objects remain, empty the bucket in Storage UI first
delete from storage.buckets
where id = 'article-images'
  and not exists (
    select 1 from storage.objects where bucket_id = 'article-images'
  );

drop table if exists public.articles;
drop table if exists public.article_categories;

commit;
