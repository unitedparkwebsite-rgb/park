import { z } from "zod";
import type {
  BrandAuthStatus,
  ClientInfo,
  EntityDirectoryItem,
  EntityVerificationStatus,
  PartnerInfo,
} from "@/data/company";
import { generateArticleSlug } from "@/lib/validations/articles";

export const PARTNER_ID_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SAFE_PARTNER_IMAGE_FILENAME_RE =
  /^[a-z0-9][a-z0-9_-]{3,120}\.(jpg|jpeg|png|webp)$/i;

export const PARTNER_GROUP_TYPES = [
  "manufacturer",
  "client",
  "government",
  "consultant",
  "contractor",
] as const;

export type PartnerGroupType = (typeof PARTNER_GROUP_TYPES)[number];
export type SitePartnerRecordType = "override" | "hidden" | "custom";
export type AdminPartnerOriginStatus =
  | "original"
  | "override"
  | "custom"
  | "hidden";

export const BRAND_AUTH_STATUS_VALUES = [
  "active-verified",
  "renewal-pending-confirmation",
  "expired-auth-brand-supported",
  "project-specific-record",
  "technology-supply-record",
] as const satisfies readonly BrandAuthStatus[];

export const ENTITY_VERIFICATION_STATUS_VALUES = [
  "pdf-logo-and-record",
  "pdf-logo-directory",
  "pdf-record-official-logo",
  "pdf-text-record",
  "corporate-track-record",
] as const satisfies readonly EntityVerificationStatus[];

export const PARTNER_GROUP_META: Record<
  PartnerGroupType,
  {
    labelAr: string;
    labelEn: string;
    singularAr: string;
    singularEn: string;
    descriptionAr: string;
  }
> = {
  manufacturer: {
    labelAr: "المصنّعون",
    labelEn: "Manufacturers",
    singularAr: "شريك تصنيع",
    singularEn: "Manufacturer",
    descriptionAr: "العلامات التجارية والمصانع العالمية المعتمدة في أنظمة الضخ والتشغيل.",
  },
  client: {
    labelAr: "العملاء",
    labelEn: "Clients",
    singularAr: "عميل رئيسي",
    singularEn: "Client",
    descriptionAr: "كبار العملاء في القطاعات الحكومية والصحية والتعليمية والخاصة.",
  },
  government: {
    labelAr: "الجهات الحكومية",
    labelEn: "Government Entities",
    singularAr: "جهة حكومية",
    singularEn: "Government Entity",
    descriptionAr: "الوزارات والهيئات والقطاعات الحكومية والجامعات التي نفذت معها المجموعة.",
  },
  consultant: {
    labelAr: "الاستشاريون",
    labelEn: "Engineering Consultants",
    singularAr: "مكتب استشاري",
    singularEn: "Engineering Consultant",
    descriptionAr: "المكاتب والشركات الاستشارية المعتمدة لمشاريع المجموعة.",
  },
  contractor: {
    labelAr: "المقاولون",
    labelEn: "Contracting Partners",
    singularAr: "شريك مقاولات",
    singularEn: "Contracting Partner",
    descriptionAr: "شركاء المقاولات والتحالفات الهندسية والتوريد.",
  },
};

export const BRAND_AUTH_STATUS_OPTIONS: ReadonlyArray<{
  value: BrandAuthStatus;
  labelAr: string;
  labelEn: string;
}> = [
  {
    value: "active-verified",
    labelAr: "تفويض نشط وموثق",
    labelEn: "Active Verified Authorization",
  },
  {
    value: "renewal-pending-confirmation",
    labelAr: "قيد تأكيد التجديد",
    labelEn: "Renewal Pending Confirmation",
  },
  {
    value: "expired-auth-brand-supported",
    labelAr: "تفويض منتهٍ (دعم مباشر مستمر)",
    labelEn: "Expired Auth (Direct Brand Supported)",
  },
  {
    value: "project-specific-record",
    labelAr: "سجل توريد خاص بالمشاريع",
    labelEn: "Project-Specific Supply Record",
  },
  {
    value: "technology-supply-record",
    labelAr: "سجل توريد تقني",
    labelEn: "Technology Supply Record",
  },
];

