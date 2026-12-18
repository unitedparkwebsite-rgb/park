import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";
import {
  SITE_TEXT_DEFINITION_MAP,
  SITE_TEXT_REGISTRY,
  getDefaultSiteTextsMap,
  mergeSiteTextsWithDbRows,
  type AdminSiteTextItem,
  type ResolvedSiteTextsMap,
  type SiteTextDbRow,
} from "@/lib/validations/site-texts";

export const SITE_TEXTS_CACHE_TAG = "public-site-texts";

export function isSiteTextsSchemaMissingError(error: unknown): boolean {
  if (isSchemaMissingError(error)) return true;
  if (!error || typeof error !== "object") return false;
  const errObj = error as {
    message?: unknown;
    details?: unknown;
    hint?: unknown;
  };
  const combined = [errObj.message, errObj.details, errObj.hint]
    .filter((part): part is string => typeof part === "string")
    .join(" ")
    .toLowerCase();

  if (!combined) return false;
  return (
    combined.includes("site_texts") &&
    (combined.includes("does not exist") ||
      combined.includes("could not find") ||
      combined.includes("schema cache"))
  );
}

function mapDbRows(data: unknown): SiteTextDbRow[] {
  if (!Array.isArray(data)) return [];
  const out: SiteTextDbRow[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const key = typeof r.key === "string" ? r.key : "";
    if (!key) continue;
    out.push({
      key,
      value_ar: typeof r.value_ar === "string" ? r.value_ar : null,
      value_en: typeof r.value_en === "string" ? r.value_en : null,
      updated_at: typeof r.updated_at === "string" ? r.updated_at : "",
      updated_by_email:
        typeof r.updated_by_email === "string" ? r.updated_by_email : null,
    });
  }
  return out;
}

async function fetchSiteTextsUncached(): Promise<ResolvedSiteTextsMap> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return getDefaultSiteTextsMap();
  }

  try {
    const adminService = createAdminServiceClient();
    const { data, error } = await adminService
      .from("site_texts")
      .select("key, value_ar, value_en, updated_at, updated_by_email");

    if (error) {
      if (!isSiteTextsSchemaMissingError(error)) {
        console.warn("[PublicSiteTexts Fallback]:", error);
      }
      return getDefaultSiteTextsMap();
    }

    const dbRows = mapDbRows(data);
    if (dbRows.length === 0) {
      return getDefaultSiteTextsMap();
    }

    return mergeSiteTextsWithDbRows(dbRows).resolved;
  } catch (err) {
    if (!isSiteTextsSchemaMissingError(err)) {
      console.warn("[PublicSiteTexts Exception]:", err);
    }
    return getDefaultSiteTextsMap();
  }
}

const getCachedSiteTexts = unstable_cache(
  fetchSiteTextsUncached,
  ["public-site-texts-v1"],
  {
    tags: [SITE_TEXTS_CACHE_TAG],
    revalidate: 300,
  }
);

/**
 * Single server-side reader for all editable public texts.
 * Falls back cleanly to exact hardcoded defaults whenever env vars, table, or DB reads fail.
 */
export async function getSiteTexts(): Promise<ResolvedSiteTextsMap> {
  try {
    return await getCachedSiteTexts();
  } catch {
    return getDefaultSiteTextsMap();
  }
}

export interface AdminSiteTextsState {
  items: AdminSiteTextItem[];
  supported: boolean;
  totalCount: number;
  customizedCount: number;
  latestUpdatedAt: string | null;
}

export async function getAdminSiteTextsState(): Promise<AdminSiteTextsState> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const fallback = mergeSiteTextsWithDbRows([]);
    return {
      items: fallback.adminItems,
      supported: false,
      totalCount: fallback.adminItems.length,
      customizedCount: 0,
      latestUpdatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_texts")
    .select("key, value_ar, value_en, updated_at, updated_by_email")
    .order("updated_at", { ascending: false });

  const supported = !error || !isSiteTextsSchemaMissingError(error);
  const dbRows = supported && !error ? mapDbRows(data) : [];
  const merged = mergeSiteTextsWithDbRows(dbRows);

  let customizedCount = 0;
  let latestUpdatedAt: string | null = null;
  for (const item of merged.adminItems) {
    if (item.isModified) customizedCount++;
    if (
      item.updatedAt &&
      (!latestUpdatedAt || item.updatedAt > latestUpdatedAt)
    ) {
      latestUpdatedAt = item.updatedAt;
    }
  }

  return {
    items: merged.adminItems,
    supported,
    totalCount: merged.adminItems.length,
    customizedCount,
    latestUpdatedAt,
  };
}

export async function getAdminSiteTextsSummary(): Promise<{
  supported: boolean;
  totalCount: number;
  customizedCount: number;
  latestUpdatedAt: string | null;
}> {
  const totalCount = SITE_TEXT_REGISTRY.length;
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      supported: false,
      totalCount,
      customizedCount: 0,
      latestUpdatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_texts")
    .select("key, updated_at")
    .order("updated_at", { ascending: false });

  const supported = !error || !isSiteTextsSchemaMissingError(error);
  if (!supported || error || !Array.isArray(data)) {
    return {
      supported,
      totalCount,
      customizedCount: 0,
      latestUpdatedAt: null,
    };
  }

  const seenKeys = new Set<string>();
  let latestUpdatedAt: string | null = null;
  for (const row of data as Array<{ key?: unknown; updated_at?: unknown }>) {
    if (typeof row.key !== "string" || !SITE_TEXT_DEFINITION_MAP.has(row.key)) {
      continue;
    }
    seenKeys.add(row.key);
    if (
      typeof row.updated_at === "string" &&
      row.updated_at &&
      (!latestUpdatedAt || row.updated_at > latestUpdatedAt)
    ) {
      latestUpdatedAt = row.updated_at;
    }
  }

  return {
    supported: true,
    totalCount,
    customizedCount: seenKeys.size,
    latestUpdatedAt,
  };
}

/**
 * Purges cached site texts tag and revalidates all public routes rendering editable texts.
 */
export function revalidateSiteTextsCache(): void {
  try {
    revalidateTag(SITE_TEXTS_CACHE_TAG, { expire: 0 });
  } catch (err) {
    console.warn("[revalidateTag site_texts Warning]:", err);
  }

  try {
    revalidatePath("/[locale]", "layout");
  } catch (err) {
    console.warn("[revalidatePath site_texts Warning]:", "/[locale]", err);
  }
}
