import { NextResponse } from "next/server";
import { loadAllContent } from "@/server/services/content.service";
import { generateRssXml } from "@/server/services/feed.service";

export const dynamic = "force-static";

export function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const items = loadAllContent({ includeDrafts: false });
  const xml = generateRssXml(items, siteUrl);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
