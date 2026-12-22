import { feedController } from "@/server/controllers/feed.controller";

export const dynamic = "force-static";

export function GET() {
  return feedController.handleGetFeed();
}
