import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  CatalogFilterSchema,
  ContentFrontmatterSchema,
  SeriesDefinitionSchema,
  SlugSchema,
} from "@/shared/schemas/content.schema";
import type {
  BacklinkRef,
  ContentItem,
  ContentKind,
  SeriesDefinition,
  SeriesWithItems,
  TimelineYearGroup,
} from "@/shared/types/content.types";
import { extractYearMonth } from "@/shared/utils/date.utils";
import {
  extractHeadings,
  extractInternalSlugs,
} from "@/shared/utils/markdown.utils";
import { calculateReadingTime } from "@/shared/utils/reading-time.utils";

const DirPathSchema = z.string().trim().min(1).max(500);
const IncludeDraftsSchema = z.boolean();
const KindSchema = z.enum(["post", "til"]);

export interface ContentLoadOptions {
  contentRootDir?: unknown;
  includeDrafts?: unknown;
}

function resolveOptions(options?: ContentLoadOptions): {
  contentRootDir: string;
  includeDrafts: boolean;
} {
  const contentRootDir =
    options?.contentRootDir === undefined
      ? path.join(process.cwd(), "content")
      : DirPathSchema.parse(options.contentRootDir);

  const includeDrafts =
    options?.includeDrafts === undefined
      ? process.env.NODE_ENV !== "production"
      : IncludeDraftsSchema.parse(options.includeDrafts);

  return { contentRootDir, includeDrafts };
}

function readMdxDirectory(dirPath: string, kind: ContentKind): ContentItem[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const entries = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .sort((a, b) => a.name.localeCompare(b.name));

  const items: ContentItem[] = [];

  for (const entry of entries) {
    const filePath = path.join(dirPath, entry.name);
    const rawSlug = entry.name.replace(/\.mdx$/, "");
    const slug = SlugSchema.parse(rawSlug);
    const rawContent = fs.readFileSync(filePath, "utf-8");
    const parsed = matter(rawContent);
    const frontmatter = ContentFrontmatterSchema.parse(parsed.data);

    if (kind === "til" && frontmatter.template !== "til") {
      throw new Error(
        `Arquivo em content/til deve usar template "til": ${entry.name}`,
      );
    }
    if (kind === "post" && frontmatter.template === "til") {
      throw new Error(
        `Arquivo com template "til" deve ficar em content/til/: ${entry.name}`,
      );
    }

    const body = parsed.content.trim();
    const { words, minutes } = calculateReadingTime(body);
    const headings = extractHeadings(body);
    const markdownSlugs = extractInternalSlugs(body);
    const outboundSlugs = Array.from(
      new Set([...markdownSlugs, ...frontmatter.related]),
    ).filter((target) => target !== slug);

    const href = kind === "post" ? `/posts/${slug}` : `/til/${slug}`;

    items.push({
      slug,
      kind,
      href,
      filePath,
      frontmatter,
      body,
      rawContent,
      wordCount: words,
      readingTimeMinutes: minutes,
      headings,
      outboundSlugs,
      backlinks: [],
    });
  }

  return items;
}

