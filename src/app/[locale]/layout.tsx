import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleDocumentSync } from "@/components/LocaleDocumentSync";
import { MotionProvider } from "@/components/MotionProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isValidLocale } from "@/lib/i18n";
import { hasPublishedArticlesForLocale } from "@/lib/supabase/articles";
import { getMergedProjects } from "@/lib/supabase/projects";
import { getPublicSiteContent } from "@/lib/supabase/site-content";

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isRtl = locale === "ar";
  return {
    title: isRtl
      ? "مجموعة بارك المتحدة | أنظمة المضخات والمقاولات والتطوير العقاري"
      : "United Park Group | Pumping Systems, Contracting & Real Estate",
    description: isRtl
      ? "مجموعة بارك المتحدة — حلول متكاملة لأنظمة الضخ ومعالجة المياه والمقاولات والتطوير العقاري في المملكة العربية السعودية منذ عام 1989."
      : "United Park Group — Integrated pumping systems, water treatment, engineering contracting, and strategic real estate development in Saudi Arabia since 1989.",
    alternates: {
      languages: {
        ar: "/ar",
        en: "/en",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const dir = locale === "ar" ? "rtl" : "ltr";
  const [{ contact, socialLinks }, showArticlesNav, mergedProjects] =
    await Promise.all([
      getPublicSiteContent(),
      hasPublishedArticlesForLocale(locale),
      getMergedProjects(),
    ]);

  return (
    <div dir={dir} lang={locale} className="flex min-h-dvh flex-col">
      <LocaleDocumentSync locale={locale} />
      <MotionProvider>
        <SiteHeader
          locale={locale}
          contact={contact}
          showArticlesNav={showArticlesNav}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter
          locale={locale}
          contact={contact}
          socialLinks={socialLinks}
          showArticlesNav={showArticlesNav}
          projectsCount={mergedProjects.length}
        />
      </MotionProvider>
    </div>
  );
}
