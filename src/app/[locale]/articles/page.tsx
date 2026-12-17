import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  FileText,
} from "lucide-react";
import { ArticleImage } from "@/components/articles/ArticleImage";
import { Reveal } from "@/components/MotionProvider";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { resolveSiteBaseUrl } from "@/lib/site-url";
import {
  getPublicArticlesList,
  hasPublishedArticlesForLocale,
  PUBLIC_ARTICLES_PAGE_SIZE,
} from "@/lib/supabase/articles";

export const revalidate = 300;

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
  if (locale === "en") {
    return `${m} min read`;
  }
  if (m === 1) return "دقيقة واحدة قراءة";
  if (m === 2) return "دقيقتان قراءة";
  if (m <= 10) return `${m} دقائق قراءة`;
  return `${m} دقيقة قراءة`;
}

function buildArticlesHref(
  locale: Locale,
  categorySlug: string | null,
  page: number
): string {
  const sp = new URLSearchParams();
  if (categorySlug) sp.set("category", categorySlug);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/${locale}/articles?${qs}` : `/${locale}/articles`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return { robots: { index: false, follow: false } };
  }
  const isRtl = locale === "ar";
  const baseUrl = resolveSiteBaseUrl();
  const [hasAr, hasEn] = await Promise.all([
    hasPublishedArticlesForLocale("ar"),
    hasPublishedArticlesForLocale("en"),
  ]);

  const languages: Record<string, string> = {};
  if (hasAr) languages.ar = `${baseUrl}/ar/articles`;
  if (hasEn) languages.en = `${baseUrl}/en/articles`;

  return {
    title: isRtl
      ? "المقالات والمعرفة الهندسية | مجموعة بارك المتحدة"
      : "Articles & Engineering Insights | United Park Group",
    description: isRtl
      ? "مقالات ودراسات تقنية من مجموعة بارك المتحدة حول أنظمة المضخات ومعالجة المياه والمقاولات الكهروميكانيكية والتطوير العقاري في المملكة."
      : "Technical articles and corporate insights from United Park Group on pumping infrastructure, water systems, MEP contracting, and real estate development.",
    alternates: {
      canonical: `${baseUrl}/${locale}/articles`,
      ...(Object.keys(languages).length > 1 ? { languages } : {}),
    },
    ...(hasAr || hasEn ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function PublicArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const sp = await searchParams;
  const rawPage = Number.parseInt(sp.page || "1", 10);
  const requestedPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const categorySlug = sp.category?.trim() || null;

  const listResult = await getPublicArticlesList({
    locale,
    categorySlug,
    page: requestedPage,
    pageSize: PUBLIC_ARTICLES_PAGE_SIZE,
  });

  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <>
      <section className="border-b border-[#DCE1E8] bg-white bg-architectural-grid">
        <div className="mx-auto max-w-[1360px] px-6 py-12 sm:py-16 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE1E8] pb-4 text-xs text-[#767E80]">
            <div className="flex items-center gap-2">
              <Link
                href={`/${locale}`}
                className="inline-flex min-h-[44px] items-center -my-2 hover:text-[#244976] lg:my-0 lg:min-h-0"
              >
                {isRtl ? "الرئيسية" : "Home"}
              </Link>
              <span>/</span>
              <span className="font-medium text-[#244976]">
                {isRtl ? "المقالات" : "Articles"}
              </span>
            </div>
            {listResult.totalItems > 0 && (
              <span className="font-mono-tech text-xs font-medium text-[#244976]">
                {isRtl
                  ? `${listResult.totalItems} مقال`
                  : `${listResult.totalItems} ${
                      listResult.totalItems === 1 ? "Article" : "Articles"
                    }`}
              </span>
            )}
          </div>

          <Reveal>
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p
                  className={`font-mono-tech text-xs font-semibold text-[#244976] ${
                    isRtl ? "" : "uppercase tracking-[0.18em]"
                  }`}
                >
                  {isRtl ? "مجموعة بارك المتحدة · المعرفة الهندسية" : "KNOWLEDGE & INSIGHTS"}
                </p>
                <h1 className="mt-3 text-3xl font-semibold leading-tight text-[#0F2036] sm:text-4xl lg:text-[44px]">
                  {isRtl
                    ? "المقالات والأخبار الهندسية"
                    : "Articles & Engineering Insights"}
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="text-sm leading-relaxed text-[#465466] sm:text-[15px]">
                  {isRtl
                    ? "مقالات تقنية ومستجدات مؤسسية توثّق خبرات مجموعة بارك المتحدة في البنية التحتية المائية والمقاولات والتطوير العقاري."
                    : "Technical perspectives, engineering briefs, and corporate updates from United Park Group across Saudi Arabia."}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F8FA] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          {/* Category Filter Strip */}
          {listResult.categories.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2 border border-[#DCE1E8] bg-white p-3.5 sm:p-4">
              <Link
                href={buildArticlesHref(locale, null, 1)}
                className={`inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-xs font-semibold border transition-colors ${
                  listResult.activeCategorySlug === null
                    ? "border-[#244976] bg-[#244976] text-white"
                    : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]"
                }`}
              >
                <span>{isRtl ? "جميع التصنيفات" : "All Categories"}</span>
              </Link>

              {listResult.categories.map((cat) => {
                const active = listResult.activeCategorySlug === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={buildArticlesHref(locale, cat.slug, 1)}
                    className={`inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-xs font-semibold border transition-colors ${
                      active
                        ? "border-[#244976] bg-[#244976] text-white"
                        : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`px-1.5 py-0.5 text-xs font-mono-tech ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#465466] border border-[#DCE1E8]"
                      }`}
                    >
                      {cat.count}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Articles Grid OR Friendly Empty State */}
          {listResult.items.length === 0 ? (
            <div className="border border-[#DCE1E8] bg-white px-6 py-14 text-center sm:px-10 sm:py-20">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#DCE1E8] bg-[#F7F8FA] text-[#244976]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-[#0F2036]">
                {isRtl
                  ? "لا توجد مقالات منشورة حاليًا"
                  : "No Published Articles Yet"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#465466]">
                {isRtl
                  ? "سيتم نشر المقالات والدراسات الهندسية هنا فور اعتمادها. يمكنك استعراض سجل مشاريعنا الموثقة أو التواصل معنا لطلب خدمة."
                  : "Technical insights and corporate articles will appear here once published. You can explore our documented project registry or request a service."}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={`/${locale}/projects`}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#244976] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B385C] transition-colors"
                >
                  <span>{isRtl ? "استعراض المشاريع" : "Explore Projects"}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href={`/${locale}/request-service`}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#DCE1E8] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976] transition-colors"
                >
                  <span>{isRtl ? "طلب خدمة" : "Request a Service"}</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {listResult.items.map((article, idx) => (
                  <Reveal key={article.id} delay={Math.min(idx * 0.04, 0.2)}>
                    <article className="group flex h-full flex-col border border-[#DCE1E8] bg-white transition-all duration-200 hover:border-[#244976] hover:shadow-md motion-reduce:transition-none">
                      <Link
                        href={`/${locale}/articles/${article.slug}`}
                        className="relative block aspect-video w-full overflow-hidden border-b border-[#DCE1E8] bg-[#EFF2F5]"
                      >
                        {article.coverImageUrl ? (
                          <ArticleImage
                            src={article.coverImageUrl}
                            alt={article.coverImageAlt}
                            fill
                            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EFF2F5] to-[#DCE1E8]/60 text-[#244976]/45">
                            <FileText className="h-10 w-10" />
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#767E80]">
                          {article.category ? (
                            <span className="inline-flex items-center border border-[#244976]/20 bg-[#EFF2F5] px-2.5 py-0.5 text-xs font-semibold text-[#244976]">
                              {article.category.name}
                            </span>
                          ) : (
                            <span className="inline-flex items-center border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-0.5 text-xs font-medium text-[#465466]">
                              {isRtl ? "مقال عام" : "Article"}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1.5 text-xs text-[#465466]">
                            <Clock className="h-3.5 w-3.5 text-[#767E80]" />
                            <span>
                              {formatReadingTimeLabel(
                                article.readingMinutes,
                                locale
                              )}
                            </span>
                          </span>
                        </div>

                        <h2 className="mt-3.5 text-lg font-semibold leading-snug text-[#0F2036] group-hover:text-[#244976] transition-colors">
                          <Link
                            href={`/${locale}/articles/${article.slug}`}
                            className="focus:outline-none"
                          >
                            {article.title}
                          </Link>
                        </h2>

                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#465466] line-clamp-3">
                          {article.excerpt}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DCE1E8]/80 pt-4 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[#767E80]">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>
                              {formatPublicDate(article.publishedAt, locale)}
                            </span>
                          </span>

                          <Link
                            href={`/${locale}/articles/${article.slug}`}
                            className="inline-flex min-h-[44px] lg:min-h-0 items-center gap-1.5 font-semibold text-[#244976] hover:text-[#0F2036]"
                          >
                            <span>{isRtl ? "اقرأ المقال" : "Read Article"}</span>
                            <Arrow className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              {/* Pagination */}
              {listResult.totalPages > 1 && (
                <nav
                  aria-label={isRtl ? "ترقيم صفحات المقالات" : "Articles pagination"}
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  {listResult.currentPage > 1 && (
                    <Link
                      href={buildArticlesHref(
                        locale,
                        listResult.activeCategorySlug,
                        listResult.currentPage - 1
                      )}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#DCE1E8] bg-white px-3.5 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976]"
                    >
                      {isRtl ? "السابق" : "Previous"}
                    </Link>
                  )}

                  {Array.from(
                    { length: listResult.totalPages },
                    (_, i) => i + 1
                  ).map((pageNum) => {
                    const isCurrent = pageNum === listResult.currentPage;
                    return (
                      <Link
                        key={pageNum}
                        href={buildArticlesHref(
                          locale,
                          listResult.activeCategorySlug,
                          pageNum
                        )}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border px-3 text-xs font-semibold font-mono-tech ${
                          isCurrent
                            ? "border-[#244976] bg-[#244976] text-white"
                            : "border-[#DCE1E8] bg-white text-[#0F2036] hover:border-[#244976]"
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}

                  {listResult.currentPage < listResult.totalPages && (
                    <Link
                      href={buildArticlesHref(
                        locale,
                        listResult.activeCategorySlug,
                        listResult.currentPage + 1
                      )}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#DCE1E8] bg-white px-3.5 text-xs font-semibold text-[#0F2036] hover:border-[#244976] hover:text-[#244976]"
                    >
                      {isRtl ? "التالي" : "Next"}
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
