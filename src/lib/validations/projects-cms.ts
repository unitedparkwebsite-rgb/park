import { z } from "zod";
import type {
  ApplicationCategory,
  CityKey,
  ProjectImageAsset,
  ProjectRecord,
  ProjectSectorCategory,
  WorkScopeCategory,
} from "@/data/projects";
import {
  APPLICATION_LABELS,
  CITY_LABELS,
  SECTOR_CATEGORY_LABELS,
  WORK_SCOPE_LABELS,
} from "@/lib/validations/project-labels";
import { generateArticleSlug, makeUniqueSlug } from "@/lib/validations/articles";

export const PROJECT_CODE_REGEX = /^PRJ-[0-9]{2,4}$/;
export const PROJECT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type SiteProjectRecordType = "override" | "hidden" | "custom";
export type AdminProjectOriginStatus =
  | "original"
  | "override"
  | "custom"
  | "hidden";

export interface SiteProjectDbRow {
  id: string;
  code: string;
  slug: string;
  record_type: SiteProjectRecordType;
  project_data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  updated_by_email: string | null;
}

export interface AdminProjectItem {
  project: ProjectRecord;
  baseProject: ProjectRecord | null;
  originStatus: AdminProjectOriginStatus;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

export interface AdminProjectListItem {
  code: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  cityKey: CityKey;
  locationAr: string;
  locationEn: string;
  sectorCategory: ProjectSectorCategory;
  featured: boolean;
  originStatus: AdminProjectOriginStatus;
  updatedAt: string | null;
}

export function toAdminProjectListItem(
  item: AdminProjectItem
): AdminProjectListItem {
  return {
    code: item.project.code,
    slug: item.project.slug,
    nameAr: item.project.nameAr,
    nameEn: item.project.nameEn,
    cityKey: item.project.cityKey,
    locationAr: item.project.locationAr,
    locationEn: item.project.locationEn,
    sectorCategory: item.project.sectorCategory,
    featured: item.project.featured,
    originStatus: item.originStatus,
    updatedAt: item.updatedAt,
  };
}

export const CITY_KEYS = Object.keys(CITY_LABELS) as [CityKey, ...CityKey[]];
export const SECTOR_KEYS = Object.keys(SECTOR_CATEGORY_LABELS) as [
  ProjectSectorCategory,
  ...ProjectSectorCategory[],
];
export const WORK_SCOPE_KEYS = Object.keys(WORK_SCOPE_LABELS) as [
  WorkScopeCategory,
  ...WorkScopeCategory[],
];
export const APPLICATION_KEYS = Object.keys(APPLICATION_LABELS) as [
  ApplicationCategory,
  ...ApplicationCategory[],
];

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanProjectLine(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\s+/g, " ").trim();
}

export function cleanProjectText(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\r\n?/g, "\n").trim();
}

/**
 * Generates the next sequential PRJ-NN code (minimum 91 or max existing + 1).
 */
