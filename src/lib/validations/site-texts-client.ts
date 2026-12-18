export const SITE_TEXT_GROUPS = [
  "home",
  "sectors",
  "about",
  "general",
] as const;

export type SiteTextGroup = (typeof SITE_TEXT_GROUPS)[number];
export type SiteTextKind = "line" | "paragraph";

export const SITE_TEXT_ALLOWED_VARS = [
  "projects_count",
  "partners_count",
] as const;

export type SiteTextVar = (typeof SITE_TEXT_ALLOWED_VARS)[number];

export const SITE_TEXT_VAR_META: Record<
  SiteTextVar,
  { labelAr: string; sampleValue: string }
> = {
  projects_count: {
    labelAr: "عدد المشاريع الظاهرة",
    sampleValue: "90",
  },
  partners_count: {
    labelAr: "عدد علامات التصنيع",
    sampleValue: "8",
  },
};

export const SITE_TEXT_GROUP_META: Record<
  SiteTextGroup,
  { labelAr: string; descriptionAr: string; previewHrefAr: string }
> = {
  home: {
    labelAr: "الرئيسية",
    descriptionAr:
      "نصوص واجهة الهيرو، إحصاءات التأسيس، نبذة عن المجموعة، الهوية والرؤية، وعناوين أقسام الصفحة الرئيسية.",
    previewHrefAr: "/ar",
  },
  sectors: {
    labelAr: "القطاعات",
    descriptionAr:
      "الوصف العام لصفحة القطاعات والوصف المختصر والتفصيلي للقطاعات الثلاثة في الرئيسية وصفحة القطاعات.",
    previewHrefAr: "/ar/businesses",
  },
  about: {
    labelAr: "من نحن",
    descriptionAr:
      "عنوان وتفاصيل المسيرة التاريخية لمجموعة بارك المتحدة في صفحة من نحن.",
    previewHrefAr: "/ar/about",
  },
  general: {
    labelAr: "عام",
    descriptionAr:
      "وصف الشركة المختصر في التذييل (الفوتر) وعنوان ووصف محركات البحث (SEO) للصفحة الرئيسية.",
    previewHrefAr: "/ar",
  },
};

export interface SiteTextDefinition {
  readonly key: string;
  readonly group: SiteTextGroup;
  readonly labelAr: string;
  readonly descriptionAr: string;
  readonly kind: SiteTextKind;
  readonly maxLength: number;
  readonly allowedVars: readonly SiteTextVar[];
  readonly previewPathAr: string;
  readonly previewPathEn: string;
  readonly defaultAr: string;
  readonly defaultEn: string;
}

export interface SiteTextDbRow {
  key: string;
  value_ar: string | null;
  value_en: string | null;
  updated_at: string;
  updated_by_email: string | null;
}

export interface AdminSiteTextItem {
  definition: SiteTextDefinition;
  currentAr: string;
  currentEn: string;
  dbValueAr: string | null;
  dbValueEn: string | null;
  isModifiedAr: boolean;
  isModifiedEn: boolean;
  isModified: boolean;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Strips any HTML tags & unsafe control characters so only plain text is saved.
 * Preserves newlines for "paragraph" kind and collapses whitespace for "line" kind.
 */
export function sanitizePlainSiteText(
  raw: string,
  kind: SiteTextKind
): string {
  const withoutTags = raw
    .replace(CONTROL_CHARS_RE, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "");

  if (kind === "line") {
    return withoutTags.replace(/\s+/g, " ").trim();
  }

  return withoutTags
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Finds any `{...}` placeholder tokens that are not explicitly listed in `allowedVars`,
 * as well as unbalanced `{` or `}` characters.
 */
export function findDisallowedPlaceholders(
  text: string,
  allowedVars: readonly SiteTextVar[]
): string[] {
  const allowedSet = new Set<string>(allowedVars);
  const invalid: string[] = [];

  const withoutValid = text.replace(/\{([^{}]*)\}/g, (full, inner: string) => {
    const token = inner.trim();
    if (!token || token !== inner || !allowedSet.has(token)) {
      invalid.push(full);
    }
    return "";
  });

  if (withoutValid.includes("{") || withoutValid.includes("}")) {
    invalid.push("{...}");
  }

  return Array.from(new Set(invalid));
}

/**
 * Replaces only explicitly allowed `{var}` tokens in plain text templates.
 */
export function interpolateSiteText(
  template: string,
  vars: Partial<Record<SiteTextVar, string | number>>,
  allowedVars: readonly SiteTextVar[]
): string {
  const allowedSet = new Set<string>(allowedVars);
  return template.replace(/\{([a-z0-9_]+)\}/g, (full, name: string) => {
    if (!allowedSet.has(name)) return full;
    const val = vars[name as SiteTextVar];
    return val !== undefined && val !== null ? String(val) : full;
  });
}
