import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, Tag } from "lucide-react";
import { ArticleImage } from "@/components/articles/ArticleImage";
import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { ArticleShareBar } from "@/components/articles/ArticleShareBar";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { resolveSiteBaseUrl } from "@/lib/site-url";
import { getPublicArticleBySlug } from "@/lib/supabase/articles";
import { resolveArticleImageSrc } from "@/lib/validations/articles";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

function formatPublicDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US",
    {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  ).format(d);
}

function formatReadingTimeLabel(minutes: number, locale: Locale): string {
  const m = Math.max(1, Math.round(minutes));
  if (locale === "en") return `${m} min read`;
  if (m === 1) return "دقيقة واحدة قراءة";
  if (m === 2) return "دقيقتان قراءة";
  if (m <= 10) return `${m} دقائق قراءة`;
  return `${m} دقيقة قراءة`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    return {
      title: "Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { article } = await getPublicArticleBySlug(slug, locale);
  if (!article) {
    return {
      title:
        locale === "ar"
          ? "المقال غير موجود | مجموعة بارك المتحدة"
          : "Article Not Found | United Park Group",
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = resolveSiteBaseUrl();
  const canonicalUrl = `${baseUrl}/${locale}/articles/${article.slug}`;
  const languages: Record<string, string> = {};
  if (article.availableLocales.includes("ar")) {
    languages.ar = `${baseUrl}/ar/articles/${article.slug}`;
  }
  if (article.availableLocales.includes("en")) {
    languages.en = `${baseUrl}/en/articles/${article.slug}`;
  }

  const resolvedCover = resolveArticleImageSrc(article.coverImageUrl);
  const ogImageUrl = resolvedCover
    ? resolvedCover.src.startsWith("/")
      ? `${baseUrl}${resolvedCover.src}`
      : resolvedCover.src
    : undefined;

  return {
    title:
      locale === "ar"
        ? `${article.title} | مقالات مجموعة بارك المتحدة`
        : `${article.title} | United Park Group Articles`,
    description: article.seoDescription,
    alternates: {
      canonical: canonicalUrl,
      ...(Object.keys(languages).length > 1 ? { languages } : {}),
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: article.title,
      description: article.seoDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                alt: article.coverImageAlt || article.title,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function PublicArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const { article, related } = await getPublicArticleBySlug(slug, locale);
  if (!article) {
    notFound();
  }

  const isRtl = locale === "ar";
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const baseUrl = resolveSiteBaseUrl();
  const articleUrl = `${baseUrl}/${locale}/articles/${article.slug}`;

  const resolvedCover = resolveArticleImageSrc(article.coverImageUrl);
  const jsonLdImage = resolvedCover
    ? resolvedCover.src.startsWith("/")
      ? `${baseUrl}${resolvedCover.src}`
      : resolvedCover.src
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription,
    inLanguage: locale,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: articleUrl,
    ...(jsonLdImage ? { image: [jsonLdImage] } : {}),
    publisher: {
      "@type": "Organization",
      name: isRtl ? "مجموعة بارك المتحدة" : "United Park Group",
      url: baseUrl,
    },
  };

  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />

      <article className="bg-[#F7F8FA]">
        {/* Top Editorial Header */}
        <header className="border-b border-[#DCE1E8] bg-white bg-architectural-grid">
          <div className="mx-auto max-w-[1040px] px-5 py-8 sm:px-6 sm:py-12 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] pb-4 text-xs text-[#767E80]">
              <nav
                aria-label={isRtl ? "مسار المقال" : "Breadcrumb"}
                className="flex flex-wrap items-center gap-2 min-w-0"
              >
                <Link
                  href={`/${locale}`}
                  className="inline-flex min-h-[44px] lg:min-h-0 items-center hover:text-[#244976]"
                >
                  {isRtl ? "الرئيسية" : "Home"}
                </Link>
                <span>/</span>
                <Link
                  href={`/${locale}/articles`}
                  className="inline-flex min-h-[44px] lg:min-h-0 items-center hover:text-[#244976]"
                >
                  {isRtl ? "المقالات" : "Articles"}
                </Link>
                <span>/</span>
                <span className="truncate font-medium text-[#244976] max-w-[200px] sm:max-w-xs">
                  {article.title}
                </span>
              </nav>

              <Link
                href={`/${locale}/articles`}
                className="inline-flex min-h-[44px] lg:min-h-0 items-center gap-1.5 font-semibold text-[#244976] hover:text-[#0F2036]"
              >
                <BackArrow className="h-3.5 w-3.5" />
                <span>{isRtl ? "العودة إلى المقالات" : "Back to Articles"}</span>
              </Link>
            </div>

            <div className="mt-7 max-w-[780px]">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#465466]">
                {article.category && (
                  <Link
                    href={`/${locale}/articles?category=${encodeURIComponent(
                      article.category.slug
                    )}`}
                    className="inline-flex items-center gap-1.5 border border-[#244976]/20 bg-[#EFF2F5] px-2.5 py-1 text-xs font-semibold text-[#244976] hover:border-[#244976]"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    <span>{article.category.name}</span>
                  </Link>
                )}

                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#767E80]" />
                  <time dateTime={article.publishedAt}>
                    {formatPublicDate(article.publishedAt, locale)}
                  </time>
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#767E80]" />
                  <span>
                    {formatReadingTimeLabel(article.readingMinutes, locale)}
                  </span>
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-semibold leading-snug text-[#0F2036] sm:text-4xl sm:leading-tight">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="mt-4 text-base leading-relaxed text-[#465466]">
                  {article.excerpt}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Body Container */}
        <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-6 sm:py-12 lg:px-10">
          <div className="border border-[#DCE1E8] bg-white p-5 sm:p-8 lg:p-10 shadow-xs">
            {article.coverImageUrl && (
              <div className="mb-8 overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5]">
                <div className="relative aspect-video w-full overflow-hidden">
                  <ArticleImage
                    src={article.coverImageUrl}
                    alt={article.coverImageAlt}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 960px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            <div className="mx-auto max-w-[720px]">
              <ArticleMarkdown content={article.content} />

              <div className="mt-10">
                <ArticleShareBar
                  locale={locale}
                  url={articleUrl}
                  title={article.title}
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href={`/${locale}/articles`}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976] transition-colors"
                >
                  <BackArrow className="h-4 w-4" />
                  <span>
                    {isRtl ? "استعراض كافة المقالات" : "Browse All Articles"}
                  </span>
                </Link>

                <Link
                  href={`/${locale}/request-service`}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#244976] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1B385C] transition-colors"
                >
                  <span>{isRtl ? "اطلب استشارة هندسية" : "Request Engineering Consultation"}</span>
                  <ForwardArrow className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Related Articles (up to 3 in same category) */}
          {related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-articles-heading">
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2
                  id="related-articles-heading"
                  className="text-lg sm:text-xl font-semibold text-[#0F2036]"
                >
                  {isRtl ? "مقالات ذات صلة" : "Related Articles"}
                </h2>
                <Link
                  href={`/${locale}/articles`}
                  className="inline-flex min-h-[44px] lg:min-h-0 items-center gap-1.5 text-xs font-semibold text-[#244976] hover:text-[#0F2036]"
                >
                  <span>{isRtl ? "عرض الكل" : "View All"}</span>
                  <ForwardArrow className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/${locale}/articles/${item.slug}`}
                    className="group flex flex-col border border-[#DCE1E8] bg-white p-5 transition-colors hover:border-[#244976]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#767E80]">
                      <span>{formatPublicDate(item.publishedAt, locale)}</span>
                      <span>
                        {formatReadingTimeLabel(item.readingMinutes, locale)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold leading-snug text-[#0F2036] group-hover:text-[#244976] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#465466] line-clamp-3">
                      {item.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
