import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Landmark,
  Layers,
  MapPin,
} from "lucide-react";
import { SubpageHeader } from "@/components/SubpageHeader";
import {
  CITY_LABELS,
  PROJECTS,
  SECTOR_CATEGORY_LABELS,
  WORK_SCOPE_LABELS,
  hasRichCaseStudy,
} from "@/data/projects";
import { UI_COPY, isValidLocale, type Locale } from "@/lib/i18n";
import { getMergedProjects } from "@/lib/supabase/projects";
import { resolveProjectImageSrc } from "@/lib/validations/projects-cms";

export const dynamicParams = true;
export const revalidate = 300;

export function generateStaticParams() {
  const locales: Locale[] = ["ar", "en"];
  const richProjects = PROJECTS.filter(hasRichCaseStudy);
  return locales.flatMap((locale) =>
    richProjects.map((project) => ({
      locale,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const projects = await getMergedProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return {
      title: "Project Not Found | United Park Group",
      robots: { index: false, follow: false },
    };
  }
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? `${project.nameAr} | مشاريع مجموعة بارك المتحدة`
      : `${project.nameEn} | United Park Group Projects`,
    description: isRtl ? project.scopeAr : project.scopeEn,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const projects = await getMergedProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const isRtl = locale === "ar";
  const copy = UI_COPY[locale];
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const sectorLabel = SECTOR_CATEGORY_LABELS[project.sectorCategory];
  const isCompleted = project.completionState === "completed";
  const hasGallery = project.hasPhoto && project.images.length > 0;

  const divisionLinks = project.divisions.map((div) => ({
    slug: div,
    name:
      div === "park-pumps"
        ? isRtl
          ? "شركة بارك لحلول وأنظمة ضخ المياه"
          : "Park Water Pumping Solutions"
        : isRtl
        ? "شركة بارك للمقاولات العامة والإلكتروميكانيكا"
        : "Park General Contracting & MEP",
  }));

  const disciplineTags = Array.from(
    new Set([
      ...project.workScopes.map((ws) =>
        isRtl ? WORK_SCOPE_LABELS[ws].ar : WORK_SCOPE_LABELS[ws].en
      ),
      ...(isRtl ? project.applicationsAr : project.applicationsEn),
    ])
  );

  const relatedProjects = projects.filter(
    (p) => p.id !== project.id && p.sectorCategory === project.sectorCategory
  ).slice(0, 3);

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? sectorLabel.ar : sectorLabel.en}
        title={isRtl ? project.nameAr : project.nameEn}
        description={isRtl ? project.nameEn : project.nameAr}
        breadcrumbLabel={project.code}
        metaBadge={`${project.code} · ${
          isRtl ? project.locationAr : project.locationEn
        }`}
      />

      <section className="bg-[#F7F8FA] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
          {/* Navigation & Status Strip */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-[#DCE1E8] bg-white p-4">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#244976] hover:text-[#0F2036] max-lg:min-h-[44px]"
            >
              <span>
                {isRtl ? "العودة إلى سجل المشاريع" : "Back to Projects Registry"}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {project.isGovernment && (
                <span className="inline-flex items-center gap-1.5 border border-[#244976]/25 bg-[#EEF3F8] px-3 py-1 text-xs font-semibold text-[#244976]">
                  <Landmark className="h-3.5 w-3.5" />
                  <span>
                    {isRtl ? "القطاع الحكومي والمرافق العامة" : "Public & Institutional Sector"}
                  </span>
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isRtl ? "منجز" : "Completed"}</span>
                </span>
              )}
            </div>
          </div>

          {hasGallery ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Main Column: Gallery + Scope */}
              <div className="space-y-8 lg:col-span-8">
                <div className="border border-[#DCE1E8] bg-white p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between text-xs text-[#465466]">
                    <span className="inline-flex items-center gap-1.5 font-mono-tech uppercase tracking-wider text-[#244976]">
                      <Camera className="h-4 w-4" />
                      <span>
                        {isRtl
                          ? `صور التوثيق الميداني (${project.images.length})`
                          : `SITE PHOTOGRAPHY (${project.images.length})`}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {project.images.map((img, i) => {
                      const imgResolved = resolveProjectImageSrc(img.src);
                      if (!imgResolved) return null;
                      return (
                        <div
                          key={img.src}
                          className={`relative overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5] ${
                            i === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[16/10]"
                          }`}
                        >
                          <Image
                            src={imgResolved.src}
                            alt={isRtl ? img.altAr : img.altEn}
                            fill
                            sizes="(max-width: 768px) 100vw, 840px"
                            className="object-cover"
                            priority={i === 0}
                            {...(imgResolved.unoptimized ? { unoptimized: true } : {})}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Scope of Works */}
                <div className="border border-[#DCE1E8] bg-white p-6 sm:p-8">
                  <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#244976]">
                    {isRtl ? "نطاق العمل والتفاصيل الهندسية" : "SCOPE OF WORK & ENGINEERING"}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#465466] sm:text-base">
                    {isRtl ? project.scopeAr : project.scopeEn}
                  </p>

                  <div className="mt-6 border-t border-[#DCE1E8] pt-5">
                    <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {isRtl ? "التخصصات المنفذة" : "WORK SCOPES"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.workScopes.map((ws) => (
                        <span
                          key={ws}
                          className="border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-1 text-xs font-medium text-[#0F2036]"
                        >
                          {isRtl
                            ? WORK_SCOPE_LABELS[ws].ar
                            : WORK_SCOPE_LABELS[ws].en}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar: Technical Ledger */}
              <aside className="space-y-6 lg:col-span-4">
                <dl className="grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8]">
                  <div className="bg-white p-5">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {copy.locationLabel}
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#0F2036]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#244976]" />
                      <span>{isRtl ? project.locationAr : project.locationEn}</span>
                    </dd>
                  </div>

                  {project.clientEn && (
                    <div className="bg-white p-5">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {isRtl ? "الجهة / العميل" : "CLIENT / AUTHORITY"}
                      </dt>
                      <dd className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-[#0F2036]">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#244976]" />
                        <span>
                          {isRtl
                            ? project.clientAr ?? project.clientEn
                            : project.clientEn}
                        </span>
                      </dd>
                    </div>
                  )}

                  {project.consultantEn && (
                    <div className="bg-white p-5">
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {isRtl ? "الاستشاري / الجهة المشرفة" : "CONSULTANT / SUPERVISION"}
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-[#0F2036]">
                        {isRtl
                          ? project.consultantAr ?? project.consultantEn
                          : project.consultantEn}
                      </dd>
                    </div>
                  )}

                  <div className="bg-white p-5">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {isRtl ? "القطاع الهندسي المنفذ" : "EXECUTING DIVISION"}
                    </dt>
                    <dd className="mt-2 space-y-1.5">
                      {divisionLinks.map((div) => (
                        <div key={div.slug} className="flex items-start gap-1.5 text-xs font-medium text-[#0F2036]">
                          <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#244976]" />
                          <span>{div.name}</span>
                        </div>
                      ))}
                    </dd>
                  </div>

                  <div className="bg-white p-5">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {copy.productsLabel}
                    </dt>
                    <dd className="mt-1.5 font-mono-tech text-sm font-semibold text-[#244976]">
                      {project.products.join(" · ")}
                    </dd>
                  </div>

                  <div className="bg-white p-5">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {copy.applicationLabel}
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {(isRtl ? project.applicationsAr : project.applicationsEn).map(
                        (a) => (
                          <span
                            key={a}
                            className="border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-0.5 text-xs text-[#0F2036]"
                          >
                            {a}
                          </span>
                        )
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="border border-[#244976] bg-[#0F2036] p-6 text-white">
                  <p className="text-sm font-semibold">
                    {isRtl
                      ? "هل لديكم مشروع مماثل؟"
                      : "Planning a Similar Installation?"}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E2E4E3]/85">
                    {isRtl
                      ? "تواصل مع فرقنا الهندسية لطلب دراسة فنية أو عرض توريد وتنفيذ."
                      : "Engage our engineering teams for technical selection, BOQ supply, or turnkey execution."}
                  </p>
                  <Link
                    href={`/${locale}/request-service`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#244976] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B385C]"
                  >
                    <span>{copy.requestService}</span>
                    <Arrow className="h-4 w-4" />
                  </Link>
                </div>
              </aside>
            </div>
          ) : (
            /* Editorial Compact Architectural Specification Layout for Non-Photographed Records */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Primary Engineering Specification Sheet */}
              <div className="border border-[#DCE1E8] bg-white lg:col-span-8">
                {/* 1. Engineering Scope */}
                <div className="border-b border-[#DCE1E8] p-6 sm:p-8">
                  <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#244976]">
                    {isRtl
                      ? "نطاق العمل والتوصيف الهندسي"
                      : "ENGINEERING SCOPE & SPECIFICATION"}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-[#0F2036] sm:text-[17px]">
                    {isRtl ? project.scopeAr : project.scopeEn}
                  </p>
                </div>

                {/* 2. Institutional Metadata Matrix */}
                <dl className="grid grid-cols-1 gap-px border-b border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-2">
                  <div className="bg-white p-5 sm:p-6">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {copy.locationLabel}
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#0F2036]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#244976]" />
                      <span>{isRtl ? project.locationAr : project.locationEn}</span>
                    </dd>
                  </div>

                  <div className="bg-white p-5 sm:p-6">
                    <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {isRtl ? "القطاع الهندسي المنفذ" : "EXECUTING DIVISION"}
                    </dt>
                    <dd className="mt-1.5 space-y-1.5">
                      {divisionLinks.map((div) => (
                        <Link
                          key={div.slug}
                          href={`/${locale}/businesses/${div.slug}`}
                          className="flex items-start gap-1.5 text-xs font-semibold text-[#244976] hover:underline sm:text-sm"
                        >
                          <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{div.name}</span>
                        </Link>
                      ))}
                    </dd>
                  </div>

                  {project.clientEn && (
                    <div
                      className={`bg-white p-5 sm:p-6 ${
                        !project.consultantEn ? "sm:col-span-2" : ""
                      }`}
                    >
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {isRtl ? "الجهة / العميل" : "CLIENT / AUTHORITY"}
                      </dt>
                      <dd className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-[#0F2036]">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#244976]" />
                        <span>
                          {isRtl
                            ? project.clientAr ?? project.clientEn
                            : project.clientEn}
                        </span>
                      </dd>
                    </div>
                  )}

                  {project.consultantEn && (
                    <div
                      className={`bg-white p-5 sm:p-6 ${
                        !project.clientEn ? "sm:col-span-2" : ""
                      }`}
                    >
                      <dt className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                        {isRtl ? "الاستشاري / الجهة المشرفة" : "CONSULTANT / SUPERVISION"}
                      </dt>
                      <dd className="mt-1.5 text-sm font-medium text-[#0F2036]">
                        {isRtl
                          ? project.consultantAr ?? project.consultantEn
                          : project.consultantEn}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* 3. Systems & Disciplines */}
                <div className="grid grid-cols-1 gap-6 bg-[#FAFBFD] p-6 sm:grid-cols-2 sm:p-8">
                  <div>
                    <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {copy.productsLabel}
                    </p>
                    <p className="mt-2 font-mono-tech text-sm font-semibold leading-relaxed text-[#244976]">
                      {project.products.join(" · ")}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono-tech text-[12px] sm:text-[11px] uppercase tracking-wider text-[#767E80]">
                      {isRtl
                        ? "التخصصات والتطبيقات الهندسية"
                        : "ENGINEERING SCOPES & APPLICATIONS"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {disciplineTags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-[#DCE1E8] bg-white px-2.5 py-1 text-xs font-medium text-[#0F2036]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Balanced Sidebar: CTA + Peer Sector Records */}
              <aside className="space-y-5 lg:col-span-4">
                <div className="border border-[#244976] bg-[#0F2036] p-6 text-white">
                  <p className="text-sm font-semibold">
                    {isRtl
                      ? "هل لديكم مشروع مماثل؟"
                      : "Planning a Similar Installation?"}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E2E4E3]/85">
                    {isRtl
                      ? "تواصل مع فرقنا الهندسية لطلب دراسة فنية أو عرض توريد وتنفيذ."
                      : "Engage our engineering teams for technical selection, BOQ supply, or turnkey execution."}
                  </p>
                  <Link
                    href={`/${locale}/request-service`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#244976] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B385C]"
                  >
                    <span>{copy.requestService}</span>
                    <Arrow className="h-4 w-4" />
                  </Link>
                </div>

                {relatedProjects.length > 0 && (
                  <div className="border border-[#DCE1E8] bg-white p-6">
                    <p className="font-mono-tech text-[12px] sm:text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#244976]">
                      {isRtl ? sectorLabel.ar : sectorLabel.en}
                    </p>
                    <h2 className="mt-1.5 text-sm font-semibold text-[#0F2036]">
                      {isRtl
                        ? "سجلات ذات صلة في نفس القطاع"
                        : "Related Sector Records"}
                    </h2>

                    <div className="mt-4 divide-y divide-[#DCE1E8]/80">
                      {relatedProjects.map((rp) => (
                        <Link
                          key={rp.id}
                          href={`/${locale}/projects/${rp.slug}`}
                          className="group block py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2 text-[12px] sm:text-[11px]">
                            <span className="font-mono-tech font-semibold text-[#244976]">
                              {rp.code}
                            </span>
                            <span className="text-[#767E80]">
                              {isRtl
                                ? CITY_LABELS[rp.cityKey].ar
                                : CITY_LABELS[rp.cityKey].en}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium leading-snug text-[#0F2036] transition-colors group-hover:text-[#244976] line-clamp-2">
                            {isRtl ? rp.nameAr : rp.nameEn}
                          </p>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-4 border-t border-[#DCE1E8]/80 pt-3.5">
                      <Link
                        href={`/${locale}/projects`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#244976] hover:underline"
                      >
                        <span>
                          {isRtl ? "عرض جميع المشاريع (90)" : "Browse All 90 Records"}
                        </span>
                        <Arrow className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
