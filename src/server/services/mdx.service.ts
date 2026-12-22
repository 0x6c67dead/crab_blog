import type { ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import { evaluate } from "@mdx-js/mdx";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { rehypeGithubAlerts } from "rehype-github-alerts";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { z } from "zod";
import { rehypeMermaidCodeBlocks } from "@/server/services/rehype-mermaid.service";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const MdxSourceSchema = z
  .string()
  .max(
    CONTENT_LIMITS.MARKDOWN_MAX_CHARS,
    `Conteúdo MDX excede ${CONTENT_LIMITS.MARKDOWN_MAX_CHARS} caracteres`,
  );

export type MdxComponentProps = {
  components?: Record<string, ComponentType<Record<string, unknown>>>;
};

export async function compileMdxContent(
  source: unknown,
): Promise<ComponentType<MdxComponentProps>> {
  const validSource = MdxSourceSchema.parse(source);

  const compiled = await evaluate(validSource, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeGithubAlerts,
      rehypeMermaidCodeBlocks,
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "wrap",
          properties: {
            className: ["heading-anchor"],
          },
        },
      ],
      [
        rehypePrettyCode,
        {
          theme: {
            dark: "github-dark-default",
            light: "github-light-default",
          },
          keepBackground: false,
          defaultLang: "plaintext",
        },
      ],
    ],
  });

  return compiled.default as ComponentType<MdxComponentProps>;
}
