import { describe, expect, it } from "vitest";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";
import { extractYearMonth, formatDatePtBr } from "@/shared/utils/date.utils";
import {
  extractHeadings,
  extractInternalSlugs,
  extractLocalImagePaths,
} from "@/shared/utils/markdown.utils";
import { calculateReadingTime } from "@/shared/utils/reading-time.utils";
import { buildDuckDuckGoSearchUrl } from "@/shared/utils/search.utils";
import { toSlug } from "@/shared/utils/slug.utils";
import { escapeXml } from "@/shared/utils/xml.utils";
import {
  buildArticleJsonLd,
  buildCanonicalUrl,
  buildWebsiteJsonLd,
} from "@/shared/utils/seo.utils";
import type { ContentItem } from "@/shared/types/content.types";

const SEO_SITE = "https://crabblog.dev";

function makeSeoItem(overrides: Partial<ContentItem["frontmatter"]> = {}): ContentItem {
  return {
    slug: "meu-post",
    href: "/posts/meu-post",
    filePath: "/tmp/meu-post.mdx",
    body: "Corpo",
    rawContent: "Corpo",
    wordCount: 1,
    readingTimeMinutes: 1,
    headings: [],
    outboundSlugs: [],
    backlinks: [],
    frontmatter: {
      title: "Meu Post",
      summary: "Resumo valido do post para SEO.",
      publishedAt: "2026-12-20",
      pillar: "dev",
      template: "deep-dive",
      level: "intermediario",
      tags: ["dev", "seo"],
      draft: false,
      locale: "pt-br",
      related: [],
      ...overrides,
    } as ContentItem["frontmatter"],
  };
}

describe("seo.utils", () => {
  it("buildCanonicalUrl monta URLs canônicas normalizando barras", () => {
    expect(buildCanonicalUrl(`${SEO_SITE}/`, "/")).toBe(`${SEO_SITE}/`);
    expect(buildCanonicalUrl(SEO_SITE, "/posts/meu-post")).toBe(
      `${SEO_SITE}/posts/meu-post`,
    );
    expect(buildCanonicalUrl(SEO_SITE, "/posts/")).toBe(`${SEO_SITE}/posts`);
    expect(buildCanonicalUrl(SEO_SITE, `/${"a".repeat(299)}`)).toBe(
      `${SEO_SITE}/${"a".repeat(299)}`,
    );
  });

  it("buildCanonicalUrl rejeita ausência, tipos errados, paths inválidos e acima do máximo", () => {
    for (const badPath of [
      undefined,
      null,
      "",
      "   ",
      "posts/sem-barra",
      "/../etc",
      "/com espaco",
      `/${"a".repeat(300)}`,
      123,
      -1,
      1.5,
      true,
      false,
      {},
      [],
    ]) {
      expect(() => buildCanonicalUrl(SEO_SITE, badPath)).toThrow();
    }
    for (const badUrl of [undefined, null, "", "ftp://x.com", "nao-url", 42, true, {}, []]) {
      expect(() => buildCanonicalUrl(badUrl, "/")).toThrow();
    }
  });

  it("buildWebsiteJsonLd gera Schema WebSite válido e rejeita URLs inválidas", () => {
    const jsonLd = buildWebsiteJsonLd(SEO_SITE);
    expect(jsonLd["@type"]).toBe("WebSite");
    expect(jsonLd.url).toBe(`${SEO_SITE}/`);
    expect(jsonLd.inLanguage).toBe("pt-BR");

    for (const badUrl of [undefined, null, "", "ftp://x.com", -1, 1.5, false, {}, []]) {
      expect(() => buildWebsiteJsonLd(badUrl)).toThrow();
    }
  });

  it("buildArticleJsonLd gera BlogPosting com dateModified, locale e keywords", () => {
    const jsonLd = buildArticleJsonLd(makeSeoItem(), SEO_SITE);
    expect(jsonLd["@type"]).toBe("BlogPosting");
    expect(jsonLd.url).toBe(`${SEO_SITE}/posts/meu-post`);
    expect(jsonLd.datePublished).toBe("2026-12-20");
    expect(jsonLd.dateModified).toBe("2026-12-20");
    expect(jsonLd.keywords).toBe("dev, seo");
    expect(jsonLd.inLanguage).toBe("pt-BR");

    const updated = buildArticleJsonLd(
      makeSeoItem({ updatedAt: "2026-12-22", locale: "en" }),
      SEO_SITE,
    );
    expect(updated.dateModified).toBe("2026-12-22");
    expect(updated.inLanguage).toBe("en");
  });

  it("buildArticleJsonLd rejeita itens ausentes, malformados e tipos errados", () => {
    for (const badItem of [undefined, null, "", 0, -1, 1.5, true, false, {}, [], { href: 1 }]) {
      expect(() => buildArticleJsonLd(badItem, SEO_SITE)).toThrow();
    }
    expect(() => buildArticleJsonLd(makeSeoItem(), "ftp://x.com")).toThrow();
  });
});

