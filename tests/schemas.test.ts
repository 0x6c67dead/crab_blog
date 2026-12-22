import { describe, expect, it } from "vitest";
import {
  CONTENT_LIMITS,
  CatalogFilterSchema,
  ContentFrontmatterSchema,
  IsoDateSchema,
  ScaffoldInputSchema,
  SearchQuerySchema,
  SeriesDefinitionSchema,
  SlugSchema,
  TagSchema,
  isValidCalendarDate,
} from "@/shared/schemas/content.schema";

function makeValidFrontmatter(overrides: Record<string, unknown> = {}) {
  return {
    title: "Guia Completo de Hardening",
    summary: "Resumo tecnico detalhado com mais de dez caracteres para testes.",
    publishedAt: "2026-12-22",
    pillar: "cybersec",
    template: "deep-dive",
    tags: ["cybersec", "linux"],
    ...overrides,
  };
}

describe("IsoDateSchema & isValidCalendarDate", () => {
  it("aceita datas válidas incluindo ano bissexto", () => {
    expect(isValidCalendarDate("2026-12-22")).toBe(true);
    expect(isValidCalendarDate("2024-02-29")).toBe(true);
    expect(IsoDateSchema.safeParse("2026-01-01").success).toBe(true);
    expect(IsoDateSchema.safeParse("1970-01-01").success).toBe(true);
    expect(IsoDateSchema.safeParse("2100-12-31").success).toBe(true);
  });

  it("rejeita ausência de dados e tipos incorretos", () => {
    for (const invalid of [undefined, null, "", "   ", 20261222, true, false, {}, [], new Date()]) {
      expect(IsoDateSchema.safeParse(invalid).success).toBe(false);
    }
  });

  it("rejeita datas inexistentes no calendário e fora da faixa", () => {
    for (const invalid of [
      "2026-02-29",
      "2026-02-31",
      "2026-04-31",
      "2026-13-01",
      "2026-00-10",
      "2026-01-00",
      "1969-12-31",
      "2101-01-01",
      "22-12-2026",
    ]) {
      expect(isValidCalendarDate(invalid)).toBe(false);
      expect(IsoDateSchema.safeParse(invalid).success).toBe(false);
    }
  });
});

describe("SlugSchema & TagSchema", () => {
  it("respeita limites exatos de mínimo e máximo", () => {
    expect(SlugSchema.safeParse("a".repeat(CONTENT_LIMITS.SLUG_MIN)).success).toBe(true);
    expect(SlugSchema.safeParse("a".repeat(CONTENT_LIMITS.SLUG_MIN - 1)).success).toBe(false);
    expect(SlugSchema.safeParse("a".repeat(CONTENT_LIMITS.SLUG_MAX)).success).toBe(true);
    expect(SlugSchema.safeParse("a".repeat(CONTENT_LIMITS.SLUG_MAX + 1)).success).toBe(false);

    expect(TagSchema.safeParse("a".repeat(CONTENT_LIMITS.TAG_MIN)).success).toBe(true);
    expect(TagSchema.safeParse("a".repeat(CONTENT_LIMITS.TAG_MIN - 1)).success).toBe(false);
    expect(TagSchema.safeParse("a".repeat(CONTENT_LIMITS.TAG_MAX)).success).toBe(true);
    expect(TagSchema.safeParse("a".repeat(CONTENT_LIMITS.TAG_MAX + 1)).success).toBe(false);
  });

  it("rejeita ausência de dados, tipos errados e formatos inválidos", () => {
    for (const invalid of [undefined, null, "", "   ", "Slug Maiusculo", "com espaço", "a--b", "-abc", 123, true, false, {}, []]) {
      expect(SlugSchema.safeParse(invalid).success).toBe(false);
      expect(TagSchema.safeParse(invalid).success).toBe(false);
    }
  });
});

