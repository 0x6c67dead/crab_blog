import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { feedController } from "@/server/controllers/feed.controller";
import { healthController } from "@/server/controllers/health.controller";
import { searchController } from "@/server/controllers/search.controller";
import {
  buildTimelineGroups,
  filterContentItems,
  getAllTags,
  getContentBySlug,
  getSeriesBySlug,
  loadAllContent,
  loadAllSeries,
  loadPosts,
  loadTils,
} from "@/server/services/content.service";
import { generateRssXml, resolveSiteUrl } from "@/server/services/feed.service";
import { getHealthStatus } from "@/server/services/health.service";
import { compileMdxContent } from "@/server/services/mdx.service";
import {
  extractMermaidChartFromNode,
  rehypeMermaidCodeBlocks,
} from "@/server/services/rehype-mermaid.service";
import {
  buildContentFileFromTemplate,
  validateAllContent,
  writeNewContent,
} from "@/server/services/scaffold.service";
import {
  buildSearchIndex,
  searchDocuments,
} from "@/server/services/search.service";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const tempDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("healthService & healthController", () => {
  it("retorna status ok para valores válidos e fronteiras de uptime", () => {
    const fixedDate = new Date("2026-12-22T18:00:00.000Z");
    expect(getHealthStatus(fixedDate, 0)).toEqual({
      status: "ok",
      service: "crab_blog",
      timestamp: "2026-12-22T18:00:00.000Z",
      uptimeSeconds: 0,
    });
    expect(getHealthStatus(fixedDate, 3_153_600_000).uptimeSeconds).toBe(
      3_153_600_000,
    );
  });

  it("rejeita datas inválidas e inteiros adversariais em uptimeSeconds", () => {
    for (const badDate of [null, "", "2026-12-22", 123, true, false, {}, [], new Date("invalid")]) {
      expect(() => getHealthStatus(badDate, 10)).toThrow();
    }

    const okDate = new Date("2026-12-22T18:00:00.000Z");
    for (const badUptime of [
      -1,
      -999,
      1.5,
      0.1,
      3_153_600_001,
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
      expect(() => getHealthStatus(okDate, badUptime)).toThrow();
    }
  });

  it("healthController retorna HTTP 200 com JSON válido", async () => {
    const response = healthController.handleGet();
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string; service: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("crab_blog");
  });
});

describe("rehypeMermaidCodeBlocks & mdxService", () => {
  it("detecta bloco mermaid válido e ignora outras linguagens ou nós malformados", () => {
    const mermaidNode = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value: "flowchart LR\n  A --> B" }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(mermaidNode)).toBe(
      "flowchart LR\n  A --> B",
    );

    const tsNode = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-ts"] },
          children: [{ type: "text", value: "const x = 1;" }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(tsNode)).toBeNull();

    const emptyMermaid = {
      type: "element",
      tagName: "pre",
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value: "   " }],
        },
      ],
    };
    expect(extractMermaidChartFromNode(emptyMermaid)).toBeNull();

    for (const malformed of [undefined, null, "", 123, true, {}, []]) {
      expect(extractMermaidChartFromNode(malformed)).toBeNull();
    }

    const tree = { type: "root", children: [mermaidNode] };
    rehypeMermaidCodeBlocks()(tree);
    expect((tree.children[0] as { tagName: string }).tagName).toBe("div");
  });

  it("compila MDX válido e rejeita tipos inválidos ou payload acima do limite", async () => {
    const Component = await compileMdxContent(
      "## Teste\n\n> [!NOTE]\n> Alerta.\n\n```mermaid\nflowchart LR\n  A --> B\n```",
    );
    expect(typeof Component).toBe("function");

    const EmptyComponent = await compileMdxContent("");
    expect(typeof EmptyComponent).toBe("function");

    for (const invalid of [undefined, null, 123, true, false, {}, []]) {
      await expect(compileMdxContent(invalid)).rejects.toThrow();
    }

    await expect(
      compileMdxContent("a".repeat(CONTENT_LIMITS.MARKDOWN_MAX_CHARS + 1)),
    ).rejects.toThrow();
  });
});

