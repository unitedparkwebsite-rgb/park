-- ==============================================================================
-- UNITED PARK GROUP — PHASE 02.1 SECURITY & RELIABILITY REMEDIATION
-- Migration: 20261206000000_security_and_rls_remediation.sql
-- Status: PREPARED LOCALLY ONLY (Do not apply automatically without review)
-- Description:
--   1. Remove public anon INSERT RLS bypass policies on tables & private storage.
--   2. Fix self-referencing RLS policy on admin_users using public.is_super_admin().
--   3. Align fallback trigger reference numbers to 6 digits (UPG-YYYY-XXXXXX).
--   4. Add idempotency_key and dedupe_hash columns for duplicate request protection.
--   5. Create distributed PostgreSQL rate_limit_buckets & atomic RPC check.
-- ==============================================================================

-- 1. Remove unnecessary public anon INSERT policies that allow bypassing API validation & rate limits
--    (API routes write via SUPABASE_SERVICE_ROLE_KEY, and browser uploads use createSignedUploadUrl tokens.)
do $$
begin
  drop policy if exists "Allow public creation of service requests" on public.service_requests;
  drop policy if exists "Allow public attachment registration" on public.request_attachments;
  drop policy if exists "Allow anon upload to request-attachments" on storage.objects;
end $$;

-- 2. Fix potential RLS self-recursion on public.admin_users by delegating to SECURITY DEFINER helper,
--    align request_status_logs insert policy to managers only (prevent viewer insert),
--    and normalize unquoted search_path across ALL public functions (fixing quoted 'public, pg_temp' literal bug).
alter function public.is_admin() set search_path = public, pg_temp;
alter function public.can_manage_requests() set search_path = public, pg_temp;
alter function public.set_admin_users_updated_at() set search_path = public, pg_temp;

create or replace function public.is_super_admin()
returns boolean
language plpgsql
security definer
stable
set search_path = public, pg_temp
as $$
begin
  return exists (
    select 1 from public.admin_users
    where id = auth.uid()
      and is_active = true
      and role = 'super_admin'
  );
end;
$$;

do $$
begin
  drop policy if exists "Super admins can manage admin_users" on public.admin_users;

  create policy "Super admins can manage admin_users"
  on public.admin_users
  for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

  drop policy if exists "Admins can insert status logs" on public.request_status_logs;
  drop policy if exists "Only managers can insert status logs" on public.request_status_logs;

  create policy "Only managers can insert status logs"
  on public.request_status_logs
  for insert
  to authenticated
  with check (public.can_manage_requests());
end $$;

-- 3. Unify DB trigger fallback reference number format to UPG-YYYY-XXXXXX (6 digits)
create or replace function public.generate_service_request_number()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if new.request_number is null or new.request_number = '' then
    new.request_number := 'UPG-' || to_char(now(), 'YYYY') || '-' || lpad((100000 + (nextval('public.service_request_seq') % 900000))::text, 6, '0');
  end if;
  return new;
end;
$$;

-- 4. Idempotency & Duplicate Request Fingerprinting Columns
alter table public.service_requests
  add column if not exists idempotency_key text,
  add column if not exists dedupe_hash text;

create unique index if not exists idx_service_requests_idempotency_key
  on public.service_requests(idempotency_key)
  where idempotency_key is not null;

create index if not exists idx_service_requests_dedupe_hash_created
  on public.service_requests(dedupe_hash, created_at desc)
  where dedupe_hash is not null;

-- 5. Distributed Serverless Rate Limiting Store & Atomic Sliding/Fixed Window RPC
create table if not exists public.rate_limit_buckets (
  bucket_key text primary key,
  request_count integer not null default 0,
  window_reset_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.rate_limit_buckets enable row level security;

-- Lock down direct access completely (accessible only via service role / SECURITY DEFINER RPC)
revoke all on table public.rate_limit_buckets from public, anon, authenticated;
grant all on table public.rate_limit_buckets to service_role;

create or replace function public.check_and_increment_rate_limit(
  p_key text,
  p_max integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz := now();
  v_reset timestamptz := v_now + make_interval(secs => greatest(1, p_window_seconds));
  v_count integer;
  v_current_reset timestamptz;
begin
  -- Periodic opportunistic cleanup of stale buckets (bounded overhead)
  delete from public.rate_limit_buckets
  where window_reset_at < v_now - interval '1 day';

  insert into public.rate_limit_buckets as b (bucket_key, request_count, window_reset_at, updated_at)
  values (p_key, 1, v_reset, v_now)
  on conflict (bucket_key) do update
    set request_count = case
      when b.window_reset_at <= v_now then 1
      else b.request_count + 1
    end,
    window_reset_at = case
      when b.window_reset_at <= v_now then v_reset
      else b.window_reset_at
    end,
    updated_at = v_now
  returning b.request_count, b.window_reset_at into v_count, v_current_reset;

  if v_count <= p_max then
    return query select true, greatest(0, p_max - v_count), 0;
  else
    return query select false, 0, greatest(1, ceil(extract(epoch from (v_current_reset - v_now)))::integer);
  end if;
end;
$$;

revoke all on function public.check_and_increment_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_and_increment_rate_limit(text, integer, integer) to service_role;

-- Refresh PostgREST schema cache so new columns & RPC become visible immediately
notify pgrst, 'reload schema';
