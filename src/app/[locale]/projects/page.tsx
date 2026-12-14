import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectsCatalog } from "@/components/ProjectsCatalog";
import { SubpageHeader } from "@/components/SubpageHeader";
import { PROJECTS } from "@/data/projects";
import { UI_COPY, isValidLocale } from "@/lib/i18n";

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
  const copy = UI_COPY[locale];
  const isRtl = locale === "ar";

  return (
    <>
      <SubpageHeader
        locale={locale}
        eyebrow={copy.projectsEyebrow}
        title={copy.projectsTitle}
        description={copy.projectsSubtitle}
        breadcrumbLabel={copy.projectsTitle}
        metaBadge={
          isRtl
            ? `${PROJECTS.length} سجلاً هندسياً موثقاً`
            : `${PROJECTS.length} DOCUMENTED RECORDS`
        }
      />
      <section className="bg-[#F7F8FA] pb-16">
        <ProjectsCatalog locale={locale} />
      </section>
    </>
  );
}
