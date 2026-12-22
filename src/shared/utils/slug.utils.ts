import { z } from "zod";
import { CONTENT_LIMITS, SlugSchema } from "@/shared/schemas/content.schema";

const RawSlugInputSchema = z
  .string()
  .trim()
  .min(1, "Texto para slug não pode ser vazio")
  .max(
    CONTENT_LIMITS.RAW_SLUG_INPUT_MAX,
    `Texto para slug excede ${CONTENT_LIMITS.RAW_SLUG_INPUT_MAX} caracteres`,
  );

export function toSlug(input: unknown): string {
  const parsed = RawSlugInputSchema.parse(input);
  const normalized = parsed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  return SlugSchema.parse(normalized);
}
