import { z } from "zod";

export type AnalyticsDeviceType = "mobile" | "tablet" | "desktop";
export type AnalyticsLocale = "ar" | "en";
export type AnalyticsRangeDays = 7 | 30;

export const INTERNAL_REFERRER_TOKEN = "__internal__";

const PUBLIC_LOCALE_PATH_REGEX = /^\/(ar|en)(\/[a-z0-9\-._~/%]*)?$/i;
const HOSTNAME_REGEX =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export const PageViewPayloadSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine(
      (val) =>
        !val.includes("..") &&
        !/[\x00-\x1f\x7f]/.test(val) &&
        PUBLIC_LOCALE_PATH_REGEX.test(val.split("?")[0].split("#")[0]),
      "Invalid analytics path"
    ),
  locale: z.enum(["ar", "en"]),
  referrer: z.string().max(500).optional(),
});

export type PageViewPayload = z.infer<typeof PageViewPayloadSchema>;

/**
 * Normalizes a public URL pathname for aggregation:
 * - Strips query strings & hashes
 * - Collapses duplicate slashes
 * - Removes trailing slash (except root /ar and /en)
 * - Enforces /ar or /en prefix and rejects traversal / control chars / admin / api
 */
export function normalizeAnalyticsPath(rawPath: string): string | null {
  if (typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim();
  if (!trimmed || /[\x00-\x1f\x7f]/.test(trimmed)) return null;

  const withoutQuery = trimmed.split("?")[0].split("#")[0];
  if (!withoutQuery.startsWith("/") || withoutQuery.includes("..")) return null;

  const collapsed = withoutQuery.replace(/\/{2,}/g, "/");
  let normalized = collapsed;
  if (normalized.length > 3 && normalized.endsWith("/")) {
    normalized = normalized.slice(0, -1);
  }

  // Lowercase leading locale prefix for consistent bucketing
  if (/^\/(AR|EN)(\/|$)/i.test(normalized)) {
    normalized = `/${normalized.slice(1, 3).toLowerCase()}${normalized.slice(3)}`;
  }

  if (normalized.length === 0 || normalized.length > 200) return null;
  if (!PUBLIC_LOCALE_PATH_REGEX.test(normalized)) return null;

  return normalized;
}

const BOT_UA_PATTERN =
  /\b(bot|crawler|spider|slurp|lighthouse|pagespeed|headlesschrome|playwright|puppeteer|bingpreview|yandex|baiduspider|duckduckbot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|uptime|pingdom|vercel-screenshot|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|applebot|gptbot|claudebot|anthropic-ai|ccbot|google-inspectiontool|mediapartners-google|adsbot-google)\b|curl\/|wget\/|python-requests|go-http-client|java\/|okhttp|axios\//i;

export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return true;
  const trimmed = ua.trim();
  if (trimmed.length < 10) return true;
  return BOT_UA_PATTERN.test(trimmed);
}

export function detectDeviceType(
  ua: string | null | undefined
): AnalyticsDeviceType {
  if (!ua) return "desktop";
  if (
    /ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)
  ) {
    return "tablet";
  }
  if (
    /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|iemobile/i.test(
      ua
    )
  ) {
    return "mobile";
  }
  return "desktop";
}

function stripPortAndWww(host: string): string {
  return host
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/^www\./, "");
}

/**
 * Classifies referrer header into:
 * - null: internal SPA transition or same-site navigation (do not double-count as traffic source)
 * - "direct": empty external load
 * - lowercase domain without www. (max 120 chars)
 */
