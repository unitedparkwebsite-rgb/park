import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { COMPANY_INFO } from "@/data/company";
import {
  OFFICIAL_SOCIAL_ACCOUNTS,
  type SocialAccountLink,
  type SocialPlatformId,
} from "@/data/socialMedia";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";
import {
  SOCIAL_PLATFORM_MAP,
  SocialPlatformEnum,
  isValidHttpsUrl,
  isValidPlatformUrl,
  sanitizeSingleLine,
  type SiteContactContent,
  type SiteSocialLinkAdminRecord,
} from "@/lib/validations/site-content";

export const SITE_CONTENT_CACHE_TAG = "site-content";

export const DEFAULT_CONTACT_CONTENT: SiteContactContent = {
  unifiedPhone: COMPANY_INFO.unifiedPhone,
  phone: COMPANY_INFO.phone,
  fax: COMPANY_INFO.fax,
  email: COMPANY_INFO.email,
  website: COMPANY_INFO.website,
  addressAr: COMPANY_INFO.addressAr,
  addressEn: COMPANY_INFO.addressEn,
  riyadhAddressAr: COMPANY_INFO.riyadhAddressAr,
  riyadhAddressEn: COMPANY_INFO.riyadhAddressEn,
  workshopsAr: COMPANY_INFO.workshopsAr,
  workshopsEn: COMPANY_INFO.workshopsEn,
};

export const DEFAULT_SOCIAL_LINKS: readonly SocialAccountLink[] =
  OFFICIAL_SOCIAL_ACCOUNTS;

export const DEFAULT_ADMIN_SOCIAL_LINKS: SiteSocialLinkAdminRecord[] =
  OFFICIAL_SOCIAL_ACCOUNTS.map((acc, idx) => ({
    id: `11111111-1111-4111-8111-00000000000${idx + 1}`,
    platform: acc.id,
    labelAr: acc.nameAr,
    labelEn: acc.nameEn,
    handle: acc.handle,
    url: acc.href,
    isActive: true,
    sortOrder: idx,
    createdAt: "",
    updatedAt: "",
  }));

