import { SearchQuerySchema } from "@/shared/schemas/content.schema";
import type { ContentItem, SearchDocument } from "@/shared/types/content.types";

export function buildSearchIndex(items: unknown): SearchDocument[] {
  if (!Array.isArray(items)) {
    throw new TypeError("items deve ser um array de ContentItem");
  }

  return (items as ContentItem[]).map((item) => ({
    slug: item.slug,
    kind: item.kind,
    href: item.href,
    title: item.frontmatter.title,
    summary: item.frontmatter.summary,
    pillar: item.frontmatter.pillar,
    template: item.frontmatter.template,
    tags: item.frontmatter.tags,
    publishedAt: item.frontmatter.publishedAt,
    headings: item.headings.map((h) => h.text),
  }));
}

export function searchDocuments(
  docs: unknown,
  rawQuery: unknown,
  rawLimit: unknown = 20,
): SearchDocument[] {
  if (!Array.isArray(docs)) {
    throw new TypeError("docs deve ser um array de SearchDocument");
  }

  const parsed = SearchQuerySchema.parse({
    query: rawQuery,
    limit: rawLimit,
  });

  const allDocs = docs as SearchDocument[];
  const normalized = parsed.query.toLowerCase();

  if (normalized.length === 0) {
    return allDocs.slice(0, parsed.limit);
  }

  const scored = allDocs
    .map((doc) => {
      let score = 0;
      if (doc.title.toLowerCase().includes(normalized)) {
        score += 10;
      }
      if (doc.tags.some((t) => t.toLowerCase().includes(normalized))) {
        score += 6;
      }
      if (doc.pillar.toLowerCase().includes(normalized)) {
        score += 5;
      }
      if (doc.template.toLowerCase().includes(normalized)) {
        score += 5;
      }
      if (doc.summary.toLowerCase().includes(normalized)) {
        score += 4;
      }
      if (doc.headings.some((h) => h.toLowerCase().includes(normalized))) {
        score += 3;
      }
      return { doc, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return b.doc.publishedAt.localeCompare(a.doc.publishedAt);
    })
    .slice(0, parsed.limit)
    .map((entry) => entry.doc);

  return scored;
}