export function getNextAvailableProjectCode(
  existingCodes: Iterable<string>
): string {
  let maxNum = 90;
  for (const raw of existingCodes) {
    const m = String(raw || "").trim().toUpperCase().match(/^PRJ-(\d+)$/);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  const next = maxNum + 1;
  return `PRJ-${String(next).padStart(2, "0")}`;
}

export function generateProjectSlug(
  nameEn: string,
  nameAr = "",
  code = ""
): string {
  const fallback = code
    ? code.toLowerCase().replace(/[^a-z0-9-]+/g, "")
    : "project";
  return generateArticleSlug(nameEn, nameAr, fallback);
}

export function makeUniqueProjectSlug(
  baseSlug: string,
  existingSlugs: Iterable<string>
): string {
  return makeUniqueSlug(baseSlug, existingSlugs);
}

export function isValidProjectImageSrc(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 600) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const SUPABASE_PROJECT_IMAGE_PATH_RE =
  /\/storage\/v1\/object\/public\/project-images\/([a-z0-9][a-z0-9_-]{3,120}\.(?:jpg|jpeg|png|webp))$/i;

const LOCAL_SAFE_IMAGE_RE = /^\/(?!\/)[^?]*$/;

/**
 * Maps Supabase project-images bucket URLs to same-origin /api/project-images/[filename]
 * so `next/image` optimization + `sizes` work cleanly without editing `next.config.ts`,
 * while keeping existing `/images/projects/...` static assets untouched.
 */
export function resolveProjectImageSrc(
  rawUrl: string | null | undefined
): { src: string; unoptimized: boolean } | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  const proxyMatch = trimmed.match(
    /^\/api\/project-images\/([a-z0-9][a-z0-9_-]{3,120}\.(?:jpg|jpeg|png|webp))$/i
  );
  if (proxyMatch) {
    return {
      src: `/api/project-images/${proxyMatch[1]}`,
      unoptimized: false,
    };
  }

  if (LOCAL_SAFE_IMAGE_RE.test(trimmed)) {
    return { src: trimmed, unoptimized: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const bucketMatch = parsed.pathname.match(SUPABASE_PROJECT_IMAGE_PATH_RE);
    if (bucketMatch) {
      return {
        src: `/api/project-images/${bucketMatch[1]}`,
        unoptimized: false,
      };
    }
    return { src: parsed.toString(), unoptimized: true };
  } catch {
    return null;
  }
}

export const ProjectImageAssetInputSchema = z.object({
  src: z
    .string()
    .trim()
    .refine(isValidProjectImageSrc, {
      message: "رابط صورة المشروع غير صالح (يجب أن يبدأ بـ / أو https://)",
    }),
  width: z.coerce.number().int().min(100).max(6000).default(1200),
  height: z.coerce.number().int().min(100).max(6000).default(800),
  altEn: z.string().optional().default("").transform(cleanProjectLine),
  altAr: z.string().optional().default("").transform(cleanProjectLine),
});

export const ProjectCmsInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(PROJECT_CODE_REGEX, "كود المشروع يجب أن يكون بصيغة PRJ-NN (مثال: PRJ-91)"),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "الرابط المختصر (slug) يجب أن لا يقل عن حرفين")
      .max(160, "الرابط المختصر طويل جدًا")
      .regex(
        PROJECT_SLUG_REGEX,
        "الرابط المختصر يجب أن يحتوي أحرفًا إنجليزية صغيرة وأرقامًا وشرطات (-) فقط"
      ),
    nameAr: z
      .string()
      .transform(cleanProjectLine)
      .refine((v) => v.length >= 2 && v.length <= 240, {
        message: "اسم المشروع بالعربية مطلوب (2 إلى 240 حرفًا)",
      }),
    nameEn: z
      .string()
      .transform(cleanProjectLine)
      .refine((v) => v.length >= 2 && v.length <= 240, {
        message: "اسم المشروع بالإنجليزية مطلوب (2 إلى 240 حرفًا)",
      }),
    cityKey: z.enum(CITY_KEYS, { message: "المدينة المختارة غير صالحة" }),
    locationAr: z
      .string()
      .transform(cleanProjectLine)
      .refine((v) => v.length >= 2 && v.length <= 200, {
        message: "وصف الموقع بالعربية مطلوب",
      }),
    locationEn: z
      .string()
      .transform(cleanProjectLine)
      .refine((v) => v.length >= 2 && v.length <= 200, {
        message: "وصف الموقع بالإنجليزية مطلوب",
      }),
    sectorCategory: z.enum(SECTOR_KEYS, { message: "القطاع المختار غير صالح" }),
    workScopes: z
      .array(z.enum(WORK_SCOPE_KEYS))
      .min(1, "يرجى اختيار نطاق عمل واحد على الأقل"),
    divisions: z
      .array(z.enum(["park-pumps", "park-contracting"]))
      .min(1, "يرجى اختيار شركة/قسم منفّذ واحد على الأقل"),
    applicationCategories: z
      .array(z.enum(APPLICATION_KEYS))
      .min(1, "يرجى اختيار فئة تطبيق هندسي واحدة على الأقل"),
    applicationsAr: z
      .array(z.string().transform(cleanProjectLine))
      .transform((arr) => arr.filter(Boolean))
      .default([]),
    applicationsEn: z
      .array(z.string().transform(cleanProjectLine))
      .transform((arr) => arr.filter(Boolean))
      .default([]),
    products: z
      .array(z.string().transform(cleanProjectLine))
      .transform((arr) => arr.filter(Boolean))
      .default([]),
    clientAr: z.string().optional().default("").transform(cleanProjectLine),
    clientEn: z.string().optional().default("").transform(cleanProjectLine),
    consultantAr: z.string().optional().default("").transform(cleanProjectLine),
    consultantEn: z.string().optional().default("").transform(cleanProjectLine),
    scopeAr: z
      .string()
      .transform(cleanProjectText)
      .refine((v) => v.length >= 5 && v.length <= 4000, {
        message: "نطاق العمل بالعربية مطلوب (5 إلى 4000 حرف)",
      }),
    scopeEn: z
      .string()
      .transform(cleanProjectText)
      .refine((v) => v.length >= 5 && v.length <= 4000, {
        message: "نطاق العمل بالإنجليزية مطلوب (5 إلى 4000 حرف)",
      }),
    executionPeriod: z
      .string()
      .optional()
      .default("")
      .transform(cleanProjectLine),
    completionState: z.enum(["completed", "neutral"]).default("completed"),
    featured: z.boolean().default(false),
    isGovernment: z.boolean().default(false),
    images: z.array(ProjectImageAssetInputSchema).max(15).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.clientAr.length > 200 || data.clientEn.length > 200) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["clientAr"],
        message: "اسم العميل يجب ألا يتجاوز 200 حرف",
      });
    }
    if (data.consultantAr.length > 200 || data.consultantEn.length > 200) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["consultantAr"],
        message: "اسم الاستشاري يجب ألا يتجاوز 200 حرف",
      });
    }
    if (data.executionPeriod.length > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["executionPeriod"],
        message: "فترة التنفيذ يجب ألا تتجاوز 100 حرف",
      });
    }
  });

