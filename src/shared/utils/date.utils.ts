import { IsoDateSchema } from "@/shared/schemas/content.schema";

const SHORT_MONTHS_PT_BR = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

const FULL_MONTHS_PT_BR = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

export function formatDatePtBr(isoDate: unknown): string {
  const parsed = IsoDateSchema.parse(isoDate);
  const parts = parsed.split("-");
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = String(Number(parts[2])).padStart(2, "0");
  const shortMonth = SHORT_MONTHS_PT_BR[monthIndex];

  if (!shortMonth) {
    throw new RangeError("Mês inválido");
  }

  return `${day} ${shortMonth} ${year}`;
}

export function extractYearMonth(isoDate: unknown): {
  year: number;
  month: number;
  monthLabel: string;
} {
  const parsed = IsoDateSchema.parse(isoDate);
  const parts = parsed.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const monthLabel = FULL_MONTHS_PT_BR[month - 1];

  if (!monthLabel) {
    throw new RangeError("Mês inválido");
  }

  return { year, month, monthLabel };
}
