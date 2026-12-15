import { describe, expect, it } from "vitest";
import { filterEntries, getEntryDisplayVersion, mergeAndSortEntries } from "./entries";

const SAMPLE_POSTS = [
  {
    slug: "post-id",
    title: "Post Bahasa Indonesia",
    description: "Ringkasan ID",
    date: "2021-12-01T10:00:00.000Z",
    lang: "id" as const,
    tags: ["image", "python"],
    permalink: "/blog/post-id/",
  },
  {
    slug: "post-en",
    title: "English Post",
    description: "Summary EN",
    date: "2020-08-19T08:51:25.000Z",
    lang: "en" as const,
    tags: ["nlp", "python"],
    permalink: "/blog/post-en/",
  },
];

const SAMPLE_TRANSLATIONS = [
  {
    slug: "post-id",
    locale: "en" as const,
    title: "Post in English",
    description: "Summary EN translation",
    permalink: "/blog/post-id/en/",
  },
];

const SAMPLE_SHOWCASES = [
  {
    slug: "yolov5-tfjs",
    date: "2022-03-01T10:00:00.000Z",
    tags: ["javascript", "tensorflow.js"],
    title: { en: "Object Detection using YOLOv5" },
    description: { en: "Object Detection Application" },
    permalink: "/showcase/yolov5-tfjs/",
  },
];

describe("mergeAndSortEntries", () => {
  it("merges posts, translations, and showcases sorted newest first", () => {
    const entries = mergeAndSortEntries(SAMPLE_POSTS, SAMPLE_TRANSLATIONS, SAMPLE_SHOWCASES);
    expect(entries.map((entry) => entry.slug)).toEqual(["yolov5-tfjs", "post-id", "post-en"]);

    const translatedPost = entries[1];
    expect(translatedPost?.locales).toEqual(["id", "en"]);
    expect(translatedPost?.versions.en?.url).toBe("/blog/post-id/en/");
  });
});

describe("filterEntries", () => {
  const entries = mergeAndSortEntries(SAMPLE_POSTS, SAMPLE_TRANSLATIONS, SAMPLE_SHOWCASES);

  it("filters by multiple tags with AND semantics", () => {
    expect(filterEntries(entries, { tags: ["python"] }).map((e) => e.slug)).toEqual([
      "post-id",
      "post-en",
    ]);
    expect(filterEntries(entries, { tags: ["python", "nlp"] }).map((e) => e.slug)).toEqual([
      "post-en",
    ]);
  });

  it("filters by locale and combines with tag filter", () => {
    expect(filterEntries(entries, { lang: "id" }).map((e) => e.slug)).toEqual(["post-id"]);
    expect(filterEntries(entries, { lang: "en" }).map((e) => e.slug)).toEqual([
      "yolov5-tfjs",
      "post-id",
      "post-en",
    ]);
    expect(filterEntries(entries, { lang: "en", tags: ["image"] }).map((e) => e.slug)).toEqual([
      "post-id",
    ]);
  });
});

describe("getEntryDisplayVersion", () => {
  const entries = mergeAndSortEntries(SAMPLE_POSTS, SAMPLE_TRANSLATIONS, SAMPLE_SHOWCASES);

  it("returns requested locale version when available and original by default", () => {
    const translatedPost = entries[1];
    if (!translatedPost) throw new Error("Expected post-id entry");

    expect(getEntryDisplayVersion(translatedPost).title).toBe("Post Bahasa Indonesia");
    expect(getEntryDisplayVersion(translatedPost, "en").title).toBe("Post in English");
    expect(getEntryDisplayVersion(translatedPost, "en").url).toBe("/blog/post-id/en/");
  });
});
