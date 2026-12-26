import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleDocumentSync } from "@/components/LocaleDocumentSync";
import { PageViewTracker } from "@/components/PageViewTracker";
import { MotionProvider } from "@/components/MotionProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isValidLocale } from "@/lib/i18n";
import { hasPublishedArticlesForLocale } from "@/lib/supabase/articles";
import { getMergedProjects } from "@/lib/supabase/projects";
import { getPublicSiteContent } from "@/lib/supabase/site-content";
import { getSiteTexts } from "@/lib/supabase/site-texts";

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = isValidLocale(locale) ? locale : "en";
  const texts = await getSiteTexts();
  return {
    title: texts["general.home_seo_title"][loc],
    description: texts["general.home_seo_description"][loc],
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
  const [{ contact, socialLinks }, showArticlesNav, mergedProjects, siteTexts] =
    await Promise.all([
      getPublicSiteContent(),
      hasPublishedArticlesForLocale(locale),
      getMergedProjects(),
      getSiteTexts(),
    ]);

  return (
    <div dir={dir} lang={locale} className="flex min-h-dvh flex-col">
      <LocaleDocumentSync locale={locale} />
      <PageViewTracker locale={locale} />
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
          footerDescription={siteTexts["general.footer_description"][locale]}
        />
      </MotionProvider>
    </div>
  );
}
