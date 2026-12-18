import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PartnersDirectoryClient } from "@/components/PartnersDirectoryClient";
import { SubpageHeader } from "@/components/SubpageHeader";
import {
  CLIENT_COMMITMENTS,
} from "@/data/company";
import { isValidLocale } from "@/lib/i18n";
import { getMergedPartnersDirectory } from "@/lib/supabase/partners";
import { getMergedProjects } from "@/lib/supabase/projects";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "الشركاء والعملاء والاستشاريون والمقاولون | مجموعة بارك المتحدة"
      : "Partners, Clients, Consultants & Contractors | United Park Group",
    description: isRtl
      ? "الدليل المؤسسي الكامل لعملاء مجموعة بارك المتحدة، علامات التصنيع، المكاتب الاستشارية الهندسية، شركات المقاولات، والجهات الحكومية."
      : "Complete verified directory of United Park Group institutional clients, global manufacturers, engineering consultants, contracting companies, and government authorities.",
  };
}

export default async function PartnersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const [mergedProjects, directory] = await Promise.all([
    getMergedProjects(),
    getMergedPartnersDirectory(),
  ]);

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? "دليل الجهات والشراكات والاعتمادات" : "CLIENTS, BRANDS, CONSULTANTS & CONTRACTORS"}
        title={isRtl ? "الشركاء والعملاء والاستشاريون والمقاولون" : "Clients, Consultants & Contracting Directory"}
        description={
          isRtl
            ? "الدليل المؤسسي الكامل للعملاء وجهات الاعتماد، وعلامات التصنيع العالمية، والمكاتب الاستشارية الهندسية، وشركات المقاولات، والجهات الحكومية."
            : "Complete institutional directory spanning project owners and approval authorities, global pumping manufacturers, engineering consultants, contracting companies, and government bodies."
        }
        breadcrumbLabel={isRtl ? "الشركاء والعملاء" : "Partners & Clients"}
        metaBadge={
          isRtl
            ? `${directory.clients.length} عميلاً · ${directory.manufacturers.length} مصنعاً · ${directory.engineeringConsultants.length} استشارياً · ${directory.contractingPartners.length} مقاولاً · ${directory.governmentEntities.length} جهة حكومية`
            : `${directory.clients.length} CLIENTS · ${directory.manufacturers.length} BRANDS · ${directory.engineeringConsultants.length} CONSULTANTS · ${directory.contractingPartners.length} CONTRACTORS · ${directory.governmentEntities.length} GOV. ENTITIES`
        }
      />

      <PartnersDirectoryClient
        locale={locale}
        clients={directory.clients}
        manufacturers={directory.manufacturers}
        consultants={directory.engineeringConsultants}
        contractors={directory.contractingPartners}
        governmentEntities={directory.governmentEntities}
      />

      {/* 6. CLIENT COMMITMENTS & CONVERSION */}
      <section className="bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE1E8] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#244976]">
                {isRtl ? "ميثاق الجودة والخدمة" : "QUALITY COMMITMENT"}
              </p>
              <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#0F2036] sm:text-3xl">
                {isRtl ? "التزاماتنا الميدانية تجاه عملائنا" : "How We Serve & Support Our Clients"}
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 pt-px ps-px sm:grid-cols-2 lg:grid-cols-4">
            {CLIENT_COMMITMENTS.map((item) => (
              <div
                key={item.code}
                className="relative -mt-px -ms-px border border-[#DCE1E8] bg-white p-7"
              >
                <span className="font-mono-tech text-xs font-semibold text-[#244976]">
                  {item.code}
                </span>
                <h3 className="mt-3 text-balance text-lg font-semibold text-[#0F2036]">
                  {isRtl ? item.titleAr : item.titleEn}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#465466] text-pretty">
                  {isRtl ? item.descAr : item.descEn}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex h-11 items-center gap-2 bg-[#244976] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1B385C]"
            >
              <span>
                {isRtl
                  ? `استعراض سجل المشاريع (${mergedProjects.length} سجلاً)`
                  : `View Project Registry (${mergedProjects.length} Records)`}
              </span>
              <Arrow className="h-4 w-4" />
            </Link>
            <Link
              href={`/${locale}/request-service`}
              className="inline-flex h-11 items-center border border-[#244976] bg-white px-6 text-sm font-semibold text-[#244976] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#EEF3F8]"
            >
              <span>{isRtl ? "تقديم طلب خدمة أو شراكة" : "Submit Service or Partnership Request"}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
