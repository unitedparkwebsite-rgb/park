import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  Wrench,
} from "lucide-react";
import { SubpageHeader } from "@/components/SubpageHeader";
import { CorporateCredentialsSection } from "@/components/about/CorporateCredentialsSection";
import {
  CLIENT_COMMITMENTS,
  COMPANY_INFO,
  CORPORATE_CREDENTIALS,
  GROUP_SECTORS,
} from "@/data/company";
import { isValidLocale } from "@/lib/i18n";
import { getMergedProjects } from "@/lib/supabase/projects";
import { getPublicSiteContent } from "@/lib/supabase/site-content";
import { getSiteTexts } from "@/lib/supabase/site-texts";
import type { SiteTextKey } from "@/lib/validations/site-texts";

export const revalidate = 300;

const SECTOR_TEXT_KEYS: Record<
  string,
  { tagline: SiteTextKey; description: SiteTextKey }
> = {
  "park-pumps": {
    tagline: "sectors.pumps_tagline",
    description: "sectors.pumps_description",
  },
  "park-contracting": {
    tagline: "sectors.contracting_tagline",
    description: "sectors.contracting_description",
  },
  "park-real-estate": {
    tagline: "sectors.real_estate_tagline",
    description: "sectors.real_estate_description",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "من نحن | مجموعة بارك المتحدة"
      : "About Us | United Park Group",
    description: isRtl
      ? "تأسست مجموعة بارك المتحدة في مدينة جدة عام 1989. أكثر من 35 عاماً من الخبرة الهندسية في حلول ضخ المياه والمقاولات العامة والإلكتروميكانيكا والاستثمار العقاري."
      : "Established in Jeddah in 1989, United Park Group brings over 35 years of engineering excellence across water pumping systems, general contracting & electromechanical, and real estate investment.",
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const [{ contact }, mergedProjects, siteTexts] = await Promise.all([
    getPublicSiteContent(),
    getMergedProjects(),
    getSiteTexts(),
  ]);

  const workforceStats = [
    {
      value: COMPANY_INFO.workforce.totalEmployees,
      labelAr: "إجمالي الكادر والموظفين",
      labelEn: "Total Workforce",
    },
    {
      value: COMPANY_INFO.workforce.salesEngineers,
      labelAr: "مهندس مبيعات فنية",
      labelEn: "Sales Engineers",
    },
    {
      value: COMPANY_INFO.workforce.afterSalesTeam,
      labelAr: "متخصص خدمات ما بعد البيع",
      labelEn: "After-Sales Specialists",
    },
    {
      value: COMPANY_INFO.workforce.applicationEngineers,
      labelAr: "مهندس تطبيقات وتوصيف",
      labelEn: "Application Engineers",
    },
    {
      value: COMPANY_INFO.workforce.fieldEfficiencyMetric,
      labelAr: `مؤشر الكفاءة الميدانية (${COMPANY_INFO.workforce.fieldEfficiencyPeriod})`,
      labelEn: `Reported Field Efficiency (${COMPANY_INFO.workforce.fieldEfficiencyPeriod})`,
    },
  ];

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? "الملف المؤسسي · منذ 1989" : "CORPORATE PROFILE · EST. 1989"}
        title={isRtl ? "عن مجموعة بارك المتحدة" : "About United Park Group"}
        description={siteTexts["home.identity_paragraph"][locale]}
        breadcrumbLabel={isRtl ? "من نحن" : "About Us"}
        metaBadge={
          isRtl
            ? "جدة (المقر) · الرياض (الفرع) · ورشتا مكة والرياض"
            : "JEDDAH HQ · RIYADH BRANCH · MAKKAH & RIYADH WORKSHOPS"
        }
      />

      {/* 1. History & Corporate Heritage */}
      <section className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#244976]">
              {isRtl ? "تاريخ التأسيس والمسيرة" : "OUR HERITAGE & NETWORK"}
            </p>
            <h2 className="mt-3 text-2xl font-bold text-[#0F2036] sm:text-3xl">
              {siteTexts["about.heritage_title"][locale]}
            </h2>

            {/* Verified Locations Card */}
            <div className="mt-6 border border-[#DCE1E8] bg-[#F7F8FA] p-6">
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#244976]">
                {isRtl ? "المقرات الرسمية وورش الصيانة:" : "OFFICES & CENTRAL WORKSHOPS:"}
              </p>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                  <span className="font-medium text-[#0F2036]">
                    {isRtl
                      ? "المقر الرئيسي (جدة - 1989): مركز الحموري، شارع البلدية، حي العزيزية، ص.ب 22427"
                      : "Headquarters (Jeddah - 1989): Al Hamouri Center, Al-Baldiyah St, Al-Aziziyah, P.O. Box 22427"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                  <span className="font-medium text-[#0F2036]">
                    {isRtl
                      ? "فرع الرياض: شارع عمر المختار، حي الأمل، ص.ب 12643، الرياض"
                      : "Riyadh Branch: Omar Al-Mukhtar St, Al-Amal District, P.O. Box 12643, Riyadh"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#244976]" />
                  <span className="font-medium text-[#0F2036]">
                    {isRtl ? contact.workshopsAr : contact.workshopsEn}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="font-medium text-[#0F2036]">
                    {isRtl
                      ? "نطاق التغطية الميدانية: مناطق الرياض، مكة المكرمة، الشرقية، والجنوبية وكافة مناطق المملكة"
                      : "Regional Field Coverage: Riyadh, Makkah, Eastern & Southern Regions nationwide"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <p className="text-[15px] leading-relaxed text-[#465466]">
              {siteTexts["home.identity_paragraph"][locale]}
            </p>
            <p className="text-[15px] leading-relaxed text-[#465466]">
              {siteTexts["about.history_paragraph"][locale]}
            </p>

            <div className="grid grid-cols-1 gap-6 border-t border-[#DCE1E8] pt-8 sm:grid-cols-2">
              <div className="border border-[#DCE1E8] bg-[#F7F8FA] p-6">
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#244976]">
                  {isRtl ? "الرؤية المؤسسية" : "OUR VISION"}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0F2036]">
                  {siteTexts["home.vision"][locale]}
                </p>
              </div>
              <div className="border border-[#DCE1E8] bg-[#F7F8FA] p-6">
                <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#244976]">
                  {isRtl ? "الرسالة المؤسسية" : "OUR MISSION"}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0F2036]">
                  {siteTexts["home.mission"][locale]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Workforce & Engineering Capacity Metrics (2026 PQ Verified) */}
      <section className="border-b border-[#DCE1E8] bg-[#0F2036] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-wider text-sky-300">
                <Users className="h-4 w-4" />
                <span>{isRtl ? "الكادر الهندسي والفني" : "WORKFORCE & TECHNICAL CAPACITY"}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {isRtl
                  ? "فرق هندسية وفنية متكاملة للتوصيف وخدمات ما بعد البيع"
                  : "Dedicated Engineering & After-Sales Force"}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#B4B8BB]">
              <Wrench className="h-3.5 w-3.5 text-sky-300" />
              <span>{isRtl ? "الكفاءات الهندسية والفنية بالمملكة" : "ENGINEERING & FIELD SERVICE FORCE"}</span>
            </span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-px border border-white/15 bg-white/15 lg:grid-cols-5">
            {workforceStats.map((stat) => (
              <div key={stat.labelEn} className="bg-[#0F2036] p-6">
                <div dir="ltr" className="font-mono-tech text-3xl font-bold text-sky-300 sm:text-4xl">
                  {stat.value}
                </div>
                <p className="mt-2 text-xs font-medium text-[#E2E4E3]/90">
                  {isRtl ? stat.labelAr : stat.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Corporate Credentials, ISO Certifications & Regulatory Standing */}
      <CorporateCredentialsSection locale={locale} credentials={CORPORATE_CREDENTIALS} />

      {/* 4. The Three Strategic Group Sectors */}
      <section className="border-b border-[#DCE1E8] bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "التكامل المؤسسي للمجموعة" : "INTEGRATED SECTORS"}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl ? "القطاعات الثلاثة لمجموعة بارك المتحدة" : "Our Three Specialized Business Sectors"}
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#767E80]">
              {isRtl ? "3 أذرع هندسية متخصصة" : "3 SPECIALIZED PILLARS"}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {GROUP_SECTORS.map((sec) => (
              <div
                key={sec.id}
                className="flex flex-col justify-between border border-[#DCE1E8] bg-[#F7F8FA] p-7 transition-all duration-300 hover:border-[#244976] hover:bg-white hover:shadow-xs"
              >
                <div>
                  <span className="font-mono-tech text-xs font-semibold text-[#244976]">
                    {sec.code}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-[#0F2036]">
                    {isRtl ? sec.nameAr : sec.nameEn}
                  </h3>
                  <p className="mt-2.5 text-xs font-medium text-[#244976]">
                    {SECTOR_TEXT_KEYS[sec.id]
                      ? siteTexts[SECTOR_TEXT_KEYS[sec.id].tagline][locale]
                      : isRtl
                        ? sec.taglineAr
                        : sec.taglineEn}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#465466]">
                    {SECTOR_TEXT_KEYS[sec.id]
                      ? siteTexts[SECTOR_TEXT_KEYS[sec.id].description][locale]
                      : isRtl
                        ? sec.descriptionAr
                        : sec.descriptionEn}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#DCE1E8]/70 pt-4">
                  <Link
                    href={`/${locale}/businesses/${sec.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#244976] hover:underline max-lg:min-h-[44px]"
                  >
                    <span>{isRtl ? "عرض تفاصيل القطاع" : "View Sector Details"}</span>
                    <Arrow className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Engineering Commitments & Quality */}
      <section className="bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <h2 className="text-2xl font-bold text-[#0F2036] sm:text-3xl">
            {isRtl ? "منهجية العمل وضمان الجودة الميدانية" : "Engineering Process & Quality Commitments"}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-px border border-[#DCE1E8] bg-[#DCE1E8] sm:grid-cols-2 lg:grid-cols-4">
            {CLIENT_COMMITMENTS.map((item) => (
              <div key={item.code} className="bg-white p-7">
                <span className="font-mono-tech text-xs font-semibold text-[#244976]">
                  {item.code}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#0F2036]">
                  {isRtl ? item.titleAr : item.titleEn}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#465466]">
                  {isRtl ? item.descAr : item.descEn}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex h-11 items-center gap-2 bg-[#244976] px-6 text-sm font-semibold text-white hover:bg-[#1B385C]"
            >
              <span>
                {isRtl
                  ? `استعراض سجل المشاريع (${mergedProjects.length} سجلاً)`
                  : `Explore Projects (${mergedProjects.length} Records)`}
              </span>
              <Arrow className="h-4 w-4" />
            </Link>
            <Link
              href={`/${locale}/businesses`}
              className="inline-flex h-11 items-center border border-[#244976] bg-white px-6 text-sm font-semibold text-[#244976] hover:bg-[#EEF3F8]"
            >
              <span>{isRtl ? "استعراض قطاعات المجموعة" : "Our Three Businesses"}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
