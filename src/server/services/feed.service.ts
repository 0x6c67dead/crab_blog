import { z } from "zod";
import type { ContentItem } from "@/shared/types/content.types";
import { escapeXml } from "@/shared/utils/xml.utils";

const SiteUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .url("NEXT_PUBLIC_SITE_URL deve ser uma URL válida")
  .refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "URL do site deve usar protocolo http ou https",
  );

export function resolveSiteUrl(rawUrl: unknown): string {
  const valid = SiteUrlSchema.parse(rawUrl);
  return valid.replace(/\/+$/, "");
}

export function generateRssXml(items: unknown, rawSiteUrl: unknown): string {
  if (!Array.isArray(items)) {
    throw new TypeError("items deve ser um array de ContentItem");
  }

  const siteUrl = resolveSiteUrl(rawSiteUrl);
  const contentItems = items as ContentItem[];

  const xmlItems = contentItems
    .map((item) => {
      const link = `${siteUrl}${item.href}`;
      const pubDate = new Date(`${item.frontmatter.publishedAt}T12:00:00Z`).toUTCString();
      const categories = [
        item.frontmatter.pillar,
        item.frontmatter.template,
        ...item.frontmatter.tags,
      ]
        .map((cat) => `<category>${escapeXml(cat)}</category>`)
        .join("");

      return [
        "    <item>",
        `      <title>${escapeXml(item.frontmatter.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <description>${escapeXml(item.frontmatter.summary)}</description>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      ${categories}`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const lastBuildDate =
    contentItems[0]?.frontmatter.publishedAt
      ? new Date(`${contentItems[0].frontmatter.publishedAt}T12:00:00Z`).toUTCString()
      : new Date().toUTCString();

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>crab_blog — Dev, DevOps &amp; Cybersegurança</title>",
    `    <link>${escapeXml(siteUrl)}</link>`,
    "    <description>Artigos técnicos, post-mortems, write-ups de segurança e devlogs cronológicos.</description>",
    "    <language>pt-BR</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />`,
    xmlItems,
    "  </channel>",
    "</rss>",
  ]
    .filter((line) => line.length > 0)
    .join("\n");
}