export function normalizeReferrerDomain(
  rawReferrer: string | undefined,
  siteHost?: string | null
): string | null {
  if (rawReferrer === INTERNAL_REFERRER_TOKEN) return null;
  if (!rawReferrer || !rawReferrer.trim()) return "direct";

  let parsed: URL;
  try {
    parsed = new URL(rawReferrer.trim());
  } catch {
    return "direct";
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = stripPortAndWww(parsed.hostname);
  if (!host) return "direct";

  const cleanSiteHost = siteHost ? stripPortAndWww(siteHost) : "";
  if (
    (cleanSiteHost && host === cleanSiteHost) ||
    host === "park.com.sa" ||
    host.endsWith(".park.com.sa") ||
    host === "localhost" ||
    host === "127.0.0.1"
  ) {
    return null;
  }

  if (!HOSTNAME_REGEX.test(host)) return null;
  return host.slice(0, 120);
}

/**
 * Returns YYYY-MM-DD in Asia/Riyadh timezone.
 */
export function getRiyadhDateString(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map((n) => Number.parseInt(n, 10));
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() + deltaDays);
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/**
 * Returns an ordered list of YYYY-MM-DD strings (oldest -> newest) ending on today in Riyadh time.
 */
export function getRiyadhDateRange(
  days: number,
  now: Date = new Date()
): string[] {
  const safeDays = Math.max(1, Math.floor(days));
  const today = getRiyadhDateString(now);
  const out: string[] = [];
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    out.push(shiftIsoDate(today, -i));
  }
  return out;
}

export function getFriendlyPageLabelAr(path: string): string {
  const stripped = path.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
  const localeSuffix = path.startsWith("/en") ? " (EN)" : "";

  const exactMap: Record<string, string> = {
    "/": "الصفحة الرئيسية",
    "/about": "من نحن",
    "/businesses": "قطاعات المجموعة",
    "/businesses/park-pumps": "بارك للمضخات",
    "/businesses/park-contracting": "بارك للمقاولات",
    "/businesses/park-real-estate": "بارك للعقار",
    "/projects": "سجل المشاريع",
    "/partners": "الشركاء والعملاء",
    "/articles": "المقالات",
    "/contact": "تواصل معنا",
    "/request-service": "طلب خدمة",
  };

  if (exactMap[stripped]) {
    return `${exactMap[stripped]}${localeSuffix}`;
  }

  if (stripped.startsWith("/projects/")) {
    return `مشروع${localeSuffix}`;
  }
  if (stripped.startsWith("/articles/")) {
    return `مقال${localeSuffix}`;
  }

  return `${stripped}${localeSuffix}`;
}

export function getFriendlyReferrerLabelAr(domain: string): string {
  const clean = (domain || "").trim().toLowerCase();
  if (!clean || clean === "direct") return "زيارة مباشرة";
  if (clean.startsWith("google.") || clean.includes(".google.")) {
    return "بحث Google";
  }
  if (clean === "bing.com" || clean.endsWith(".bing.com")) {
    return "بحث Bing";
  }
  if (clean === "instagram.com" || clean.endsWith(".instagram.com")) {
    return "إنستغرام";
  }
  if (
    clean === "x.com" ||
    clean === "t.co" ||
    clean === "twitter.com" ||
    clean.endsWith(".twitter.com")
  ) {
    return "منصة X";
  }
  if (clean === "linkedin.com" || clean === "lnkd.in" || clean.endsWith(".linkedin.com")) {
    return "لينكدإن";
  }
  if (clean === "facebook.com" || clean.endsWith(".facebook.com") || clean === "fb.com") {
    return "فيسبوك";
  }
  if (clean === "youtube.com" || clean.endsWith(".youtube.com") || clean === "youtu.be") {
    return "يوتيوب";
  }
  if (clean === "snapchat.com" || clean.endsWith(".snapchat.com")) {
    return "سناب شات";
  }
  if (clean === "tiktok.com" || clean.endsWith(".tiktok.com")) {
    return "تيك توك";
  }
  return clean;
}

export interface AnalyticsDailyRow {
  day: string;
  pageviews: number;
  unique_visitors: number;
  locale_ar?: number;
  locale_en?: number;
  device_mobile?: number;
  device_tablet?: number;
  device_desktop?: number;
}

export interface AnalyticsPageRow {
  day?: string;
  path: string;
  pageviews: number;
}

export interface AnalyticsReferrerRow {
  day?: string;
  referrer_domain: string;
  visits: number;
}

export interface AnalyticsDelta {
  percent: number | null;
  direction: "up" | "down" | "flat" | "none";
}

export interface AnalyticsSeriesPoint {
  day: string;
  pageviews: number;
  uniqueVisitors: number;
}

