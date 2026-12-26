import crypto from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { extractClientIp } from "@/lib/security/rate-limit";
import {
  PageViewPayloadSchema,
  detectDeviceType,
  getRiyadhDateString,
  isBotUserAgent,
  normalizeAnalyticsPath,
  normalizeReferrerDomain,
} from "@/lib/validations/analytics";

export const runtime = "nodejs";

const COLLECTOR_WINDOW_MS = 60_000;
const COLLECTOR_LIMIT_PER_IP = 60;
const MAX_BUCKETS = 2000;

interface CollectorBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, CollectorBucket>();

function allowCollectorIp(ip: string): boolean {
  const now = Date.now();
  if (ipBuckets.size >= MAX_BUCKETS) {
    for (const [key, bucket] of ipBuckets.entries()) {
      if (bucket.resetAt <= now) ipBuckets.delete(key);
    }
    if (ipBuckets.size >= MAX_BUCKETS) {
      const oldest = ipBuckets.keys().next().value;
      if (oldest) ipBuckets.delete(oldest);
    }
  }

  const existing = ipBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    ipBuckets.set(ip, { count: 1, resetAt: now + COLLECTOR_WINDOW_MS });
    return true;
  }

  if (existing.count >= COLLECTOR_LIMIT_PER_IP) {
    return false;
  }

  existing.count += 1;
  return true;
}

function noContent(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}

function getRequestHost(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  if (forwardedHost) return forwardedHost.split(",")[0].trim().toLowerCase();
  const host = req.headers.get("host");
  if (host) return host.trim().toLowerCase();
  return req.nextUrl.host.toLowerCase();
}

function isSameOriginCollectorRequest(req: NextRequest, reqHost: string): boolean {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite.toLowerCase() === "cross-site") {
    return false;
  }

  const origin = req.headers.get("origin");
  if (!origin) return true;

  let originHost = "";
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  if (originHost === reqHost) return true;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      const configuredHost = new URL(siteUrl).host.toLowerCase();
      if (originHost === configuredHost) return true;
      if (originHost.replace(/^www\./, "") === configuredHost.replace(/^www\./, "")) {
        return true;
      }
    } catch {
      // Ignore invalid env URL
    }
  }

  return false;
}

export async function POST(req: NextRequest) {
  const userAgent = req.headers.get("user-agent") ?? "";
  if (isBotUserAgent(userAgent)) {
    return noContent();
  }

  const reqHost = getRequestHost(req);
  if (!isSameOriginCollectorRequest(req, reqHost)) {
    return noContent();
  }

  const ip = extractClientIp(req);
  if (!allowCollectorIp(ip)) {
    return noContent();
  }

  let rawBody: unknown;
  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      rawBody = await req.json();
    } else {
      const text = await req.text();
      if (!text || text.length > 2048) return noContent();
      rawBody = JSON.parse(text);
    }
  } catch {
    return noContent();
  }

  const parsed = PageViewPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return noContent();
  }

  const normalizedPath = normalizeAnalyticsPath(parsed.data.path);
  if (!normalizedPath) {
    return noContent();
  }

  const day = getRiyadhDateString();
  const device = detectDeviceType(userAgent);
  const referrerDomain = normalizeReferrerDomain(parsed.data.referrer, reqHost);

  const salt =
    process.env.UPLOAD_SIGNING_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "upg-analytics-fallback-salt";
  const visitorHash = crypto
    .createHash("sha256")
    .update(`${day}|${salt}|${ip}|${userAgent}`)
    .digest("hex")
    .slice(0, 32);

  after(async () => {
    try {
      const supabase = createAdminServiceClient();
      await supabase.rpc("record_site_pageview", {
        p_day: day,
        p_path: normalizedPath,
        p_locale: parsed.data.locale,
        p_device: device,
        p_referrer_domain: referrerDomain,
        p_visitor_hash: visitorHash,
      });
    } catch {
      // Silently ignore missing schema or transient analytics errors so public traffic is never affected
    }
  });

  return noContent();
}
