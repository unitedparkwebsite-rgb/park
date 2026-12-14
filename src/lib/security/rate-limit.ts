import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

/**
 * Distributed Serverless Rate Limiting
 * -----------------------------------------------------------------------------
 * Note on serverless execution: In-memory Maps are per-instance and reset on
 * cold starts or horizontal scaling across regions/containers on Vercel.
 * This utility enforces rate limits using:
 *   1. Optional Upstash Redis REST (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`)
 *   2. Supabase PostgreSQL atomic bucket RPC (`check_and_increment_rate_limit`)
 *   3. Bounded in-memory sliding window fallback (local dev / offline tests)
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSeconds: number;
  backend: "upstash" | "supabase" | "memory-fallback";
}

interface MemoryBucket {
  timestamps: number[];
  expiresAt: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();
const MAX_MEMORY_KEYS = 2000;
let loggedFallbackNotice = false;

export function parsePositiveIntEnv(
  raw: string | undefined,
  fallback: number,
  min = 1,
  max = 1000
): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

export function getServiceRequestHourlyLimit(): number {
  return parsePositiveIntEnv(
    process.env.RATE_LIMIT_MAX_REQUESTS_PER_HOUR,
    15,
    1,
    500
  );
}

export function getAdminLoginAttemptLimit(): number {
  return parsePositiveIntEnv(
    process.env.ADMIN_LOGIN_MAX_ATTEMPTS_PER_15MIN,
    10,
    3,
    100
  );
}

/**
 * Extracts client IP safely, preferring Vercel's platform-set header over user-controlled headers.
 */
export function extractClientIp(req: NextRequest): string {
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0].trim();

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  return "127.0.0.1";
}

function checkMemoryRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const cutoff = now - windowMs;

  if (memoryBuckets.size >= MAX_MEMORY_KEYS) {
    for (const [k, entry] of memoryBuckets.entries()) {
      if (entry.expiresAt <= now) memoryBuckets.delete(k);
    }
    if (memoryBuckets.size >= MAX_MEMORY_KEYS) {
      const oldestKey = memoryBuckets.keys().next().value;
      if (oldestKey) memoryBuckets.delete(oldestKey);
    }
  }

  const existing = memoryBuckets.get(bucketKey);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      limit,
      retryAfterSeconds,
      backend: "memory-fallback",
    };
  }

  recent.push(now);
  memoryBuckets.set(bucketKey, {
    timestamps: recent,
    expiresAt: now + windowMs,
  });

  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    limit,
    retryAfterSeconds: 0,
    backend: "memory-fallback",
  };
}

async function checkUpstashRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const windowBucket = Math.floor(Date.now() / (windowSeconds * 1000));
    const namespacedKey = `rl:${bucketKey}:${windowBucket}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", namespacedKey],
        ["EXPIRE", namespacedKey, windowSeconds, "NX"],
        ["TTL", namespacedKey],
      ]),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 0);
    const ttl = Math.max(1, Number(data?.[2]?.result ?? windowSeconds));
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      limit,
      retryAfterSeconds: count <= limit ? 0 : ttl,
      backend: "upstash",
    };
  } catch {
    return null;
  }
}

async function checkSupabaseRateLimit(
  supabase: SupabaseClient,
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  try {
    const { data, error } = await supabase.rpc(
      "check_and_increment_rate_limit",
      {
        p_key: bucketKey,
        p_max: limit,
        p_window_seconds: windowSeconds,
      }
    );

    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    if (typeof row?.allowed !== "boolean") return null;

    return {
      allowed: row.allowed,
      remaining: Math.max(0, Number(row.remaining ?? 0)),
      limit,
      retryAfterSeconds: Number(row.retry_after_seconds ?? 0),
      backend: "supabase",
    };
  } catch {
    return null;
  }
}

export async function checkRateLimit(params: {
  scope: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
  supabaseClient?: SupabaseClient | null;
}): Promise<RateLimitResult> {
  const { scope, identifier, limit, windowSeconds, supabaseClient } = params;
  const hashedId = crypto
    .createHash("sha256")
    .update(`${scope}:${identifier}`)
    .digest("hex")
    .slice(0, 32);
  const bucketKey = `${scope}:${hashedId}`;

  const upstashRes = await checkUpstashRateLimit(
    bucketKey,
    limit,
    windowSeconds
  );
  if (upstashRes) return upstashRes;

  if (supabaseClient) {
    const sbRes = await checkSupabaseRateLimit(
      supabaseClient,
      bucketKey,
      limit,
      windowSeconds
    );
    if (sbRes) return sbRes;
  }

  if (!loggedFallbackNotice) {
    loggedFallbackNotice = true;
    console.info(
      "[RateLimit] Distributed store unavailable; using bounded in-memory sliding window fallback."
    );
  }

  return checkMemoryRateLimit(bucketKey, limit, windowSeconds);
}

export async function checkServiceRequestRateLimit(
  req: NextRequest,
  scopeSuffix: "submit" | "upload_intent",
  supabaseClient?: SupabaseClient | null
): Promise<RateLimitResult> {
  return checkRateLimit({
    scope: `service_request_${scopeSuffix}`,
    identifier: extractClientIp(req),
    limit: getServiceRequestHourlyLimit(),
    windowSeconds: 3600,
    supabaseClient,
  });
}

export async function checkAdminLoginRateLimit(
  req: NextRequest,
  email?: string,
  supabaseClient?: SupabaseClient | null
): Promise<RateLimitResult> {
  const ip = extractClientIp(req);
  const identifier = email ? `${ip}:${email.trim().toLowerCase()}` : ip;
  return checkRateLimit({
    scope: "admin_login",
    identifier,
    limit: getAdminLoginAttemptLimit(),
    windowSeconds: 900, // 15 minutes
    supabaseClient,
  });
}

/**
 * Exposed purely for deterministic unit testing in non-production environments.
 */
export function __resetMemoryRateLimitForTests(): void {
  memoryBuckets.clear();
}