describe("ContentFrontmatterSchema", () => {
  it("valida todos os 5 templates com campos específicos", () => {
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ template: "deep-dive", level: "avancado" }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          template: "post-mortem",
          incidentSeverity: "alta",
          rootCause: "Configuração ausente",
        }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          template: "writeup",
          targetEnvironment: "Lab k3s",
          category: "Container Security",
        }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ template: "rfc-adr", decisionStatus: "proposto" }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ template: "til" }),
      ).success,
    ).toBe(true);
  });

  it("rejeita ausência total de dados e tipos errados na raiz", () => {
    for (const invalid of [undefined, null, {}, "", 123, true, []]) {
      expect(ContentFrontmatterSchema.safeParse(invalid).success).toBe(false);
    }
  });

  it("valida limites mínimo e máximo de title, summary, tags e related", () => {
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ title: "a".repeat(CONTENT_LIMITS.TITLE_MIN) }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ title: "a".repeat(CONTENT_LIMITS.TITLE_MIN - 1) }),
      ).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ title: "a".repeat(CONTENT_LIMITS.TITLE_MAX) }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ title: "a".repeat(CONTENT_LIMITS.TITLE_MAX + 1) }),
      ).success,
    ).toBe(false);

    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ summary: "a".repeat(CONTENT_LIMITS.SUMMARY_MIN) }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ summary: "a".repeat(CONTENT_LIMITS.SUMMARY_MIN - 1) }),
      ).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ summary: "a".repeat(CONTENT_LIMITS.SUMMARY_MAX) }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ summary: "a".repeat(CONTENT_LIMITS.SUMMARY_MAX + 1) }),
      ).success,
    ).toBe(false);

    expect(
      ContentFrontmatterSchema.safeParse(makeValidFrontmatter({ tags: [] })).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          tags: Array.from({ length: CONTENT_LIMITS.TAGS_MAX }, (_, i) => `tag-${i}`),
        }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          tags: Array.from({ length: CONTENT_LIMITS.TAGS_MAX + 1 }, (_, i) => `tag-${i}`),
        }),
      ).success,
    ).toBe(false);

    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          related: Array.from({ length: CONTENT_LIMITS.RELATED_MAX }, (_, i) => `post-${i}`),
        }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          related: Array.from({ length: CONTENT_LIMITS.RELATED_MAX + 1 }, (_, i) => `post-${i}`),
        }),
      ).success,
    ).toBe(false);
  });

  it("valida inteiros adversariais em seriesOrder e consistência com series", () => {
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          series: "minha-serie",
          seriesOrder: CONTENT_LIMITS.SERIES_ORDER_MIN,
        }),
      ).success,
    ).toBe(true);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({
          series: "minha-serie",
          seriesOrder: CONTENT_LIMITS.SERIES_ORDER_MAX,
        }),
      ).success,
    ).toBe(true);

    // series sem seriesOrder e vice-versa
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ series: "minha-serie" }),
      ).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ seriesOrder: 1 }),
      ).success,
    ).toBe(false);

    for (const badOrder of [
      0,
      -1,
      -999,
      1.5,
      0.01,
      CONTENT_LIMITS.SERIES_ORDER_MAX + 1,
      true,
      false,
      "1",
      NaN,
      Infinity,
      -Infinity,
      null,
      {},
      [],
    ]) {
      expect(
        ContentFrontmatterSchema.safeParse(
          makeValidFrontmatter({ series: "minha-serie", seriesOrder: badOrder }),
        ).success,
      ).toBe(false);
    }
  });

  it("rejeita tipos errados em draft, pillar, template e updatedAt anterior a publishedAt", () => {
    for (const badDraft of ["true", "false", 1, 0, null, {}, []]) {
      expect(
        ContentFrontmatterSchema.safeParse(makeValidFrontmatter({ draft: badDraft })).success,
      ).toBe(false);
    }
    expect(
      ContentFrontmatterSchema.safeParse(makeValidFrontmatter({ pillar: "invalido" })).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(makeValidFrontmatter({ template: "invalido" })).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ publishedAt: "2026-12-22", updatedAt: "2026-12-21" }),
      ).success,
    ).toBe(false);
    expect(
      ContentFrontmatterSchema.safeParse(
        makeValidFrontmatter({ publishedAt: "2026-12-22", updatedAt: "2026-12-22" }),
      ).success,
    ).toBe(true);
  });
});

