import { healthController } from "@/server/controllers/health.controller";

export const dynamic = "force-dynamic";

export function GET() {
  return healthController.handleGet();
}