export const ENTITY_VERIFICATION_STATUS_OPTIONS: ReadonlyArray<{
  value: EntityVerificationStatus;
  labelAr: string;
  labelEn: string;
}> = [
  {
    value: "pdf-logo-and-record",
    labelAr: "شعار وسجل موثق",
    labelEn: "PDF Logo & Record",
  },
  {
    value: "pdf-logo-directory",
    labelAr: "دليل الشعارات الموثق",
    labelEn: "PDF Logo Directory",
  },
  {
    value: "pdf-record-official-logo",
    labelAr: "سجل وشعار رسمي",
    labelEn: "PDF Record & Official Logo",
  },
  {
    value: "pdf-text-record",
    labelAr: "سجل نصي موثق",
    labelEn: "PDF Text Record",
  },
  {
    value: "corporate-track-record",
    labelAr: "سجل خبرات الشركة",
    labelEn: "Corporate Track Record",
  },
];

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanPartnerLine(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\s+/g, " ").trim();
}

export function cleanPartnerText(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\r\n?/g, "\n").trim();
}

export function generatePartnerId(
  nameEn: string,
  nameAr = "",
  prefix = "partner"
): string {
  const base = generateArticleSlug(nameEn, nameAr, prefix);
  return base.slice(0, 100).replace(/-+$/g, "") || `${prefix}-${Date.now().toString(36)}`;
}

export function makeUniquePartnerId(
  baseId: string,
  existingIds: Iterable<string>
): string {
  const taken = new Set(Array.from(existingIds, (s) => s.toLowerCase()));
  const cleanBase = PARTNER_ID_REGEX.test(baseId)
    ? baseId.toLowerCase().slice(0, 110)
    : generatePartnerId(baseId);
  if (!taken.has(cleanBase)) return cleanBase;

  let counter = 2;
  while (counter < 1000) {
    const suffix = `-${counter}`;
    const candidate = `${cleanBase.slice(0, Math.max(2, 116 - suffix.length))}${suffix}`;
    if (!taken.has(candidate)) return candidate;
    counter++;
  }
  return `${cleanBase.slice(0, 96)}-${Date.now().toString(36)}`;
}

export function parseSourcePagesInput(raw: string): number[] {
  if (!raw.trim()) return [];
  const nums = new Set<number>();
  for (const token of raw.split(/[,،\s]+/)) {
    const trimmed = token.trim();
    if (!trimmed) continue;
    if (!/^\d+$/.test(trimmed)) continue;
    const n = Number.parseInt(trimmed, 10);
    if (Number.isInteger(n) && n >= 1 && n <= 9999) {
      nums.add(n);
    }
  }
  return Array.from(nums).slice(0, 40);
}

export function formatSourcePagesInput(pages?: readonly number[] | null): string {
  if (!pages || pages.length === 0) return "";
  return pages.join(", ");
}

/**
 * Resolves logo URL for `next/image`:
 * - Local static `/images/...` -> unchanged (`unoptimized: false`)
 * - Same-origin `/api/partner-images/<file>` -> (`unoptimized: false`)
 * - Supabase `partner-images` public URL -> proxied via `/api/partner-images/<file>` (`unoptimized: false`)
 * - External safe `https://` -> (`unoptimized: true`)
 */
export function resolvePartnerImageSrc(rawSrc?: string | null): {
  src: string;
  isValid: boolean;
  unoptimized: boolean;
} {
  const trimmed = typeof rawSrc === "string" ? rawSrc.trim() : "";
  if (!trimmed || trimmed.length > 500 || /\s/.test(trimmed)) {
    return { src: "", isValid: false, unoptimized: false };
  }

  if (
    trimmed.startsWith("/images/") &&
    !trimmed.includes("..") &&
    !trimmed.includes("\\")
  ) {
    return { src: trimmed, isValid: true, unoptimized: false };
  }

  if (trimmed.startsWith("/api/partner-images/")) {
    const file = trimmed.slice("/api/partner-images/".length);
    if (SAFE_PARTNER_IMAGE_FILENAME_RE.test(file)) {
      return { src: trimmed, isValid: true, unoptimized: false };
    }
    return { src: "", isValid: false, unoptimized: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return { src: "", isValid: false, unoptimized: false };
    }
    const marker = "/storage/v1/object/public/partner-images/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx !== -1) {
      const filename = decodeURIComponent(
        parsed.pathname.slice(idx + marker.length)
      );
      if (SAFE_PARTNER_IMAGE_FILENAME_RE.test(filename)) {
        return {
          src: `/api/partner-images/${filename}`,
          isValid: true,
          unoptimized: false,
        };
      }
    }
    return { src: parsed.toString(), isValid: true, unoptimized: true };
  } catch {
    return { src: "", isValid: false, unoptimized: false };
  }
}

