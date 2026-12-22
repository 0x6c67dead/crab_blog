import Link from "next/link";
import { Layers } from "lucide-react";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import type { SeriesWithItems } from "@/shared/types/content.types";

export interface SeriesCardProps {
  series: SeriesWithItems;
}

export function SeriesCard({ series }: SeriesCardProps) {
  const statusLabel =
    series.definition.status === "concluida" ? "Concluída" : "Em andamento";

  return (
    <article className="group rounded-sm border border-border-subtle bg-bg-surface/60 p-5 transition-colors hover:border-border-strong hover:bg-bg-surface">
      <div className="mb-3 flex items-center justify-between gap-2">
        <PillarBadge pillar={series.definition.pillar} />
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <Layers className="h-3.5 w-3.5" />
          {series.items.length}{" "}
          {series.items.length === 1 ? "capítulo" : "capítulos"} · {statusLabel}
        </span>
      </div>

      <h3 className="text-base font-semibold tracking-tight text-title-card transition-colors group-hover:text-title-card-hover group-hover:underline group-hover:underline-offset-4">
        <Link href={`/series/${series.definition.slug}`} className="block">
          {series.definition.title}
        </Link>
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        {series.definition.description}
      </p>
    </article>
  );
}
