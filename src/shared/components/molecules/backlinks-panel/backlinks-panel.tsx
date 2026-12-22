import Link from "next/link";
import { GitBranch } from "lucide-react";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import { TemplateBadge } from "@/shared/components/atoms/template-badge/template-badge";
import type { BacklinkRef } from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";

export interface BacklinksPanelProps {
  backlinks: BacklinkRef[];
  outboundRelated: BacklinkRef[];
}

export function BacklinksPanel({
  backlinks,
  outboundRelated,
}: BacklinksPanelProps) {
  if (backlinks.length === 0 && outboundRelated.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Conexões e Revisão"
      className="mt-12 rounded-sm border border-border-subtle bg-bg-surface/60 p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <GitBranch className="h-4 w-4 text-accent-primary" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
          Conexões &amp; Revisão
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {backlinks.length > 0 && (
          <div>
            <p className="mb-2.5 text-[11px] uppercase tracking-wider text-text-muted">
              Citado em ({backlinks.length})
            </p>
            <ul className="space-y-2.5">
              {backlinks.map((ref) => (
                <li key={ref.slug}>
                  <Link
                    href={ref.href}
                    className="block rounded-sm border border-border-subtle bg-bg-elevated p-3 transition-colors hover:border-border-strong"
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <PillarBadge pillar={ref.pillar} />
                      <TemplateBadge template={ref.template} />
                      <span className="ml-auto text-[11px] text-text-muted">
                        {formatDatePtBr(ref.publishedAt)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-title-card transition-colors hover:text-title-card-hover">
                      {ref.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {outboundRelated.length > 0 && (
          <div>
            <p className="mb-2.5 text-[11px] uppercase tracking-wider text-text-muted">
              Relacionados ({outboundRelated.length})
            </p>
            <ul className="space-y-2.5">
              {outboundRelated.map((ref) => (
                <li key={ref.slug}>
                  <Link
                    href={ref.href}
                    className="block rounded-sm border border-border-subtle bg-bg-elevated p-3 transition-colors hover:border-border-strong"
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <PillarBadge pillar={ref.pillar} />
                      <TemplateBadge template={ref.template} />
                      <span className="ml-auto text-[11px] text-text-muted">
                        {formatDatePtBr(ref.publishedAt)}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-title-card transition-colors hover:text-title-card-hover">
                      {ref.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
