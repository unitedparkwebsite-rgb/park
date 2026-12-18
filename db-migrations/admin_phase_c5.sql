begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE C5 (EDITABLE PAGE TEXTS)
-- Migration: admin_phase_c5.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create public.site_texts storing ONLY texts edited from Admin Portal.
--      Absence of a row means the hardcoded default in code is used.
--      Null value_ar or value_en means that locale falls back to its default.
--   2. Enable RLS with zero public policies (service_role-only access).
--   No seed rows are inserted.
-- ==============================================================================

create table if not exists public.site_texts (
  key text primary key check (
    char_length(key) between 3 and 80
    and key ~ '^[a-z0-9]+(?:[._][a-z0-9]+)*$'
  ),
  value_ar text null check (
    value_ar is null
    or (char_length(btrim(value_ar)) >= 1 and char_length(value_ar) <= 1000)
  ),
  value_en text null check (
    value_en is null
    or (char_length(btrim(value_en)) >= 1 and char_length(value_en) <= 1000)
  ),
  updated_at timestamptz not null default now(),
  updated_by_email text null check (
    updated_by_email is null or char_length(updated_by_email) <= 160
  ),
  constraint site_texts_at_least_one_locale check (
    value_ar is not null or value_en is not null
  )
);

create index if not exists idx_site_texts_updated_at
  on public.site_texts(updated_at desc);

alter table public.site_texts enable row level security;

revoke all on table public.site_texts from public, anon, authenticated;
grant all on table public.site_texts to service_role;

commit;
