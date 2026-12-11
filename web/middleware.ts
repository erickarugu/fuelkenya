import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";
import { trackAiCrawler } from "@datarevly/node";

// AI crawlers (GPTBot, ClaudeBot, PerplexityBot and others) don't run
// JavaScript, so the browser script never sees them. Report them to
// Datarevly from the server. Nothing is sent for normal visitors.
export function middleware(req: NextRequest, event: NextFetchEvent) {
  event.waitUntil(trackAiCrawler(req, { siteId: "31d533da77de" }));
  return NextResponse.next();
}

// Every page, including /town/..., /epra-review/... and the price pages.
// Skips Next.js assets, images and the favicon.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js)$).*)"],
};
