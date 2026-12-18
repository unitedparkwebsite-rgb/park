import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import type { Locale } from "@/lib/i18n";
import { markdownToPlainText } from "@/lib/articles/markdown";
import { createAdminServiceClient } from "@/lib/supabase/server-ssr";
import { isSchemaMissingError } from "@/lib/supabase/admin-phase-b";
import {
  estimateReadingMinutes,
  getArticleAvailableLocales,
  hasArticleLocaleContent,
  type ArticleCategoryRecord,
  type ArticleRecord,
  type ArticleStatus,
  type PublicArticleDetail,
  type PublicArticleSummary,
} from "@/lib/validations/articles";

export const ARTICLES_CACHE_TAG = "public-articles";
export const ARTICLES_STORAGE_BUCKET = "article-images";
export const PUBLIC_ARTICLES_PAGE_SIZE = 9;

export function isArticlesSchemaMissingError(error: unknown): boolean {
  if (isSchemaMissingError(error)) return true;
  if (!error || typeof error !== "object") return false;
  const errObj = error as {
    code?: unknown;
    message?: unknown;
    details?: unknown;
    hint?: unknown;
    statusCode?: unknown;
  };
  const combined = [errObj.message, errObj.details, errObj.hint]
    .filter((part): part is string => typeof part === "string")
    .join(" ")
    .toLowerCase();

  if (!combined) return false;
  if (
    combined.includes("bucket not found") ||
    (combined.includes("article-images") && combined.includes("not found"))
  ) {
    return true;
  }

  return (
    (combined.includes("articles") || combined.includes("article_categories")) &&
    (combined.includes("does not exist") ||
      combined.includes("could not find") ||
      combined.includes("schema cache"))
  );
}

function mapCategoryRow(row: Record<string, unknown>): ArticleCategoryRecord | null {
  const id = typeof row.id === "string" ? row.id : "";
  const slug = typeof row.slug === "string" ? row.slug : "";
  if (!id || !slug) return null;
  return {
    id,
    slug,
    nameAr: typeof row.name_ar === "string" ? row.name_ar : "",
    nameEn: typeof row.name_en === "string" ? row.name_en : "",
    createdAt: typeof row.created_at === "string" ? row.created_at : "",
  };
}

export function mapArticleRow(
  row: Record<string, unknown>,
  categoryMap?: Map<string, ArticleCategoryRecord>
): ArticleRecord | null {
  const id = typeof row.id === "string" ? row.id : "";
  const slug = typeof row.slug === "string" ? row.slug : "";
  if (!id || !slug) return null;

  const status: ArticleStatus =
    row.status === "published" ? "published" : "draft";
  const categoryId = typeof row.category_id === "string" ? row.category_id : null;
  const joinedCategory =
    row.article_categories && typeof row.article_categories === "object"
      ? mapCategoryRow(row.article_categories as Record<string, unknown>)
      : categoryId && categoryMap
        ? (categoryMap.get(categoryId) ?? null)
        : null;

  return {
    id,
    slug,
    status,
    categoryId,
    category: joinedCategory,
    coverImageUrl:
      typeof row.cover_image_url === "string" && row.cover_image_url.trim()
        ? row.cover_image_url.trim()
        : null,
    coverImageAltAr:
      typeof row.cover_image_alt_ar === "string" ? row.cover_image_alt_ar : "",
    coverImageAltEn:
      typeof row.cover_image_alt_en === "string" ? row.cover_image_alt_en : "",
    titleAr: typeof row.title_ar === "string" ? row.title_ar : "",
    titleEn: typeof row.title_en === "string" ? row.title_en : "",
    excerptAr: typeof row.excerpt_ar === "string" ? row.excerpt_ar : "",
    excerptEn: typeof row.excerpt_en === "string" ? row.excerpt_en : "",
    contentAr: typeof row.content_ar === "string" ? row.content_ar : "",
    contentEn: typeof row.content_en === "string" ? row.content_en : "",
    seoDescriptionAr:
      typeof row.seo_description_ar === "string" ? row.seo_description_ar : "",
    seoDescriptionEn:
      typeof row.seo_description_en === "string" ? row.seo_description_en : "",
    publishedAt:
      typeof row.published_at === "string" ? row.published_at : null,
    createdAt: typeof row.created_at === "string" ? row.created_at : "",
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : "",
    createdByEmail:
      typeof row.created_by_email === "string" ? row.created_by_email : null,
    updatedByEmail:
      typeof row.updated_by_email === "string" ? row.updated_by_email : null,
  };
}

function buildExcerptFallback(explicit: string, content: string): string {
  if (explicit && explicit.trim()) return explicit.trim();
  const plain = markdownToPlainText(content);
  if (plain.length <= 170) return plain;
  return `${plain.slice(0, 167).trim()}...`;
}

