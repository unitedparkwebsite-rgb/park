begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C3 (PROJECTS MANAGEMENT)
-- Migration: admin_phase_c3.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create public.site_projects table storing ONLY:
--      - 'override': edited full copy of a base project from src/data/projects.ts
--      - 'hidden':   hides a base project from public views without touching source code
--      - 'custom':   newly created projects added from the Admin Portal
--   2. Enable RLS with zero public policies (service_role-only access).
--   3. Create public-read storage bucket 'project-images' (5MB limit, JPEG/PNG/WebP)
--      with public SELECT policy only (uploads/deletes strictly via service_role).
--   No sample/seed projects are inserted.
-- ==============================================================================

create table if not exists public.site_projects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (
    char_length(code) between 4 and 32
    and code ~ '^PRJ-[0-9]{2,4}$'
  ),
  slug text unique not null check (
    char_length(slug) between 2 and 160
    and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  record_type text not null check (
    record_type in ('override', 'hidden', 'custom')
  ),
  project_data jsonb null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by_email text null check (
    updated_by_email is null or char_length(updated_by_email) <= 160
  ),
  constraint site_projects_data_required check (
    record_type = 'hidden'
    or (project_data is not null and jsonb_typeof(project_data) = 'object')
  )
);

create index if not exists idx_site_projects_record_type
  on public.site_projects(record_type);

create index if not exists idx_site_projects_updated_at
  on public.site_projects(updated_at desc);

alter table public.site_projects enable row level security;

revoke all on table public.site_projects from public, anon, authenticated;
grant all on table public.site_projects to service_role;

-- Public-read / service-write Storage bucket for uploaded project images
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'project-images',
  'project-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "project_images_public_read" on storage.objects;
create policy "project_images_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'project-images');

commit;
