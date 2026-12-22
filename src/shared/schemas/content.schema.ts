import { z } from "zod";

export const CONTENT_LIMITS = {
  TITLE_MIN: 4,
  TITLE_MAX: 160,
  SUMMARY_MIN: 10,
  SUMMARY_MAX: 360,
  SLUG_MIN: 3,
  SLUG_MAX: 120,
  TAG_MIN: 2,
  TAG_MAX: 40,
  TAGS_MIN: 1,
  TAGS_MAX: 12,
  RELATED_MAX: 20,
  SERIES_ORDER_MIN: 1,
  SERIES_ORDER_MAX: 200,
  SERIES_TITLE_MIN: 4,
  SERIES_TITLE_MAX: 140,
  SERIES_DESC_MIN: 10,
  SERIES_DESC_MAX: 400,
  ROOT_CAUSE_MIN: 4,
  ROOT_CAUSE_MAX: 200,
  TARGET_ENV_MIN: 2,
  TARGET_ENV_MAX: 120,
  CATEGORY_MIN: 2,
  CATEGORY_MAX: 120,
  QUERY_MAX: 120,
  LIMIT_MIN: 1,
  LIMIT_MAX: 100,
  RAW_SLUG_INPUT_MAX: 200,
  MARKDOWN_MAX_CHARS: 500_000,
  WPM_MIN: 50,
  WPM_MAX: 1000,
  XML_MAX_CHARS: 100_000,
} as const;

export const PILLARS = ["dev", "devops", "cybersec", "arquitetura"] as const;
export const TEMPLATES = [
  "deep-dive",
  "post-mortem",
  "writeup",
  "rfc-adr",
  "til",
] as const;
export const LOCALES = ["pt-br", "en"] as const;

export const PillarSchema = z.enum(PILLARS);
export const TemplateSchema = z.enum(TEMPLATES);
export const LocaleSchema = z.enum(LOCALES);

export const SlugSchema = z
  .string()
  .trim()
  .min(CONTENT_LIMITS.SLUG_MIN)
  .max(CONTENT_LIMITS.SLUG_MAX)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug deve estar em kebab-case ASCII");

export const TagSchema = z
  .string()
  .trim()
  .min(CONTENT_LIMITS.TAG_MIN)
  .max(CONTENT_LIMITS.TAG_MAX)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Tag deve estar em kebab-case ASCII");

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1970 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve seguir o formato YYYY-MM-DD")
  .refine(isValidCalendarDate, "Data inválida no calendário");

const BaseFrontmatterSchema = z.object({
  title: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.TITLE_MIN)
    .max(CONTENT_LIMITS.TITLE_MAX),
  summary: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.SUMMARY_MIN)
    .max(CONTENT_LIMITS.SUMMARY_MAX),
  publishedAt: IsoDateSchema,
  updatedAt: IsoDateSchema.optional(),
  pillar: PillarSchema,
  tags: z
    .array(TagSchema)
    .min(CONTENT_LIMITS.TAGS_MIN)
    .max(CONTENT_LIMITS.TAGS_MAX),
  draft: z.boolean().default(false),
  locale: LocaleSchema.default("pt-br"),
  translationKey: SlugSchema.optional(),
  series: SlugSchema.optional(),
  seriesOrder: z
    .number()
    .int()
    .min(CONTENT_LIMITS.SERIES_ORDER_MIN)
    .max(CONTENT_LIMITS.SERIES_ORDER_MAX)
    .optional(),
  related: z.array(SlugSchema).max(CONTENT_LIMITS.RELATED_MAX).default([]),
});