export function toPublicArticleSummary(
  article: ArticleRecord,
  locale: Locale
): PublicArticleSummary | null {
  if (article.status !== "published") return null;
  if (!hasArticleLocaleContent(article, locale)) return null;

  const isAr = locale === "ar";
  const title = isAr ? article.titleAr.trim() : article.titleEn.trim();
  const content = isAr ? article.contentAr.trim() : article.contentEn.trim();
  const explicitExcerpt = isAr ? article.excerptAr : article.excerptEn;
  const coverAlt = isAr
    ? article.coverImageAltAr.trim() || title
    : article.coverImageAltEn.trim() || title;

  return {
    id: article.id,
    slug: article.slug,
    title,
    excerpt: buildExcerptFallback(explicitExcerpt, content),
    coverImageUrl: article.coverImageUrl,
    coverImageAlt: coverAlt,
    category: article.category
      ? {
          id: article.category.id,
          slug: article.category.slug,
          name: isAr
            ? article.category.nameAr || article.category.nameEn
            : article.category.nameEn || article.category.nameAr,
        }
      : null,
    publishedAt: article.publishedAt || article.createdAt,
    readingMinutes: estimateReadingMinutes(content, locale),
    availableLocales: getArticleAvailableLocales(article),
  };
}

export function toPublicArticleDetail(
  article: ArticleRecord,
  locale: Locale
): PublicArticleDetail | null {
  const summary = toPublicArticleSummary(article, locale);
  if (!summary) return null;

  const isAr = locale === "ar";
  const content = isAr ? article.contentAr.trim() : article.contentEn.trim();
  const seoExplicit = isAr
    ? article.seoDescriptionAr.trim()
    : article.seoDescriptionEn.trim();

  return {
    ...summary,
    content,
    seoDescription: seoExplicit || summary.excerpt,
    updatedAt: article.updatedAt || summary.publishedAt,
  };
}

async function fetchAllPublishedArticlesUncached(): Promise<{
  articles: ArticleRecord[];
  categories: ArticleCategoryRecord[];
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { articles: [], categories: [] };
  }

  try {
    const adminService = createAdminServiceClient();
    const [catRes, artRes] = await Promise.all([
      adminService
        .from("article_categories")
        .select("id, slug, name_ar, name_en, created_at")
        .order("name_ar", { ascending: true }),
      adminService
        .from("articles")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false }),
    ]);

    if (artRes.error) {
      if (!isArticlesSchemaMissingError(artRes.error)) {
        console.warn("[PublicArticles Fallback]:", artRes.error);
      }
      return { articles: [], categories: [] };
    }

    const categories: ArticleCategoryRecord[] = !catRes.error && catRes.data
      ? (catRes.data as Array<Record<string, unknown>>)
          .map(mapCategoryRow)
          .filter((c): c is ArticleCategoryRecord => c !== null)
      : [];
    const catMap = new Map(categories.map((c) => [c.id, c]));

    const articles = ((artRes.data as Array<Record<string, unknown>>) ?? [])
      .map((row) => mapArticleRow(row, catMap))
      .filter((a): a is ArticleRecord => a !== null);

    return { articles, categories };
  } catch (err) {
    if (!isArticlesSchemaMissingError(err)) {
      console.warn("[PublicArticles Exception]:", err);
    }
    return { articles: [], categories: [] };
  }
}

const getCachedPublishedDataset = unstable_cache(
  fetchAllPublishedArticlesUncached,
  ["public-articles-dataset-v1"],
  {
    tags: [ARTICLES_CACHE_TAG],
    revalidate: 300,
  }
);

async function getPublishedDatasetSafe(): Promise<{
  articles: ArticleRecord[];
  categories: ArticleCategoryRecord[];
}> {
  try {
    return await getCachedPublishedDataset();
  } catch {
    return { articles: [], categories: [] };
  }
}

/**
 * Pure check whether a locale has at least one published article.
 */
export async function hasPublishedArticlesForLocale(
  locale: Locale
): Promise<boolean> {
  const { articles } = await getPublishedDatasetSafe();
  return articles.some(
    (article) =>
      article.status === "published" && hasArticleLocaleContent(article, locale)
  );
}

export interface PublicArticlesListResult {
  items: PublicArticleSummary[];
  categories: Array<{ id: string; slug: string; name: string; count: number }>;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  activeCategorySlug: string | null;
}

