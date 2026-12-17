begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C4 (PARTNERS & CLIENTS MANAGEMENT)
-- Migration: admin_phase_c4.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create public.site_partners table storing ONLY:
--      - 'override': edited full copy of a base partner/entity from src/data/company.ts
--      - 'hidden':   hides a base partner/entity from public views without touching source code
--      - 'custom':   newly created partners/entities added from the Admin Portal
--      Groups: 'manufacturer', 'client', 'government', 'consultant', 'contractor'.
--   2. Enable RLS with zero public policies (service_role-only access).
--   3. Create public-read storage bucket 'partner-images' (5MB limit, JPEG/PNG/WebP)
--      with public SELECT policy only (uploads/deletes strictly via service_role).
--   No sample/seed partners or clients are inserted.
-- ==============================================================================

create table if not exists public.site_partners (
  id uuid primary key default gen_random_uuid(),
  partner_key text unique not null check (
    char_length(partner_key) between 2 and 120
    and partner_key ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  group_type text not null check (
    group_type in ('manufacturer', 'client', 'government', 'consultant', 'contractor')
  ),
  record_type text not null check (
    record_type in ('override', 'hidden', 'custom')
  ),
  entity_data jsonb null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by_email text null check (
    updated_by_email is null or char_length(updated_by_email) <= 160
  ),
  constraint site_partners_data_required check (
    record_type = 'hidden'
    or (entity_data is not null and jsonb_typeof(entity_data) = 'object')
  )
);

create index if not exists idx_site_partners_group_record_created
  on public.site_partners(group_type, record_type, created_at asc);

create index if not exists idx_site_partners_updated_at
  on public.site_partners(updated_at desc);

alter table public.site_partners enable row level security;

revoke all on table public.site_partners from public, anon, authenticated;
grant all on table public.site_partners to service_role;

-- Public-read / service-write Storage bucket for uploaded partner & client logos
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'partner-images',
  'partner-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "partner_images_public_read" on storage.objects;
create policy "partner_images_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'partner-images');

commit;
