import type { MetadataRoute } from "next";
import { resolveSiteUrl } from "@/server/services/feed.service";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