export interface AnalyticsTopPage {
  path: string;
  labelAr: string;
  pageviews: number;
  sharePercent: number;
}

export interface AnalyticsTopReferrer {
  domain: string;
  labelAr: string;
  visits: number;
  sharePercent: number;
}

export interface DashboardAnalyticsData {
  todayPageviews: number;
  todayUniqueVisitors: number;
  last7Pageviews: number;
  last7UniqueVisitors: number;
  last30Pageviews: number;
  last30UniqueVisitors: number;
  weekDelta: AnalyticsDelta;
  sparkline14: AnalyticsSeriesPoint[];
  topPages: AnalyticsTopPage[];
  fetchedAt: string;
}

export interface DetailedAnalyticsData {
  rangeDays: AnalyticsRangeDays;
  totalPageviews: number;
  totalUniqueVisitors: number;
  todayPageviews: number;
  todayUniqueVisitors: number;
  avgPerDay: number;
  pageviewsDelta: AnalyticsDelta;
  visitorsDelta: AnalyticsDelta;
  dailySeries: AnalyticsSeriesPoint[];
  locales: { ar: number; en: number };
  devices: { mobile: number; tablet: number; desktop: number };
  topPages: AnalyticsTopPage[];
  topReferrers: AnalyticsTopReferrer[];
  fetchedAt: string;
}

function computeDelta(current: number, previous: number): AnalyticsDelta {
  if (previous <= 0) {
    return { percent: null, direction: "none" };
  }
  const raw = Math.round(((current - previous) / previous) * 100);
  if (raw === 0) return { percent: 0, direction: "flat" };
  return { percent: raw, direction: raw > 0 ? "up" : "down" };
}

function aggregateTopPages(
  rows: AnalyticsPageRow[],
  limit: number
): AnalyticsTopPage[] {
  const map = new Map<string, number>();
  let total = 0;
  for (const row of rows) {
    const pv = Math.max(0, Number(row.pageviews) || 0);
    if (pv <= 0 || !row.path) continue;
    map.set(row.path, (map.get(row.path) ?? 0) + pv);
    total += pv;
  }

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([path, pageviews]) => ({
      path,
      labelAr: getFriendlyPageLabelAr(path),
      pageviews,
      sharePercent: total > 0 ? Math.round((pageviews / total) * 100) : 0,
    }));
}

function aggregateTopReferrers(
  rows: AnalyticsReferrerRow[],
  limit: number
): AnalyticsTopReferrer[] {
  const map = new Map<string, number>();
  let total = 0;
  for (const row of rows) {
    const visits = Math.max(0, Number(row.visits) || 0);
    if (visits <= 0 || !row.referrer_domain) continue;
    const key = row.referrer_domain.toLowerCase();
    map.set(key, (map.get(key) ?? 0) + visits);
    total += visits;
  }

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([domain, visits]) => ({
      domain,
      labelAr: getFriendlyReferrerLabelAr(domain),
      visits,
      sharePercent: total > 0 ? Math.round((visits / total) * 100) : 0,
    }));
}

