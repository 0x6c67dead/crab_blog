import { NextResponse } from "next/server";
import { loadAllContent } from "@/server/services/content.service";
import { generateRssXml } from "@/server/services/feed.service";

export const feedController = {
  handleGetFeed(): NextResponse {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const items = loadAllContent({ includeDrafts: false });
    const xml = generateRssXml(items, siteUrl);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  },
};