function attachBacklinks(items: ContentItem[]): ContentItem[] {
  const bySlug = new Map<string, ContentItem>();

  for (const item of items) {
    if (bySlug.has(item.slug)) {
      throw new Error(`Slug duplicado detectado no conteúdo: "${item.slug}"`);
    }
    bySlug.set(item.slug, item);
  }

  for (const source of items) {
    for (const targetSlug of source.outboundSlugs) {
      const target = bySlug.get(targetSlug);
      if (!target || target.slug === source.slug) {
        continue;
      }

      const ref: BacklinkRef = {
        slug: source.slug,
        kind: source.kind,
        title: source.frontmatter.title,
        pillar: source.frontmatter.pillar,
        template: source.frontmatter.template,
        publishedAt: source.frontmatter.publishedAt,
        href: source.href,
      };

      const alreadyAdded = target.backlinks.some((b) => b.slug === ref.slug);
      if (!alreadyAdded) {
        target.backlinks.push(ref);
      }
    }
  }

  for (const item of items) {
    item.backlinks.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  return items;
}

function sortByDateDesc(items: ContentItem[]): ContentItem[] {
  return [...items].sort((a, b) => {
    const dateCmp = b.frontmatter.publishedAt.localeCompare(
      a.frontmatter.publishedAt,
    );
    if (dateCmp !== 0) {
      return dateCmp;
    }
    return a.slug.localeCompare(b.slug);
  });
}

export function loadAllContent(options?: ContentLoadOptions): ContentItem[] {
  const { contentRootDir, includeDrafts } = resolveOptions(options);
  const posts = readMdxDirectory(path.join(contentRootDir, "posts"), "post");
  const tils = readMdxDirectory(path.join(contentRootDir, "til"), "til");

  const combined = [...posts, ...tils].filter((item) =>
    includeDrafts ? true : !item.frontmatter.draft,
  );

  return sortByDateDesc(attachBacklinks(combined));
}

export function loadPosts(options?: ContentLoadOptions): ContentItem[] {
  return loadAllContent(options).filter((item) => item.kind === "post");
}

export function loadTils(options?: ContentLoadOptions): ContentItem[] {
  return loadAllContent(options).filter((item) => item.kind === "til");
}

export function getContentBySlug(
  kind: unknown,
  slug: unknown,
  options?: ContentLoadOptions,
): ContentItem | null {
  const validKind = KindSchema.parse(kind);
  const validSlug = SlugSchema.safeParse(slug);
  if (!validSlug.success) {
    return null;
  }

  const all = loadAllContent(options);
  return (
    all.find(
      (item) => item.kind === validKind && item.slug === validSlug.data,
    ) ?? null
  );
}

export function loadSeriesDefinitions(
  contentRootDir?: unknown,
): SeriesDefinition[] {
  const root =
    contentRootDir === undefined
      ? path.join(process.cwd(), "content")
      : DirPathSchema.parse(contentRootDir);

  const seriesDir = path.join(root, "series");
  if (!fs.existsSync(seriesDir)) {
    return [];
  }

  const entries = fs
    .readdirSync(seriesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .sort((a, b) => a.name.localeCompare(b.name));

  const definitions: SeriesDefinition[] = [];
  const seen = new Set<string>();

  for (const entry of entries) {
    const raw = fs.readFileSync(path.join(seriesDir, entry.name), "utf-8");
    const parsedJson: unknown = JSON.parse(raw);
    const definition = SeriesDefinitionSchema.parse(parsedJson);

    if (seen.has(definition.slug)) {
      throw new Error(`Slug de série duplicado: "${definition.slug}"`);
    }
    seen.add(definition.slug);
    definitions.push(definition);
  }

  return definitions;
}

export function loadAllSeries(options?: ContentLoadOptions): SeriesWithItems[] {
  const { contentRootDir, includeDrafts } = resolveOptions(options);
  const definitions = loadSeriesDefinitions(contentRootDir);
  const allItems = loadAllContent({ contentRootDir, includeDrafts });

  return definitions.map((definition) => {
    const items = allItems
      .filter((item) => item.frontmatter.series === definition.slug)
      .sort(
        (a, b) =>
          (a.frontmatter.seriesOrder ?? Number.MAX_SAFE_INTEGER) -
          (b.frontmatter.seriesOrder ?? Number.MAX_SAFE_INTEGER),
      );
    return { definition, items };
  });
}

export function getSeriesBySlug(
  slug: unknown,
  options?: ContentLoadOptions,
): SeriesWithItems | null {
  const validSlug = SlugSchema.safeParse(slug);
  if (!validSlug.success) {
    return null;
  }

  const allSeries = loadAllSeries(options);
  return (
    allSeries.find((entry) => entry.definition.slug === validSlug.data) ?? null
  );
}

export function filterContentItems(
  items: unknown,
  rawFilter: unknown,
): ContentItem[] {
  if (!Array.isArray(items)) {
    throw new TypeError("items deve ser um array de ContentItem");
  }

  const filter = CatalogFilterSchema.parse(rawFilter ?? {});
  const normalizedQuery = filter.query?.toLowerCase();

  let result = (items as ContentItem[]).filter((item) => {
    if (filter.pillar && item.frontmatter.pillar !== filter.pillar) {
      return false;
    }
    if (filter.template && item.frontmatter.template !== filter.template) {
      return false;
    }
    if (filter.tag && !item.frontmatter.tags.includes(filter.tag)) {
      return false;
    }
    if (normalizedQuery && normalizedQuery.length > 0) {
      const haystack = [
        item.frontmatter.title,
        item.frontmatter.summary,
        item.frontmatter.pillar,
        item.frontmatter.template,
        ...item.frontmatter.tags,
        ...item.headings.map((h) => h.text),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  if (filter.limit !== undefined) {
    result = result.slice(0, filter.limit);
  }

  return result;
}

export function buildTimelineGroups(items: unknown): TimelineYearGroup[] {
  if (!Array.isArray(items)) {
    throw new TypeError("items deve ser um array de ContentItem");
  }

  const sorted = sortByDateDesc(items as ContentItem[]);
  const yearMap = new Map<number, Map<number, { label: string; items: ContentItem[] }>>();

  for (const item of sorted) {
    const { year, month, monthLabel } = extractYearMonth(
      item.frontmatter.publishedAt,
    );

    let monthMap = yearMap.get(year);
    if (!monthMap) {
      monthMap = new Map();
      yearMap.set(year, monthMap);
    }

    let bucket = monthMap.get(month);
    if (!bucket) {
      bucket = { label: monthLabel, items: [] };
      monthMap.set(month, bucket);
    }
    bucket.items.push(item);
  }

  return Array.from(yearMap.entries())
    .sort(([yearA], [yearB]) => yearB - yearA)
    .map(([year, monthMap]) => ({
      year,
      months: Array.from(monthMap.entries())
        .sort(([monthA], [monthB]) => monthB - monthA)
        .map(([month, bucket]) => ({
          month,
          monthLabel: bucket.label,
          items: bucket.items,
        })),
    }));
}

export function getAllTags(
  items: unknown,
): Array<{ tag: string; count: number }> {
  if (!Array.isArray(items)) {
    throw new TypeError("items deve ser um array de ContentItem");
  }

  const counts = new Map<string, number>();
  for (const item of items as ContentItem[]) {
    for (const tag of item.frontmatter.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
