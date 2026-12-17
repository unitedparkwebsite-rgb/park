import { HeroVideoStage } from "@/components/HeroVideoStage";
import { HomeSections } from "@/components/HomeSections";
import { isValidLocale } from "@/lib/i18n";
import { getMergedProjects } from "@/lib/supabase/projects";
import { notFound } from "next/navigation";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const projects = await getMergedProjects();

  return (
    <>
      <HeroVideoStage locale={locale} projectsCount={projects.length} />
      <HomeSections locale={locale} projects={projects} />
    </>
  );
}
