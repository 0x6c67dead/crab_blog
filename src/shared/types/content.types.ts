import type { z } from "zod";
import type {
  CatalogFilterSchema,
  ContentFrontmatterSchema,
  LocaleSchema,
  PillarSchema,
  ScaffoldInputSchema,
  SeriesDefinitionSchema,
  TemplateSchema,
} from "@/shared/schemas/content.schema";

export type ContentPillar = z.infer<typeof PillarSchema>;
export type ContentTemplate = z.infer<typeof TemplateSchema>;
export type ContentLocale = z.infer<typeof LocaleSchema>;
export type ContentFrontmatter = z.infer<typeof ContentFrontmatterSchema>;
export type SeriesDefinition = z.infer<typeof SeriesDefinitionSchema>;
export type CatalogFilter = z.infer<typeof CatalogFilterSchema>;
export type ScaffoldInput = z.infer<typeof ScaffoldInputSchema>;

export type ContentKind = "post" | "til";

export interface HeadingItem {
  depth: 2 | 3;
  text: string;
  slug: string;
}

export interface BacklinkRef {
  slug: string;
  kind: ContentKind;
  title: string;
  pillar: ContentPillar;
  template: ContentTemplate;
  publishedAt: string;
  href: string;
}

export interface ContentItem {
  slug: string;
  kind: ContentKind;
  href: string;
  filePath: string;
  frontmatter: ContentFrontmatter;
  body: string;
  rawContent: string;
  wordCount: number;
  readingTimeMinutes: number;
  headings: HeadingItem[];
  outboundSlugs: string[];
  backlinks: BacklinkRef[];
}

export interface SeriesWithItems {
  definition: SeriesDefinition;
  items: ContentItem[];
}

export interface TimelineMonthGroup {
  month: number;
  monthLabel: string;
  items: ContentItem[];
}

export interface TimelineYearGroup {
  year: number;
  months: TimelineMonthGroup[];
}

export interface SearchDocument {
  slug: string;
  kind: ContentKind;
  href: string;
  title: string;
  summary: string;
  pillar: ContentPillar;
  template: ContentTemplate;
  tags: string[];
  publishedAt: string;
  headings: string[];
}

export interface HealthStatus {
  status: "ok";
  service: "crab_blog";
  timestamp: string;
  uptimeSeconds: number;
}

export interface ContentValidationIssue {
  file: string;
  message: string;
}

export interface ContentValidationReport {
  ok: boolean;
  postsCount: number;
  tilsCount: number;
  seriesCount: number;
  issues: ContentValidationIssue[];
}

export type ReadingFontPreference = "literata" | "georgia" | "sans";
