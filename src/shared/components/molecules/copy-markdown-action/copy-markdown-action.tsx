"use client";

import { CopyButton } from "@/shared/components/atoms/copy-button/copy-button";

export interface CopyMarkdownActionProps {
  rawMarkdown: string;
}

export function CopyMarkdownAction({ rawMarkdown }: CopyMarkdownActionProps) {
  return (
    <CopyButton
      value={rawMarkdown}
      label="Copiar Markdown"
      copiedLabel="Markdown copiado!"
    />
  );
}
