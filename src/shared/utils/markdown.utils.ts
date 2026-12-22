import { z } from "zod";
import { CONTENT_LIMITS, SlugSchema } from "@/shared/schemas/content.schema";
import type { HeadingItem } from "@/shared/types/content.types";

const MarkdownStringSchema = z
  .string()
  .max(
    CONTENT_LIMITS.MARKDOWN_MAX_CHARS,
    `Markdown excede o limite de ${CONTENT_LIMITS.MARKDOWN_MAX_CHARS} caracteres`,
  );

function slugifyHeading(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-{2,}/g, "-");
}

function stripFencedCodeBlocks(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const kept: string[] = [];
  let inFence = false;
  let fenceChar = "";

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch && fenceMatch[1]) {
      const marker = fenceMatch[1][0] ?? "`";
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
        continue;
      }
      if (marker === fenceChar) {
        inFence = false;
        fenceChar = "";
        continue;
      }
    }
    if (!inFence) {
      kept.push(line);
    }
  }

  return kept.join("\n");
}

export function extractHeadings(markdown: unknown): HeadingItem[] {
  const parsed = MarkdownStringSchema.parse(markdown);
  const withoutCode = stripFencedCodeBlocks(parsed);
  const lines = withoutCode.split(/\r?\n/);
  const counts = new Map<string, number>();
  const headings: HeadingItem[] = [];

  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match || !match[1] || !match[2]) {
      continue;
    }

    const depth = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[*_~]/g, "")
      .trim();

    if (!rawText) {
      continue;
    }

    const baseSlug = slugifyHeading(rawText);
    if (!baseSlug) {
      continue;
    }

    const currentCount = counts.get(baseSlug) ?? 0;
    counts.set(baseSlug, currentCount + 1);
    const uniqueSlug =
      currentCount === 0 ? baseSlug : `${baseSlug}-${currentCount}`;

    headings.push({
      depth,
      text: rawText,
      slug: uniqueSlug,
    });
  }

  return headings;
}

export function extractInternalSlugs(markdown: unknown): string[] {
  const parsed = MarkdownStringSchema.parse(markdown);
  const withoutCode = stripFencedCodeBlocks(parsed);
  const regex = /\]\(\/(?:posts|til)\/([a-z0-9-]+)(?:#[^)\s]*)?\)/g;
  const found = new Set<string>();

  for (const match of withoutCode.matchAll(regex)) {
    const candidate = match[1];
    if (!candidate) {
      continue;
    }
    const valid = SlugSchema.safeParse(candidate);
    if (valid.success) {
      found.add(valid.data);
    }
  }

  return Array.from(found);
}

export function extractLocalImagePaths(markdown: unknown): string[] {
  const parsed = MarkdownStringSchema.parse(markdown);
  const withoutCode = stripFencedCodeBlocks(parsed).replace(
    /<!--[\s\S]*?-->/g,
    "",
  );
  const regex = /!\[[^\]]*\]\(\s*(\/images\/[^\s)"]+)(?:\s+"[^"]*")?\s*\)/g;
  const found = new Set<string>();

  for (const match of withoutCode.matchAll(regex)) {
    const rawPath = match[1];
    if (!rawPath) {
      continue;
    }
    const cleanPath = rawPath.split(/[?#]/)[0];
    if (cleanPath && !cleanPath.includes("..")) {
      found.add(cleanPath);
    }
  }

  return Array.from(found);
}