export type ProjectCmsInput = z.infer<typeof ProjectCmsInputSchema>;

export const ProjectPatchActionSchema = z.object({
  action: z.enum(["hide", "show", "restore"], {
    message: "إجراء المشروع غير صالح",
  }),
});

export const ProjectPermanentDeleteSchema = z.object({
  confirmCode: z
    .string()
    .trim()
    .min(1, "يرجى إدخال كود المشروع للتأكيد"),
});

/**
 * Converts a validated CMS input payload into a full `ProjectRecord`.
 */
export function buildProjectRecordFromCmsInput(
  input: ProjectCmsInput,
  options: {
    baseProject?: ProjectRecord | null;
    id?: string;
    legacyOrder?: number;
  } = {}
): ProjectRecord {
  const base = options.baseProject ?? null;
  const normalizedImages: ProjectImageAsset[] = input.images.map((img) => ({
    src: img.src,
    width: img.width || 1200,
    height: img.height || 800,
    altAr: img.altAr || input.nameAr,
    altEn: img.altEn || input.nameEn,
  }));

  const primary = normalizedImages[0] ?? null;
  const appsAr =
    input.applicationsAr.length > 0
      ? input.applicationsAr
      : input.applicationCategories.map((k) => APPLICATION_LABELS[k].ar);
  const appsEn =
    input.applicationsEn.length > 0
      ? input.applicationsEn
      : input.applicationCategories.map((k) => APPLICATION_LABELS[k].en);

  return {
    id: base?.id ?? options.id ?? input.code.replace(/^PRJ-/, ""),
    code: base?.code ?? input.code,
    // Immutable slug for existing projects to preserve SEO & links
    slug: base?.slug ?? input.slug,
    legacyOrder: base?.legacyOrder ?? options.legacyOrder ?? 999,
    nameEn: input.nameEn,
    nameAr: input.nameAr,
    ...(base?.rawLegacyName ? { rawLegacyName: base.rawLegacyName } : {}),
    cityKey: input.cityKey,
    locationEn: input.locationEn,
    locationAr: input.locationAr,
    ...(base?.rawLegacyLocation
      ? { rawLegacyLocation: base.rawLegacyLocation }
      : {}),
    products:
      input.products.length > 0 ? input.products : [APPLICATION_LABELS[input.applicationCategories[0]].en],
    ...(base?.rawLegacyProducts
      ? { rawLegacyProducts: base.rawLegacyProducts }
      : {}),
    applicationsEn: appsEn,
    applicationsAr: appsAr,
    applicationCategories: input.applicationCategories,
    ...(base?.rawLegacyApplication
      ? { rawLegacyApplication: base.rawLegacyApplication }
      : {}),
    image: primary ? primary.src : "",
    imageWidth: primary ? primary.width : 0,
    imageHeight: primary ? primary.height : 0,
    hasPhoto: Boolean(primary),
    images: normalizedImages,
    sourceUrl: base?.sourceUrl ?? "https://www.park.com.sa",
    ...(base?.sourceImageUrl ? { sourceImageUrl: base.sourceImageUrl } : {}),
    featured: input.featured,
    auditStatus: base?.auditStatus ?? "verified",
    ...(base?.auditNoteEn ? { auditNoteEn: base.auditNoteEn } : {}),
    ...(base?.auditNoteAr ? { auditNoteAr: base.auditNoteAr } : {}),
    sectorCategory: input.sectorCategory,
    workScopes: input.workScopes,
    divisions: input.divisions,
    isGovernment: input.isGovernment,
    ...(input.clientEn ? { clientEn: input.clientEn } : {}),
    ...(input.clientAr ? { clientAr: input.clientAr } : {}),
    ...(input.consultantEn ? { consultantEn: input.consultantEn } : {}),
    ...(input.consultantAr ? { consultantAr: input.consultantAr } : {}),
    scopeEn: input.scopeEn,
    scopeAr: input.scopeAr,
    ...(input.executionPeriod
      ? { executionPeriod: input.executionPeriod }
      : {}),
    completionState: input.completionState,
    ...(base?.sourceStatusInternal
      ? { sourceStatusInternal: base.sourceStatusInternal }
      : {}),
    sources: base?.sources ?? [
      { doc: "legacy-web", section: "Admin Portal CMS" },
    ],
  };
}

