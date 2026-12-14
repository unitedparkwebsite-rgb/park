/**
 * Resolves the active deployment base URL without touching legacy park.com.sa DNS.
 * Priority:
 *   1. Explicit NEXT_PUBLIC_SITE_URL / SITE_URL
 *   2. Vercel runtime system domains (VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL)
 *   3. Temporary pre-migration Vercel deployment origin
 */
export const TEMPORARY_VERCEL_SITE_URL = "https://united-park-group.vercel.app";

export function resolveSiteBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed candidate and fall through
    }
  }

  return TEMPORARY_VERCEL_SITE_URL;
}
