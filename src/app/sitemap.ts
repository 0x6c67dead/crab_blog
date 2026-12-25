import type { MetadataRoute } from "next";
import { loadPosts } from "@/server/services/content.service";
import { resolveSiteUrl } from "@/server/services/feed.service";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
  const items = loadPosts({ includeDrafts: false });

  const staticRoutes: MetadataRoute.Sitemap = ["", "/timeline", "/sobre"].map(
    (route) => ({
      url: `${siteUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: route === "" ? 1 : 0.8,
    }),
  );

  const contentRoutes: MetadataRoute.Sitemap = items.map((item) => ({
    url: `${siteUrl}${item.href}`,
    lastModified: new Date(
      `${item.frontmatter.updatedAt ?? item.frontmatter.publishedAt}T12:00:00Z`,
    ),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...contentRoutes];
}