const partnerLogoSchema = z
  .string()
  .trim()
  .max(500, "مسار الشعار طويل جدًا")
  .refine(
    (val) => val === "" || resolvePartnerImageSrc(val).isValid,
    "مسار الشعار غير صالح. استخدم رابطًا مرفوعًا أو رابط https:// آمنًا."
  );

const sourcePagesSchema = z
  .array(z.number().int().min(1).max(9999))
  .max(40)
  .default([]);

const manufacturerFieldsSchema = z.object({
  groupType: z.literal("manufacturer"),
  name: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "الاسم الإنجليزي مطلوب").max(160)),
  nameAr: z
    .string()
    .optional()
    .default("")
    .transform(cleanPartnerLine)
    .pipe(z.string().max(160)),
  roleEn: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "الدور بالإنجليزية مطلوب").max(220)),
  roleAr: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "الدور بالعربية مطلوب").max(220)),
  summaryEn: z
    .string()
    .transform(cleanPartnerText)
    .pipe(z.string().min(4, "الوصف الإنجليزي مطلوب").max(1500)),
  summaryAr: z
    .string()
    .transform(cleanPartnerText)
    .pipe(z.string().min(4, "الوصف العربي مطلوب").max(1500)),
  logo: partnerLogoSchema.optional().default(""),
  darkLogoBg: z.boolean().optional().default(false),
  authStatus: z.enum(BRAND_AUTH_STATUS_VALUES),
  statusBadgeEn: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "شارة الحالة بالإنجليزية مطلوبة").max(140)),
  statusBadgeAr: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "شارة الحالة بالعربية مطلوبة").max(140)),
  docNoteEn: z
    .string()
    .optional()
    .default("")
    .transform(cleanPartnerText)
    .pipe(z.string().max(500)),
  docNoteAr: z
    .string()
    .optional()
    .default("")
    .transform(cleanPartnerText)
    .pipe(z.string().max(500)),
  sourcePages: sourcePagesSchema,
  verificationStatus: z.enum(ENTITY_VERIFICATION_STATUS_VALUES),
});

const clientFieldsSchema = z.object({
  groupType: z.literal("client"),
  nameEn: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "الاسم الإنجليزي مطلوب").max(180)),
  nameAr: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "الاسم العربي مطلوب").max(180)),
  categoryEn: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "التصنيف الإنجليزي مطلوب").max(180)),
  categoryAr: z
    .string()
    .transform(cleanPartnerLine)
    .pipe(z.string().min(2, "التصنيف العربي مطلوب").max(180)),
  badgeEn: z
    .string()
    .optional()
    .default("")
    .transform(cleanPartnerLine)
    .pipe(z.string().max(100)),
  badgeAr: z
    .string()
    .optional()
    .default("")
    .transform(cleanPartnerLine)
    .pipe(z.string().max(100)),
  logo: partnerLogoSchema.optional().default(""),
  sourcePages: sourcePagesSchema,
  verificationStatus: z.enum(ENTITY_VERIFICATION_STATUS_VALUES),
});

function createEntityFieldsSchema<T extends "government" | "consultant" | "contractor">(
  groupType: T
) {
  return z.object({
    groupType: z.literal(groupType),
    nameEn: z
      .string()
      .transform(cleanPartnerLine)
      .pipe(z.string().min(2, "الاسم الإنجليزي مطلوب").max(220)),
    nameAr: z
      .string()
      .transform(cleanPartnerLine)
      .pipe(z.string().min(2, "الاسم العربي مطلوب").max(220)),
    categoryEn: z
      .string()
      .transform(cleanPartnerLine)
      .pipe(z.string().min(2, "القطاع الإنجليزي مطلوب").max(180)),
    categoryAr: z
      .string()
      .transform(cleanPartnerLine)
      .pipe(z.string().min(2, "القطاع العربي مطلوب").max(180)),
    relationshipEn: z
      .string()
      .transform(cleanPartnerText)
      .pipe(z.string().min(4, "طبيعة العلاقة بالإنجليزية مطلوبة").max(1500)),
    relationshipAr: z
      .string()
      .transform(cleanPartnerText)
      .pipe(z.string().min(4, "طبيعة العلاقة بالعربية مطلوبة").max(1500)),
    cardNoteEn: z
      .string()
      .optional()
      .default("")
      .transform(cleanPartnerText)
      .pipe(z.string().max(500)),
    cardNoteAr: z
      .string()
      .optional()
      .default("")
      .transform(cleanPartnerText)
      .pipe(z.string().max(500)),
    logo: partnerLogoSchema.optional().default(""),
    monogram: z
      .string()
      .optional()
      .default("")
      .transform(cleanPartnerLine)
      .pipe(z.string().max(12)),
    verifiedVia: z
      .string()
      .optional()
      .default("")
      .transform(cleanPartnerLine)
      .pipe(z.string().max(160)),
    sourcePages: sourcePagesSchema,
    verificationStatus: z.enum(ENTITY_VERIFICATION_STATUS_VALUES),
  });
}

