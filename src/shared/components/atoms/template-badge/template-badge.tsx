import type { ContentTemplate } from "@/shared/types/content.types";

const TEMPLATE_LABELS: Record<ContentTemplate, string> = {
  "deep-dive": "Deep Dive",
  "post-mortem": "Post-mortem",
  writeup: "Write-up",
  "rfc-adr": "RFC / ADR",
  til: "TIL",
};

export interface TemplateBadgeProps {
  template: ContentTemplate;
}

export function TemplateBadge({ template }: TemplateBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-sm border border-border-subtle bg-bg-surface px-2 py-0.5 text-[11px] text-text-secondary">
      {TEMPLATE_LABELS[template]}
    </span>
  );
}
