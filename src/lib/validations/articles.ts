import { z } from "zod";
import type { Locale } from "@/lib/i18n";
import { markdownToPlainText } from "@/lib/articles/markdown";

export type ArticleStatus = "draft" | "published";

export interface ArticleCategoryRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  createdAt: string;
}

export interface ArticleRecord {
  id: string;
  slug: string;
  status: ArticleStatus;
  categoryId: string | null;
  category: ArticleCategoryRecord | null;
  coverImageUrl: string | null;
  coverImageAltAr: string;
  coverImageAltEn: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  contentAr: string;
  contentEn: string;
  seoDescriptionAr: string;
  seoDescriptionEn: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdByEmail: string | null;
  updatedByEmail: string | null;
}

export interface PublicArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  coverImageAlt: string;
  category: {
    id: string;
    slug: string;
    name: string;
  } | null;
  publishedAt: string;
  readingMinutes: number;
  availableLocales: Locale[];
}

export interface PublicArticleDetail extends PublicArticleSummary {
  content: string;
  seoDescription: string;
  updatedAt: string;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanArticleLine(value: string): string {
  return value.replace(CONTROL_CHARS_RE, "").replace(/\s+/g, " ").trim();
}

export function cleanArticleMarkdown(value: string): string {
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ARABIC_TRANSLIT_MAP: Record<string, string> = {
  أ: "a",
  إ: "i",
  آ: "a",
  ا: "a",
  ى: "a",
  ب: "b",
  ت: "t",
  ة: "h",
  ث: "th",
  ج: "j",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "dh",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "d",
  ط: "t",
  ظ: "z",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  و: "w",
  ؤ: "u",
  ي: "y",
  ئ: "y",
  ء: "",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

/**
 * Generates an English-safe URL slug (a-z, 0-9, hyphens only) from titleEn or Arabic title fallback.
 */
export function generateArticleSlug(
  titleEn: string,
  titleAr = "",
  fallbackPrefix = "article"
): string {
  const source = cleanArticleLine(titleEn) || cleanArticleLine(titleAr);
  if (!source) return fallbackPrefix;

  let ascii = "";
  for (const ch of source) {
    if (ch in ARABIC_TRANSLIT_MAP) {
      ascii += ARABIC_TRANSLIT_MAP[ch];
    } else if (/[\u064B-\u065F\u0670\u0640]/.test(ch)) {
      // Skip Arabic diacritics and tatweel
      continue;
    } else {
      ascii += ch;
    }
  }

  const normalized = ascii
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 120)
    .replace(/-+$/g, "");

  if (normalized.length >= 2 && SLUG_REGEX.test(normalized)) {
    return normalized;
  }

  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

/**
 * Appends -2, -3, ... when candidate slug collides with an existing slug.
 */
export function makeUniqueSlug(
  baseSlug: string,
  existingSlugs: Iterable<string>
): string {
  const taken = new Set(Array.from(existingSlugs, (s) => s.toLowerCase()));
  const cleanBase = generateArticleSlug(baseSlug);
  if (!taken.has(cleanBase)) return cleanBase;

  let counter = 2;
  while (counter < 1000) {
    const suffix = `-${counter}`;
    const trimmedBase = cleanBase.slice(0, Math.max(2, 136 - suffix.length));
    const candidate = `${trimmedBase}${suffix}`;
    if (!taken.has(candidate)) return candidate;
    counter++;
  }
  return `${cleanBase.slice(0, 110)}-${Date.now().toString(36)}`;
}

/**
 * A bilingual article is visible in a given locale ONLY if BOTH title and content
 * exist in that locale.
 */
export function hasArticleLocaleContent(
  article: {
    titleAr?: string | null;
    titleEn?: string | null;
    contentAr?: string | null;
    contentEn?: string | null;
  },
  locale: Locale
): boolean {
  if (locale === "ar") {
    return (
      Boolean(article.titleAr && article.titleAr.trim().length > 0) &&
      Boolean(article.contentAr && article.contentAr.trim().length > 0)
    );
  }
  return (
    Boolean(article.titleEn && article.titleEn.trim().length > 0) &&
    Boolean(article.contentEn && article.contentEn.trim().length > 0)
  );
}

export function getArticleAvailableLocales(article: {
  titleAr?: string | null;
  titleEn?: string | null;
  contentAr?: string | null;
  contentEn?: string | null;
}): Locale[] {
  const out: Locale[] = [];
  if (hasArticleLocaleContent(article, "ar")) out.push("ar");
  if (hasArticleLocaleContent(article, "en")) out.push("en");
  return out;
}

export function estimateReadingMinutes(
  content: string,
  locale: Locale
): number {
  const plain = markdownToPlainText(content);
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  const wpm = locale === "ar" ? 180 : 200;
  return Math.max(1, Math.ceil(words / wpm));
}

export function isValidArticleCoverUrl(raw: string | null | undefined): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed.length <= 600;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && trimmed.length <= 600;
  } catch {
    return false;
  }
}

const SUPABASE_ARTICLE_IMAGE_PATH_RE =
  /\/storage\/v1\/object\/public\/article-images\/([a-z0-9][a-z0-9_-]{3,120}\.(?:jpg|jpeg|png|webp))$/i;

const LOCAL_SAFE_IMAGE_RE = /^\/(?!\/)[^?]*$/;

/**
 * Resolves stored cover/inline image URLs for next/image WITHOUT needing remotePatterns in next.config.ts:
 * - Our Supabase bucket public URLs map cleanly through same-origin /api/article-images/[filename]
 *   so Next.js image optimization, responsive srcset, and sizes work out of the box.
 * - Safe local / paths without query strings also use standard optimization.
 * - External https:// URLs fall back cleanly to unoptimized rendering rather than throwing unconfigured-host errors.
 */
export function resolveArticleImageSrc(
  rawUrl: string | null | undefined
): { src: string; unoptimized: boolean } | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  const localProxyMatch = trimmed.match(
    /^\/api\/article-images\/([a-z0-9][a-z0-9_-]{3,120}\.(?:jpg|jpeg|png|webp))$/i
  );
  if (localProxyMatch) {
    return {
      src: `/api/article-images/${localProxyMatch[1]}`,
      unoptimized: false,
    };
  }

