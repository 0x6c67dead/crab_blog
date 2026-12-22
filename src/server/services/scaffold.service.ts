import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  ContentFrontmatterSchema,
  ScaffoldInputSchema,
  SeriesDefinitionSchema,
  SlugSchema,
} from "@/shared/schemas/content.schema";
import type {
  ContentValidationIssue,
  ContentValidationReport,
} from "@/shared/types/content.types";
import {
  extractInternalSlugs,
  extractLocalImagePaths,
} from "@/shared/utils/markdown.utils";
import { toSlug } from "@/shared/utils/slug.utils";

const DirPathSchema = z.string().trim().min(1).max(500);

export interface ScaffoldPathOptions {
  templatesDir?: unknown;
  contentRootDir?: unknown;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function buildContentFileFromTemplate(
  rawInput: unknown,
  options?: ScaffoldPathOptions,
): {
  slug: string;
  relativePath: string;
  absolutePath: string;
  content: string;
} {
  const input = ScaffoldInputSchema.parse(rawInput);

  const templatesDir =
    options?.templatesDir === undefined
      ? path.join(process.cwd(), "templates")
      : DirPathSchema.parse(options.templatesDir);

  const contentRootDir =
    options?.contentRootDir === undefined
      ? path.join(process.cwd(), "content")
      : DirPathSchema.parse(options.contentRootDir);

  const slug = toSlug(input.title);
  const templateFile = path.join(templatesDir, `${input.template}.mdx`);
  if (!fs.existsSync(templateFile)) {
    throw new Error(`Template não encontrado: ${templateFile}`);
  }

  const rawTemplate = fs.readFileSync(templateFile, "utf-8");
  const publishedAt = input.publishedAt ?? getTodayIsoDate();
  const formattedTags = `[${input.tags.map((t) => `"${t}"`).join(", ")}]`;

  let rendered = rawTemplate
    .replaceAll("{{TITLE}}", input.title.replaceAll('"', '\\"'))
    .replaceAll("{{PUBLISHED_AT}}", publishedAt)
    .replaceAll("{{PILLAR}}", input.pillar)
    .replaceAll("{{TAGS}}", formattedTags);

  if (input.series && input.seriesOrder !== undefined) {
    rendered = rendered.replace(
      /^draft:\s*true$/m,
      `draft: true\nseries: "${input.series}"\nseriesOrder: ${input.seriesOrder}`,
    );
  }

  const parsedCheck = matter(rendered);
  ContentFrontmatterSchema.parse(parsedCheck.data);

  const targetSubdir = input.template === "til" ? "til" : "posts";
  const relativePath = path.join("content", targetSubdir, `${slug}.mdx`);
  const absolutePath = path.join(contentRootDir, targetSubdir, `${slug}.mdx`);

  return {
    slug,
    relativePath,
    absolutePath,
    content: rendered,
  };
}

export function writeNewContent(
  rawInput: unknown,
  options?: ScaffoldPathOptions,
): {
  slug: string;
  relativePath: string;
  absolutePath: string;
} {
  const built = buildContentFileFromTemplate(rawInput, options);

  if (fs.existsSync(built.absolutePath)) {
    throw new Error(`Arquivo já existe: ${built.relativePath}`);
  }

  fs.mkdirSync(path.dirname(built.absolutePath), { recursive: true });
  fs.writeFileSync(built.absolutePath, built.content, "utf-8");

  return {
    slug: built.slug,
    relativePath: built.relativePath,
    absolutePath: built.absolutePath,
  };
}

export interface ValidateContentOptions {
  publicRootDir?: unknown;
}

export function validateAllContent(
  contentRootDir: unknown = path.join(process.cwd(), "content"),
  options?: ValidateContentOptions,
): ContentValidationReport {
  const root = DirPathSchema.parse(contentRootDir);
  const publicRoot =
    options?.publicRootDir === undefined
      ? path.join(process.cwd(), "public")
      : DirPathSchema.parse(options.publicRootDir);
  const issues: ContentValidationIssue[] = [];

  const seriesSlugs = new Set<string>();
  const seriesDir = path.join(root, "series");
  let seriesCount = 0;

  if (fs.existsSync(seriesDir)) {
    const seriesFiles = fs
      .readdirSync(seriesDir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".json"));

    for (const entry of seriesFiles) {
      const fileLabel = path.join("series", entry.name);
      try {
        const raw = fs.readFileSync(path.join(seriesDir, entry.name), "utf-8");
        const parsed = SeriesDefinitionSchema.parse(JSON.parse(raw));
        if (seriesSlugs.has(parsed.slug)) {
          issues.push({
            file: fileLabel,
            message: `Slug de série duplicado: "${parsed.slug}"`,
          });
        } else {
          seriesSlugs.add(parsed.slug);
          seriesCount += 1;
        }
      } catch (err) {
        issues.push({
          file: fileLabel,
          message: err instanceof Error ? err.message : "Erro ao validar série",
        });
      }
    }
  }