describe("contentService", () => {
  it("carrega conteúdo real do repositório com backlinks, séries e timeline válidos", () => {
    const posts = loadPosts({ includeDrafts: false });
    const tils = loadTils({ includeDrafts: false });
    const all = loadAllContent({ includeDrafts: false });
    const series = loadAllSeries({ includeDrafts: false });

    expect(posts.length).toBeGreaterThanOrEqual(4);
    expect(tils.length).toBeGreaterThanOrEqual(2);
    expect(all.length).toBe(posts.length + tils.length);
    expect(series.length).toBeGreaterThanOrEqual(1);

    const firstPost = getContentBySlug(
      "post",
      "arquitetura-estatica-git-first-crab-blog",
      { includeDrafts: false },
    );
    expect(firstPost).not.toBeNull();
    expect(firstPost?.backlinks.length).toBeGreaterThanOrEqual(1);

    const firstSeries = getSeriesBySlug("construindo-o-crab-blog", {
      includeDrafts: false,
    });
    expect(firstSeries).not.toBeNull();
    expect(firstSeries?.items.map((i) => i.frontmatter.seriesOrder)).toEqual([
      1, 2, 3,
    ]);

    const timeline = buildTimelineGroups(all);
    expect(timeline.length).toBeGreaterThanOrEqual(1);
    expect(getAllTags(all).length).toBeGreaterThan(0);
  });

  it("filtra rascunhos em produção e detecta slugs duplicados em diretório temporário", () => {
    const tempRoot = createTempDir("crab-content-");
    fs.mkdirSync(path.join(tempRoot, "posts"), { recursive: true });
    fs.mkdirSync(path.join(tempRoot, "til"), { recursive: true });

    fs.writeFileSync(
      path.join(tempRoot, "posts", "post-rascunho.mdx"),
      [
        "---",
        'title: "Post em Rascunho"',
        'summary: "Resumo de rascunho com caracteres suficientes."',
        'publishedAt: "2026-12-22"',
        'pillar: "dev"',
        'template: "deep-dive"',
        'tags: ["teste"]',
        "draft: true",
        "---",
        "Conteúdo de rascunho.",
      ].join("\n"),
    );

    expect(loadAllContent({ contentRootDir: tempRoot, includeDrafts: false })).toHaveLength(0);
    expect(loadAllContent({ contentRootDir: tempRoot, includeDrafts: true })).toHaveLength(1);

    // Criar slug duplicado em til
    fs.writeFileSync(
      path.join(tempRoot, "til", "post-rascunho.mdx"),
      [
        "---",
        'title: "TIL Duplicado"',
        'summary: "Resumo do TIL com slug duplicado para teste."',
        'publishedAt: "2026-12-22"',
        'pillar: "dev"',
        'template: "til"',
        'tags: ["teste"]',
        "draft: false",
        "---",
        "Duplicado.",
      ].join("\n"),
    );

    expect(() =>
      loadAllContent({ contentRootDir: tempRoot, includeDrafts: true }),
    ).toThrow(/Slug duplicado/);
  });

  it("trata entradas inválidas, tipos errados e fronteiras em todas funções do contentService", () => {
    for (const badDir of ["", "   ", 123, true, null, {}, [], "a".repeat(501)]) {
      expect(() => loadAllContent({ contentRootDir: badDir })).toThrow();
    }
    for (const badBool of ["true", 1, 0, null, {}, []]) {
      expect(() => loadAllContent({ includeDrafts: badBool })).toThrow();
    }
    for (const badKind of [undefined, null, "", "article", 123, true, {}]) {
      expect(() => getContentBySlug(badKind, "slug-valido")).toThrow();
    }
    for (const badSlug of [undefined, null, "", "ab", "UPPER", 123, true, {}]) {
      expect(getContentBySlug("post", badSlug)).toBeNull();
      expect(getSeriesBySlug(badSlug)).toBeNull();
    }

    const posts = loadPosts({ includeDrafts: false });
    expect(filterContentItems(posts, { limit: 1 })).toHaveLength(1);
    expect(filterContentItems(posts, {})).toHaveLength(posts.length);

    for (const badItems of [undefined, null, "", 123, true, {}]) {
      expect(() => filterContentItems(badItems, {})).toThrow();
      expect(() => buildTimelineGroups(badItems)).toThrow();
      expect(() => getAllTags(badItems)).toThrow();
    }

    for (const badLimit of [0, -1, 1.5, true, false, "2", NaN, Infinity, 101]) {
      expect(() => filterContentItems(posts, { limit: badLimit })).toThrow();
    }
  });
});

