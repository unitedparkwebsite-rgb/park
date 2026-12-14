-- ==============================================================================
-- UNITED PARK GROUP — PHASE 3 PART 2
-- Migration: 20261115100000_create_admin_and_audit.sql
-- Description: Admin users table, strict role verification function (is_admin),
--              audit logging for status updates, and hardened RLS policies.
-- ==============================================================================

-- 1. Create Admin Users Table
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'viewer')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatic Updated At Trigger Function for admin_users
create or replace function public.set_admin_users_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = 'public, pg_temp'
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trigger_admin_users_updated_at') then
    create trigger trigger_admin_users_updated_at
    before update on public.admin_users
    for each row execute function public.set_admin_users_updated_at();
  end if;
end $$;

-- 2. Strict Admin Role Verification Function (Security Definer)
create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
stable
set search_path = 'public, pg_temp'
as $$
begin
  return exists (
    select 1 from public.admin_users
    where id = auth.uid()
      and is_active = true
  );
end;
$$;

-- 3. Audit Trail Table for Status Updates
create table if not exists public.request_status_logs (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  previous_status text not null,
  new_status text not null,
  changed_by uuid references auth.users(id) on delete set null,
  changed_by_email text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_request_status_logs_request_id on public.request_status_logs(request_id);
create index if not exists idx_request_status_logs_created_at on public.request_status_logs(created_at desc);

-- 4. Harden Row Level Security (RLS) on Admin Tables
alter table public.admin_users enable row level security;
alter table public.request_status_logs enable row level security;

-- Admin Users Policies
do $$
begin
  drop policy if exists "Admins can view admin_users" on public.admin_users;
  create policy "Admins can view admin_users"
  on public.admin_users
  for select
  to authenticated
  using (public.is_admin());

  drop policy if exists "Super admins can manage admin_users" on public.admin_users;
  create policy "Super admins can manage admin_users"
  on public.admin_users
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where id = auth.uid()
        and role = 'super_admin'
        and is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where id = auth.uid()
        and role = 'super_admin'
        and is_active = true
    )
  );
end $$;

-- Status Logs Policies
do $$
begin
  drop policy if exists "Admins can view status logs" on public.request_status_logs;
  create policy "Admins can view status logs"
  on public.request_status_logs
  for select
  to authenticated
  using (public.is_admin());

  drop policy if exists "Admins can insert status logs" on public.request_status_logs;
  create policy "Admins can insert status logs"
  on public.request_status_logs
  for insert
  to authenticated
  with check (public.is_admin());
end $$;

-- 5. Upgrade Service Requests RLS from broad authenticated to strict public.is_admin()
do $$
begin
  drop policy if exists "Admins have full access to service requests" on public.service_requests;
  drop policy if exists "Admins only have access to service requests" on public.service_requests;

  create policy "Admins only have access to service requests"
  on public.service_requests
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
end $$;

-- 6. Upgrade Request Attachments RLS
do $$
begin
  drop policy if exists "Admins have full access to request attachments" on public.request_attachments;
  drop policy if exists "Admins only have access to request attachments" on public.request_attachments;

  create policy "Admins only have access to request attachments"
  on public.request_attachments
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
end $$;

-- 7. Upgrade Storage Objects RLS for request-attachments bucket
do $$
begin
  drop policy if exists "Admins have full access to request-attachments objects" on storage.objects;
  drop policy if exists "Admins only access to request-attachments objects" on storage.objects;

  create policy "Admins only access to request-attachments objects"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'request-attachments' and public.is_admin());
end $$;
