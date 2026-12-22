import type { ContentPillar } from "@/shared/types/content.types";

const PILLAR_LABELS: Record<ContentPillar, string> = {
  dev: "dev",
  devops: "devops",
  cybersec: "cybersec",
  arquitetura: "arquitetura",
};

export interface PillarBadgeProps {
  pillar: ContentPillar;
}

export function PillarBadge({ pillar }: PillarBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-sm border border-border-strong bg-bg-elevated px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-text-primary">
      {PILLAR_LABELS[pillar]}
    </span>
  );
}