describe("searchService & searchController", () => {
  it("constrói índice, ranqueia buscas e valida limites/tipos adversariais", async () => {
    const items = loadAllContent({ includeDrafts: false });
    const docs = buildSearchIndex(items);
    expect(docs.length).toBe(items.length);

    expect(searchDocuments(docs, "", 2)).toHaveLength(2);
    expect(searchDocuments(docs, "Prisma", 10).length).toBeGreaterThanOrEqual(1);
    expect(searchDocuments([], "qualquer", 10)).toEqual([]);

    for (const badDocs of [undefined, null, "", 123, true, {}]) {
      expect(() => buildSearchIndex(badDocs)).toThrow();
      expect(() => searchDocuments(badDocs, "k3s")).toThrow();
    }
    for (const badQuery of [undefined, null, 123, true, false, {}, [], "a".repeat(CONTENT_LIMITS.QUERY_MAX + 1)]) {
      expect(() => searchDocuments(docs, badQuery)).toThrow();
    }
    for (const badLimit of [0, -1, -50, 1.5, 0.2, true, false, "5", NaN, Infinity, null, CONTENT_LIMITS.LIMIT_MAX + 1]) {
      expect(() => searchDocuments(docs, "k3s", badLimit)).toThrow();
    }

    const res = searchController.handleGetIndex();
    expect(res.status).toBe(200);
    const json = (await res.json()) as unknown[];
    expect(Array.isArray(json)).toBe(true);
    expect(json.length).toBe(items.length);
  });
});

describe("feedService & feedController", () => {
  it("valida URLs e gera RSS 2.0 válido com escape XML", async () => {
    expect(resolveSiteUrl("https://crabblog.dev/")).toBe("https://crabblog.dev");
    for (const badUrl of [
      undefined,
      null,
      "",
      "not-a-url",
      "ftp://example.com",
      `https://example.com/${"a".repeat(300)}`,
      123,
      true,
      {},
      [],
    ]) {
      expect(() => resolveSiteUrl(badUrl)).toThrow();
    }

    const items = loadAllContent({ includeDrafts: false });
    const xml = generateRssXml(items, "https://crabblog.dev");
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain("<rss version=\"2.0\"");
    expect(xml).toContain("https://crabblog.dev/posts/");

    expect(generateRssXml([], "https://crabblog.dev")).toContain("<channel>");

    for (const badItems of [undefined, null, "", 123, true, {}]) {
      expect(() => generateRssXml(badItems, "https://crabblog.dev")).toThrow();
    }

    const response = feedController.handleGetFeed();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/rss+xml");
    const text = await response.text();
    expect(text).toContain("<rss version=\"2.0\"");
  });
});

