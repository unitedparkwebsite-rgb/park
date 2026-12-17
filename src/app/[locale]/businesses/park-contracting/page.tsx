import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { ContractingIndustrialHero } from "@/components/sectors/ContractingIndustrialHero";
import { ContractingCapabilities } from "@/components/sectors/contracting/ContractingCapabilities";
import { ContractingExecutionProcess } from "@/components/sectors/contracting/ContractingExecutionProcess";
import { ContractingQualitySafety } from "@/components/sectors/contracting/ContractingQualitySafety";
import { ContractingProjectsShowcase } from "@/components/sectors/contracting/ContractingProjectsShowcase";
import { ContractingCtaBanner } from "@/components/sectors/contracting/ContractingCtaBanner";
import { GROUP_SECTORS } from "@/data/company";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { getMergedProjects } from "@/lib/supabase/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "شركة بارك للمقاولات العامة والإلكتروميكانيكا | مجموعة بارك المتحدة"
      : "Park General Contracting & Electromechanical | United Park Group",
    description: isRtl
      ? "شركة بارك للمقاولات العامة والإلكتروميكانيكا — تنفيذ المشاريع الإنشائية، الأعمال الكهروميكانيكية، محطات الضخ والمرافق الحيوية وفق أعلى معايير كود البناء السعودي."
      : "Park General Contracting & Electromechanical — delivering civil infrastructure, MEP engineering, pumping stations, and utility works in full compliance with the Saudi Building Code.",
  };
}

export default async function ParkContractingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const currentLocale = locale as Locale;
  const isRtl = currentLocale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const sector = GROUP_SECTORS.find((s) => s.id === "park-contracting")!;
  const mergedProjects = await getMergedProjects();

  return (
    <>
      {/* 1. CINEMATIC INDUSTRIAL HERO (APPROVED — PRESERVED UNTOUCHED) */}
      <ContractingIndustrialHero
        locale={currentLocale}
        title={isRtl ? sector.nameAr : sector.nameEn}
        description={isRtl ? sector.descriptionAr : sector.descriptionEn}
      />

      {/* 2. EXECUTIVE INTRODUCTORY SECTION */}
      <section id="sector-details" className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5]">
              <Image
                src="/images/sectors/contracting-construction.webp"
                alt={
                  isRtl
                    ? "مشروع إنشائي لمبانٍ تجارية ومؤسسية قيد التنفيذ"
                    : "Commercial and institutional multi-story construction site panorama"
                }
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h2 className="text-2xl font-semibold text-[#0F2036] sm:text-3xl">
                {isRtl
                  ? "الجودة والدقة الهندسية من البنية التحتية حتى التسليم"
                  : "Engineering Precision from Infrastructure to Handover"}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#465466]">
                {isRtl ? sector.descriptionAr : sector.descriptionEn}
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#DCE1E8] pt-5">
                {(isRtl ? sector.highlightsAr : sector.highlightsEn).map(
                  (h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#0F2036]"
                    >
                      <span className="h-2 w-2 shrink-0 bg-[#244976]" />
                      <span>{h}</span>
                    </li>
                  )
                )}
              </ul>

              <div className="mt-7 flex items-start gap-3 border border-[#DCE1E8] bg-[#F7F8FA] p-4 text-xs text-[#465466]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#244976]" />
                <p>
                  {isRtl
                    ? "تلتزم شركة بارك للمقاولات بتطبيق أعلى معايير الجودة والسلامة الميدانية؛ يتوفر ملف التأهيل الفني والقدرات التنفيذية للمشاريع الكبرى عند طلب الخدمة."
                    : "Park General Contracting adheres to rigorous engineering precision and safety standards; technical prequalification dossiers for major infrastructure projects are available upon request."}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={`/${locale}/request-service?sector=park-contracting`}
                className="inline-flex h-11 items-center gap-2 bg-[#244976] px-6 text-sm font-semibold text-white hover:bg-[#1B385C]"
              >
                <span>{isRtl ? "طلب خدمة مقاولات" : "Request Contracting Inquiry"}</span>
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/businesses`}
                className="inline-flex h-11 items-center border border-[#DCE1E8] px-6 text-sm font-semibold text-[#0F2036] hover:border-[#244976]"
              >
                <span>{isRtl ? "جميع القطاعات" : "All Sectors"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION ONE: CONTRACTING CAPABILITIES (مجالات أعمالنا) */}
      <ContractingCapabilities locale={currentLocale} />

      {/* 4. SECTION TWO: PROJECT DELIVERY METHODOLOGY (منهجية تنفيذ المشاريع) */}
      <ContractingExecutionProcess locale={currentLocale} />

      {/* 5. SECTION THREE: QUALITY & SAFETY IN EXECUTION (الجودة والسلامة في التنفيذ) */}
      <ContractingQualitySafety locale={currentLocale} />

      {/* 6. SECTION FOUR: SELECTED PROJECTS SHOWCASE (سجل الأعمال الكهروميكانيكية المعتمدة) */}
      <ContractingProjectsShowcase locale={currentLocale} projects={mergedProjects} />

      {/* 7. SECTION FIVE: CORPORATE CONTRACTING CTA BANNER (ابدأ مشروعك معنا) */}
      <ContractingCtaBanner locale={currentLocale} />
    </>
  );
}
