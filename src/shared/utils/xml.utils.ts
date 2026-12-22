import { z } from "zod";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const XmlInputSchema = z
  .string()
  .max(
    CONTENT_LIMITS.XML_MAX_CHARS,
    `Texto XML excede ${CONTENT_LIMITS.XML_MAX_CHARS} caracteres`,
  );

export function escapeXml(input: unknown): string {
  const parsed = XmlInputSchema.parse(input);
  return parsed
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