export function buildPublicArticlesListFromRecords(
  records: ArticleRecord[],
  params: {
    locale: Locale;
    categorySlug?: string | null;
    page?: number;
    pageSize?: number;
  }
): PublicArticlesListResult {
  const { locale, categorySlug = null, page = 1 } = params;
  const pageSize = params.pageSize ?? PUBLIC_ARTICLES_PAGE_SIZE;

  const localizedSummaries = records
    .map((r) => toPublicArticleSummary(r, locale))
    .filter((item): item is PublicArticleSummary => item !== null);

  // Collect categories that actually have published articles in this locale
  const catCountMap = new Map<
    string,
    { id: string; slug: string; name: string; count: number }
  >();
  for (const item of localizedSummaries) {
    if (!item.category) continue;
    const existing = catCountMap.get(item.category.slug);
    if (existing) {
      existing.count++;
    } else {
      catCountMap.set(item.category.slug, {
        ...item.category,
        count: 1,
      });
    }
  }

  const normalizedCatSlug = categorySlug?.trim() || null;
  const validCatSlug =
    normalizedCatSlug && catCountMap.has(normalizedCatSlug)
      ? normalizedCatSlug
      : null;

  const filtered = validCatSlug
    ? localizedSummaries.filter((a) => a.category?.slug === validCatSlug)
    : localizedSummaries;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    categories: Array.from(catCountMap.values()),
    totalItems,
    totalPages,
    currentPage: safePage,
    activeCategorySlug: validCatSlug,
  };
}

export async function getPublicArticlesList(params: {
  locale: Locale;
  categorySlug?: string | null;
  page?: number;
  pageSize?: number;
}): Promise<PublicArticlesListResult> {
  const { articles } = await getPublishedDatasetSafe();
  return buildPublicArticlesListFromRecords(articles, params);
}

export async function getPublicArticleBySlug(
  slug: string,
  locale: Locale
): Promise<{
  article: PublicArticleDetail | null;
  related: PublicArticleSummary[];
}> {
  const { articles } = await getPublishedDatasetSafe();
  const found = articles.find((a) => a.slug === slug);
  if (!found) {
    return { article: null, related: [] };
  }

  const detail = toPublicArticleDetail(found, locale);
  if (!detail) {
    return { article: null, related: [] };
  }

  const sameCategory: PublicArticleSummary[] = [];
  for (const candidate of articles) {
    if (candidate.id === found.id) continue;
    if (found.categoryId && candidate.categoryId !== found.categoryId) continue;
    const summary = toPublicArticleSummary(candidate, locale);
    if (summary) {
      sameCategory.push(summary);
      if (sameCategory.length >= 3) break;
    }
  }

  return { article: detail, related: sameCategory };
}

export interface SitemapArticleEntry {
  slug: string;
  availableLocales: Locale[];
  lastModified: string;
}

export async function getPublishedArticlesForSitemap(): Promise<
  SitemapArticleEntry[]
> {
  try {
    const { articles } = await getPublishedDatasetSafe();
    const out: SitemapArticleEntry[] = [];
    for (const art of articles) {
      if (art.status !== "published") continue;
      const availableLocales = getArticleAvailableLocales(art);
      if (availableLocales.length === 0) continue;
      out.push({
        slug: art.slug,
        availableLocales,
        lastModified: art.updatedAt || art.publishedAt || art.createdAt,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export interface AdminArticlesListState {
  articles: ArticleRecord[];
  categories: ArticleCategoryRecord[];
  supported: boolean;
  publishedCount: number;
  draftCount: number;
}

export async function getAdminArticlesList(params?: {
  search?: string;
  status?: "all" | ArticleStatus;
}): Promise<AdminArticlesListState> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      articles: [],
      categories: [],
      supported: false,
      publishedCount: 0,
      draftCount: 0,
    };
  }

  const adminService = createAdminServiceClient();
  const [catRes, artRes] = await Promise.all([
    adminService
      .from("article_categories")
      .select("id, slug, name_ar, name_en, created_at")
      .order("name_ar", { ascending: true }),
    adminService
      .from("articles")
      .select(
        "id, slug, status, category_id, cover_image_url, title_ar, title_en, published_at, created_at, updated_at, created_by_email, updated_by_email"
      )
      .order("updated_at", { ascending: false }),
  ]);

  const supported =
    (!artRes.error || !isArticlesSchemaMissingError(artRes.error)) &&
    (!catRes.error || !isArticlesSchemaMissingError(catRes.error));

  if (!supported) {
    return {
      articles: [],
      categories: [],
      supported: false,
      publishedCount: 0,
      draftCount: 0,
    };
  }

  const categories = !catRes.error && catRes.data
    ? (catRes.data as Array<Record<string, unknown>>)
        .map(mapCategoryRow)
        .filter((c): c is ArticleCategoryRecord => c !== null)
    : [];
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const allArticles = !artRes.error && artRes.data
    ? (artRes.data as Array<Record<string, unknown>>)
        .map((row) => mapArticleRow(row, catMap))
        .filter((a): a is ArticleRecord => a !== null)
    : [];

  let publishedCount = 0;
  let draftCount = 0;
  for (const a of allArticles) {
    if (a.status === "published") publishedCount++;
    else draftCount++;
  }

  const searchLower = params?.search?.trim().toLowerCase() || "";
  const statusFilter = params?.status ?? "all";

  const filtered = allArticles.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (!searchLower) return true;
    return (
      a.titleAr.toLowerCase().includes(searchLower) ||
      a.titleEn.toLowerCase().includes(searchLower) ||
      a.slug.toLowerCase().includes(searchLower) ||
      (a.category?.nameAr.toLowerCase().includes(searchLower) ?? false) ||
      (a.category?.nameEn.toLowerCase().includes(searchLower) ?? false)
    );
  });

  return {
    articles: filtered,
    categories,
    supported: true,
    publishedCount,
    draftCount,
  };
}

