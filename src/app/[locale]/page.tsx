import { HeroVideoStage } from "@/components/HeroVideoStage";
import { HomeSections } from "@/components/HomeSections";
import { isValidLocale } from "@/lib/i18n";
import { getMergedPartnersDirectory } from "@/lib/supabase/partners";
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
  const [projects, directory] = await Promise.all([
    getMergedProjects(),
    getMergedPartnersDirectory(),
  ]);

  return (
    <>
      <HeroVideoStage
        locale={locale}
        projectsCount={projects.length}
        partnersCount={directory.manufacturers.length}
      />
      <HomeSections
        locale={locale}
        projects={projects}
        clients={directory.clients}
        partners={directory.manufacturers}
      />
    </>
  );
}
