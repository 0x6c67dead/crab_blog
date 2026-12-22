import Link from "next/link";
import { Clock } from "lucide-react";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import { TagPill } from "@/shared/components/atoms/tag-pill/tag-pill";
import { TemplateBadge } from "@/shared/components/atoms/template-badge/template-badge";
import type { ContentItem } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";

export interface PostCardProps {
  item: ContentItem;
}

export function PostCard({ item }: PostCardProps) {
  return (
    <article className="group rounded-sm border border-border-subtle bg-bg-surface/60 p-5 transition-colors hover:border-border-strong hover:bg-bg-surface">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <time
          dateTime={item.frontmatter.publishedAt}
          className="rounded-sm bg-accent-subtle px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
        >
          {formatDatePtBr(item.frontmatter.publishedAt)}
        </time>
        <PillarBadge pillar={item.frontmatter.pillar} />
        <TemplateBadge template={item.frontmatter.template} />
        {item.frontmatter.draft ? (
          <span className="rounded-sm border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] uppercase tracking-wider text-text-muted">
            Draft
          </span>
        ) : null}
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-text-muted">
          <Clock className="h-3.5 w-3.5" />
          {item.readingTimeMinutes} min
        </span>
      </div>

      <h3 className="text-lg font-semibold tracking-tight text-title-card transition-colors group-hover:text-title-card-hover group-hover:underline group-hover:underline-offset-4">
        <Link href={item.href} className="block">
          {item.frontmatter.title}
        </Link>
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        {item.frontmatter.summary}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {item.frontmatter.tags.slice(0, 5).map((tag) => (
          <TagPill key={tag} tag={tag} href={`/posts?tag=${tag}`} />
        ))}
      </div>
    </article>
  );
}
