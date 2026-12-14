import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RealEstateArchitecturalHero } from "@/components/sectors/RealEstateArchitecturalHero";
import { RealEstateIntroduction } from "@/components/sectors/real-estate/RealEstateIntroduction";
import { RealEstateFocusAreas } from "@/components/sectors/real-estate/RealEstateFocusAreas";
import { RealEstateApproach } from "@/components/sectors/real-estate/RealEstateApproach";
import { RealEstateVisualStory } from "@/components/sectors/real-estate/RealEstateVisualStory";
import { RealEstateCtaBanner } from "@/components/sectors/real-estate/RealEstateCtaBanner";
import { GROUP_SECTORS } from "@/data/company";
import { isValidLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "شركة بارك للاستثمار والتطوير العقاري | مجموعة بارك المتحدة"
      : "Park Real Estate Investment & Development | United Park Group",
    description: isRtl
      ? "شركة بارك للاستثمار والتطوير العقاري — تطوير واستثمار الأصول العقارية التجارية والصناعية والمجتمعات العمرانية في المملكة العربية السعودية بما يواكب رؤية 2030."
      : "Park Real Estate Investment & Development — Developing strategic commercial, industrial, and residential assets across Saudi Arabia aligned with Vision 2030.",
  };
}

export default async function ParkRealEstatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const isRtl = locale === "ar";
  const sector = GROUP_SECTORS.find((s) => s.id === "park-real-estate")!;

  return (
    <>
      {/* Preserved Approved Cinematic Architectural Hero */}
      <RealEstateArchitecturalHero
        locale={locale}
        title={isRtl ? sector.nameAr : sector.nameEn}
        description={isRtl ? sector.descriptionAr : sector.descriptionEn}
      />

      {/* Section A: Corporate Introduction */}
      <RealEstateIntroduction locale={locale} />

      {/* Section B: Real Estate Focus Areas */}
      <RealEstateFocusAreas locale={locale} />

      {/* Section C: Investment & Development Approach */}
      <RealEstateApproach locale={locale} />

      {/* Section D: Architectural Visual Story */}
      <RealEstateVisualStory locale={locale} />

      {/* Section E: Premium CTA */}
      <RealEstateCtaBanner locale={locale} />
    </>
  );
}
