import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SubpageHeader } from "@/components/SubpageHeader";
import { GROUP_SECTORS } from "@/data/company";
import { isValidLocale } from "@/lib/i18n";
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
      ? "قطاعاتنا | مجموعة بارك المتحدة"
      : "Our Businesses | United Park Group",
  };
}

export default async function BusinessesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const siteTexts = await getSiteTexts();

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={isRtl ? "قطاعات المجموعة" : "GROUP OPERATING SECTORS"}
        title={isRtl ? "قطاعات أعمالنا الثلاثة" : "Our Three Core Businesses"}
        description={siteTexts["sectors.overview_description"][locale]}
        breadcrumbLabel={isRtl ? "قطاعاتنا" : "Our Businesses"}
        metaBadge="01 · 02 · 03"
      />

      <section className="bg-[#F7F8FA] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] space-y-8 px-6 lg:px-10">
          {GROUP_SECTORS.map((sector) => (
            <div
              key={sector.id}
              className="grid grid-cols-1 border border-[#DCE1E8] bg-white lg:grid-cols-12"
            >
              <div className="relative min-h-[260px] border-b border-[#DCE1E8] bg-[#EFF2F5] lg:col-span-5 lg:border-b-0 lg:border-e">
                <Image
                  src={sector.image}
                  alt={isRtl ? sector.nameAr : sector.nameEn}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className={
                    sector.id === "park-pumps"
                      ? "object-contain bg-white p-8"
                      : "object-cover"
                  }
                />
                <span className="font-mono-tech absolute start-4 top-4 bg-[#0F2036] px-3 py-1 text-xs font-semibold text-white">
                  {sector.code}
                </span>
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
                <div>
                  <h2 className="text-2xl font-semibold text-[#0F2036] sm:text-3xl">
                    {isRtl ? sector.nameAr : sector.nameEn}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#767E80]">
                    {isRtl ? sector.nameEn : sector.nameAr}
                  </p>
                  <p className="mt-4 text-[15px] font-medium text-[#0F2036]">
                    {SECTOR_TEXT_KEYS[sector.id]
                      ? siteTexts[SECTOR_TEXT_KEYS[sector.id].tagline][locale]
                      : isRtl
                        ? sector.taglineAr
                        : sector.taglineEn}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#465466]">
                    {SECTOR_TEXT_KEYS[sector.id]
                      ? siteTexts[SECTOR_TEXT_KEYS[sector.id].description][locale]
                      : isRtl
                        ? sector.descriptionAr
                        : sector.descriptionEn}
                  </p>

                  <ul className="mt-6 grid grid-cols-1 gap-2 border-t border-[#DCE1E8] pt-5 sm:grid-cols-2">
                    {(isRtl ? sector.highlightsAr : sector.highlightsEn).map(
                      (item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium text-[#0F2036]"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 bg-[#244976]" />
                          <span>{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    href={`/${locale}/businesses/${sector.slug}`}
                    className="inline-flex h-11 items-center gap-2 bg-[#244976] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B385C]"
                  >
                    <span>
                      {isRtl ? "عرض صفحة القطاع" : "Open Sector Page"}
                    </span>
                    <Arrow className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
