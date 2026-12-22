import { NextResponse } from "next/server";
import { loadAllContent } from "@/server/services/content.service";
import { buildSearchIndex } from "@/server/services/search.service";

export const searchController = {
  handleGetIndex(): NextResponse {
    const items = loadAllContent({ includeDrafts: false });
    const index = buildSearchIndex(items);

    return NextResponse.json(index, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  },
};