export const partnerFormPayloadSchema = z.discriminatedUnion("groupType", [
  manufacturerFieldsSchema,
  clientFieldsSchema,
  createEntityFieldsSchema("government"),
  createEntityFieldsSchema("consultant"),
  createEntityFieldsSchema("contractor"),
]);

export type PartnerFormPayload = z.infer<typeof partnerFormPayloadSchema>;

export const createPartnerRequestSchema = z.object({
  partnerKey: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      PARTNER_ID_REGEX,
      "المعرّف يجب أن يتكون من أحرف إنجليزية صغيرة وأرقام وشرطات فقط."
    )
    .min(2)
    .max(120)
    .optional(),
  data: partnerFormPayloadSchema,
});

export const updatePartnerRequestSchema = z.object({
  data: partnerFormPayloadSchema,
});

export const partnerVisibilityActionSchema = z.object({
  action: z.enum(["hide", "restore"]),
});

export const deletePartnerRequestSchema = z.object({
  confirmId: z.string().trim().min(1, "يرجى كتابة معرّف السجل للتأكيد."),
});

export interface SitePartnerDbRow {
  id: string;
  partner_key: string;
  group_type: PartnerGroupType;
  record_type: SitePartnerRecordType;
  entity_data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  updated_by_email: string | null;
}

export interface PartnersDirectoryData {
  manufacturers: PartnerInfo[];
  clients: ClientInfo[];
  governmentEntities: EntityDirectoryItem[];
  engineeringConsultants: EntityDirectoryItem[];
  contractingPartners: EntityDirectoryItem[];
}

export type AnyPartnerEntityRecord =
  | PartnerInfo
  | ClientInfo
  | EntityDirectoryItem;

