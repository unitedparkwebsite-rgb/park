import { z } from "zod";
import type { SocialPlatformId } from "@/data/socialMedia";
import { UuidSchema } from "@/lib/validations/service-request";

export interface SiteContactContent {
  unifiedPhone: string;
  phone: string;
  fax: string;
  email: string;
  website: string;
  addressAr: string;
  addressEn: string;
  riyadhAddressAr: string;
  riyadhAddressEn: string;
  workshopsAr: string;
  workshopsEn: string;
}

export interface SiteSocialLinkAdminRecord {
  id: string;
  platform: SocialPlatformId;
  labelAr: string;
  labelEn: string;
  handle: string;
  url: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialPlatformMeta {
  id: SocialPlatformId;
  labelAr: string;
  labelEn: string;
  allowedHosts: readonly string[];
  placeholderUrl: string;
}

export const SOCIAL_PLATFORMS: readonly SocialPlatformMeta[] = [
  {
    id: "instagram",
    labelAr: "إنستغرام",
    labelEn: "Instagram",
    allowedHosts: ["instagram.com", "www.instagram.com"],
    placeholderUrl: "https://www.instagram.com/united_park_co",
  },
  {
    id: "facebook",
    labelAr: "فيسبوك",
    labelEn: "Facebook",
    allowedHosts: ["facebook.com", "www.facebook.com", "fb.com"],
    placeholderUrl: "https://www.facebook.com/unitedparkco",
  },
  {
    id: "x",
    labelAr: "إكس (X)",
    labelEn: "X",
    allowedHosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
    placeholderUrl: "https://x.com/united_park_co",
  },
  {
    id: "snapchat",
    labelAr: "سناب شات",
    labelEn: "Snapchat",
    allowedHosts: ["snapchat.com", "www.snapchat.com"],
    placeholderUrl: "https://www.snapchat.com/@united_park",
  },
  {
    id: "threads",
    labelAr: "ثريدز",
    labelEn: "Threads",
    allowedHosts: ["threads.com", "www.threads.com", "threads.net", "www.threads.net"],
    placeholderUrl: "https://www.threads.com/@united_park_co",
  },
  {
    id: "tiktok",
    labelAr: "تيك توك",
    labelEn: "TikTok",
    allowedHosts: ["tiktok.com", "www.tiktok.com"],
    placeholderUrl: "https://www.tiktok.com/@united_park_co",
  },
  {
    id: "youtube",
    labelAr: "يوتيوب",
    labelEn: "YouTube",
    allowedHosts: ["youtube.com", "www.youtube.com", "youtu.be"],
    placeholderUrl: "https://www.youtube.com/@unitedpark",
  },
  {
    id: "linkedin",
    labelAr: "لينكدإن",
    labelEn: "LinkedIn",
    allowedHosts: ["linkedin.com", "www.linkedin.com"],
    placeholderUrl: "https://www.linkedin.com/company/united-park-group",
  },
  {
    id: "whatsapp",
    labelAr: "واتساب",
    labelEn: "WhatsApp",
    allowedHosts: [
      "wa.me",
      "whatsapp.com",
      "www.whatsapp.com",
      "api.whatsapp.com",
      "chat.whatsapp.com",
    ],
    placeholderUrl: "https://wa.me/966126604411",
  },
] as const;

export const SOCIAL_PLATFORM_MAP: Record<SocialPlatformId, SocialPlatformMeta> =
  SOCIAL_PLATFORMS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<SocialPlatformId, SocialPlatformMeta>
  );

export const SocialPlatformEnum = z.enum([
  "instagram",
  "facebook",
  "x",
  "snapchat",
  "threads",
  "tiktok",
  "youtube",
  "linkedin",
  "whatsapp",
]);

/**
 * Normalizes user-entered single-line text by stripping control characters and
 * collapsing repeated whitespace.
 */
export function sanitizeSingleLine(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Formats a phone string safely for a `tel:` URI (e.g. "+966 12 6604411" -> "+966126604411").
 */
export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned || phone.trim();
}

const CONTACT_PHONE_PATTERN = /^(\+?[0-9][0-9\s\-()]{3,28}[0-9])$/;

export function isValidContactPhone(raw: string): boolean {
  const cleaned = sanitizeSingleLine(raw);
  if (cleaned.length < 4 || cleaned.length > 30) return false;
  if (!CONTACT_PHONE_PATTERN.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 4 && digits.length <= 15;
}

/**
 * Strictly accepts `https://` URLs with a valid hostname and no embedded credentials.
 * Blocks `javascript:`, `data:`, `http:`, protocol-relative, and malformed URLs.
 */
export function isValidHttpsUrl(raw: string): boolean {
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > 500) return false;
  if (/[\u0000-\u001F\u007F\s]/.test(cleaned)) return false;
  if (!/^https:\/\//i.test(cleaned)) return false;

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return false;
    return true;
  } catch {
    return false;
  }
}