describe("toSlug", () => {
  it("normaliza acentos PT-BR, espaços e símbolos em kebab-case", () => {
    expect(toSlug("Configuração de k3s & Ansible!")).toBe(
      "configuracao-de-k3s-ansible",
    );
    expect(toSlug("abc")).toBe("abc");
  });

  it("respeita limites mínimo e máximo de entrada e saída", () => {
    expect(() => toSlug("ab")).toThrow();
    expect(() => toSlug("!!!")).toThrow();
    expect(toSlug("a".repeat(CONTENT_LIMITS.SLUG_MAX))).toBe(
      "a".repeat(CONTENT_LIMITS.SLUG_MAX),
    );
    expect(() => toSlug("a".repeat(CONTENT_LIMITS.SLUG_MAX + 1))).toThrow();
    expect(() => toSlug("a".repeat(CONTENT_LIMITS.RAW_SLUG_INPUT_MAX + 1))).toThrow();
  });

  it("rejeita ausência de dados e tipos incorretos", () => {
    for (const invalid of [undefined, null, "", "   ", 123, -1, 1.5, true, false, {}, []]) {
      expect(() => toSlug(invalid)).toThrow();
    }
  });
});

describe("calculateReadingTime", () => {
  it("calcula palavras e minutos corretamente para textos válidos e vazios", () => {
    expect(calculateReadingTime("")).toEqual({ words: 0, minutes: 0 });
    expect(calculateReadingTime("   \n\t  ")).toEqual({ words: 0, minutes: 0 });
    expect(calculateReadingTime("uma duas tres quatro cinco")).toEqual({
      words: 5,
      minutes: 1,
    });

    const longText = Array.from({ length: 441 }, () => "palavra").join(" ");
    expect(calculateReadingTime(longText, 220)).toEqual({
      words: 441,
      minutes: 3,
    });
  });

  it("ignora blocos de código cercados na contagem", () => {
    const md = "Texto real\n\n```ts\nconst a = 1;\nconst b = 2;\n```\n\nFim";
    expect(calculateReadingTime(md)).toEqual({ words: 3, minutes: 1 });
  });

  it("respeita limites exatos de wordsPerMinute e markdown máximo", () => {
    expect(calculateReadingTime("teste", CONTENT_LIMITS.WPM_MIN)).toEqual({
      words: 1,
      minutes: 1,
    });
    expect(calculateReadingTime("teste", CONTENT_LIMITS.WPM_MAX)).toEqual({
      words: 1,
      minutes: 1,
    });
    expect(() =>
      calculateReadingTime("a".repeat(CONTENT_LIMITS.MARKDOWN_MAX_CHARS + 1)),
    ).toThrow();
  });

  it("rejeita tipos errados em markdown e inteiros adversariais em wordsPerMinute", () => {
    for (const badMarkdown of [undefined, null, 123, -5, 1.5, true, false, {}, []]) {
      expect(() => calculateReadingTime(badMarkdown)).toThrow();
    }

    for (const badWpm of [
      0,
      -1,
      -220,
      CONTENT_LIMITS.WPM_MIN - 1,
      CONTENT_LIMITS.WPM_MAX + 1,
      220.5,
      0.1,
      true,
      false,
      "220",
      NaN,
      Infinity,
      -Infinity,
      null,
      {},
      [],
    ]) {
      expect(() => calculateReadingTime("texto valido", badWpm)).toThrow();
    }
  });
});

