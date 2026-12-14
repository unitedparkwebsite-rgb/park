import { HeroVideoStage } from "@/components/HeroVideoStage";
import { HomeSections } from "@/components/HomeSections";
import { isValidLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return (
    <>
      <HeroVideoStage locale={locale} />
      <HomeSections locale={locale} />
    </>
  );
}
