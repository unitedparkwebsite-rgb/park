import { MetadataRoute } from "next";
import { PROJECTS, hasRichCaseStudy } from "@/data/projects";
import { resolveSiteBaseUrl } from "@/lib/site-url";
import { getPublishedArticlesForSitemap } from "@/lib/supabase/articles";
import { getMergedProjects } from "@/lib/supabase/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveSiteBaseUrl();
  const now = new Date();

  let activeProjects = PROJECTS;
  try {
    activeProjects = await getMergedProjects();
  } catch {
    activeProjects = PROJECTS;
  }

  const publicRoutes = [
    "",
    "/about",
    "/businesses",
    "/businesses/park-pumps",
    "/businesses/park-contracting",
    "/businesses/park-real-estate",
    "/projects",
    ...activeProjects.filter(hasRichCaseStudy).map((p) => `/projects/${p.slug}`),
    "/partners",
    "/contact",
    "/request-service",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of publicRoutes) {
    // Arabic route entry
    entries.push({
      url: `${baseUrl}/ar${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "weekly" : "monthly",
      priority: route === "" ? 1.0 : route === "/request-service" ? 0.9 : 0.8,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar${route}`,
          en: `${baseUrl}/en${route}`,
        },
      },
    });

    // English route entry
    entries.push({
      url: `${baseUrl}/en${route}`,
      lastModified: now,
      changeFrequency: route === "" ? "weekly" : "monthly",
      priority: route === "" ? 1.0 : route === "/request-service" ? 0.9 : 0.8,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar${route}`,
          en: `${baseUrl}/en${route}`,
        },
      },
    });
  }

  try {
    const publishedArticles = await getPublishedArticlesForSitemap();
    if (publishedArticles.length > 0) {
      const hasAr = publishedArticles.some((a) =>
        a.availableLocales.includes("ar")
      );
      const hasEn = publishedArticles.some((a) =>
        a.availableLocales.includes("en")
      );

      if (hasAr) {
        entries.push({
          url: `${baseUrl}/ar/articles`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.8,
          alternates:
            hasAr && hasEn
              ? {
                  languages: {
                    ar: `${baseUrl}/ar/articles`,
                    en: `${baseUrl}/en/articles`,
                  },
                }
              : undefined,
        });
      }

      if (hasEn) {
        entries.push({
          url: `${baseUrl}/en/articles`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.8,
          alternates:
            hasAr && hasEn
              ? {
                  languages: {
                    ar: `${baseUrl}/ar/articles`,
                    en: `${baseUrl}/en/articles`,
                  },
                }
              : undefined,
        });
      }

      for (const art of publishedArticles) {
        const parsedDate = art.lastModified ? new Date(art.lastModified) : now;
        const lastModified = Number.isNaN(parsedDate.getTime())
          ? now
          : parsedDate;
        const languages: Record<string, string> = {};
        if (art.availableLocales.includes("ar")) {
          languages.ar = `${baseUrl}/ar/articles/${art.slug}`;
        }
        if (art.availableLocales.includes("en")) {
          languages.en = `${baseUrl}/en/articles/${art.slug}`;
        }

        for (const loc of art.availableLocales) {
          entries.push({
            url: `${baseUrl}/${loc}/articles/${art.slug}`,
            lastModified,
            changeFrequency: "monthly",
            priority: 0.7,
            alternates:
              Object.keys(languages).length > 1 ? { languages } : undefined,
          });
        }
      }
    }
  } catch {
    // Preserve static sitemap entries on any DB read failure
  }

  return entries;
}
