begin;

-- ==============================================================================
-- UNITED PARK GROUP — ADMIN PORTAL PHASE E1 (BUILT-IN VISITOR ANALYTICS)
-- Migration: admin_phase_analytics.sql
-- Status: PREPARED FOR MANUAL REVIEW & EXECUTION (DO NOT AUTO-APPLY)
-- Description:
--   1. Create privacy-friendly daily aggregated analytics tables (no raw IPs,
--      no cookies, no personal data stored):
--        - public.site_analytics_daily
--        - public.site_analytics_pages_daily
--        - public.site_analytics_referrers_daily
--        - public.site_analytics_visitors_daily (daily salted hashes only; pruned >45 days)
--   2. Enable RLS with zero public policies (service_role-only access).
--   3. Create atomic RPC public.record_site_pageview(...) for fast single round-trip writes.
-- ==============================================================================

create table if not exists public.site_analytics_daily (
  day date primary key,
  pageviews integer not null default 0 check (pageviews >= 0),
  unique_visitors integer not null default 0 check (unique_visitors >= 0),
  locale_ar integer not null default 0 check (locale_ar >= 0),
  locale_en integer not null default 0 check (locale_en >= 0),
  device_mobile integer not null default 0 check (device_mobile >= 0),
  device_tablet integer not null default 0 check (device_tablet >= 0),
  device_desktop integer not null default 0 check (device_desktop >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_analytics_pages_daily (
  day date not null,
  path text not null check (
    char_length(path) between 1 and 200
    and path ~ '^/'
  ),
  pageviews integer not null default 0 check (pageviews >= 0),
  primary key (day, path)
);

create table if not exists public.site_analytics_referrers_daily (
  day date not null,
  referrer_domain text not null check (
    char_length(referrer_domain) between 1 and 120
  ),
  visits integer not null default 0 check (visits >= 0),
  primary key (day, referrer_domain)
);

create table if not exists public.site_analytics_visitors_daily (
  day date not null,
  visitor_hash text not null check (
    char_length(visitor_hash) between 16 and 64
  ),
  primary key (day, visitor_hash)
);

alter table public.site_analytics_daily enable row level security;
alter table public.site_analytics_pages_daily enable row level security;
alter table public.site_analytics_referrers_daily enable row level security;
alter table public.site_analytics_visitors_daily enable row level security;

revoke all on table public.site_analytics_daily from public, anon, authenticated;
grant all on table public.site_analytics_daily to service_role;

revoke all on table public.site_analytics_pages_daily from public, anon, authenticated;
grant all on table public.site_analytics_pages_daily to service_role;

revoke all on table public.site_analytics_referrers_daily from public, anon, authenticated;
grant all on table public.site_analytics_referrers_daily to service_role;

revoke all on table public.site_analytics_visitors_daily from public, anon, authenticated;
grant all on table public.site_analytics_visitors_daily to service_role;

create or replace function public.record_site_pageview(
  p_day date,
  p_path text,
  p_locale text,
  p_device text,
  p_referrer_domain text,
  p_visitor_hash text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_inserted integer := 0;
  v_is_ar integer := case when p_locale = 'ar' then 1 else 0 end;
  v_is_en integer := case when p_locale = 'en' then 1 else 0 end;
  v_is_mobile integer := case when p_device = 'mobile' then 1 else 0 end;
  v_is_tablet integer := case when p_device = 'tablet' then 1 else 0 end;
  v_is_desktop integer := case when p_device = 'desktop' then 1 else 0 end;
  v_clean_ref text := nullif(btrim(coalesce(p_referrer_domain, '')), '');
begin
  -- Track unique visitor once per day (privacy-preserving daily salted hash)
  insert into public.site_analytics_visitors_daily (day, visitor_hash)
  values (p_day, p_visitor_hash)
  on conflict (day, visitor_hash) do nothing;

  get diagnostics v_inserted = row_count;

  -- Aggregate daily counters atomically
  insert into public.site_analytics_daily as d (
    day,
    pageviews,
    unique_visitors,
    locale_ar,
    locale_en,
    device_mobile,
    device_tablet,
    device_desktop,
    updated_at
  )
  values (
    p_day,
    1,
    case when v_inserted > 0 then 1 else 0 end,
    v_is_ar,
    v_is_en,
    v_is_mobile,
    v_is_tablet,
    v_is_desktop,
    now()
  )
  on conflict (day) do update
    set pageviews = d.pageviews + 1,
        unique_visitors = d.unique_visitors + case when v_inserted > 0 then 1 else 0 end,
        locale_ar = d.locale_ar + v_is_ar,
        locale_en = d.locale_en + v_is_en,
        device_mobile = d.device_mobile + v_is_mobile,
        device_tablet = d.device_tablet + v_is_tablet,
        device_desktop = d.device_desktop + v_is_desktop,
        updated_at = now();

  -- Aggregate per-page view count
  insert into public.site_analytics_pages_daily as p (day, path, pageviews)
  values (p_day, p_path, 1)
  on conflict (day, path) do update
    set pageviews = p.pageviews + 1;

  -- Aggregate external referrer / direct source (skip internal SPA navigations where null)
  if v_clean_ref is not null then
    insert into public.site_analytics_referrers_daily as r (day, referrer_domain, visits)
    values (p_day, left(lower(v_clean_ref), 120), 1)
    on conflict (day, referrer_domain) do update
      set visits = r.visits + 1;
  end if;

  -- Opportunistic bounded cleanup of daily visitor hashes older than 45 days
  if v_inserted > 0 and random() < 0.02 then
    delete from public.site_analytics_visitors_daily
    where day < (p_day - 45);
  end if;
end;
$$;

revoke all on function public.record_site_pageview(date, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_site_pageview(date, text, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

commit;
