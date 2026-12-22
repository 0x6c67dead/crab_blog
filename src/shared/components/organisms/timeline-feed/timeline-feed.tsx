"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PillarBadge } from "@/shared/components/atoms/pillar-badge/pillar-badge";
import { TemplateBadge } from "@/shared/components/atoms/template-badge/template-badge";
import { PILLARS } from "@/shared/schemas/content.schema";
import type {
  ContentKind,
  ContentPillar,
  TimelineYearGroup,
} from "@/shared/types/content.types";
import { formatDatePtBr } from "@/shared/utils/date.utils";

export interface TimelineFeedProps {
  groups: TimelineYearGroup[];
}

export function TimelineFeed({ groups }: TimelineFeedProps) {
  const [selectedPillar, setSelectedPillar] = useState<ContentPillar | "all">(
    "all",
  );
  const [selectedKind, setSelectedKind] = useState<ContentKind | "all">("all");

  const filteredGroups = useMemo(() => {
    return groups
      .map((yearGroup) => ({
        year: yearGroup.year,
        months: yearGroup.months
          .map((monthGroup) => ({
            ...monthGroup,
            items: monthGroup.items.filter((item) => {
              if (
                selectedPillar !== "all" &&
                item.frontmatter.pillar !== selectedPillar
              ) {
                return false;
              }
              if (selectedKind !== "all" && item.kind !== selectedKind) {
                return false;
              }
              return true;
            }),
          }))
          .filter((monthGroup) => monthGroup.items.length > 0),
      }))
      .filter((yearGroup) => yearGroup.months.length > 0);
  }, [groups, selectedPillar, selectedKind]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border-subtle bg-bg-surface/50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedPillar("all")}
            className={
              selectedPillar === "all"
                ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 text-xs font-medium text-accent-foreground"
                : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary hover:border-border-strong hover:text-text-primary"
            }
          >
            Todos pilares
          </button>
          {PILLARS.map((pillar) => (
            <button
              key={pillar}
              type="button"
              onClick={() => setSelectedPillar(pillar)}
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

        <div className="flex items-center gap-1.5 text-xs">
          {(["all", "post", "til"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setSelectedKind(kind)}
              className={
                selectedKind === kind
                  ? "rounded-sm border border-accent-primary bg-accent-subtle px-2.5 py-1 font-medium text-accent-foreground"
                  : "rounded-sm border border-border-subtle bg-bg-elevated px-2.5 py-1 text-text-secondary hover:border-border-strong hover:text-text-primary"
              }
            >
              {kind === "all" ? "Tudo" : kind === "post" ? "Artigos" : "TILs"}
            </button>
          ))}
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border-strong p-10 text-center text-xs text-text-muted">
          Nenhum registro encontrado nessa combinação.
        </div>
      ) : (
        <div className="space-y-10">
          {filteredGroups.map((yearGroup) => (
            <section key={yearGroup.year} className="space-y-6">
              <h2 className="text-2xl font-bold tracking-tight text-text-primary">
                {yearGroup.year}
              </h2>

              <div className="space-y-6 border-l border-border-subtle pl-6">
                {yearGroup.months.map((monthGroup) => (
                  <div key={monthGroup.month} className="space-y-3">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-accent-primary">
                      {monthGroup.monthLabel}
                    </h3>

                    <ul className="space-y-3">
                      {monthGroup.items.map((item) => (
                        <li
                          key={item.slug}
                          className="relative rounded-sm border border-border-subtle bg-bg-surface/50 p-4 transition-colors hover:border-border-strong hover:bg-bg-surface"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -left-[29px] top-5 h-2.5 w-2.5 rounded-sm border border-bg-primary bg-accent-primary"
                          />
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <time
                              dateTime={item.frontmatter.publishedAt}
                              className="rounded-sm bg-accent-subtle px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
                            >
                              {formatDatePtBr(item.frontmatter.publishedAt)}
                            </time>
                            <PillarBadge pillar={item.frontmatter.pillar} />
                            <TemplateBadge
                              template={item.frontmatter.template}
                            />
                          </div>
                          <Link
                            href={item.href}
                            className="block text-base font-semibold text-title-card transition-colors hover:text-title-card-hover hover:underline hover:underline-offset-4"
                          >
                            {item.frontmatter.title}
                          </Link>
                          <p className="mt-1 text-sm text-text-secondary">
                            {item.frontmatter.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
