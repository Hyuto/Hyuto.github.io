import { isLocale, type Locale } from "../i18n/locales";

const TAG_STRING_PATTERN = /^[^,\s][^,]*(, [^,\s][^,]*)*$/;

const HAS_TIMEZONE_PATTERN = /(Z|[+-]\d{2}:\d{2})$/i;

export function normalizeIsoDate(raw: string): string {
  const trimmed = raw.trim();
  const normalizedInput = HAS_TIMEZONE_PATTERN.test(trimmed) ? trimmed : `${trimmed}Z`;
  const parsed = new Date(normalizedInput);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid ISO date string "${raw}".`);
  }
  return parsed.toISOString();
}

export interface LocalizedText {
  en?: string;
  id?: string;
}

export function parseTagString(raw: string): string[] {
  if (!TAG_STRING_PATTERN.test(raw)) {
    throw new Error(
      `Invalid tags format "${raw}". Tags must be comma + single-space separated (e.g. "nlp, python").`,
    );
  }

  const tags = raw.split(", ").map((tag) => tag.trim());
  const unique = Array.from(new Set(tags));
  return unique.sort((a, b) => a.localeCompare(b));
}

export function normalizeLocalizedText(
  value: string | LocalizedText,
  fieldName: string,
): LocalizedText {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      throw new Error(`Field "${fieldName}" must not be empty.`);
    }
    return { en: trimmed };
  }

  const normalized: LocalizedText = {};
  if (value.en !== undefined && value.en.trim().length > 0) {
    normalized.en = value.en.trim();
  }
  if (value.id !== undefined && value.id.trim().length > 0) {
    normalized.id = value.id.trim();
  }

  if (normalized.en === undefined && normalized.id === undefined) {
    throw new Error(`Field "${fieldName}" must provide at least one locale ("en" or "id").`);
  }

  return normalized;
}

export function resolveLocalizedText(
  text: LocalizedText,
  preferredLocale?: Locale,
): { value: string; locale: Locale } {
  if (preferredLocale && text[preferredLocale] !== undefined) {
    return { value: text[preferredLocale], locale: preferredLocale };
  }
  if (text.en !== undefined) {
    return { value: text.en, locale: "en" };
  }
  if (text.id !== undefined) {
    return { value: text.id, locale: "id" };
  }
  throw new Error("LocalizedText has neither 'en' nor 'id' value.");
}

export function extractSlugFromBlogPath(relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, "/");
  const match = /^blog\/([^/]+)(?:\/index(?:\.[^/]+)?)?$/.exec(normalized);
  if (!match?.[1]) {
    throw new Error(`Could not extract blog slug from path "${relativePath}".`);
  }
  return match[1];
}

export function extractLocaleFromTranslationPath(relativePath: string): Locale {
  const normalized = relativePath.replace(/\\/g, "/");
  const match = /^blog\/[^/]+\/index\.([^/.]+)$/.exec(normalized);
  const rawLocale = match?.[1];
  if (!rawLocale || !isLocale(rawLocale)) {
    throw new Error(
      `Invalid translation locale "${rawLocale ?? ""}" in "${relativePath}". Allowed locales: "id", "en".`,
    );
  }
  return rawLocale;
}

export interface TranslationValidationPost {
  slug: string;
  lang: Locale;
}

export interface TranslationValidationItem {
  slug: string;
  locale: Locale;
}

export function validateTranslations(
  posts: readonly TranslationValidationPost[],
  translations: readonly TranslationValidationItem[],
): void {
  const postBySlug = new Map(posts.map((post) => [post.slug, post]));
  const seen = new Set<string>();

  for (const translation of translations) {
    const original = postBySlug.get(translation.slug);
    if (!original) {
      throw new Error(
        `Orphan translation for "${translation.slug}" (${translation.locale}): missing sibling index.mdx.`,
      );
    }

    if (translation.locale === original.lang) {
      throw new Error(
        `Duplicate locale for "${translation.slug}": translation locale "${translation.locale}" matches original lang "${original.lang}".`,
      );
    }

    const key = `${translation.slug}:${translation.locale}`;
    if (seen.has(key)) {
      throw new Error(`Duplicate translation found for "${key}".`);
    }
    seen.add(key);
  }
}
