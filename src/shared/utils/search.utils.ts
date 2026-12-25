import { z } from "zod";
import { CONTENT_LIMITS } from "@/shared/schemas/content.schema";

const SearchTermSchema = z
  .string()
  .trim()
  .min(1, "Termo de busca não pode ser vazio")
  .max(
    CONTENT_LIMITS.QUERY_MAX,
    `Termo de busca excede ${CONTENT_LIMITS.QUERY_MAX} caracteres`,
  );

const OptionalSiteUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .url("siteUrl deve ser uma URL válida")
  .refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "siteUrl deve usar protocolo http ou https",
  )
  .optional();

const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
]);

export function buildDuckDuckGoSearchUrl(
  query: unknown,
  siteUrl?: unknown,
): string {
  const validQuery = SearchTermSchema.parse(query);
  const validSiteUrl = OptionalSiteUrlSchema.parse(siteUrl);

  let fullQuery = validQuery;

  if (validSiteUrl) {
    const { hostname } = new URL(validSiteUrl);
    if (!LOCAL_HOSTNAMES.has(hostname.toLowerCase())) {
      fullQuery = `site:${hostname} ${validQuery}`;
    }
  }

  const target = new URL("https://duckduckgo.com/");
  target.searchParams.set("q", fullQuery);
  return target.toString();
}
