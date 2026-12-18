import { HeroVideoStage } from "@/components/HeroVideoStage";
import { HomeSections } from "@/components/HomeSections";
import { isValidLocale } from "@/lib/i18n";
import { getMergedPartnersDirectory } from "@/lib/supabase/partners";
import { getMergedProjects } from "@/lib/supabase/projects";
import { getSiteTexts } from "@/lib/supabase/site-texts";
import { interpolateSiteText } from "@/lib/validations/site-texts";
import { notFound } from "next/navigation";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const [projects, directory, siteTexts] = await Promise.all([
    getMergedProjects(),
    getMergedPartnersDirectory(),
    getSiteTexts(),
  ]);

  const heroTexts = {
    titleLine1: siteTexts["home.hero_title_line1"][locale],
    titleLine2: siteTexts["home.hero_title_line2"][locale],
    subtitle: siteTexts["home.hero_subtitle"][locale],
    ctaPrimary: siteTexts["home.hero_cta_primary"][locale],
    ctaSecondary: siteTexts["home.hero_cta_secondary"][locale],
    statEstablishedLabel: siteTexts["home.stat_established_label"][locale],
    statEstablishedValue: siteTexts["home.stat_established_value"][locale],
    statSectorsLabel: siteTexts["home.stat_sectors_label"][locale],
    statSectorsValue: siteTexts["home.stat_sectors_value"][locale],
    statProjectsLabel: siteTexts["home.stat_projects_label"][locale],
    statProjectsValue: interpolateSiteText(
      siteTexts["home.stat_projects_value"][locale],
      { projects_count: projects.length },
      ["projects_count"]
    ),
    statBrandsLabel: siteTexts["home.stat_brands_label"][locale],
    statBrandsValue: interpolateSiteText(
      siteTexts["home.stat_brands_value"][locale],
      { partners_count: directory.manufacturers.length },
      ["partners_count"]
    ),
  };

  return (
    <>
      <HeroVideoStage
        locale={locale}
        projectsCount={projects.length}
        partnersCount={directory.manufacturers.length}
        heroTexts={heroTexts}
      />
      <HomeSections
        locale={locale}
        projects={projects}
        clients={directory.clients}
        partners={directory.manufacturers}
        texts={siteTexts}
      />
    </>
  );
}