const RawFrontmatterUnionSchema = z.discriminatedUnion("template", [
  BaseFrontmatterSchema.extend({
    template: z.literal("deep-dive"),
    level: z
      .enum(["fundamentos", "intermediario", "avancado"])
      .default("intermediario"),
  }),
  BaseFrontmatterSchema.extend({
    template: z.literal("post-mortem"),
    incidentSeverity: z
      .enum(["baixa", "media", "alta", "critica"])
      .optional(),
    rootCause: z
      .string()
      .trim()
      .min(CONTENT_LIMITS.ROOT_CAUSE_MIN)
      .max(CONTENT_LIMITS.ROOT_CAUSE_MAX)
      .optional(),
  }),
  BaseFrontmatterSchema.extend({
    template: z.literal("writeup"),
    targetEnvironment: z
      .string()
      .trim()
      .min(CONTENT_LIMITS.TARGET_ENV_MIN)
      .max(CONTENT_LIMITS.TARGET_ENV_MAX)
      .optional(),
    category: z
      .string()
      .trim()
      .min(CONTENT_LIMITS.CATEGORY_MIN)
      .max(CONTENT_LIMITS.CATEGORY_MAX)
      .optional(),
  }),
  BaseFrontmatterSchema.extend({
    template: z.literal("rfc-adr"),
    decisionStatus: z
      .enum(["proposto", "aceito", "substituido"])
      .default("aceito"),
  }),
  BaseFrontmatterSchema.extend({
    template: z.literal("til"),
  }),
]);

export const ContentFrontmatterSchema = RawFrontmatterUnionSchema.superRefine(
  (data, ctx) => {
    if (data.series && data.seriesOrder === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["seriesOrder"],
        message: "seriesOrder é obrigatório quando series estiver definido",
      });
    }
    if (!data.series && data.seriesOrder !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["series"],
        message: "series é obrigatório quando seriesOrder estiver definido",
      });
    }
    if (data.updatedAt && data.updatedAt < data.publishedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["updatedAt"],
        message: "updatedAt não pode ser anterior a publishedAt",
      });
    }
  },
);

export const SeriesDefinitionSchema = z.object({
  slug: SlugSchema,
  title: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.SERIES_TITLE_MIN)
    .max(CONTENT_LIMITS.SERIES_TITLE_MAX),
  description: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.SERIES_DESC_MIN)
    .max(CONTENT_LIMITS.SERIES_DESC_MAX),
  pillar: PillarSchema,
  status: z.enum(["em-andamento", "concluida"]),
});

export const CatalogFilterSchema = z.object({
  pillar: PillarSchema.optional(),
  template: TemplateSchema.optional(),
  tag: TagSchema.optional(),
  query: z.string().trim().max(CONTENT_LIMITS.QUERY_MAX).optional(),
  limit: z
    .number()
    .int()
    .min(CONTENT_LIMITS.LIMIT_MIN)
    .max(CONTENT_LIMITS.LIMIT_MAX)
    .optional(),
});

export const ScaffoldInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(CONTENT_LIMITS.TITLE_MIN)
    .max(CONTENT_LIMITS.TITLE_MAX),
  template: TemplateSchema,
  pillar: PillarSchema,
  tags: z
    .array(TagSchema)
    .min(CONTENT_LIMITS.TAGS_MIN)
    .max(CONTENT_LIMITS.TAGS_MAX)
    .default(["aprendizado"]),
  publishedAt: IsoDateSchema.optional(),
  series: SlugSchema.optional(),
  seriesOrder: z
    .number()
    .int()
    .min(CONTENT_LIMITS.SERIES_ORDER_MIN)
    .max(CONTENT_LIMITS.SERIES_ORDER_MAX)
    .optional(),
}).superRefine((data, ctx) => {
  if (data.series && data.seriesOrder === undefined) {
    ctx.addIssue({
      code: "custom",
      path: ["seriesOrder"],
      message: "seriesOrder é obrigatório quando series estiver definido",
    });
  }
  if (!data.series && data.seriesOrder !== undefined) {
    ctx.addIssue({
      code: "custom",
      path: ["series"],
      message: "series é obrigatório quando seriesOrder estiver definido",
    });
  }
});

export const SearchQuerySchema = z.object({
  query: z.string().trim().max(CONTENT_LIMITS.QUERY_MAX),
  limit: z
    .number()
    .int()
    .min(CONTENT_LIMITS.LIMIT_MIN)
    .max(CONTENT_LIMITS.LIMIT_MAX)
    .default(20),
});
