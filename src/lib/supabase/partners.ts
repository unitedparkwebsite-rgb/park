import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import {
  CLIENTS,
  CONTRACTING_PARTNERS,
  ENGINEERING_CONSULTANTS,
  GOVERNMENT_ENTITIES,
  PARTNERS,
} from "@/data/company";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";
import {
  mergePartnersDirectoryWithDbRows,
  PARTNER_GROUP_TYPES,
  type AdminPartnerItem,
  type PartnerGroupType,
  type PartnersDirectoryData,
  type SitePartnerDbRow,
} from "@/lib/validations/partners-cms";

export const PARTNERS_CACHE_TAG = "public-partners";
export const PARTNERS_STORAGE_BUCKET = "partner-images";

export const BASE_PARTNERS_DIRECTORY: PartnersDirectoryData = {
  manufacturers: PARTNERS,
  clients: CLIENTS,
  governmentEntities: GOVERNMENT_ENTITIES,
  engineeringConsultants: ENGINEERING_CONSULTANTS,
  contractingPartners: CONTRACTING_PARTNERS,
};

export function isPartnersSchemaMissingError(error: unknown): boolean {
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
  if (
    combined.includes("bucket not found") ||
    (combined.includes("partner-images") && combined.includes("not found"))
  ) {
    return true;
  }

  return (
    combined.includes("site_partners") &&
    (combined.includes("does not exist") ||
      combined.includes("could not find") ||
      combined.includes("schema cache"))
  );
}

function isPartnerGroupType(val: unknown): val is PartnerGroupType {
  return (
    typeof val === "string" &&
    (PARTNER_GROUP_TYPES as readonly string[]).includes(val)
  );
}

function mapDbRows(data: unknown): SitePartnerDbRow[] {
  if (!Array.isArray(data)) return [];
  const out: SitePartnerDbRow[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id : "";
    const partnerKey = typeof r.partner_key === "string" ? r.partner_key : "";
    const groupType = isPartnerGroupType(r.group_type) ? r.group_type : null;
    const recordType =
      r.record_type === "override" ||
      r.record_type === "hidden" ||
      r.record_type === "custom"
        ? r.record_type
        : null;
    if (!id || !partnerKey || !groupType || !recordType) continue;
    out.push({
      id,
      partner_key: partnerKey,
      group_type: groupType,
      record_type: recordType,
      entity_data:
        r.entity_data && typeof r.entity_data === "object"
          ? (r.entity_data as Record<string, unknown>)
          : null,
      created_at: typeof r.created_at === "string" ? r.created_at : "",
      updated_at: typeof r.updated_at === "string" ? r.updated_at : "",
      updated_by_email:
        typeof r.updated_by_email === "string" ? r.updated_by_email : null,
    });
  }
  return out;
}

async function fetchMergedPartnersUncached(): Promise<PartnersDirectoryData> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return BASE_PARTNERS_DIRECTORY;
  }

  try {
    const adminService = createAdminServiceClient();
    const { data, error } = await adminService
      .from("site_partners")
      .select(
        "id, partner_key, group_type, record_type, entity_data, created_at, updated_at, updated_by_email"
      )
      .order("created_at", { ascending: true });

    if (error) {
      if (!isPartnersSchemaMissingError(error)) {
        console.warn("[PublicPartners Fallback]:", error);
      }
      return BASE_PARTNERS_DIRECTORY;
    }

    const dbRows = mapDbRows(data);
    if (dbRows.length === 0) {
      return BASE_PARTNERS_DIRECTORY;
    }

    return mergePartnersDirectoryWithDbRows(BASE_PARTNERS_DIRECTORY, dbRows)
      .publicDirectory;
  } catch (err) {
    if (!isPartnersSchemaMissingError(err)) {
      console.warn("[PublicPartners Exception]:", err);
    }
    return BASE_PARTNERS_DIRECTORY;
  }
}

const getCachedMergedPartnersDirectory = unstable_cache(
  fetchMergedPartnersUncached,
  ["public-merged-partners-v1"],
  {
    tags: [PARTNERS_CACHE_TAG],
    revalidate: 300,
  }
);

/**
 * Single server-side source of truth for public partners, clients, government entities,
 * engineering consultants, and contracting partners.
 * Falls back cleanly to `src/data/company.ts` if env vars or tables are absent.
 */
export async function getMergedPartnersDirectory(): Promise<PartnersDirectoryData> {
  try {
    return await getCachedMergedPartnersDirectory();
  } catch {
    return BASE_PARTNERS_DIRECTORY;
  }
}

export interface AdminPartnersState {
  items: AdminPartnerItem[];
  supported: boolean;
  totalPublicCount: number;
  originalCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  latestUpdatedAt: string | null;
  groupCounts: Record<
    PartnerGroupType,
    { total: number; publicCount: number; hiddenCount: number }
  >;
}

