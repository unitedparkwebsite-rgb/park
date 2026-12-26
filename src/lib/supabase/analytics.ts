import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import {
  buildDashboardAnalyticsSummary,
  buildDetailedAnalytics,
  getRiyadhDateRange,
  type AnalyticsDailyRow,
  type AnalyticsPageRow,
  type AnalyticsRangeDays,
  type AnalyticsReferrerRow,
  type DashboardAnalyticsData,
  type DetailedAnalyticsData,
} from "@/lib/validations/analytics";

export const ANALYTICS_MIGRATION_REQUIRED_MESSAGE =
  "هذه الميزة تحتاج تحديث قاعدة البيانات عبر تشغيل ملف db-migrations/admin_phase_analytics.sql في Supabase.";

const ANALYTICS_SCHEMA_MISSING_CODES = new Set([
  "42P01",
  "42703",
  "42883",
  "PGRST202",
  "PGRST204",
  "PGRST205",
]);

export function isAnalyticsSchemaMissingError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const errObj = error as {
    code?: unknown;
    message?: unknown;
    details?: unknown;
    hint?: unknown;
  };

  if (
    typeof errObj.code === "string" &&
    ANALYTICS_SCHEMA_MISSING_CODES.has(errObj.code)
  ) {
    return true;
  }

  const combined = [errObj.message, errObj.details, errObj.hint]
    .filter((part): part is string => typeof part === "string")
    .join(" ")
    .toLowerCase();

  if (!combined) return false;

  const mentionsAnalytics =
    combined.includes("site_analytics_") ||
    combined.includes("record_site_pageview");

  if (!mentionsAnalytics) return false;

  return (
    combined.includes("does not exist") ||
    combined.includes("could not find") ||
    combined.includes("schema cache")
  );
}

export interface DashboardAnalyticsResult {
  data: DashboardAnalyticsData | null;
  migrationRequired: boolean;
  error: boolean;
}

export interface DetailedAnalyticsResult {
  data: DetailedAnalyticsData | null;
  migrationRequired: boolean;
  error: boolean;
  fetchedAt: string;
}

/**
 * Lightweight dashboard summary for /admin/dashboard.
 * Fetches at most 30 days of daily totals and per-page rows in parallel.
 */
export async function getDashboardAnalyticsSummary(): Promise<DashboardAnalyticsResult> {
  const now = new Date();
  const since30 = getRiyadhDateRange(30, now)[0];

  try {
    const supabase = createAdminServiceClient();
    const [dailyRes, pagesRes] = await Promise.all([
      supabase
        .from("site_analytics_daily")
        .select("day, pageviews, unique_visitors")
        .gte("day", since30)
        .order("day", { ascending: true }),
      supabase
        .from("site_analytics_pages_daily")
        .select("path, pageviews")
        .gte("day", since30),
    ]);

    if (dailyRes.error || pagesRes.error) {
      const firstErr = dailyRes.error ?? pagesRes.error;
      if (isAnalyticsSchemaMissingError(firstErr)) {
        return { data: null, migrationRequired: true, error: false };
      }
      console.error("[Analytics] Dashboard summary error:", firstErr);
      return { data: null, migrationRequired: false, error: true };
    }

    const data = buildDashboardAnalyticsSummary({
      dailyRows: (dailyRes.data ?? []) as AnalyticsDailyRow[],
      pageRows: (pagesRes.data ?? []) as AnalyticsPageRow[],
      now,
    });

    return { data, migrationRequired: false, error: false };
  } catch (err) {
    if (isAnalyticsSchemaMissingError(err)) {
      return { data: null, migrationRequired: true, error: false };
    }
    console.error("[Analytics] Dashboard summary exception:", err);
    return { data: null, migrationRequired: false, error: true };
  }
}

/**
 * Detailed report loader for /admin/analytics.
 * Fetches current + previous comparison window for daily aggregates,
 * plus pages and referrer rows for the selected window.
 */
export async function getDetailedAnalytics(
  rangeDays: AnalyticsRangeDays
): Promise<DetailedAnalyticsResult> {
  const now = new Date();
  const doubleSince = getRiyadhDateRange(rangeDays * 2, now)[0];
  const currentSince = getRiyadhDateRange(rangeDays, now)[0];

  try {
    const supabase = createAdminServiceClient();
    const [dailyRes, pagesRes, refRes] = await Promise.all([
      supabase
        .from("site_analytics_daily")
        .select(
          "day, pageviews, unique_visitors, locale_ar, locale_en, device_mobile, device_tablet, device_desktop"
        )
        .gte("day", doubleSince)
        .order("day", { ascending: true }),
      supabase
        .from("site_analytics_pages_daily")
        .select("path, pageviews")
        .gte("day", currentSince),
      supabase
        .from("site_analytics_referrers_daily")
        .select("referrer_domain, visits")
        .gte("day", currentSince),
    ]);

    if (dailyRes.error || pagesRes.error || refRes.error) {
      const firstErr = dailyRes.error ?? pagesRes.error ?? refRes.error;
      if (isAnalyticsSchemaMissingError(firstErr)) {
        return {
          data: null,
          migrationRequired: true,
          error: false,
          fetchedAt: now.toISOString(),
        };
      }
      console.error("[Analytics] Detailed analytics error:", firstErr);
      return {
        data: null,
        migrationRequired: false,
        error: true,
        fetchedAt: now.toISOString(),
      };
    }

    const data = buildDetailedAnalytics({
      dailyRows: (dailyRes.data ?? []) as AnalyticsDailyRow[],
      pageRows: (pagesRes.data ?? []) as AnalyticsPageRow[],
      referrerRows: (refRes.data ?? []) as AnalyticsReferrerRow[],
      rangeDays,
      now,
    });

    return {
      data,
      migrationRequired: false,
      error: false,
      fetchedAt: now.toISOString(),
    };
  } catch (err) {
    if (isAnalyticsSchemaMissingError(err)) {
      return {
        data: null,
        migrationRequired: true,
        error: false,
        fetchedAt: now.toISOString(),
      };
    }
    console.error("[Analytics] Detailed analytics exception:", err);
    return {
      data: null,
      migrationRequired: false,
      error: true,
      fetchedAt: now.toISOString(),
    };
  }
}