  if (LOCAL_SAFE_IMAGE_RE.test(trimmed)) {
    return { src: trimmed, unoptimized: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;

    const bucketMatch = parsed.pathname.match(SUPABASE_ARTICLE_IMAGE_PATH_RE);
    if (bucketMatch) {
      return {
        src: `/api/article-images/${bucketMatch[1]}`,
        unoptimized: false,
      };
    }

    return { src: parsed.toString(), unoptimized: true };
  } catch {
    return null;
  }
}

export const ArticleSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "الرابط المختصر (slug) يجب أن لا يقل عن حرفين")
  .max(140, "الرابط المختصر طويل جدًا")
  .regex(
    SLUG_REGEX,
    "الرابط المختصر يجب أن يحتوي أحرفًا إنجليزية صغيرة وأرقامًا وشرطات (-) فقط"
  );

export const ArticleCategoryCreateSchema = z
  .object({
    nameAr: z
      .string()
      .transform(cleanArticleLine)
      .refine((v) => v.length >= 1 && v.length <= 80, {
        message: "اسم التصنيف بالعربية مطلوب (1 إلى 80 حرفًا)",
      }),
    nameEn: z
      .string()
      .transform(cleanArticleLine)
      .refine((v) => v.length >= 1 && v.length <= 80, {
        message: "اسم التصنيف بالإنجليزية مطلوب (1 إلى 80 حرفًا)",
      }),
    slug: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v.toLowerCase() : "")),
  })
  .superRefine((data, ctx) => {
    if (data.slug && !SLUG_REGEX.test(data.slug)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slug"],
        message: "slug التصنيف يجب أن يكون بأحرف إنجليزية وأرقام وشرطات فقط",
      });
    }
  });

export const ArticleStatusEnum = z.enum(["draft", "published"]);

export const ArticleInputSchema = z
  .object({
    slug: ArticleSlugSchema,
    status: ArticleStatusEnum,
    categoryId: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    coverImageUrl: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    coverImageAltAr: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleLine),
    coverImageAltEn: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleLine),
    titleAr: z.string().optional().default("").transform(cleanArticleLine),
    titleEn: z.string().optional().default("").transform(cleanArticleLine),
    excerptAr: z.string().optional().default("").transform(cleanArticleLine),
    excerptEn: z.string().optional().default("").transform(cleanArticleLine),
    contentAr: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleMarkdown),
    contentEn: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleMarkdown),
    seoDescriptionAr: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleLine),
    seoDescriptionEn: z
      .string()
      .optional()
      .default("")
      .transform(cleanArticleLine),
    publishedAt: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
  })
  .superRefine((data, ctx) => {
    if (
      data.categoryId &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        data.categoryId
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["categoryId"],
        message: "معرّف التصنيف غير صالح",
      });
    }

    if (!isValidArticleCoverUrl(data.coverImageUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coverImageUrl"],
        message: "رابط صورة الغلاف يجب أن يبدأ بـ https:// أو بمسار محلي /",
      });
    }

    if (data.coverImageAltAr.length > 200 || data.coverImageAltEn.length > 200) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coverImageAltAr"],
        message: "النص البديل للصورة يجب ألا يتجاوز 200 حرف",
      });
    }

    if (!data.titleAr && !data.titleEn) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["titleAr"],
        message: "يجب إدخال عنوان المقال بالعربية أو الإنجليزية على الأقل",
      });
    }

    if (data.titleAr.length > 220 || data.titleEn.length > 220) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["titleAr"],
        message: "عنوان المقال يجب ألا يتجاوز 220 حرفًا",
      });
    }

    if (data.excerptAr.length > 500 || data.excerptEn.length > 500) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["excerptAr"],
        message: "المقتطف يجب ألا يتجاوز 500 حرف",
      });
    }

    if (data.contentAr.length > 60000 || data.contentEn.length > 60000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["contentAr"],
        message: "محتوى المقال طويل جدًا (الحد الأقصى 60,000 حرف)",
      });
    }

    if (
      data.seoDescriptionAr.length > 320 ||
      data.seoDescriptionEn.length > 320
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["seoDescriptionAr"],
        message: "وصف SEO يجب ألا يتجاوز 320 حرفًا",
      });
    }

    if (data.publishedAt && Number.isNaN(new Date(data.publishedAt).getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["publishedAt"],
        message: "تاريخ النشر غير صالح",
      });
    }

    // If publishing, at least one language must have BOTH title and content
    if (data.status === "published") {
      const arReady = Boolean(data.titleAr && data.contentAr);
      const enReady = Boolean(data.titleEn && data.contentEn);
      if (!arReady && !enReady) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentAr"],
          message:
            "لا يمكن نشر المقال بدون عنوان ومحتوى كامل بلغة واحدة على الأقل (العربية أو الإنجليزية)",
        });
      }
    }
  });

export type ArticleInput = z.infer<typeof ArticleInputSchema>;

export const ArticleStatusPatchSchema = z.object({
  status: ArticleStatusEnum,
});
