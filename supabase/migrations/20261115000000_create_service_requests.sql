-- ==============================================================================
-- UNITED PARK GROUP — PHASE 3 PART 1
-- Migration: 20261115000000_create_service_requests.sql
-- Description: Service request intake ledger, automatic reference number generator,
--              attachments tracking, and private storage bucket policies with strict RLS.
-- ==============================================================================

-- 1. Create Sequence for Service Request Reference Numbers
create sequence if not exists public.service_request_seq start with 1001;

-- 2. Create Service Requests Table
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  customer_name text not null,
  company_name text,
  email text not null,
  phone text not null,
  service_category text not null check (service_category in ('park-pumps', 'park-contracting', 'park-real-estate')),
  city text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'completed')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  client_ip text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Automatic Request Number Generation Trigger Function
create or replace function public.generate_service_request_number()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if new.request_number is null or new.request_number = '' then
    new.request_number := 'UPG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.service_request_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trigger_generate_service_request_number') then
    create trigger trigger_generate_service_request_number
    before insert on public.service_requests
    for each row execute function public.generate_service_request_number();
  end if;
end $$;

-- 4. Automatic Updated At Trigger Function
create or replace function public.set_service_requests_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trigger_service_requests_updated_at') then
    create trigger trigger_service_requests_updated_at
    before update on public.service_requests
    for each row execute function public.set_service_requests_updated_at();
  end if;
end $$;

-- 5. Attachments Table
create table if not exists public.request_attachments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  storage_path text not null,
  original_file_name text not null,
  file_size_bytes bigint not null,
  mime_type text not null,
  created_at timestamptz not null default now()
);

-- 6. High-Performance Indexes
create index if not exists idx_service_requests_created_at on public.service_requests(created_at desc);
create index if not exists idx_service_requests_status on public.service_requests(status);
create index if not exists idx_service_requests_category on public.service_requests(service_category);
create index if not exists idx_service_requests_request_number on public.service_requests(request_number);
create index if not exists idx_service_requests_email on public.service_requests(email);
create index if not exists idx_request_attachments_request_id on public.request_attachments(request_id);

-- 7. Row Level Security (RLS)
alter table public.service_requests enable row level security;
alter table public.request_attachments enable row level security;

do $$
begin
  -- Service Requests RLS
  if not exists (select 1 from pg_policies where tablename = 'service_requests' and policyname = 'Allow public creation of service requests') then
    create policy "Allow public creation of service requests"
    on public.service_requests
    for insert
    to anon
    with check (status = 'new');
  end if;

  if not exists (select 1 from pg_policies where tablename = 'service_requests' and policyname = 'Admins have full access to service requests') then
    create policy "Admins have full access to service requests"
    on public.service_requests
    for all
    to authenticated
    using (true)
    with check (true);
  end if;

  -- Request Attachments RLS
  if not exists (select 1 from pg_policies where tablename = 'request_attachments' and policyname = 'Allow public attachment registration') then
    create policy "Allow public attachment registration"
    on public.request_attachments
    for insert
    to anon
    with check (true);
  end if;

  if not exists (select 1 from pg_policies where tablename = 'request_attachments' and policyname = 'Admins have full access to request attachments') then
    create policy "Admins have full access to request attachments"
    on public.request_attachments
    for all
    to authenticated
    using (true)
    with check (true);
  end if;
end $$;

-- 8. Storage Bucket for Private Attachments
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'request-attachments',
  'request-attachments',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png'];

-- Storage RLS Policies
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Allow anon upload to request-attachments') then
    create policy "Allow anon upload to request-attachments"
    on storage.objects
    for insert
    to anon
    with check (bucket_id = 'request-attachments');
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admins have full access to request-attachments objects') then
    create policy "Admins have full access to request-attachments objects"
    on storage.objects
    for all
    to authenticated
    using (bucket_id = 'request-attachments')
    with check (bucket_id = 'request-attachments');
  end if;
end $$;
