import { isLocale, LOCALES } from "@/i18n/locales";
import { getAllEntries } from "@/lib/content";
import { buildRssFeed } from "@/lib/feed";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return new Response("Not Found", { status: 404 });
  }

  const xml = buildRssFeed(getAllEntries(), locale);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
