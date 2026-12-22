import Link from "next/link";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import type { ContentItem } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";

export interface TilCardProps {
  item: ContentItem;
}

export function TilCard({ item }: TilCardProps) {
  return (
    <article className="group rounded-sm border border-border-subtle bg-bg-surface/40 p-4 transition-colors hover:border-border-strong hover:bg-bg-surface">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <time
          dateTime={item.frontmatter.publishedAt}
          className="rounded-sm bg-accent-subtle px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent-foreground"
        >
          {formatDatePtBr(item.frontmatter.publishedAt)}
        </time>
        <PillarBadge pillar={item.frontmatter.pillar} />
      </div>
      <h3 className="text-sm font-semibold text-title-card transition-colors group-hover:text-title-card-hover group-hover:underline group-hover:underline-offset-4">
        <Link href={item.href} className="block">
          {item.frontmatter.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
        {item.frontmatter.summary}
      </p>
    </article>
  );
}
