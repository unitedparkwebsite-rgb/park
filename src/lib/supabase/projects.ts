import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { PROJECTS, type ProjectRecord } from "@/data/projects";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";
import {
  mergeProjectsWithDbRows,
  type AdminProjectItem,
  type SiteProjectDbRow,
} from "@/lib/validations/projects-cms";

export const PROJECTS_CACHE_TAG = "public-projects";
export const PROJECTS_STORAGE_BUCKET = "project-images";

export function isProjectsSchemaMissingError(error: unknown): boolean {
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
    (combined.includes("project-images") && combined.includes("not found"))
  ) {
    return true;
  }

  return (
    combined.includes("site_projects") &&
    (combined.includes("does not exist") ||
      combined.includes("could not find") ||
      combined.includes("schema cache"))
  );
}

function mapDbRows(data: unknown): SiteProjectDbRow[] {
  if (!Array.isArray(data)) return [];
  const out: SiteProjectDbRow[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id : "";
    const code = typeof r.code === "string" ? r.code : "";
    const slug = typeof r.slug === "string" ? r.slug : "";
    const recordType =
      r.record_type === "override" ||
      r.record_type === "hidden" ||
      r.record_type === "custom"
        ? r.record_type
        : null;
    if (!id || !code || !slug || !recordType) continue;
    out.push({
      id,
      code,
      slug,
      record_type: recordType,
      project_data:
        r.project_data && typeof r.project_data === "object"
          ? (r.project_data as Record<string, unknown>)
          : null,
      created_at: typeof r.created_at === "string" ? r.created_at : "",
      updated_at: typeof r.updated_at === "string" ? r.updated_at : "",
      updated_by_email:
        typeof r.updated_by_email === "string" ? r.updated_by_email : null,
    });
  }
  return out;
}

async function fetchMergedProjectsUncached(): Promise<ProjectRecord[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return PROJECTS;
  }

  try {
    const adminService = createAdminServiceClient();
    const { data, error } = await adminService
      .from("site_projects")
      .select("id, code, slug, record_type, project_data, created_at, updated_at, updated_by_email")
      .order("created_at", { ascending: true });

    if (error) {
      if (!isProjectsSchemaMissingError(error)) {
        console.warn("[PublicProjects Fallback]:", error);
      }
      return PROJECTS;
    }

    const dbRows = mapDbRows(data);
    if (dbRows.length === 0) {
      return PROJECTS;
    }

    return mergeProjectsWithDbRows(PROJECTS, dbRows).publicProjects;
  } catch (err) {
    if (!isProjectsSchemaMissingError(err)) {
      console.warn("[PublicProjects Exception]:", err);
    }
    return PROJECTS;
  }
}

const getCachedMergedProjects = unstable_cache(
  fetchMergedProjectsUncached,
  ["public-merged-projects-v1"],
  {
    tags: [PROJECTS_CACHE_TAG],
    revalidate: 300,
  }
);

/**
 * Single server-side source of truth for public project records.
 * Combines base `src/data/projects.ts` with DB overrides, hidden markers, and custom additions.
 * Falls back cleanly to base `PROJECTS` whenever env vars or tables are absent.
 */
export async function getMergedProjects(): Promise<ProjectRecord[]> {
  try {
    return await getCachedMergedProjects();
  } catch {
    return PROJECTS;
  }
}

export async function getMergedProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  const projects = await getMergedProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}

export interface AdminProjectsState {
  items: AdminProjectItem[];
  supported: boolean;
  totalPublicCount: number;
  originalCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  latestUpdatedAt: string | null;
}

