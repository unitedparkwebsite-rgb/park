-- ==============================================================================
-- UNITED PARK GROUP — PHASE 4 PART 1
-- Migration: 20261115200000_separate_viewer_rls.sql
-- Description: Split read vs. write RLS policies.
--              Enforces read-only permissions for 'viewer' role directly in PostgreSQL,
--              restricting UPDATE/DELETE to 'admin' and 'super_admin' roles.
-- ==============================================================================

-- 1. Helper function for write permissions (admin / super_admin only)
create or replace function public.can_manage_requests()
returns boolean
language plpgsql
security definer
stable
as $$
begin
  return exists (
    select 1 from public.admin_users
    where id = auth.uid()
      and is_active = true
      and role in ('super_admin', 'admin')
  );
end;
$$
set search_path = 'public, pg_temp';

-- 2. Helper function for destructive permissions (super_admin only)
create or replace function public.is_super_admin()
returns boolean
language plpgsql
security definer
stable
as $$
begin
  return exists (
    select 1 from public.admin_users
    where id = auth.uid()
      and is_active = true
      and role = 'super_admin'
  );
end;
$$
set search_path = 'public, pg_temp';

-- 3. Fine-Grained RLS on public.service_requests
do $$
begin
  -- Drop legacy blanket policy
  drop policy if exists "Admins only have access to service requests" on public.service_requests;
  drop policy if exists "Admins and viewers can select service requests" on public.service_requests;
  drop policy if exists "Only managers can update service requests" on public.service_requests;
  drop policy if exists "Only super admins can delete service requests" on public.service_requests;

  -- Read: All active admins (super_admin, admin, viewer)
  create policy "Admins and viewers can select service requests"
  on public.service_requests
  for select
  to authenticated
  using (public.is_admin());

  -- Update: admin and super_admin only (viewer is strictly forbidden)
  create policy "Only managers can update service requests"
  on public.service_requests
  for update
  to authenticated
  using (public.can_manage_requests())
  with check (public.can_manage_requests());

  -- Delete: super_admin only
  create policy "Only super admins can delete service requests"
  on public.service_requests
  for delete
  to authenticated
  using (public.is_super_admin());
end $$;

-- 4. Fine-Grained RLS on public.request_attachments
do $$
begin
  drop policy if exists "Admins only have access to request attachments" on public.request_attachments;
  drop policy if exists "Admins and viewers can select request attachments" on public.request_attachments;
  drop policy if exists "Only managers can modify request attachments" on public.request_attachments;
  drop policy if exists "Only super admins can delete request attachments" on public.request_attachments;

  create policy "Admins and viewers can select request attachments"
  on public.request_attachments
  for select
  to authenticated
  using (public.is_admin());

  create policy "Only managers can modify request attachments"
  on public.request_attachments
  for update
  to authenticated
  using (public.can_manage_requests())
  with check (public.can_manage_requests());

  create policy "Only super admins can delete request attachments"
  on public.request_attachments
  for delete
  to authenticated
  using (public.is_super_admin());
end $$;

-- 5. Immutable Audit Trail RLS on public.request_status_logs
do $$
begin
  drop policy if exists "Admins can insert status logs" on public.request_status_logs;
  drop policy if exists "Only managers can insert status logs" on public.request_status_logs;

  -- Only managers can insert status logs
  create policy "Only managers can insert status logs"
  on public.request_status_logs
  for insert
  to authenticated
  with check (public.can_manage_requests());
  
  -- Explicitly NO update or delete policy is defined, ensuring status logs are append-only/immutable.
end $$;