function strOrFallback(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const cleaned = sanitizeSingleLine(value);
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Pure fallback resolver for site contact settings.
 * Returns DEFAULT_CONTACT_CONTENT whenever the row is missing, invalid, or errored.
 */
export function resolveContactWithFallback(
  row: Record<string, unknown> | null | undefined,
  error: unknown
): SiteContactContent {
  if (error || !row) {
    return { ...DEFAULT_CONTACT_CONTENT };
  }

  const websiteRaw =
    typeof row.website === "string" ? row.website.trim() : "";

  return {
    unifiedPhone: strOrFallback(
      row.unified_phone,
      DEFAULT_CONTACT_CONTENT.unifiedPhone
    ),
    phone: strOrFallback(row.phone, DEFAULT_CONTACT_CONTENT.phone),
    fax:
      typeof row.fax === "string"
        ? sanitizeSingleLine(row.fax)
        : DEFAULT_CONTACT_CONTENT.fax,
    email: strOrFallback(row.email, DEFAULT_CONTACT_CONTENT.email),
    website: isValidHttpsUrl(websiteRaw)
      ? websiteRaw
      : DEFAULT_CONTACT_CONTENT.website,
    addressAr: strOrFallback(row.address_ar, DEFAULT_CONTACT_CONTENT.addressAr),
    addressEn: strOrFallback(row.address_en, DEFAULT_CONTACT_CONTENT.addressEn),
    riyadhAddressAr: strOrFallback(
      row.riyadh_address_ar,
      DEFAULT_CONTACT_CONTENT.riyadhAddressAr
    ),
    riyadhAddressEn: strOrFallback(
      row.riyadh_address_en,
      DEFAULT_CONTACT_CONTENT.riyadhAddressEn
    ),
    workshopsAr: strOrFallback(
      row.workshops_ar,
      DEFAULT_CONTACT_CONTENT.workshopsAr
    ),
    workshopsEn: strOrFallback(
      row.workshops_en,
      DEFAULT_CONTACT_CONTENT.workshopsEn
    ),
  };
}

function mapSocialRowToAdminRecord(
  row: Record<string, unknown>,
  fallbackOrder: number
): SiteSocialLinkAdminRecord | null {
  const platformCheck = SocialPlatformEnum.safeParse(row.platform);
  if (!platformCheck.success) return null;

  const platform: SocialPlatformId = platformCheck.data;
  const meta = SOCIAL_PLATFORM_MAP[platform];
  const url = typeof row.url === "string" ? row.url.trim() : "";
  if (!isValidPlatformUrl(platform, url)) return null;

  const id = typeof row.id === "string" ? row.id : "";
  if (!id) return null;

  return {
    id,
    platform,
    labelAr: strOrFallback(row.label_ar, meta.labelAr),
    labelEn: strOrFallback(row.label_en, meta.labelEn),
    handle: typeof row.handle === "string" ? sanitizeSingleLine(row.handle) : "",
    url,
    isActive: row.is_active !== false,
    sortOrder:
      typeof row.sort_order === "number" && Number.isFinite(row.sort_order)
        ? row.sort_order
        : fallbackOrder,
    createdAt: typeof row.created_at === "string" ? row.created_at : "",
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : "",
  };
}

/**
 * Pure fallback resolver for public social media links.
 * Falls back to OFFICIAL_SOCIAL_ACCOUNTS when table is missing, empty, or errored.
 */
export function resolveSocialLinksWithFallback(
  rows: Array<Record<string, unknown>> | null | undefined,
  error: unknown
): SocialAccountLink[] {
  if (error || !rows || rows.length === 0) {
    return [...DEFAULT_SOCIAL_LINKS];
  }

  const parsed = rows
    .map((r, idx) => mapSocialRowToAdminRecord(r, idx))
    .filter((item): item is SiteSocialLinkAdminRecord => item !== null);

  if (parsed.length === 0) {
    return [...DEFAULT_SOCIAL_LINKS];
  }

  return parsed
    .filter((item) => item.isActive)
    .map((item) => {
      const legacyMatch = OFFICIAL_SOCIAL_ACCOUNTS.find(
        (orig) => orig.id === item.platform && orig.href === item.url
      );
      return {
        id: item.platform,
        nameEn: item.labelEn,
        nameAr: item.labelAr,
        handle: item.handle || item.labelEn,
        href: item.url,
        ariaLabelEn:
          legacyMatch?.ariaLabelEn ??
          `United Park Group on ${item.labelEn} (opens in a new tab)`,
        ariaLabelAr:
          legacyMatch?.ariaLabelAr ??
          `حساب مجموعة بارك المتحدة على ${item.labelAr} (يفتح في تبويب جديد)`,
      };
    });
}

async function fetchPublicSiteContentUncached(): Promise<{
  contact: SiteContactContent;
  socialLinks: SocialAccountLink[];
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      contact: { ...DEFAULT_CONTACT_CONTENT },
      socialLinks: [...DEFAULT_SOCIAL_LINKS],
    };
  }

  try {
    const adminService = createAdminServiceClient();
    const [contactRes, socialRes] = await Promise.all([
      adminService
        .from("site_contact_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
      adminService
        .from("site_social_links")
        .select(
          "id, platform, label_ar, label_en, handle, url, is_active, sort_order, created_at, updated_at"
        )
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    return {
      contact: resolveContactWithFallback(
        contactRes.data as Record<string, unknown> | null,
        contactRes.error
      ),
      socialLinks: resolveSocialLinksWithFallback(
        socialRes.data as Array<Record<string, unknown>> | null,
        socialRes.error
      ),
    };
  } catch (err) {
    if (!isSchemaMissingError(err)) {
      console.warn("[PublicSiteContent Fallback]:", err);
    }
    return {
      contact: { ...DEFAULT_CONTACT_CONTENT },
      socialLinks: [...DEFAULT_SOCIAL_LINKS],
    };
  }
}

const getCachedPublicSiteContent = unstable_cache(
  fetchPublicSiteContentUncached,
  ["public-site-content-v1"],
  {
    tags: [SITE_CONTENT_CACHE_TAG],
    revalidate: 300,
  }
);

/**
 * Server-only cached reader used by public layouts and pages.
 * Never throws during build or runtime even if DB tables or env vars are absent.
 */
export async function getPublicSiteContent(): Promise<{
  contact: SiteContactContent;
  socialLinks: SocialAccountLink[];
}> {
  try {
    return await getCachedPublicSiteContent();
  } catch {
    return {
      contact: { ...DEFAULT_CONTACT_CONTENT },
      socialLinks: [...DEFAULT_SOCIAL_LINKS],
    };
  }
}

export interface AdminSiteContentState {
  contact: SiteContactContent;
  socialLinks: SiteSocialLinkAdminRecord[];
  contactSupported: boolean;
  socialSupported: boolean;
  isUsingContactFallback: boolean;
  isUsingSocialFallback: boolean;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

/**
 * Uncached server-only reader for the Admin Portal (/admin/content & /admin/content/contact).
 */
export async function getAdminSiteContent(): Promise<AdminSiteContentState> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      contact: { ...DEFAULT_CONTACT_CONTENT },
      socialLinks: [...DEFAULT_ADMIN_SOCIAL_LINKS],
      contactSupported: false,
      socialSupported: false,
      isUsingContactFallback: true,
      isUsingSocialFallback: true,
      updatedAt: null,
      updatedByEmail: null,
    };
  }

  const adminService = createAdminServiceClient();
  const [contactRes, socialRes] = await Promise.all([
    adminService
      .from("site_contact_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle(),
    adminService
      .from("site_social_links")
      .select(
        "id, platform, label_ar, label_en, handle, url, is_active, sort_order, created_at, updated_at"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  const contactSupported =
    !contactRes.error || !isSchemaMissingError(contactRes.error);
  const socialSupported =
    !socialRes.error || !isSchemaMissingError(socialRes.error);

  const contactRow = contactRes.data as Record<string, unknown> | null;
  const isUsingContactFallback =
    !contactSupported || Boolean(contactRes.error) || !contactRow;

  const rawSocialRows =
    (socialRes.data as Array<Record<string, unknown>> | null) ?? [];
  const mappedSocial = rawSocialRows
    .map((r, idx) => mapSocialRowToAdminRecord(r, idx))
    .filter((item): item is SiteSocialLinkAdminRecord => item !== null);
  const isUsingSocialFallback =
    !socialSupported || Boolean(socialRes.error) || mappedSocial.length === 0;

  return {
    contact: resolveContactWithFallback(contactRow, contactRes.error),
    socialLinks: isUsingSocialFallback
      ? [...DEFAULT_ADMIN_SOCIAL_LINKS]
      : mappedSocial,
    contactSupported,
    socialSupported,
    isUsingContactFallback,
    isUsingSocialFallback,
    updatedAt:
      contactRow && typeof contactRow.updated_at === "string"
        ? contactRow.updated_at
        : null,
    updatedByEmail:
      contactRow && typeof contactRow.updated_by_email === "string"
        ? contactRow.updated_by_email
        : null,
  };
}

export interface AdminSiteContentSummary {
  contactSupported: boolean;
  socialSupported: boolean;
  unifiedPhone: string;
  activeSocialCount: number;
  updatedAt: string | null;
}

/**
 * Lightweight server-only summary reader for /admin/content hub card.
 * Fetches only unified_phone, updated_at, and social is_active flags.
 */
export async function getAdminSiteContentSummary(): Promise<AdminSiteContentSummary> {
  const defaultActiveCount = DEFAULT_ADMIN_SOCIAL_LINKS.filter(
    (s) => s.isActive
  ).length;

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      contactSupported: false,
      socialSupported: false,
      unifiedPhone: DEFAULT_CONTACT_CONTENT.unifiedPhone,
      activeSocialCount: defaultActiveCount,
      updatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const [contactRes, socialRes] = await Promise.all([
    adminService
      .from("site_contact_settings")
      .select("unified_phone, updated_at")
      .eq("id", "default")
      .maybeSingle(),
    adminService.from("site_social_links").select("is_active"),
  ]);

  const contactSupported =
    !contactRes.error || !isSchemaMissingError(contactRes.error);
  const socialSupported =
    !socialRes.error || !isSchemaMissingError(socialRes.error);

  const contactRow = contactRes.data as
    | { unified_phone?: unknown; updated_at?: unknown }
    | null;
  const unifiedPhone =
    contactSupported && !contactRes.error && contactRow
      ? strOrFallback(
          contactRow.unified_phone,
          DEFAULT_CONTACT_CONTENT.unifiedPhone
        )
      : DEFAULT_CONTACT_CONTENT.unifiedPhone;

  const socialRows =
    (socialRes.data as Array<{ is_active?: unknown }> | null) ?? [];
  const activeSocialCount =
    !socialSupported || Boolean(socialRes.error) || socialRows.length === 0
      ? defaultActiveCount
      : socialRows.filter((r) => r.is_active !== false).length;

  return {
    contactSupported,
    socialSupported,
    unifiedPhone,
    activeSocialCount,
    updatedAt:
      contactRow && typeof contactRow.updated_at === "string"
        ? contactRow.updated_at
        : null,
  };
}

/**
 * Purges cached site content tag and revalidates all bilingual routes displaying
 * contact or social link information.
 */
export function revalidateSiteContentCache(): void {
  try {
    revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
  } catch (err) {
    console.warn("[revalidateTag Warning]:", err);
  }

  try {
    revalidatePath("/[locale]", "layout");
  } catch (err) {
    console.warn("[revalidatePath Warning]:", "/[locale]", err);
  }
}
