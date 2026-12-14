import { MetadataRoute } from "next";
import { PROJECTS, hasRichCaseStudy } from "@/data/projects";
import { resolveSiteBaseUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveSiteBaseUrl();
  const now = new Date();

  const publicRoutes = [
    "",
    "/about",
    "/businesses",
    "/businesses/park-pumps",
    "/businesses/park-contracting",
    "/businesses/park-real-estate",
    "/projects",
    ...PROJECTS.filter(hasRichCaseStudy).map((p) => `/projects/${p.slug}`),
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

  return entries;
}
