import { NextResponse } from "next/server";
import { getHealthStatus } from "@/server/services/health.service";

export const healthController = {
  handleGet(): NextResponse {
    const payload = getHealthStatus();
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  },
};
