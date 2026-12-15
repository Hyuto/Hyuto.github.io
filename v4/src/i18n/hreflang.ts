import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { OG_LOCALES, type Locale } from "@/i18n/locales";
import type { ResolvedPost } from "@/lib/content";

export function getPostLocaleUrl(slug: string, locale: Locale, originalLocale: Locale): string {
  return locale === originalLocale ? `/blog/${slug}/` : `/blog/${slug}/${locale}/`;
}

export function buildPostMetadata(post: ResolvedPost): Metadata {
  const languages: Record<string, string> = {
    "x-default": post.originalPermalink,
  };

  for (const locale of post.availableLocales) {
    languages[locale] = getPostLocaleUrl(post.slug, locale, post.originalLocale);
  }

  const alternateLocales = post.availableLocales
    .filter((locale) => locale !== post.locale)
    .map((locale) => OG_LOCALES[locale]);

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: post.permalink,
      languages,
    },
    openGraph: {
      type: "article",
      url: `${siteConfig.url}${post.permalink}`,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [siteConfig.author.name],
      tags: post.tags,
      locale: OG_LOCALES[post.locale],
      alternateLocale: alternateLocales.length > 0 ? alternateLocales : undefined,
      siteName: siteConfig.title,
    },
    twitter: {
      card: "summary",
      title: post.title,
      description: post.description,
    },
  };
}
