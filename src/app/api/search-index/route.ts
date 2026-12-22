import { searchController } from "@/server/controllers/search.controller";

export const dynamic = "force-static";

export function GET() {
  return searchController.handleGetIndex();
}