describe("extractHeadings & extractInternalSlugs", () => {
  it("extrai H2 e H3, deduplica slugs e ignora cercas de código", () => {
    const md = [
      "# Título Principal (ignorado)",
      "## Introdução",
      "```bash",
      "## Comentário dentro de código",
      "```",
      "### Detalhe `técnico`",
      "## Introdução",
      "#### Nível 4 (ignorado)",
    ].join("\n");

    expect(extractHeadings(md)).toEqual([
      { depth: 2, text: "Introdução", slug: "introducao" },
      { depth: 3, text: "Detalhe técnico", slug: "detalhe-tecnico" },
      { depth: 2, text: "Introdução", slug: "introducao-1" },
    ]);
  });

  it("extrai links internos de /posts ignorando cercas de código e duplicatas", () => {
    const md = [
      "Leia [post](/posts/meu-post#secao) e [outro](/posts/outro-artigo).",
      "Link repetido [post](/posts/meu-post) e externo [site](https://example.com).",
      "```md",
      "[ignorado](/posts/dentro-de-codigo)",
      "```",
    ].join("\n");

    expect(extractInternalSlugs(md)).toEqual(["meu-post", "outro-artigo"]);
  });

  it("retorna vazio para string vazia e rejeita tipos errados ou texto acima do máximo", () => {
    expect(extractHeadings("")).toEqual([]);
    expect(extractInternalSlugs("")).toEqual([]);

    for (const invalid of [undefined, null, 123, -1, 1.5, true, false, {}, []]) {
      expect(() => extractHeadings(invalid)).toThrow();
      expect(() => extractInternalSlugs(invalid)).toThrow();
    }

    const oversized = "a".repeat(CONTENT_LIMITS.MARKDOWN_MAX_CHARS + 1);
    expect(() => extractHeadings(oversized)).toThrow();
    expect(() => extractInternalSlugs(oversized)).toThrow();
  });
});

describe("extractLocalImagePaths", () => {
  it("extrai caminhos locais em /images/ com ou sem legenda/query e ignora externas, traversal e cercas de código", () => {
    const md = [
      '![Diagrama](/images/posts/arquitetura.png "Legenda legal")',
      "![Repetida](/images/posts/arquitetura.png?v=2)",
      "![Diagrama 2](/images/posts/fluxo.webp)",
      "![Externa](https://cdn.example.com/img.png)",
      "![Traversal](/images/../etc/passwd)",
      '<!-- ![Comentada](/images/posts/comentada.png "Ignorada") -->',
      "```md",
      "![Ignorada](/images/posts/dentro-do-codigo.png)",
      "```",
    ].join("\n");

    expect(extractLocalImagePaths(md)).toEqual([
      "/images/posts/arquitetura.png",
      "/images/posts/fluxo.webp",
    ]);
  });

  it("retorna vazio para string vazia e rejeita ausência de dados, tipos errados e texto acima do limite", () => {
    expect(extractLocalImagePaths("")).toEqual([]);
    expect(extractLocalImagePaths("   ")).toEqual([]);

    for (const invalid of [undefined, null, 123, -1, 1.5, true, false, {}, []]) {
      expect(() => extractLocalImagePaths(invalid)).toThrow();
    }

    expect(() =>
      extractLocalImagePaths("a".repeat(CONTENT_LIMITS.MARKDOWN_MAX_CHARS + 1)),
    ).toThrow();
  });
});

