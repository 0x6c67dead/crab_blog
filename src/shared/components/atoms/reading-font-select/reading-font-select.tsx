"use client";

import { Type } from "lucide-react";
import { useReadingFont } from "@/shared/providers/theme-provider/theme-provider";
import type { ReadingFontPreference } from "@/shared/types/content.types";

const FONT_OPTIONS: Array<{ value: ReadingFontPreference; label: string }> = [
  { value: "literata", label: "Literata" },
  { value: "georgia", label: "Georgia" },
  { value: "sans", label: "Sans" },
];

export function ReadingFontSelect() {
  const { readingFont, setReadingFont } = useReadingFont();

  return (
    <label
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-bg-surface px-2 font-mono text-xs text-text-secondary transition-colors hover:border-border-strong"
      title="Escolher fonte de leitura dos artigos"
    >
      <Type className="h-3.5 w-3.5 text-text-muted" />
      <span className="sr-only">Fonte de leitura</span>
      <select
        aria-label="Fonte de leitura"
        value={readingFont}
        onChange={(event) =>
          setReadingFont(event.target.value as ReadingFontPreference)
        }
        className="cursor-pointer bg-transparent text-xs text-text-primary outline-none"
      >
        {FONT_OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-bg-elevated text-text-primary"
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
