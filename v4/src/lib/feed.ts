import { Feed } from "feed";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/locales";
import { filterEntries, getEntryDisplayVersion, type ContentEntry } from "./entries";

export function buildRssFeed(entries: readonly ContentEntry[], locale?: Locale): string {
  const feedPath = locale ? `/${locale}/rss.xml` : "/rss.xml";
  const feedUrl = `${siteConfig.url}${feedPath}`;
  const selectedEntries = locale ? filterEntries(entries, { lang: locale }) : entries;

  const latestDate =
    selectedEntries[0] !== undefined ? new Date(selectedEntries[0].date) : new Date();

  const feed = new Feed({
    title: locale ? `${siteConfig.rssTitle} (${locale.toUpperCase()})` : siteConfig.rssTitle,
    description: siteConfig.description,
    id: feedUrl,
    link: `${siteConfig.url}/`,
    language: locale ?? "en",
    favicon: `${siteConfig.url}/icon.png`,
    copyright: `All rights reserved ${latestDate.getUTCFullYear()}, ${siteConfig.author.name}`,
    updated: latestDate,
    feedLinks: {
      rss2: feedUrl,
    },
    author: {
      name: siteConfig.author.name,
      link: `${siteConfig.url}/about/`,
    },
  });

  for (const entry of selectedEntries) {
    const version = getEntryDisplayVersion(entry, locale ?? null);
    const absoluteUrl = `${siteConfig.url}${version.url}`;

    feed.addItem({
      title: version.title,
      id: absoluteUrl,
      link: absoluteUrl,
      description: version.description,
      date: new Date(entry.date),
      author: [
        {
          name: siteConfig.author.name,
          link: `${siteConfig.url}/about/`,
        },
      ],
      category: entry.tags.map((name) => ({ name })),
    });
  }

  return feed.rss2();
}
