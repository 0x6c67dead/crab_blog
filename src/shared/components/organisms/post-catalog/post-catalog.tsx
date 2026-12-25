"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/shared/components/molecules/post-card/post-card";
import {
  PILLARS,
  PillarSchema,
  TagSchema,
} from "@/shared/schemas/content.schema";
import type {
  ContentItem,
  ContentPillar,
  ContentTemplate,
} from "@/shared/types/content.types";

const POST_TEMPLATES: Array<{
  value: ContentTemplate;
  label: string;
}> = [
  { value: "deep-dive", label: "Deep Dive" },
  { value: "post-mortem", label: "Post-mortem" },
  { value: "writeup", label: "Write-up" },
  { value: "rfc-adr", label: "RFC / ADR" },
];

export interface PostCatalogProps {
  posts: ContentItem[];
}

export function PostCatalog({ posts }: PostCatalogProps) {
  const searchParams = useSearchParams();

  const urlPillar = useMemo<ContentPillar | "all">(() => {
    const raw = searchParams.get("pillar");
    if (!raw) {
      return "all";
    }
    const parsed = PillarSchema.safeParse(raw);
    return parsed.success ? parsed.data : "all";
  }, [searchParams]);

  const urlTag = useMemo<string>(() => {
    const raw = searchParams.get("tag");
    if (!raw) {
      return "";
    }
    const parsed = TagSchema.safeParse(raw);
    return parsed.success ? parsed.data : "";
  }, [searchParams]);

  const [prevUrlPillar, setPrevUrlPillar] = useState(urlPillar);
  const [prevUrlTag, setPrevUrlTag] = useState(urlTag);
  const [pillarOverride, setPillarOverride] = useState<
    ContentPillar | "all" | null
  >(null);
  const [selectedTemplate, setSelectedTemplate] = useState<
    ContentTemplate | "all"
  >("all");
  const [tagOverride, setTagOverride] = useState<string | null>(null);

  if (urlPillar !== prevUrlPillar) {
    setPrevUrlPillar(urlPillar);
    setPillarOverride(null);
  }
  if (urlTag !== prevUrlTag) {
    setPrevUrlTag(urlTag);
    setTagOverride(null);
  }

  const selectedPillar = pillarOverride ?? urlPillar;
  const selectedTag = tagOverride ?? urlTag;

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      if (
        selectedPillar !== "all" &&
        post.frontmatter.pillar !== selectedPillar
      ) {
        return false;
      }
      if (
        selectedTemplate !== "all" &&
        post.frontmatter.template !== selectedTemplate
      ) {
        return false;
      }
      if (selectedTag && !post.frontmatter.tags.includes(selectedTag)) {
        return false;
      }
      return true;
    });
  }, [posts, selectedPillar, selectedTemplate, selectedTag]);

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-sm border border-border-subtle bg-bg-surface/50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-text-muted">Pilar:</span>
          <button
            type="button"
            onClick={() => setPillarOverride("all")}
            className={
              selectedPillar === "all"
                ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs font-medium text-accent-foreground"
                : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary hover:border-border-strong hover:text-text-primary"
            }
          >
            Todos
          </button>
          {PILLARS.map((pillar) => (
            <button
              key={pillar}
              type="button"
              onClick={() => setPillarOverride(pillar)}
              className={
                selectedPillar === pillar
                  ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs font-medium uppercase text-accent-foreground"
                  : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs uppercase text-text-secondary hover:border-border-strong hover:text-text-primary"
              }
            >
              {pillar}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-text-muted">Modelo:</span>
          <button
            type="button"
            onClick={() => setSelectedTemplate("all")}
            className={
              selectedTemplate === "all"
                ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs font-medium text-accent-foreground"
                : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary hover:border-border-strong hover:text-text-primary"
            }
          >
            Todos
          </button>
          {POST_TEMPLATES.map((tpl) => (
            <button
              key={tpl.value}
              type="button"
              onClick={() => setSelectedTemplate(tpl.value)}
              className={
                selectedTemplate === tpl.value
                  ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs font-medium text-accent-foreground"
                  : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary hover:border-border-strong hover:text-text-primary"
              }
            >
              {tpl.label}
            </button>
          ))}

          {selectedTag ? (
            <button
              type="button"
              onClick={() => setTagOverride("")}
              className="ml-auto rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs text-accent-foreground"
            >
              Tag: #{selectedTag} ×
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border-strong p-10 text-center text-xs text-text-muted">
          Nenhum artigo encontrado com essa combinação de filtros.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((post) => (
            <PostCard key={post.slug} item={post} />
          ))}
        </div>
      )}
    </div>
  );
}
