import { describe, expect, it } from "vitest";
import { getPost } from "@/lib/content";
import { buildAboutMetadata, buildPostMetadata } from "./hreflang";

describe("buildPostMetadata", () => {
  it("builds canonical, hreflang alternates, and og:locale for original and translated posts", () => {
    const original = getPost("bdc-satria-data-2021");
    if (!original) throw new Error("Missing bdc-satria-data-2021");

    const originalMeta = buildPostMetadata(original);
    expect(originalMeta.alternates?.canonical).toBe("/blog/bdc-satria-data-2021/");
    expect(originalMeta.alternates?.languages).toEqual({
      "x-default": "/blog/bdc-satria-data-2021/",
      id: "/blog/bdc-satria-data-2021/",
      en: "/blog/bdc-satria-data-2021/en/",
    });
    expect(originalMeta.openGraph?.locale).toBe("id_ID");

    const translated = getPost("bdc-satria-data-2021", "en");
    if (!translated) throw new Error("Missing EN translation");

    const translatedMeta = buildPostMetadata(translated);
    expect(translatedMeta.alternates?.canonical).toBe("/blog/bdc-satria-data-2021/en/");
    expect(translatedMeta.alternates?.languages).toEqual({
      "x-default": "/blog/bdc-satria-data-2021/",
      id: "/blog/bdc-satria-data-2021/",
      en: "/blog/bdc-satria-data-2021/en/",
    });
    expect(translatedMeta.openGraph?.locale).toBe("en_US");
  });
});

describe("buildAboutMetadata", () => {
  it.each([
    { locale: "en", canonical: "/about/", ogLocale: "en_US" },
    { locale: "id", canonical: "/about/id/", ogLocale: "id_ID" },
  ] as const)("builds canonical and hreflang alternates for $locale", (expected) => {
    const metadata = buildAboutMetadata(expected.locale);

    expect(metadata.alternates?.canonical).toBe(expected.canonical);
    expect(metadata.alternates?.languages).toEqual({
      "x-default": "/about/",
      id: "/about/id/",
      en: "/about/",
    });
    expect(metadata.openGraph?.locale).toBe(expected.ogLocale);
  });
});
