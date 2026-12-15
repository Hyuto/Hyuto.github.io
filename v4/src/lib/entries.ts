import type { Locale } from "@/i18n/locales";
import { resolveLocalizedText, type LocalizedText } from "./content-helpers";

type EntryKind = "blog" | "showcase";

export interface EntryVersion {
  locale: Locale;
  title: string;
  description: string;
  url: string;
  isOriginal: boolean;
}

export interface ContentEntry {
  kind: EntryKind;
  slug: string;
  date: string;
  tags: string[];
  originalLocale: Locale;
  locales: Locale[];
  versions: Partial<Record<Locale, EntryVersion>>;
}

export interface EntryPostInput {
  slug: string;
  title: string;
  description: string;
  date: string;
  lang: Locale;
  tags: string[];
  permalink: string;
}

export interface EntryTranslationInput {
  slug: string;
  locale: Locale;
  title: string;
  description: string;
  permalink: string;
}

export interface EntryShowcaseInput {
  slug: string;
  date: string;
  tags: string[];
  title: LocalizedText;
  description: LocalizedText;
  permalink: string;
}

export function mergeAndSortEntries(
  posts: readonly EntryPostInput[],
  translations: readonly EntryTranslationInput[],
  showcases: readonly EntryShowcaseInput[],
): ContentEntry[] {
  const translationsBySlug = new Map<string, EntryTranslationInput[]>();
  for (const translation of translations) {
    const existing = translationsBySlug.get(translation.slug);
    if (existing) {
      existing.push(translation);
    } else {
      translationsBySlug.set(translation.slug, [translation]);
    }
  }

  const blogEntries: ContentEntry[] = posts.map((post) => {
    const postTranslations = translationsBySlug.get(post.slug) ?? [];
    const versions: Partial<Record<Locale, EntryVersion>> = {
      [post.lang]: {
        locale: post.lang,
        title: post.title,
        description: post.description,
        url: post.permalink,
        isOriginal: true,
      },
    };
    const locales: Locale[] = [post.lang];

    for (const tr of postTranslations) {
      versions[tr.locale] = {
        locale: tr.locale,
        title: tr.title,
        description: tr.description,
        url: tr.permalink,
        isOriginal: false,
      };
      if (!locales.includes(tr.locale)) {
        locales.push(tr.locale);
      }
    }

    return {
      kind: "blog",
      slug: post.slug,
      date: post.date,
      tags: [...post.tags],
      originalLocale: post.lang,
      locales,
      versions,
    };
  });

  const showcaseEntries: ContentEntry[] = showcases.map((showcase) => {
    const primaryTitle = resolveLocalizedText(showcase.title);
    const primaryDesc = resolveLocalizedText(showcase.description, primaryTitle.locale);
    const originalLocale = primaryTitle.locale;
    const versions: Partial<Record<Locale, EntryVersion>> = {
      [originalLocale]: {
        locale: originalLocale,
        title: primaryTitle.value,
        description: primaryDesc.value,
        url: showcase.permalink,
        isOriginal: true,
      },
    };
    const locales: Locale[] = [originalLocale];

    for (const locale of ["en", "id"] as const) {
      if (locale === originalLocale) continue;
      if (showcase.title[locale] !== undefined || showcase.description[locale] !== undefined) {
        const title = resolveLocalizedText(showcase.title, locale).value;
        const description = resolveLocalizedText(showcase.description, locale).value;
        versions[locale] = {
          locale,
          title,
          description,
          url: showcase.permalink,
          isOriginal: false,
        };
        locales.push(locale);
      }
    }

    return {
      kind: "showcase",
      slug: showcase.slug,
      date: showcase.date,
      tags: [...showcase.tags],
      originalLocale,
      locales,
      versions,
    };
  });

  return [...blogEntries, ...showcaseEntries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function filterEntries(
  entries: readonly ContentEntry[],
  options: { tags?: readonly string[]; lang?: Locale | null },
): ContentEntry[] {
  const requiredTags = (options.tags ?? []).map((tag) => tag.toLowerCase());
  const requiredLang = options.lang ?? null;

  return entries.filter((entry) => {
    if (requiredLang !== null && !entry.locales.includes(requiredLang)) {
      return false;
    }

    if (requiredTags.length > 0) {
      const entryTags = new Set(entry.tags.map((tag) => tag.toLowerCase()));
      for (const requiredTag of requiredTags) {
        if (!entryTags.has(requiredTag)) {
          return false;
        }
      }
    }

    return true;
  });
}

export function getEntryDisplayVersion(entry: ContentEntry, lang?: Locale | null): EntryVersion {
  if (lang && entry.versions[lang]) {
    return entry.versions[lang];
  }
  const original = entry.versions[entry.originalLocale];
  if (!original) {
    throw new Error(`Entry "${entry.slug}" is missing its original version.`);
  }
  return original;
}
