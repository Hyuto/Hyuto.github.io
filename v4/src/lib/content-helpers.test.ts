import { describe, expect, it } from "vitest";
import {
  extractLocaleFromTranslationPath,
  extractSlugFromBlogPath,
  normalizeIsoDate,
  normalizeLocalizedText,
  parseTagString,
  resolveLocalizedText,
  validateTranslations,
} from "./content-helpers";

describe("parseTagString", () => {
  it("parses, trims, deduplicates, and sorts comma-space separated tags", () => {
    expect(parseTagString("nlp, classification, tensorflow, python")).toEqual([
      "classification",
      "nlp",
      "python",
      "tensorflow",
    ]);
    expect(parseTagString("python, python, ai")).toEqual(["ai", "python"]);
  });

  it("rejects tags without comma + single space formatting", () => {
    expect(() => parseTagString("nlp,python")).toThrow();
    expect(() => parseTagString("nlp,  python")).toThrow();
    expect(() => parseTagString("")).toThrow();
    expect(() => parseTagString("nlp, ")).toThrow();
  });
});

describe("normalizeIsoDate", () => {
  it("treats bare ISO strings as UTC so build dates do not shift across timezones", () => {
    expect(normalizeIsoDate("2020-10-17T00:28:47")).toBe("2020-10-17T00:28:47.000Z");
  });

  it("preserves explicit timezone offsets and rejects invalid dates", () => {
    expect(normalizeIsoDate("2020-10-17T00:28:47Z")).toBe("2020-10-17T00:28:47.000Z");
    expect(() => normalizeIsoDate("not-a-date")).toThrow();
  });
});

describe("localized text helpers", () => {
  it("normalizes plain string to en and validates non-empty objects", () => {
    expect(normalizeLocalizedText("Digit Recognizer", "title")).toEqual({
      en: "Digit Recognizer",
    });
    expect(normalizeLocalizedText({ id: "Halo", en: "Hello" }, "title")).toEqual({
      id: "Halo",
      en: "Hello",
    });
    expect(() => normalizeLocalizedText({}, "title")).toThrow();
    expect(() => normalizeLocalizedText("   ", "title")).toThrow();
  });

  it("resolves preferred locale with fallback", () => {
    expect(resolveLocalizedText({ en: "Hello", id: "Halo" }, "id")).toEqual({
      value: "Halo",
      locale: "id",
    });
    expect(resolveLocalizedText({ en: "Hello" }, "id")).toEqual({
      value: "Hello",
      locale: "en",
    });
  });
});

describe("path extractors", () => {
  it("extracts slug from Velite original and translation paths", () => {
    expect(extractSlugFromBlogPath("blog/bdc-satria-data-2021")).toBe("bdc-satria-data-2021");
    expect(extractSlugFromBlogPath("blog/bdc-satria-data-2021/index")).toBe("bdc-satria-data-2021");
    expect(extractSlugFromBlogPath("blog/bdc-satria-data-2021/index.en")).toBe(
      "bdc-satria-data-2021",
    );
  });

  it("extracts valid translation locales and rejects unknown ones", () => {
    expect(extractLocaleFromTranslationPath("blog/bdc-satria-data-2021/index.en")).toBe("en");
    expect(extractLocaleFromTranslationPath("blog/cnn-keras-cv-0-996-tpu/index.id")).toBe("id");
    expect(() => extractLocaleFromTranslationPath("blog/foo/index.fr")).toThrow();
  });
});

describe("validateTranslations", () => {
  it("accepts valid translations matching an original with a different locale", () => {
    expect(() =>
      validateTranslations([{ slug: "post-a", lang: "id" }], [{ slug: "post-a", locale: "en" }]),
    ).not.toThrow();
  });

  it("throws when a translation has no sibling original post", () => {
    expect(() => validateTranslations([], [{ slug: "orphan-post", locale: "en" }])).toThrow(
      /missing sibling index\.mdx/i,
    );
  });

  it("throws when a translation locale matches the original post lang", () => {
    expect(() =>
      validateTranslations([{ slug: "post-a", lang: "id" }], [{ slug: "post-a", locale: "id" }]),
    ).toThrow(/matches original lang/i);
  });

  it("throws on duplicate translations for the same slug and locale", () => {
    expect(() =>
      validateTranslations(
        [{ slug: "post-a", lang: "id" }],
        [
          { slug: "post-a", locale: "en" },
          { slug: "post-a", locale: "en" },
        ],
      ),
    ).toThrow(/Duplicate translation/i);
  });
});
