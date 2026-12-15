export const LOCALES = ["id", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
};

export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  id: "ID",
  en: "EN",
};

export const OG_LOCALES: Record<Locale, string> = {
  id: "id_ID",
  en: "en_US",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getOtherLocale(locale: Locale): Locale {
  return locale === "id" ? "en" : "id";
}
