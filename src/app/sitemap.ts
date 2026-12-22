import type { MetadataRoute } from "next";
import { loadAllContent, loadAllSeries } from "@/server/services/content.service";
import { resolveSiteUrl } from "@/server/services/feed.service";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
  const items = loadAllContent({ includeDrafts: false });
  const series = loadAllSeries({ includeDrafts: false });

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/posts",
    "/til",
    "/series",
    "/timeline",
    "/sobre",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const contentRoutes: MetadataRoute.Sitemap = items.map((item) => ({
    url: `${siteUrl}${item.href}`,
    lastModified: new Date(
      `${item.frontmatter.updatedAt ?? item.frontmatter.publishedAt}T12:00:00Z`,
    ),
    changeFrequency: "monthly",
    priority: item.kind === "post" ? 0.9 : 0.7,
  }));

  const seriesRoutes: MetadataRoute.Sitemap = series.map((entry) => ({
    url: `${siteUrl}/series/${entry.definition.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...contentRoutes, ...seriesRoutes];
}