describe("formatDatePtBr & extractYearMonth", () => {
  it("formata datas válidas nos extremos do ano", () => {
    expect(formatDatePtBr("2026-01-05")).toBe("05 jan 2026");
    expect(formatDatePtBr("2026-12-22")).toBe("22 dez 2026");
    expect(extractYearMonth("2026-01-05")).toEqual({
      year: 2026,
      month: 1,
      monthLabel: "Janeiro",
    });
    expect(extractYearMonth("2026-12-22")).toEqual({
      year: 2026,
      month: 12,
      monthLabel: "Dezembro",
    });
  });

  it("rejeita ausência de dados, datas impossíveis e tipos incorretos", () => {
    for (const invalid of [
      undefined,
      null,
      "",
      "2026-02-31",
      "2026-13-01",
      20261222,
      -1,
      1.5,
      true,
      false,
      {},
      [],
    ]) {
      expect(() => formatDatePtBr(invalid)).toThrow();
      expect(() => extractYearMonth(invalid)).toThrow();
    }
  });
});

describe("escapeXml", () => {
  it("escapa entidades XML corretamente e aceita string vazia ou no limite máximo", () => {
    expect(escapeXml("")).toBe("");
    expect(escapeXml(`<tag attr="1" alt='2'>A & B</tag>`)).toBe(
      "&lt;tag attr=&quot;1&quot; alt=&apos;2&apos;&gt;A &amp; B&lt;/tag&gt;",
    );
    expect(escapeXml("a".repeat(CONTENT_LIMITS.XML_MAX_CHARS)).length).toBe(
      CONTENT_LIMITS.XML_MAX_CHARS,
    );
  });

  it("rejeita texto acima do máximo, ausência de dados e tipos errados", () => {
    expect(() =>
      escapeXml("a".repeat(CONTENT_LIMITS.XML_MAX_CHARS + 1)),
    ).toThrow();

    for (const invalid of [undefined, null, 123, -1, 1.5, true, false, {}, []]) {
      expect(() => escapeXml(invalid)).toThrow();
    }
  });
});

describe("buildDuckDuckGoSearchUrl", () => {
  it("monta URL de busca com site:<domínio> para URLs públicas e omite site: em localhost ou ausente", () => {
    expect(buildDuckDuckGoSearchUrl("k3s ansible", "https://crabblog.dev/")).toBe(
      "https://duckduckgo.com/?q=site%3Acrabblog.dev+k3s+ansible",
    );
    expect(buildDuckDuckGoSearchUrl("  hardening ssh  ", "https://blog.crab.dev:8443/posts")).toBe(
      "https://duckduckgo.com/?q=site%3Ablog.crab.dev+hardening+ssh",
    );
    expect(buildDuckDuckGoSearchUrl("mdx", "http://localhost:3000")).toBe(
      "https://duckduckgo.com/?q=mdx",
    );
    expect(buildDuckDuckGoSearchUrl("mdx", "http://127.0.0.1:3000")).toBe(
      "https://duckduckgo.com/?q=mdx",
    );
    expect(buildDuckDuckGoSearchUrl("mdx")).toBe(
      "https://duckduckgo.com/?q=mdx",
    );
    expect(
      buildDuckDuckGoSearchUrl("a".repeat(CONTENT_LIMITS.QUERY_MAX), "https://crabblog.dev"),
    ).toContain("site%3Acrabblog.dev+");
  });

  it("rejeita termos vazios, acima do limite, tipos incorretos e URLs inválidas", () => {
    for (const badQuery of [
      undefined,
      null,
      "",
      "   ",
      "a".repeat(CONTENT_LIMITS.QUERY_MAX + 1),
      0,
      -1,
      1.5,
      true,
      false,
      {},
      [],
    ]) {
      expect(() => buildDuckDuckGoSearchUrl(badQuery, "https://crabblog.dev")).toThrow();
    }

    for (const badSiteUrl of [
      null,
      "",
      "   ",
      "not-a-url",
      "ftp://crabblog.dev",
      `https://crabblog.dev/${"a".repeat(300)}`,
      123,
      -1,
      1.5,
      true,
      false,
      {},
      [],
    ]) {
      expect(() => buildDuckDuckGoSearchUrl("k3s", badSiteUrl)).toThrow();
    }
  });
});
