import {
  posts,
  showcases,
  translations,
  type Post,
  type PostTranslation,
  type Showcase,
} from "#content";
import type { Locale } from "@/i18n/locales";
import { mergeAndSortEntries, type ContentEntry } from "./entries";

export interface ResolvedPost {
  slug: string;
  locale: Locale;
  originalLocale: Locale;
  isTranslation: boolean;
  title: string;
  originalTitle: string;
  description: string;
  date: string;
  tags: string[];
  toc: Post["toc"];
  body: string;
  permalink: string;
  originalPermalink: string;
  availableLocales: Locale[];
}

export function getPosts(): Post[] {
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getTranslations(slug: string): PostTranslation[] {
  return translations.filter((translation) => translation.slug === slug);
}

export function getPost(slug: string, locale?: Locale): ResolvedPost | undefined {
  const original = posts.find((post) => post.slug === slug);
  if (!original) {
    return undefined;
  }

  const postTranslations = getTranslations(slug);
  const availableLocales: Locale[] = [
    original.lang,
    ...postTranslations.map((translation) => translation.locale),
  ];

  if (!locale || locale === original.lang) {
    return {
      slug: original.slug,
      locale: original.lang,
      originalLocale: original.lang,
      isTranslation: false,
      title: original.title,
      originalTitle: original.title,
      description: original.description,
      date: original.date,
      tags: original.tags,
      toc: original.toc,
      body: original.body,
      permalink: original.permalink,
      originalPermalink: original.permalink,
      availableLocales,
    };
  }

  const translation = postTranslations.find((item) => item.locale === locale);
  if (!translation) {
    return undefined;
  }

  return {
    slug: original.slug,
    locale: translation.locale,
    originalLocale: original.lang,
    isTranslation: true,
    title: translation.title,
    originalTitle: original.title,
    description: translation.description,
    date: original.date,
    tags: original.tags,
    toc: translation.toc,
    body: translation.body,
    permalink: translation.permalink,
    originalPermalink: original.permalink,
    availableLocales,
  };
}

export function getShowcases(): Showcase[] {
  return [...showcases].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getAllEntries(): ContentEntry[] {
  return mergeAndSortEntries(posts, translations, showcases);
}

export function getAllTranslationParams(): Array<{ slug: string; locale: Locale }> {
  return translations.map((translation) => ({
    slug: translation.slug,
    locale: translation.locale,
  }));
}

export interface AdjacentPostLink {
  slug: string;
  title: string;
  permalink: string;
}

export function getAdjacentPosts(slug: string): {
  previous?: AdjacentPostLink;
  next?: AdjacentPostLink;
} {
  const ordered = getPosts();
  const index = ordered.findIndex((post) => post.slug === slug);
  if (index === -1) {
    return {};
  }

  const older = ordered[index + 1];
  const newer = ordered[index - 1];

  return {
    previous: older
      ? { slug: older.slug, title: older.title, permalink: older.permalink }
      : undefined,
    next: newer ? { slug: newer.slug, title: newer.title, permalink: newer.permalink } : undefined,
  };
}
