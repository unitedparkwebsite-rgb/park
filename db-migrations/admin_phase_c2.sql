begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C2 (ARTICLES)
-- Migration: admin_phase_c2.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create public.article_categories table for editorial categories.
--   2. Create public.articles table for bilingual (AR/EN) articles with SEO & cover image.
--   3. Add indexes for public listing, category filtering, and admin sorting.
--   4. Enable RLS with zero public policies (service_role-only access).
--   5. Create public-read storage bucket 'article-images' (5MB limit, JPEG/PNG/WebP)
--      with public SELECT policy only (uploads/deletes strictly via service_role).
--   No sample/seed articles are inserted.
-- ==============================================================================

-- 1. Article categories
create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (
    char_length(slug) between 2 and 100
    and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  name_ar text not null check (char_length(btrim(name_ar)) between 1 and 80),
  name_en text not null check (char_length(btrim(name_en)) between 1 and 80),
  created_at timestamptz not null default now()
);

create index if not exists idx_article_categories_name_ar
  on public.article_categories(name_ar asc);

alter table public.article_categories enable row level security;

revoke all on table public.article_categories from public, anon, authenticated;
grant all on table public.article_categories to service_role;

-- 2. Articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (
    char_length(slug) between 2 and 140
    and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  status text not null default 'draft' check (status in ('draft', 'published')),
  category_id uuid null references public.article_categories(id) on delete set null,
  cover_image_url text null check (
    cover_image_url is null
    or (
      char_length(btrim(cover_image_url)) between 1 and 600
      and (cover_image_url ~ '^https://' or cover_image_url ~ '^/')
    )
  ),
  cover_image_alt_ar text not null default '' check (char_length(cover_image_alt_ar) <= 200),
  cover_image_alt_en text not null default '' check (char_length(cover_image_alt_en) <= 200),
  title_ar text not null default '' check (char_length(title_ar) <= 220),
  title_en text not null default '' check (char_length(title_en) <= 220),
  excerpt_ar text not null default '' check (char_length(excerpt_ar) <= 500),
  excerpt_en text not null default '' check (char_length(excerpt_en) <= 500),
  content_ar text not null default '' check (char_length(content_ar) <= 60000),
  content_en text not null default '' check (char_length(content_en) <= 60000),
  seo_description_ar text not null default '' check (char_length(seo_description_ar) <= 320),
  seo_description_en text not null default '' check (char_length(seo_description_en) <= 320),
  published_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_email text null,
  updated_by_email text null,
  constraint articles_at_least_one_title check (
    char_length(btrim(title_ar)) > 0 or char_length(btrim(title_en)) > 0
  )
);

create index if not exists idx_articles_status_published_at
  on public.articles(status, published_at desc nulls last, created_at desc);

create index if not exists idx_articles_category_status
  on public.articles(category_id, status, published_at desc nulls last);

create index if not exists idx_articles_updated_at
  on public.articles(updated_at desc);

alter table public.articles enable row level security;

revoke all on table public.articles from public, anon, authenticated;
grant all on table public.articles to service_role;

-- 3. Public-read / service-write Storage bucket for article images
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'article-images',
  'article-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Allow public READ only on article-images; NO public/anon/authenticated INSERT/UPDATE/DELETE policies
drop policy if exists "article_images_public_read" on storage.objects;
create policy "article_images_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'article-images');

commit;
