import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectsCatalog } from "@/components/ProjectsCatalog";
import { SubpageHeader } from "@/components/SubpageHeader";
import { UI_COPY, formatProjectsSubtitle, isValidLocale } from "@/lib/i18n";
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
    title: isRtl ? "مشاريعنا | مجموعة بارك المتحدة" : "Our Projects | United Park Group",
    description: isRtl
      ? "استعراض جميع المشاريع الهندسية المنقولة من السجل الرسمي لمجموعة بارك المتحدة في المملكة العربية السعودية."
      : "Complete migrated engineering portfolio of United Park Group across Saudi Arabia.",
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const projects = await getMergedProjects();
  const copy = UI_COPY[locale];
  const isRtl = locale === "ar";

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={copy.projectsEyebrow}
        title={copy.projectsTitle}
        description={formatProjectsSubtitle(locale, projects.length)}
        breadcrumbLabel={copy.projectsTitle}
        metaBadge={
          isRtl
            ? `${projects.length} سجلاً هندسياً موثقاً`
            : `${projects.length} DOCUMENTED RECORDS`
        }
      />
      <section className="bg-[#F7F8FA] pb-16">
        <ProjectsCatalog locale={locale} projects={projects} />
      </section>
    </>
  );
}