export function isValidPlatformUrl(
  platform: SocialPlatformId,
  rawUrl: string
): boolean {
  if (!isValidHttpsUrl(rawUrl)) return false;
  const meta = SOCIAL_PLATFORM_MAP[platform];
  if (!meta) return false;

  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    return meta.allowedHosts.includes(host);
  } catch {
    return false;
  }
}

export const ContactSettingsInputSchema = z.object({
  unifiedPhone: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 4 && v.length <= 30 && isValidContactPhone(v),
      "يرجى إدخال الرقم الموحد بصيغة صحيحة (4 إلى 15 رقمًا)"
    ),
  phone: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 6 && v.length <= 30 && isValidContactPhone(v),
      "يرجى إدخال رقم الهاتف بصيغة صحيحة"
    ),
  fax: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v === "" || (v.length <= 30 && isValidContactPhone(v)),
      "يرجى إدخال رقم الفاكس بصيغة صحيحة أو تركه فارغًا"
    ),
  email: z
    .string()
    .transform(sanitizeSingleLine)
    .pipe(
      z
        .string()
        .email("يرجى إدخال بريد إلكتروني صحيح")
        .min(5, "البريد الإلكتروني قصير جدًا")
        .max(120, "البريد الإلكتروني يجب أن لا يتجاوز 120 حرفًا")
    ),
  website: z
    .string()
    .transform((s) => s.trim())
    .refine(
      (v) => v.length >= 10 && v.length <= 200 && isValidHttpsUrl(v),
      "رابط الموقع الرسمي يجب أن يبدأ بـ https:// ويكون صالحًا"
    ),
  addressAr: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 400,
      "عنوان المقر الرئيسي بالعربية مطلوب (5 إلى 400 حرف)"
    ),
  addressEn: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 400,
      "عنوان المقر الرئيسي بالإنجليزية مطلوب (5 إلى 400 حرف)"
    ),
  riyadhAddressAr: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 400,
      "عنوان فرع الرياض بالعربية مطلوب (5 إلى 400 حرف)"
    ),
  riyadhAddressEn: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 400,
      "عنوان فرع الرياض بالإنجليزية مطلوب (5 إلى 400 حرف)"
    ),
  workshopsAr: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 300,
      "بيان ورش الصيانة بالعربية مطلوب (5 إلى 300 حرف)"
    ),
  workshopsEn: z
    .string()
    .transform(sanitizeSingleLine)
    .refine(
      (v) => v.length >= 5 && v.length <= 300,
      "بيان ورش الصيانة بالإنجليزية مطلوب (5 إلى 300 حرف)"
    ),
});

export const SocialLinkInputSchema = z
  .object({
    platform: SocialPlatformEnum,
    labelAr: z
      .string()
      .transform(sanitizeSingleLine)
      .refine(
        (v) => v.length >= 1 && v.length <= 80,
        "اسم المنصة بالعربية مطلوب (حتى 80 حرفًا)"
      ),
    labelEn: z
      .string()
      .transform(sanitizeSingleLine)
      .refine(
        (v) => v.length >= 1 && v.length <= 80,
        "اسم المنصة بالإنجليزية مطلوب (حتى 80 حرفًا)"
      ),
    handle: z
      .string()
      .transform(sanitizeSingleLine)
      .refine((v) => v.length <= 120, "المعرّف يجب أن لا يتجاوز 120 حرفًا"),
    url: z
      .string()
      .transform((s) => s.trim())
      .refine(
        (v) => v.length >= 12 && v.length <= 500 && isValidHttpsUrl(v),
        "الرابط يجب أن يبدأ بـ https:// ويكون صالحًا"
      ),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (!isValidPlatformUrl(data.platform, data.url)) {
      const meta = SOCIAL_PLATFORM_MAP[data.platform];
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["url"],
        message: `رابط منصة ${meta.labelAr} يجب أن يكون ضمن النطاقات المعتمدة (${meta.allowedHosts.join("، ")})`,
      });
    }
  });

export const SocialLinksReorderSchema = z.object({
  orderedIds: z
    .array(UuidSchema)
    .min(1, "قائمة الترتيب فارغة")
    .max(50, "عدد الروابط يتجاوز الحد المسموح")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "تحتوي قائمة الترتيب على معرّفات مكررة"
    ),
});
