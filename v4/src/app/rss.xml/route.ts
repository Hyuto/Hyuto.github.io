import { getAllEntries } from "@/lib/content";
import { buildRssFeed } from "@/lib/feed";

export const dynamic = "force-static";

export function GET() {
  const xml = buildRssFeed(getAllEntries());
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