describe("scaffoldService", () => {
  it("valida 100% do conteúdo real do repositório sem erros", () => {
    const report = validateAllContent();
    expect(report.ok).toBe(true);
    expect(report.issues).toEqual([]);
    expect(report.postsCount).toBeGreaterThanOrEqual(4);
    expect(report.tilsCount).toBeGreaterThanOrEqual(2);
    expect(report.seriesCount).toBeGreaterThanOrEqual(1);
  });

  it("gera todos os 5 templates, grava em diretório temporário e rejeita duplicatas", () => {
    const tempContentRoot = createTempDir("crab-scaffold-");
    const templates = [
      "deep-dive",
      "post-mortem",
      "writeup",
      "rfc-adr",
      "til",
    ] as const;

    for (const template of templates) {
      const created = writeNewContent(
        {
          title: `Artigo Gerado ${template}`,
          template,
          pillar: "devops",
          tags: ["devops", "k3s"],
          publishedAt: "2026-12-22",
        },
        { contentRootDir: tempContentRoot },
      );

      expect(fs.existsSync(created.absolutePath)).toBe(true);
    }

    const report = validateAllContent(tempContentRoot);
    expect(report.ok).toBe(true);
    expect(report.postsCount).toBe(4);
    expect(report.tilsCount).toBe(1);

    // Tentar criar o mesmo slug novamente deve falhar
    expect(() =>
      writeNewContent(
        {
          title: "Artigo Gerado deep-dive",
          template: "deep-dive",
          pillar: "devops",
        },
        { contentRootDir: tempContentRoot },
      ),
    ).toThrow(/já existe/);
  });

  it("detecta links internos quebrados, séries inexistentes e imagens locais ausentes no validateAllContent", () => {
    const tempRoot = createTempDir("crab-broken-");
    const tempPublic = createTempDir("crab-public-");
    fs.mkdirSync(path.join(tempRoot, "posts"), { recursive: true });
    fs.mkdirSync(path.join(tempPublic, "images", "posts"), { recursive: true });
    fs.writeFileSync(
      path.join(tempPublic, "images", "posts", "existente.png"),
      "fake-png",
    );

    fs.writeFileSync(
      path.join(tempRoot, "posts", "link-quebrado.mdx"),
      [
        "---",
        'title: "Post com Link Quebrado"',
        'summary: "Resumo válido para testar detecção de referências quebradas."',
        'publishedAt: "2026-12-22"',
        'pillar: "dev"',
        'template: "deep-dive"',
        'tags: ["dev"]',
        'series: "serie-inexistente"',
        "seriesOrder: 1",
        "---",
        "Veja [fantasma](/posts/slug-inexistente).",
        '![OK](/images/posts/existente.png "Imagem que existe")',
        "![Quebrada](/images/posts/nao-existe.png)",
      ].join("\n"),
    );

    const report = validateAllContent(tempRoot, { publicRootDir: tempPublic });
    expect(report.ok).toBe(false);
    expect(report.issues.length).toBeGreaterThanOrEqual(3);
    expect(
      report.issues.some((i) => i.message.includes("/images/posts/nao-existe.png")),
    ).toBe(true);
    expect(
      report.issues.some((i) => i.message.includes("/images/posts/existente.png")),
    ).toBe(false);
  });

  it("rejeita entradas inválidas e inteiros adversariais em buildContentFileFromTemplate e validateAllContent", () => {
    for (const invalid of [undefined, null, {}, "", 123, true, []]) {
      expect(() => buildContentFileFromTemplate(invalid)).toThrow();
    }
    for (const badDir of ["", "   ", 123, true, null, {}, [], "a".repeat(501)]) {
      expect(() => validateAllContent(badDir)).toThrow();
      expect(() =>
        validateAllContent(undefined, { publicRootDir: badDir }),
      ).toThrow();
    }
    for (const badOrder of [0, -1, 1.5, true, false, "1", NaN, Infinity, 201]) {
      expect(() =>
        buildContentFileFromTemplate({
          title: "Título Válido",
          template: "deep-dive",
          pillar: "dev",
          series: "minha-serie",
          seriesOrder: badOrder,
        }),
      ).toThrow();
    }
  });
});