export function buildDashboardAnalyticsSummary(params: {
  dailyRows: AnalyticsDailyRow[];
  pageRows: AnalyticsPageRow[];
  now?: Date;
}): DashboardAnalyticsData {
  const now = params.now ?? new Date();
  const days30 = getRiyadhDateRange(30, now);
  const today = days30[days30.length - 1];
  const last7Set = new Set(days30.slice(-7));
  const prev7Set = new Set(days30.slice(-14, -7));
  const last14Days = days30.slice(-14);

  const byDay = new Map<string, AnalyticsDailyRow>();
  for (const row of params.dailyRows) {
    if (row.day) byDay.set(row.day, row);
  }

  const todayRow = byDay.get(today);
  let last7Pageviews = 0;
  let last7UniqueVisitors = 0;
  let prev7Pageviews = 0;
  let last30Pageviews = 0;
  let last30UniqueVisitors = 0;

  for (const d of days30) {
    const row = byDay.get(d);
    const pv = Math.max(0, Number(row?.pageviews) || 0);
    const uv = Math.max(0, Number(row?.unique_visitors) || 0);
    last30Pageviews += pv;
    last30UniqueVisitors += uv;
    if (last7Set.has(d)) {
      last7Pageviews += pv;
      last7UniqueVisitors += uv;
    } else if (prev7Set.has(d)) {
      prev7Pageviews += pv;
    }
  }

  const sparkline14: AnalyticsSeriesPoint[] = last14Days.map((d) => {
    const row = byDay.get(d);
    return {
      day: d,
      pageviews: Math.max(0, Number(row?.pageviews) || 0),
      uniqueVisitors: Math.max(0, Number(row?.unique_visitors) || 0),
    };
  });

  return {
    todayPageviews: Math.max(0, Number(todayRow?.pageviews) || 0),
    todayUniqueVisitors: Math.max(0, Number(todayRow?.unique_visitors) || 0),
    last7Pageviews,
    last7UniqueVisitors,
    last30Pageviews,
    last30UniqueVisitors,
    weekDelta: computeDelta(last7Pageviews, prev7Pageviews),
    sparkline14,
    topPages: aggregateTopPages(params.pageRows, 5),
    fetchedAt: now.toISOString(),
  };
}

export function buildDetailedAnalytics(params: {
  dailyRows: AnalyticsDailyRow[];
  pageRows: AnalyticsPageRow[];
  referrerRows: AnalyticsReferrerRow[];
  rangeDays: AnalyticsRangeDays;
  now?: Date;
}): DetailedAnalyticsData {
  const now = params.now ?? new Date();
  const rangeDays = params.rangeDays;
  const doubleWindow = getRiyadhDateRange(rangeDays * 2, now);
  const currentDays = doubleWindow.slice(rangeDays);
  const prevDays = doubleWindow.slice(0, rangeDays);
  const today = currentDays[currentDays.length - 1];

  const byDay = new Map<string, AnalyticsDailyRow>();
  for (const row of params.dailyRows) {
    if (row.day) byDay.set(row.day, row);
  }

  let totalPageviews = 0;
  let totalUniqueVisitors = 0;
  let prevPageviews = 0;
  let prevUniqueVisitors = 0;
  const locales = { ar: 0, en: 0 };
  const devices = { mobile: 0, tablet: 0, desktop: 0 };

  const dailySeries: AnalyticsSeriesPoint[] = currentDays.map((d) => {
    const row = byDay.get(d);
    const pv = Math.max(0, Number(row?.pageviews) || 0);
    const uv = Math.max(0, Number(row?.unique_visitors) || 0);
    totalPageviews += pv;
    totalUniqueVisitors += uv;
    locales.ar += Math.max(0, Number(row?.locale_ar) || 0);
    locales.en += Math.max(0, Number(row?.locale_en) || 0);
    devices.mobile += Math.max(0, Number(row?.device_mobile) || 0);
    devices.tablet += Math.max(0, Number(row?.device_tablet) || 0);
    devices.desktop += Math.max(0, Number(row?.device_desktop) || 0);
    return {
      day: d,
      pageviews: pv,
      uniqueVisitors: uv,
    };
  });

  for (const d of prevDays) {
    const row = byDay.get(d);
    prevPageviews += Math.max(0, Number(row?.pageviews) || 0);
    prevUniqueVisitors += Math.max(0, Number(row?.unique_visitors) || 0);
  }

  const todayRow = byDay.get(today);

  return {
    rangeDays,
    totalPageviews,
    totalUniqueVisitors,
    todayPageviews: Math.max(0, Number(todayRow?.pageviews) || 0),
    todayUniqueVisitors: Math.max(0, Number(todayRow?.unique_visitors) || 0),
    avgPerDay: Math.round((totalPageviews / rangeDays) * 10) / 10,
    pageviewsDelta: computeDelta(totalPageviews, prevPageviews),
    visitorsDelta: computeDelta(totalUniqueVisitors, prevUniqueVisitors),
    dailySeries,
    locales,
    devices,
    topPages: aggregateTopPages(params.pageRows, 15),
    topReferrers: aggregateTopReferrers(params.referrerRows, 10),
    fetchedAt: now.toISOString(),
  };
}