export async function getAdminProjectsState(): Promise<AdminProjectsState> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const fallback = mergeProjectsWithDbRows(PROJECTS, []);
    return {
      items: fallback.adminProjects,
      supported: false,
      totalPublicCount: fallback.publicProjects.length,
      originalCount: fallback.adminProjects.length,
      overrideCount: 0,
      customCount: 0,
      hiddenCount: 0,
      latestUpdatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_projects")
    .select("id, code, slug, record_type, project_data, created_at, updated_at, updated_by_email")
    .order("updated_at", { ascending: false });

  const supported = !error || !isProjectsSchemaMissingError(error);
  const dbRows = supported && !error ? mapDbRows(data) : [];
  const merged = mergeProjectsWithDbRows(PROJECTS, dbRows);

  let originalCount = 0;
  let overrideCount = 0;
  let customCount = 0;
  let hiddenCount = 0;
  let latestUpdatedAt: string | null = null;

  for (const item of merged.adminProjects) {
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

  return {
    items: merged.adminProjects,
    supported,
    totalPublicCount: merged.publicProjects.length,
    originalCount,
    overrideCount,
    customCount,
    hiddenCount,
    latestUpdatedAt,
  };
}

export interface ProjectSummaryRow {
  code: string;
  record_type: string;
  updated_at?: string | null;
}

/**
 * Pure summary aggregator over base PROJECTS + lightweight DB metadata rows
 * (without downloading project_data JSON payloads).
 */
export function computeAdminProjectsSummaryFromRows(
  baseProjects: readonly ProjectRecord[],
  rows: readonly ProjectSummaryRow[]
): {
  totalPublicCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  latestUpdatedAt: string | null;
} {
  if (!rows || rows.length === 0) {
    return {
      totalPublicCount: baseProjects.length,
      overrideCount: 0,
      customCount: 0,
      hiddenCount: 0,
      latestUpdatedAt: null,
    };
  }

  const rowByCode = new Map<string, ProjectSummaryRow>();
  for (const row of rows) {
    if (typeof row.code === "string" && row.code) {
      rowByCode.set(row.code.toUpperCase(), row);
    }
  }

  const baseCodes = new Set(baseProjects.map((p) => p.code.toUpperCase()));
  let originalCount = 0;
  let overrideCount = 0;
  let customCount = 0;
  let hiddenCount = 0;
  let latestUpdatedAt: string | null = null;

  for (const base of baseProjects) {
    const row = rowByCode.get(base.code.toUpperCase());
    if (!row) {
      originalCount++;
      continue;
    }
    if (row.record_type === "hidden") {
      hiddenCount++;
    } else if (row.record_type === "override") {
      overrideCount++;
    } else {
      originalCount++;
      continue;
    }
    if (
      typeof row.updated_at === "string" &&
      row.updated_at &&
      (!latestUpdatedAt || row.updated_at > latestUpdatedAt)
    ) {
      latestUpdatedAt = row.updated_at;
    }
  }

  for (const row of rows) {
    if (typeof row.code !== "string" || !row.code) continue;
    if (baseCodes.has(row.code.toUpperCase())) continue;
    if (row.record_type !== "custom") continue;
    customCount++;
    if (
      typeof row.updated_at === "string" &&
      row.updated_at &&
      (!latestUpdatedAt || row.updated_at > latestUpdatedAt)
    ) {
      latestUpdatedAt = row.updated_at;
    }
  }

  return {
    totalPublicCount: originalCount + overrideCount + customCount,
    overrideCount,
    customCount,
    hiddenCount,
    latestUpdatedAt,
  };
}

export async function getAdminProjectByCode(code: string): Promise<{
  item: AdminProjectItem | null;
  supported: boolean;
}> {
  const normalized = code.trim().toUpperCase();
  const baseProject =
    PROJECTS.find((p) => p.code.toUpperCase() === normalized) ?? null;

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      item: baseProject
        ? {
            project: baseProject,
            baseProject,
            originStatus: "original",
            updatedAt: null,
            updatedByEmail: null,
          }
        : null,
      supported: false,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_projects")
    .select(
      "id, code, slug, record_type, project_data, created_at, updated_at, updated_by_email"
    )
    .eq("code", normalized)
    .maybeSingle();

  const supported = !error || !isProjectsSchemaMissingError(error);
  const dbRows = supported && !error && data ? mapDbRows([data]) : [];
  const merged = mergeProjectsWithDbRows(
    baseProject ? [baseProject] : [],
    dbRows
  );

  return {
    item: merged.adminProjects[0] ?? null,
    supported,
  };
}

export async function getAdminProjectCodesSummary(): Promise<{
  codes: string[];
  supported: boolean;
}> {
  const baseCodes = PROJECTS.map((p) => p.code);
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { codes: baseCodes, supported: false };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_projects")
    .select("code");

  const supported = !error || !isProjectsSchemaMissingError(error);
  const dbCodes =
    supported && !error && Array.isArray(data)
      ? data
          .map((r) => (typeof r.code === "string" ? r.code : ""))
          .filter(Boolean)
      : [];

  return {
    codes: [...baseCodes, ...dbCodes],
    supported,
  };
}

export async function getAdminProjectsSummary(): Promise<{
  supported: boolean;
  totalPublicCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  latestUpdatedAt: string | null;
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      supported: false,
      totalPublicCount: PROJECTS.length,
      overrideCount: 0,
      customCount: 0,
      hiddenCount: 0,
      latestUpdatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("site_projects")
    .select("code, record_type, updated_at")
    .order("updated_at", { ascending: false });

  const supported = !error || !isProjectsSchemaMissingError(error);
  const rows =
    supported && !error && Array.isArray(data)
      ? (data as ProjectSummaryRow[])
      : [];
  const summary = computeAdminProjectsSummaryFromRows(PROJECTS, rows);

  return {
    supported,
    ...summary,
  };
}

/**
 * Purges cached projects tag and revalidates all pages consuming merged projects.
 */
export function revalidateProjectsCache(slugs: string[] = []): void {
  try {
    revalidateTag(PROJECTS_CACHE_TAG, { expire: 0 });
  } catch (err) {
    console.warn("[revalidateTag projects Warning]:", err);
  }

  const paths: Array<[string, "layout" | "page"]> = [
    ["/[locale]", "layout"],
    ["/sitemap.xml", "page"],
  ];

  const uniqueSlugs = Array.from(new Set(slugs.filter(Boolean)));
  for (const slug of uniqueSlugs) {
    paths.push([`/ar/projects/${slug}`, "page"]);
    paths.push([`/en/projects/${slug}`, "page"]);
  }

  for (const [path, type] of paths) {
    try {
      revalidatePath(path, type);
    } catch (err) {
      console.warn("[revalidatePath projects Warning]:", path, err);
    }
  }
}
