import { z } from "zod";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const MarkdownInputSchema = z
  .string()
  .max(
    CONTENT_LIMITS.MARKDOWN_MAX_CHARS,
    `Markdown excede o limite de ${CONTENT_LIMITS.MARKDOWN_MAX_CHARS} caracteres`,
  );

const WordsPerMinuteSchema = z
  .number()
  .int()
  .min(CONTENT_LIMITS.WPM_MIN)
  .max(CONTENT_LIMITS.WPM_MAX);

export function calculateReadingTime(
  markdown: unknown,
  wordsPerMinute: unknown = 220,
): { words: number; minutes: number } {
  const text = MarkdownInputSchema.parse(markdown);
  const wpm = WordsPerMinuteSchema.parse(wordsPerMinute);

  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|-]+/g, " ")
    .trim();

  if (cleaned.length === 0) {
    return { words: 0, minutes: 0 };
  }

  const words = cleaned.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / wpm));

  return { words, minutes };
}
