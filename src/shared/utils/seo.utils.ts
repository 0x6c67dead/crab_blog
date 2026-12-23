import { z } from "zod";
import { resolveSiteUrl } from "@/server/services/feed.service";
import type { ContentItem } from "@/shared/types/content.types";

const MAX_PATHNAME_LENGTH = 300;

const PathnameSchema = z
  .string()
  .trim()
  .min(1, "Pathname não pode ser vazio")
  .max(MAX_PATHNAME_LENGTH, `Pathname excede ${MAX_PATHNAME_LENGTH} caracteres`)
  .refine(
    (value) => value.startsWith("/"),
    "Pathname deve iniciar com '/'",
  )
  .refine(
    (value) => !value.includes("..") && !/\s/.test(value),
    "Pathname inválido",
  );

function isContentItemLike(value: unknown): value is ContentItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Partial<ContentItem>;
  return (
    typeof candidate.href === "string" &&
    typeof candidate.slug === "string" &&
    typeof candidate.frontmatter === "object" &&
    candidate.frontmatter !== null &&
    typeof candidate.frontmatter.title === "string" &&
    typeof candidate.frontmatter.summary === "string" &&
    typeof candidate.frontmatter.publishedAt === "string" &&
    Array.isArray(candidate.frontmatter.tags)
  );
}

export function buildCanonicalUrl(siteUrl: unknown, pathname: unknown): string {
  const baseUrl = resolveSiteUrl(siteUrl);
  const validPath = PathnameSchema.parse(pathname);
  if (validPath === "/") {
    return `${baseUrl}/`;
  }
  return `${baseUrl}${validPath.replace(/\/+$/, "")}`;
}

export function buildWebsiteJsonLd(siteUrl: unknown): Record<string, unknown> {
  const baseUrl = resolveSiteUrl(siteUrl);

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "crab_blog",
    url: `${baseUrl}/`,
    inLanguage: "pt-BR",
    description:
      "Caderno público de engenharia, cronologia de aprendizado, post-mortems, write-ups de cybersegurança e decisões arquiteturais.",
  };
}

export function buildArticleJsonLd(
  item: unknown,
  siteUrl: unknown,
): Record<string, unknown> {
  if (!isContentItemLike(item)) {
    throw new TypeError("item deve ser um ContentItem válido");
  }

  const canonicalUrl = buildCanonicalUrl(siteUrl, item.href);
  const baseUrl = resolveSiteUrl(siteUrl);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: item.frontmatter.title,
    description: item.frontmatter.summary,
    datePublished: item.frontmatter.publishedAt,
    dateModified: item.frontmatter.updatedAt ?? item.frontmatter.publishedAt,
    inLanguage: item.frontmatter.locale === "en" ? "en" : "pt-BR",
    keywords: item.frontmatter.tags.join(", "),
    url: canonicalUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Person",
      name: "0x6c67dead",
      url: "https://github.com/0x6c67dead",
    },
    publisher: {
      "@type": "Person",
      name: "crab_blog",
      url: `${baseUrl}/`,
    },
  };
}