function computeGroupCounts(items: readonly AdminPartnerItem[]) {
  const counts: AdminPartnersState["groupCounts"] = {
    manufacturer: { total: 0, publicCount: 0, hiddenCount: 0 },
    client: { total: 0, publicCount: 0, hiddenCount: 0 },
    government: { total: 0, publicCount: 0, hiddenCount: 0 },
    consultant: { total: 0, publicCount: 0, hiddenCount: 0 },
    contractor: { total: 0, publicCount: 0, hiddenCount: 0 },
  };
  for (const item of items) {
    const bucket = counts[item.groupType];
    bucket.total++;
    if (item.originStatus === "hidden") bucket.hiddenCount++;
    else bucket.publicCount++;
  }
  return counts;
}

export async function getAdminPartnersState(): Promise<AdminPartnersState> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const fallback = mergePartnersDirectoryWithDbRows(
      BASE_PARTNERS_DIRECTORY,
      []
    );
    const publicTotal =
      fallback.publicDirectory.manufacturers.length +
      fallback.publicDirectory.clients.length +
      fallback.publicDirectory.governmentEntities.length +
      fallback.publicDirectory.engineeringConsultants.length +
      fallback.publicDirectory.contractingPartners.length;
    return {
      items: fallback.adminItems,
      supported: false,
      totalPublicCount: publicTotal,
      originalCount: fallback.adminItems.length,
      overrideCount: 0,
      customCount: 0,
      hiddenCount: 0,
      latestUpdatedAt: null,
      groupCounts: computeGroupCounts(fallback.adminItems),
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_partners")
    .select(
      "id, partner_key, group_type, record_type, entity_data, created_at, updated_at, updated_by_email"
    )
    .order("created_at", { ascending: true });

  const supported = !error || !isPartnersSchemaMissingError(error);
  const dbRows = supported && !error ? mapDbRows(data) : [];
  const merged = mergePartnersDirectoryWithDbRows(
    BASE_PARTNERS_DIRECTORY,
    dbRows
  );

  let originalCount = 0;
  let overrideCount = 0;
  let customCount = 0;
  let hiddenCount = 0;
  let latestUpdatedAt: string | null = null;

  for (const item of merged.adminItems) {
    if (item.originStatus === "original") originalCount++;
    else if (item.originStatus === "override") overrideCount++;
    else if (item.originStatus === "custom") customCount++;
    else if (item.originStatus === "hidden") hiddenCount++;

    if (
      item.updatedAt &&
      (!latestUpdatedAt || item.updatedAt > latestUpdatedAt)
    ) {
      latestUpdatedAt = item.updatedAt;
    }
  }

  const totalPublicCount =
    merged.publicDirectory.manufacturers.length +
    merged.publicDirectory.clients.length +
    merged.publicDirectory.governmentEntities.length +
    merged.publicDirectory.engineeringConsultants.length +
    merged.publicDirectory.contractingPartners.length;

  return {
    items: merged.adminItems,
    supported,
    totalPublicCount,
    originalCount,
    overrideCount,
    customCount,
    hiddenCount,
    latestUpdatedAt,
    groupCounts: computeGroupCounts(merged.adminItems),
  };
}

export async function getAdminPartnerById(id: string): Promise<{
  item: AdminPartnerItem | null;
  supported: boolean;
}> {
  const state = await getAdminPartnersState();
  const normalized = id.trim().toLowerCase();
  const item =
    state.items.find((it) => it.id.toLowerCase() === normalized) ?? null;
  return { item, supported: state.supported };
}

export async function getAdminPartnersSummary(): Promise<{
  supported: boolean;
  totalPublicCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  latestUpdatedAt: string | null;
}> {
  const state = await getAdminPartnersState();
  return {
    supported: state.supported,
    totalPublicCount: state.totalPublicCount,
    overrideCount: state.overrideCount,
    customCount: state.customCount,
    hiddenCount: state.hiddenCount,
    latestUpdatedAt: state.latestUpdatedAt,
  };
}

/**
 * Purges cached partners tag and revalidates all pages consuming merged partners/clients.
 */
export function revalidatePartnersCache(): void {
  try {
    revalidateTag(PARTNERS_CACHE_TAG, { expire: 0 });
  } catch (err) {
    console.warn("[revalidateTag partners Warning]:", err);
  }

  const paths: Array<[string, "layout" | "page"]> = [
    ["/ar", "layout"],
    ["/en", "layout"],
    ["/ar", "page"],
    ["/en", "page"],
    ["/ar/partners", "page"],
    ["/en/partners", "page"],
    ["/ar/about", "page"],
    ["/en/about", "page"],
    ["/ar/businesses", "page"],
    ["/en/businesses", "page"],
    ["/ar/businesses/park-pumps", "page"],
    ["/en/businesses/park-pumps", "page"],
    ["/ar/businesses/park-contracting", "page"],
    ["/en/businesses/park-contracting", "page"],
    ["/ar/businesses/park-real-estate", "page"],
    ["/en/businesses/park-real-estate", "page"],
    ["/sitemap.xml", "page"],
  ];

  for (const [path, type] of paths) {
    try {
      revalidatePath(path, type);
    } catch (err) {
      console.warn("[revalidatePath partners Warning]:", path, err);
    }
  }
}