export interface AdminPartnerItem {
  id: string;
  groupType: PartnerGroupType;
  record: AnyPartnerEntityRecord;
  baseRecord: AnyPartnerEntityRecord | null;
  originStatus: AdminPartnerOriginStatus;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

export interface AdminPartnerListItem {
  id: string;
  groupType: PartnerGroupType;
  originStatus: AdminPartnerOriginStatus;
  updatedAt: string | null;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  searchText: string;
  logo: string;
  monogram: string;
}

export function toAdminPartnerListItem(
  item: AdminPartnerItem
): AdminPartnerListItem {
  const names = getAdminPartnerDisplayName(item.groupType, item.record);
  const rec = item.record as unknown as Record<string, unknown>;
  const logo = typeof rec.logo === "string" ? rec.logo : "";
  const monogram = typeof rec.monogram === "string" ? rec.monogram : "";
  const subtitleAr =
    typeof rec.roleAr === "string"
      ? rec.roleAr
      : typeof rec.categoryAr === "string"
        ? rec.categoryAr
        : "";
  const catOrRole = [
    typeof rec.categoryAr === "string" ? rec.categoryAr : "",
    typeof rec.categoryEn === "string" ? rec.categoryEn : "",
    typeof rec.roleAr === "string" ? rec.roleAr : "",
    typeof rec.roleEn === "string" ? rec.roleEn : "",
  ].join(" ");

  return {
    id: item.id,
    groupType: item.groupType,
    originStatus: item.originStatus,
    updatedAt: item.updatedAt,
    nameAr: names.ar,
    nameEn: names.en,
    subtitleAr,
    searchText: `${item.id} ${names.ar} ${names.en} ${catOrRole}`.toLowerCase(),
    logo,
    monogram,
  };
}

export function entityRecordToFormPayload(
  groupType: PartnerGroupType,
  record: AnyPartnerEntityRecord
): PartnerFormPayload {
  if (groupType === "manufacturer") {
    const r = record as PartnerInfo;
    return {
      groupType: "manufacturer",
      name: r.name,
      nameAr: r.nameAr ?? "",
      roleEn: r.roleEn,
      roleAr: r.roleAr,
      summaryEn: r.summaryEn,
      summaryAr: r.summaryAr,
      logo: r.logo ?? "",
      darkLogoBg: Boolean(r.darkLogoBg),
      authStatus: r.authStatus,
      statusBadgeEn: r.statusBadgeEn,
      statusBadgeAr: r.statusBadgeAr,
      docNoteEn: r.docNoteEn ?? "",
      docNoteAr: r.docNoteAr ?? "",
      sourcePages: [...(r.sourcePages ?? [])],
      verificationStatus: r.verificationStatus,
    };
  }
  if (groupType === "client") {
    const r = record as ClientInfo;
    return {
      groupType: "client",
      nameEn: r.nameEn,
      nameAr: r.nameAr,
      categoryEn: r.categoryEn,
      categoryAr: r.categoryAr,
      badgeEn: r.badgeEn ?? "",
      badgeAr: r.badgeAr ?? "",
      logo: r.logo ?? "",
      sourcePages: [...(r.sourcePages ?? [])],
      verificationStatus: r.verificationStatus,
    };
  }
  const r = record as EntityDirectoryItem;
  return {
    groupType,
    nameEn: r.nameEn,
    nameAr: r.nameAr,
    categoryEn: r.categoryEn,
    categoryAr: r.categoryAr,
    relationshipEn: r.relationshipEn,
    relationshipAr: r.relationshipAr,
    cardNoteEn: r.cardNoteEn ?? "",
    cardNoteAr: r.cardNoteAr ?? "",
    logo: r.logo ?? "",
    monogram: r.monogram ?? "",
    verifiedVia: r.verifiedVia ?? "",
    sourcePages: [...(r.sourcePages ?? [])],
    verificationStatus: r.verificationStatus,
  };
}

export function formPayloadToEntityRecord(
  id: string,
  payload: PartnerFormPayload
): AnyPartnerEntityRecord {
  if (payload.groupType === "manufacturer") {
    const out: PartnerInfo = {
      id,
      name: payload.name,
      ...(payload.nameAr ? { nameAr: payload.nameAr } : {}),
      roleEn: payload.roleEn,
      roleAr: payload.roleAr,
      summaryEn: payload.summaryEn,
      summaryAr: payload.summaryAr,
      ...(payload.logo ? { logo: payload.logo } : {}),
      ...(payload.darkLogoBg ? { darkLogoBg: true } : {}),
      authStatus: payload.authStatus,
      statusBadgeEn: payload.statusBadgeEn,
      statusBadgeAr: payload.statusBadgeAr,
      ...(payload.docNoteEn ? { docNoteEn: payload.docNoteEn } : {}),
      ...(payload.docNoteAr ? { docNoteAr: payload.docNoteAr } : {}),
      sourcePages: [...payload.sourcePages],
      verificationStatus: payload.verificationStatus,
    };
    return out;
  }

  if (payload.groupType === "client") {
    const out: ClientInfo = {
      id,
      nameEn: payload.nameEn,
      nameAr: payload.nameAr,
      categoryEn: payload.categoryEn,
      categoryAr: payload.categoryAr,
      ...(payload.badgeEn ? { badgeEn: payload.badgeEn } : {}),
      ...(payload.badgeAr ? { badgeAr: payload.badgeAr } : {}),
      ...(payload.logo ? { logo: payload.logo } : {}),
      sourcePages: [...payload.sourcePages],
      verificationStatus: payload.verificationStatus,
    };
    return out;
  }

  const out: EntityDirectoryItem = {
    id,
    nameEn: payload.nameEn,
    nameAr: payload.nameAr,
    categoryEn: payload.categoryEn,
    categoryAr: payload.categoryAr,
    relationshipEn: payload.relationshipEn,
    relationshipAr: payload.relationshipAr,
    ...(payload.cardNoteEn ? { cardNoteEn: payload.cardNoteEn } : {}),
    ...(payload.cardNoteAr ? { cardNoteAr: payload.cardNoteAr } : {}),
    ...(payload.logo ? { logo: payload.logo } : {}),
    ...(payload.monogram ? { monogram: payload.monogram } : {}),
    ...(payload.verifiedVia ? { verifiedVia: payload.verifiedVia } : {}),
    sourcePages: [...payload.sourcePages],
    verificationStatus: payload.verificationStatus,
  };
  return out;
}

export function getAdminPartnerDisplayName(
  groupType: PartnerGroupType,
  record: AnyPartnerEntityRecord
): { ar: string; en: string } {
  if (groupType === "manufacturer") {
    const r = record as PartnerInfo;
    return {
      ar: r.nameAr || r.name,
      en: r.name,
    };
  }
  const r = record as ClientInfo | EntityDirectoryItem;
  return {
    ar: r.nameAr,
    en: r.nameEn,
  };
}

function hydrateStoredPartnerRecord(
  rawData: Record<string, unknown> | null,
  groupType: PartnerGroupType,
  lockedId: string
): AnyPartnerEntityRecord | null {
  if (!rawData) return null;
  const candidate = { ...rawData, groupType };
  const parsed = partnerFormPayloadSchema.safeParse(candidate);
  if (!parsed.success) return null;
  return formPayloadToEntityRecord(lockedId, parsed.data);
}

function mergeSingleGroup<T extends AnyPartnerEntityRecord>(
  groupType: PartnerGroupType,
  baseItems: readonly T[],
  dbRows: readonly SitePartnerDbRow[],
  allBaseIds: ReadonlySet<string>
): {
  publicList: T[];
  adminList: AdminPartnerItem[];
} {
  const rowByKey = new Map<string, SitePartnerDbRow>();
  for (const row of dbRows) {
    if (row.group_type !== groupType) continue;
    rowByKey.set(row.partner_key.toLowerCase(), row);
  }

  const publicList: T[] = [];
  const adminList: AdminPartnerItem[] = [];

  for (const base of baseItems) {
    const row = rowByKey.get(base.id.toLowerCase());
    if (!row) {
      publicList.push(base);
      adminList.push({
        id: base.id,
        groupType,
        record: base,
        baseRecord: base,
        originStatus: "original",
        updatedAt: null,
        updatedByEmail: null,
      });
      continue;
    }

    if (row.record_type === "hidden") {
      adminList.push({
        id: base.id,
        groupType,
        record: base,
        baseRecord: base,
        originStatus: "hidden",
        updatedAt: row.updated_at || null,
        updatedByEmail: row.updated_by_email ?? null,
      });
      continue;
    }

    if (row.record_type === "override") {
      const merged =
        (hydrateStoredPartnerRecord(
          row.entity_data,
          groupType,
          base.id
        ) as T | null) ?? base;
      publicList.push(merged);
      adminList.push({
        id: base.id,
        groupType,
        record: merged,
        baseRecord: base,
        originStatus: "override",
        updatedAt: row.updated_at || null,
        updatedByEmail: row.updated_by_email ?? null,
      });
      continue;
    }

    // Defensive fallback
    publicList.push(base);
    adminList.push({
      id: base.id,
      groupType,
      record: base,
      baseRecord: base,
      originStatus: "original",
      updatedAt: null,
      updatedByEmail: null,
    });
  }

  // Append custom DB records in insertion order (`dbRows` ordered by `created_at asc`)
  for (const row of dbRows) {
    if (row.group_type !== groupType) continue;
    if (row.record_type !== "custom") continue;
    if (allBaseIds.has(row.partner_key.toLowerCase())) continue;

    const customRecord = hydrateStoredPartnerRecord(
      row.entity_data,
      groupType,
      row.partner_key
    ) as T | null;
    if (!customRecord) continue;

    publicList.push(customRecord);
    adminList.push({
      id: row.partner_key,
      groupType,
      record: customRecord,
      baseRecord: null,
      originStatus: "custom",
      updatedAt: row.updated_at || null,
      updatedByEmail: row.updated_by_email ?? null,
    });
  }

  return { publicList, adminList };
}

/**
 * Pure deterministic overlay merger across all 5 partner/client groups:
 * - Preserves `src/data/company.ts` untouched when `dbRows` is empty.
 * - Base records keep exact original array order; `'hidden'` removes from public view;
 *   `'override'` replaces base while locking `id` & `groupType`.
 * - `'custom'` records append after base items in creation order.
 */
export function mergePartnersDirectoryWithDbRows(
  base: {
    manufacturers: readonly PartnerInfo[];
    clients: readonly ClientInfo[];
    governmentEntities: readonly EntityDirectoryItem[];
    engineeringConsultants: readonly EntityDirectoryItem[];
    contractingPartners: readonly EntityDirectoryItem[];
  },
  dbRows: readonly SitePartnerDbRow[]
): {
  publicDirectory: PartnersDirectoryData;
  adminItems: AdminPartnerItem[];
} {
  const allBaseIds = new Set<string>();
  for (const item of base.manufacturers) allBaseIds.add(item.id.toLowerCase());
  for (const item of base.clients) allBaseIds.add(item.id.toLowerCase());
  for (const item of base.governmentEntities)
    allBaseIds.add(item.id.toLowerCase());
  for (const item of base.engineeringConsultants)
    allBaseIds.add(item.id.toLowerCase());
  for (const item of base.contractingPartners)
    allBaseIds.add(item.id.toLowerCase());

  const m = mergeSingleGroup(
    "manufacturer",
    base.manufacturers,
    dbRows,
    allBaseIds
  );
  const c = mergeSingleGroup("client", base.clients, dbRows, allBaseIds);
  const g = mergeSingleGroup(
    "government",
    base.governmentEntities,
    dbRows,
    allBaseIds
  );
  const e = mergeSingleGroup(
    "consultant",
    base.engineeringConsultants,
    dbRows,
    allBaseIds
  );
  const k = mergeSingleGroup(
    "contractor",
    base.contractingPartners,
    dbRows,
    allBaseIds
  );

  return {
    publicDirectory: {
      manufacturers: m.publicList,
      clients: c.publicList,
      governmentEntities: g.publicList,
      engineeringConsultants: e.publicList,
      contractingPartners: k.publicList,
    },
    adminItems: [
      ...m.adminList,
      ...c.adminList,
      ...g.adminList,
      ...e.adminList,
      ...k.adminList,
    ],
  };
}

/**
 * Pure single-record merger matching mergePartnersDirectoryWithDbRows semantics
 * without instantiating or merging the full directory.
 */
export function mergeSinglePartnerWithDbRow(
  baseMatch: {
    groupType: PartnerGroupType;
    record: AnyPartnerEntityRecord;
  } | null,
  dbRow: SitePartnerDbRow | null
): AdminPartnerItem | null {
  if (baseMatch) {
    if (!dbRow || dbRow.group_type !== baseMatch.groupType) {
      return {
        id: baseMatch.record.id,
        groupType: baseMatch.groupType,
        record: baseMatch.record,
        baseRecord: baseMatch.record,
        originStatus: "original",
        updatedAt: null,
        updatedByEmail: null,
      };
    }

    if (dbRow.record_type === "hidden") {
      return {
        id: baseMatch.record.id,
        groupType: baseMatch.groupType,
        record: baseMatch.record,
        baseRecord: baseMatch.record,
        originStatus: "hidden",
        updatedAt: dbRow.updated_at || null,
        updatedByEmail: dbRow.updated_by_email ?? null,
      };
    }

    if (dbRow.record_type === "override") {
      const merged =
        hydrateStoredPartnerRecord(
          dbRow.entity_data,
          baseMatch.groupType,
          baseMatch.record.id
        ) ?? baseMatch.record;
      return {
        id: baseMatch.record.id,
        groupType: baseMatch.groupType,
        record: merged,
        baseRecord: baseMatch.record,
        originStatus: "override",
        updatedAt: dbRow.updated_at || null,
        updatedByEmail: dbRow.updated_by_email ?? null,
      };
    }

    return {
      id: baseMatch.record.id,
      groupType: baseMatch.groupType,
      record: baseMatch.record,
      baseRecord: baseMatch.record,
      originStatus: "original",
      updatedAt: null,
      updatedByEmail: null,
    };
  }

  if (!dbRow || dbRow.record_type !== "custom") {
    return null;
  }

  const customRecord = hydrateStoredPartnerRecord(
    dbRow.entity_data,
    dbRow.group_type,
    dbRow.partner_key
  );
  if (!customRecord) {
    return null;
  }

  return {
    id: dbRow.partner_key,
    groupType: dbRow.group_type,
    record: customRecord,
    baseRecord: null,
    originStatus: "custom",
    updatedAt: dbRow.updated_at || null,
    updatedByEmail: dbRow.updated_by_email ?? null,
  };
}