function hydrateStoredProjectRecord(
  rawData: Record<string, unknown> | null,
  fallbackBase: ProjectRecord | null,
  lockedCode: string,
  lockedSlug: string,
  customOrder: number
): ProjectRecord | null {
  if (!rawData) return fallbackBase;
  const parsed = ProjectCmsInputSchema.safeParse({
    ...rawData,
    code: lockedCode,
    slug: lockedSlug,
  });
  if (!parsed.success) {
    return fallbackBase;
  }
  return buildProjectRecordFromCmsInput(parsed.data, {
    baseProject: fallbackBase,
    legacyOrder: fallbackBase?.legacyOrder ?? customOrder,
  });
}

/**
 * Pure deterministic overlay merger:
 * - Preserves `src/data/projects.ts` untouched when `dbRows` is empty.
 * - Excludes base records marked `hidden` from `publicProjects` (while keeping them in `adminProjects`).
 * - Replaces base records marked `override` while locking `code`, `slug`, `id`, `legacyOrder`.
 * - Appends `custom` DB-only projects cleanly.
 */
export function mergeProjectsWithDbRows(
  baseProjects: readonly ProjectRecord[],
  dbRows: readonly SiteProjectDbRow[]
): {
  publicProjects: ProjectRecord[];
  adminProjects: AdminProjectItem[];
} {
  if (!dbRows || dbRows.length === 0) {
    const baseCopy = [...baseProjects];
    return {
      publicProjects: baseCopy,
      adminProjects: baseCopy.map((p) => ({
        project: p,
        baseProject: p,
        originStatus: "original",
        updatedAt: null,
        updatedByEmail: null,
      })),
    };
  }

  const rowByCode = new Map<string, SiteProjectDbRow>();
  for (const row of dbRows) {
    rowByCode.set(row.code.toUpperCase(), row);
  }

  const baseCodes = new Set(baseProjects.map((p) => p.code.toUpperCase()));
  const publicProjects: ProjectRecord[] = [];
  const adminProjects: AdminProjectItem[] = [];

  for (const base of baseProjects) {
    const row = rowByCode.get(base.code.toUpperCase());
    if (!row) {
      publicProjects.push(base);
      adminProjects.push({
        project: base,
        baseProject: base,
        originStatus: "original",
        updatedAt: null,
        updatedByEmail: null,
      });
      continue;
    }

    if (row.record_type === "hidden") {
      adminProjects.push({
        project: base,
        baseProject: base,
        originStatus: "hidden",
        updatedAt: row.updated_at || null,
        updatedByEmail: row.updated_by_email ?? null,
      });
      continue;
    }

    if (row.record_type === "override") {
      const merged =
        hydrateStoredProjectRecord(
          row.project_data,
          base,
          base.code,
          base.slug,
          base.legacyOrder
        ) ?? base;
      publicProjects.push(merged);
      adminProjects.push({
        project: merged,
        baseProject: base,
        originStatus: "override",
        updatedAt: row.updated_at || null,
        updatedByEmail: row.updated_by_email ?? null,
      });
      continue;
    }

    // Fallback if a custom row somehow shares a base code
    publicProjects.push(base);
    adminProjects.push({
      project: base,
      baseProject: base,
      originStatus: "original",
      updatedAt: null,
      updatedByEmail: null,
    });
  }

  let customIdx = 0;
  for (const row of dbRows) {
    if (baseCodes.has(row.code.toUpperCase())) continue;
    if (row.record_type !== "custom") continue;
    customIdx++;
    const customRecord = hydrateStoredProjectRecord(
      row.project_data,
      null,
      row.code,
      row.slug,
      baseProjects.length + customIdx
    );
    if (!customRecord) continue;
    publicProjects.push(customRecord);
    adminProjects.push({
      project: customRecord,
      baseProject: null,
      originStatus: "custom",
      updatedAt: row.updated_at || null,
      updatedByEmail: row.updated_by_email ?? null,
    });
  }

  return { publicProjects, adminProjects };
}
