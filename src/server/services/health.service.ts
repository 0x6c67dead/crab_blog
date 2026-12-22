import { z } from "zod";
import type { HealthStatus } from "@/shared/types/content.types";

const MAX_UPTIME_SECONDS = 3_153_600_000;

const UptimeSchema = z.number().int().min(0).max(MAX_UPTIME_SECONDS);

function validateDateInput(value: unknown): Date {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    throw new TypeError("Data inválida para verificação de saúde");
  }
  return value;
}

export function getHealthStatus(
  now: unknown = new Date(),
  uptimeSeconds: unknown = Math.floor(process.uptime()),
): HealthStatus {
  const validDate = validateDateInput(now);
  const validUptime = UptimeSchema.parse(uptimeSeconds);

  return {
    status: "ok",
    service: "crab_blog",
    timestamp: validDate.toISOString(),
    uptimeSeconds: validUptime,
  };
}
