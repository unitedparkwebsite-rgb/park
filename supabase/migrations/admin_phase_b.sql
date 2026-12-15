begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE B
-- Migration: admin_phase_b.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Add nullable archived_at column and supporting indexes to public.service_requests.
--   2. Create public.request_internal_notes (FK uuid -> service_requests.id ON DELETE CASCADE,
--      body CHECK <= 2000 chars) with RLS enabled and service_role-only access.
--   3. Create public.admin_audit_log (optional FK -> service_requests.id ON DELETE SET NULL,
--      immutable request_ref text) with RLS enabled and service_role-only access.
--   All statements are strictly additive and idempotent (IF NOT EXISTS).
-- ==============================================================================

-- 1. Archive support on public.service_requests
alter table public.service_requests
  add column if not exists archived_at timestamptz null;

create index if not exists idx_service_requests_archived_at
  on public.service_requests(archived_at);

create index if not exists idx_service_requests_active_created_at
  on public.service_requests(created_at desc)
  where archived_at is null;

-- 2. Internal admin-only notes table
create table if not exists public.request_internal_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  author_email text not null,
  body text not null check (char_length(btrim(body)) >= 1 and char_length(body) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists idx_request_internal_notes_request_id_created
  on public.request_internal_notes(request_id, created_at desc);

alter table public.request_internal_notes enable row level security;

revoke all on table public.request_internal_notes from public, anon, authenticated;
grant all on table public.request_internal_notes to service_role;

-- 3. Admin audit log table (retains request_ref after permanent deletion)
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null check (actor_role in ('super_admin', 'admin', 'viewer')),
  action text not null check (char_length(btrim(action)) >= 1 and char_length(action) <= 100),
  request_id uuid null references public.service_requests(id) on delete set null,
  request_ref text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_log_created_at
  on public.admin_audit_log(created_at desc);

create index if not exists idx_admin_audit_log_request_id
  on public.admin_audit_log(request_id)
  where request_id is not null;

create index if not exists idx_admin_audit_log_request_ref
  on public.admin_audit_log(request_ref);

alter table public.admin_audit_log enable row level security;

revoke all on table public.admin_audit_log from public, anon, authenticated;
grant all on table public.admin_audit_log to service_role;

commit;