  const allSlugs = new Set<string>();
  const pendingRefs: Array<{
    file: string;
    targetSlug: string;
    kind: "related" | "link" | "series" | "image";
  }> = [];

  const scanDir = (subdir: "posts" | "til"): number => {
    const dir = path.join(root, subdir);
    if (!fs.existsSync(dir)) {
      return 0;
    }

    const files = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".mdx"));

    let validCount = 0;

    for (const entry of files) {
      const fileLabel = path.join(subdir, entry.name);
      const rawSlug = entry.name.replace(/\.mdx$/, "");
      const slugCheck = SlugSchema.safeParse(rawSlug);
      if (!slugCheck.success) {
        issues.push({
          file: fileLabel,
          message: `Nome de arquivo não é um slug válido: "${rawSlug}"`,
        });
        continue;
      }

      if (allSlugs.has(slugCheck.data)) {
        issues.push({
          file: fileLabel,
          message: `Slug duplicado: "${slugCheck.data}"`,
        });
        continue;
      }
      allSlugs.add(slugCheck.data);

      try {
        const raw = fs.readFileSync(path.join(dir, entry.name), "utf-8");
        const parsed = matter(raw);
        const frontmatter = ContentFrontmatterSchema.parse(parsed.data);

        if (subdir === "til" && frontmatter.template !== "til") {
          issues.push({
            file: fileLabel,
            message: 'Arquivo em content/til deve usar template "til"',
          });
          continue;
        }
        if (subdir === "posts" && frontmatter.template === "til") {
          issues.push({
            file: fileLabel,
            message: 'Arquivo com template "til" deve ficar em content/til',
          });
          continue;
        }

        if (frontmatter.series) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: frontmatter.series,
            kind: "series",
          });
        }
        for (const rel of frontmatter.related) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: rel,
            kind: "related",
          });
        }
        for (const internalSlug of extractInternalSlugs(parsed.content)) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: internalSlug,
            kind: "link",
          });
        }
        for (const imagePath of extractLocalImagePaths(parsed.content)) {
          pendingRefs.push({
            file: fileLabel,
            targetSlug: imagePath,
            kind: "image",
          });
        }

        validCount += 1;
      } catch (err) {
        issues.push({
          file: fileLabel,
          message: err instanceof Error ? err.message : "Erro ao validar MDX",
        });
      }
    }

    return validCount;
  };

  const postsCount = scanDir("posts");
  const tilsCount = scanDir("til");

  for (const ref of pendingRefs) {
    if (ref.kind === "series") {
      if (!seriesSlugs.has(ref.targetSlug)) {
        issues.push({
          file: ref.file,
          message: `Série referenciada não encontrada em content/series/: "${ref.targetSlug}"`,
        });
      }
    } else if (ref.kind === "image") {
      const normalizedRel = ref.targetSlug.replace(/^\/+/, "");
      const absoluteImg = path.join(publicRoot, normalizedRel);
      if (!fs.existsSync(absoluteImg)) {
        issues.push({
          file: ref.file,
          message: `Imagem local não encontrada em public/: "${ref.targetSlug}"`,
        });
      }
    } else if (!allSlugs.has(ref.targetSlug)) {
      issues.push({
        file: ref.file,
        message: `Referência interna quebrada (${ref.kind}): "${ref.targetSlug}"`,
      });
    }
  }

  return {
    ok: issues.length === 0,
    postsCount,
    tilsCount,
    seriesCount,
    issues,
  };
}