export async function getAdminArticleById(id: string): Promise<{
  article: ArticleRecord | null;
  categories: ArticleCategoryRecord[];
  supported: boolean;
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { article: null, categories: [], supported: false };
  }

  const adminService = createAdminServiceClient();
  const [catRes, artRes] = await Promise.all([
    adminService
      .from("article_categories")
      .select("id, slug, name_ar, name_en, created_at")
      .order("name_ar", { ascending: true }),
    adminService.from("articles").select("*").eq("id", id).maybeSingle(),
  ]);

  const supported =
    (!artRes.error || !isArticlesSchemaMissingError(artRes.error)) &&
    (!catRes.error || !isArticlesSchemaMissingError(catRes.error));

  if (!supported) {
    return { article: null, categories: [], supported: false };
  }

  const categories = !catRes.error && catRes.data
    ? (catRes.data as Array<Record<string, unknown>>)
        .map(mapCategoryRow)
        .filter((c): c is ArticleCategoryRecord => c !== null)
    : [];
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const article =
    !artRes.error && artRes.data
      ? mapArticleRow(artRes.data as Record<string, unknown>, catMap)
      : null;

  return { article, categories, supported: true };
}

export async function getAdminArticleCategories(): Promise<{
  categories: ArticleCategoryRecord[];
  supported: boolean;
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { categories: [], supported: false };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("article_categories")
    .select("id, slug, name_ar, name_en, created_at")
    .order("name_ar", { ascending: true });

  if (error) {
    if (isArticlesSchemaMissingError(error)) {
      return { categories: [], supported: false };
    }
    return { categories: [], supported: true };
  }

  return {
    categories: ((data as Array<Record<string, unknown>>) ?? [])
      .map(mapCategoryRow)
      .filter((c): c is ArticleCategoryRecord => c !== null),
    supported: true,
  };
}

export async function getAdminArticlesSummary(): Promise<{
  supported: boolean;
  publishedCount: number;
  draftCount: number;
  latestUpdatedAt: string | null;
}> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      supported: false,
      publishedCount: 0,
      draftCount: 0,
      latestUpdatedAt: null,
    };
  }

  const adminService = createAdminServiceClient();
  const { data, error } = await adminService
    .from("articles")
    .select("status, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    if (isArticlesSchemaMissingError(error)) {
      return {
        supported: false,
        publishedCount: 0,
        draftCount: 0,
        latestUpdatedAt: null,
      };
    }
    return {
      supported: true,
      publishedCount: 0,
      draftCount: 0,
      latestUpdatedAt: null,
    };
  }

  const rows = (data as Array<{ status?: string; updated_at?: string }>) ?? [];
  let publishedCount = 0;
  let draftCount = 0;
  for (const r of rows) {
    if (r.status === "published") publishedCount++;
    else draftCount++;
  }

  return {
    supported: true,
    publishedCount,
    draftCount,
    latestUpdatedAt: rows[0]?.updated_at ?? null,
  };
}

/**
 * Purges cached articles tag and revalidates layouts, article list/detail routes, and sitemap.
 */
export function revalidateArticlesCache(slugs: string[] = []): void {
  try {
    revalidateTag(ARTICLES_CACHE_TAG, { expire: 0 });
  } catch (err) {
    console.warn("[revalidateTag articles Warning]:", err);
  }

  const paths: Array<[string, "layout" | "page"]> = [
    ["/[locale]", "layout"],
    ["/sitemap.xml", "page"],
  ];

  const uniqueSlugs = Array.from(new Set(slugs.filter(Boolean)));
  for (const slug of uniqueSlugs) {
    paths.push([`/ar/articles/${slug}`, "page"]);
    paths.push([`/en/articles/${slug}`, "page"]);
  }

  for (const [path, type] of paths) {
    try {
      revalidatePath(path, type);
    } catch (err) {
      console.warn("[revalidatePath articles Warning]:", path, err);
    }
  }
}
