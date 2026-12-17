begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C1
-- Migration: admin_phase_c1.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create singleton public.site_contact_settings table for official contact info.
--   2. Create public.site_social_links table for ordered official social channels.
--   3. Enable RLS with zero public policies (service_role-only access).
--   All statements are strictly additive and idempotent (IF NOT EXISTS).
-- ==============================================================================

-- 1. Contact settings (singleton row id = 'default')
create table if not exists public.site_contact_settings (
  id text primary key default 'default' check (id = 'default'),
  unified_phone text not null check (char_length(btrim(unified_phone)) between 4 and 30),
  phone text not null check (char_length(btrim(phone)) between 6 and 30),
  fax text not null default '' check (char_length(fax) <= 30),
  email text not null check (char_length(btrim(email)) between 5 and 120),
  website text not null check (char_length(btrim(website)) between 10 and 200 and website ~ '^https://'),
  address_ar text not null check (char_length(btrim(address_ar)) between 5 and 400),
  address_en text not null check (char_length(btrim(address_en)) between 5 and 400),
  riyadh_address_ar text not null check (char_length(btrim(riyadh_address_ar)) between 5 and 400),
  riyadh_address_en text not null check (char_length(btrim(riyadh_address_en)) between 5 and 400),
  workshops_ar text not null check (char_length(btrim(workshops_ar)) between 5 and 300),
  workshops_en text not null check (char_length(btrim(workshops_en)) between 5 and 300),
  updated_at timestamptz not null default now(),
  updated_by_email text null
);

alter table public.site_contact_settings enable row level security;

revoke all on table public.site_contact_settings from public, anon, authenticated;
grant all on table public.site_contact_settings to service_role;

-- 2. Social media links
create table if not exists public.site_social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (
    platform in (
      'instagram',
      'facebook',
      'x',
      'snapchat',
      'threads',
      'tiktok',
      'youtube',
      'linkedin',
      'whatsapp'
    )
  ),
  label_ar text not null check (char_length(btrim(label_ar)) between 1 and 80),
  label_en text not null check (char_length(btrim(label_en)) between 1 and 80),
  handle text not null default '' check (char_length(handle) <= 120),
  url text not null check (char_length(btrim(url)) between 12 and 500 and url ~ '^https://'),
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_site_social_links_active_order
  on public.site_social_links(is_active, sort_order asc, created_at asc);

alter table public.site_social_links enable row level security;

revoke all on table public.site_social_links from public, anon, authenticated;
grant all on table public.site_social_links to service_role;

commit;
