import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getAboutLocaleUrl, getPostLocaleUrl } from "@/i18n/hreflang";
import { LOCALES } from "@/i18n/locales";
import { getAllEntries, getPosts, getShowcases, getTranslations } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = getAllEntries();
  const latestDate = entries[0] ? new Date(entries[0].date) : new Date();

  const aboutLanguages = Object.fromEntries(
    LOCALES.map((locale) => [locale, `${siteConfig.url}${getAboutLocaleUrl(locale)}`]),
  );

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.url}/`,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...LOCALES.map((locale) => ({
      url: `${siteConfig.url}${getAboutLocaleUrl(locale)}`,
      lastModified: latestDate,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: aboutLanguages },
    })),
  ];

  const blogPages: MetadataRoute.Sitemap = [];
  for (const post of getPosts()) {
    const postTranslations = getTranslations(post.slug);
    const locales = [post.lang, ...postTranslations.map((tr) => tr.locale)];
    const languages: Record<string, string> = {};
    for (const locale of locales) {
      languages[locale] = `${siteConfig.url}${getPostLocaleUrl(post.slug, locale, post.lang)}`;
    }

    const lastModified = new Date(post.date);
    blogPages.push({
      url: `${siteConfig.url}${post.permalink}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: { languages },
    });

    for (const translation of postTranslations) {
      blogPages.push({
        url: `${siteConfig.url}${translation.permalink}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages },
      });
    }
  }

  const showcasePages: MetadataRoute.Sitemap = getShowcases().map((showcase) => ({
    url: `${siteConfig.url}${showcase.permalink}`,
    lastModified: new Date(showcase.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticPages, ...blogPages, ...showcasePages];
}
