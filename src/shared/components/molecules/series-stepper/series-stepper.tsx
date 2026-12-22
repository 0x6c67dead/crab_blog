import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import type { SeriesWithItems } from "@/shared/types/content.types";

export interface SeriesStepperProps {
  series: SeriesWithItems;
  currentSlug: string;
}

export function SeriesStepper({ series, currentSlug }: SeriesStepperProps) {
  const currentIndex = series.items.findIndex(
    (entry) => entry.slug === currentSlug,
  );
  if (currentIndex === -1) {
    return null;
  }

  const prev = currentIndex > 0 ? series.items[currentIndex - 1] : null;
  const next =
    currentIndex < series.items.length - 1
      ? series.items[currentIndex + 1]
      : null;

  return (
    <aside className="my-6 rounded-sm border border-border-subtle bg-bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Layers className="h-4 w-4 text-accent-primary" />
          <span>
            Série · Parte {currentIndex + 1} de {series.items.length}
          </span>
        </div>
        <Link
          href={`/series/${series.definition.slug}`}
          className="text-xs text-accent-primary underline underline-offset-4 hover:text-accent-hover"
        >
          Ver trilha completa
        </Link>
      </div>

      <p className="mt-1.5 text-sm font-semibold text-text-primary">
        {series.definition.title}
      </p>

      {(prev || next) && (
        <div className="mt-4 grid gap-2 border-t border-border-subtle pt-3 sm:grid-cols-2">
          {prev ? (
            <Link
              href={prev.href}
              className="flex items-center gap-2 rounded-sm border border-border-subtle bg-bg-elevated px-3 py-2 text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{prev.frontmatter.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              href={next.href}
              className="flex items-center justify-end gap-2 rounded-sm border border-border-subtle bg-bg-elevated px-3 py-2 text-right text-xs text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            >
              <span className="truncate">{next.frontmatter.title}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}
    </aside>
  );
}