describe("SeriesDefinitionSchema, CatalogFilterSchema, ScaffoldInputSchema & SearchQuerySchema", () => {
  it("valida SeriesDefinitionSchema com limites e rejeita entradas inválidas", () => {
    expect(
      SeriesDefinitionSchema.safeParse({
        slug: "trilha-k3s",
        title: "Trilha k3s",
        description: "Descrição válida da série técnica.",
        pillar: "devops",
        status: "em-andamento",
      }).success,
    ).toBe(true);

    expect(
      SeriesDefinitionSchema.safeParse({
        slug: "trilha-k3s",
        title: "a".repeat(CONTENT_LIMITS.SERIES_TITLE_MAX + 1),
        description: "Descrição válida da série técnica.",
        pillar: "devops",
        status: "em-andamento",
      }).success,
    ).toBe(false);

    for (const invalid of [undefined, null, {}, "", 123, true]) {
      expect(SeriesDefinitionSchema.safeParse(invalid).success).toBe(false);
    }
  });

  it("testa fronteiras de limit e query em CatalogFilterSchema e SearchQuerySchema", () => {
    expect(CatalogFilterSchema.safeParse({}).success).toBe(true);
    expect(
      CatalogFilterSchema.safeParse({
        query: "a".repeat(CONTENT_LIMITS.QUERY_MAX),
        limit: CONTENT_LIMITS.LIMIT_MIN,
      }).success,
    ).toBe(true);
    expect(
      CatalogFilterSchema.safeParse({
        query: "a".repeat(CONTENT_LIMITS.QUERY_MAX),
        limit: CONTENT_LIMITS.LIMIT_MAX,
      }).success,
    ).toBe(true);
    expect(
      CatalogFilterSchema.safeParse({
        query: "a".repeat(CONTENT_LIMITS.QUERY_MAX + 1),
      }).success,
    ).toBe(false);

    for (const badLimit of [
      0,
      -1,
      -50,
      1.5,
      0.5,
      CONTENT_LIMITS.LIMIT_MAX + 1,
      true,
      false,
      "10",
      NaN,
      Infinity,
      -Infinity,
      null,
      {},
      [],
    ]) {
      expect(CatalogFilterSchema.safeParse({ limit: badLimit }).success).toBe(false);
      expect(
        SearchQuerySchema.safeParse({ query: "k3s", limit: badLimit }).success,
      ).toBe(false);
    }

    for (const badQuery of [undefined, null, 123, true, false, {}, []]) {
      expect(SearchQuerySchema.safeParse({ query: badQuery }).success).toBe(false);
    }
  });

  it("valida ScaffoldInputSchema e rejeita seriesOrder inválido", () => {
    expect(
      ScaffoldInputSchema.safeParse({
        title: "Novo Artigo Técnico",
        template: "writeup",
        pillar: "cybersec",
      }).success,
    ).toBe(true);

    expect(
      ScaffoldInputSchema.safeParse({
        title: "Novo Artigo Técnico",
        template: "writeup",
        pillar: "cybersec",
        series: "minha-serie",
        seriesOrder: -2,
      }).success,
    ).toBe(false);

    expect(
      ScaffoldInputSchema.safeParse({
        title: "Novo Artigo Técnico",
        template: "writeup",
        pillar: "cybersec",
        series: "minha-serie",
        seriesOrder: 1.5,
      }).success,
    ).toBe(false);

    expect(
      ScaffoldInputSchema.safeParse({
        title: "Novo Artigo Técnico",
        template: "writeup",
        pillar: "cybersec",
        series: "minha-serie",
        seriesOrder: true,
      }).success,
    ).toBe(false);
  });
});
