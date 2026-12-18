import { describe, expect, it } from "vitest";
import {
  getAdjacentPosts,
  getAllEntries,
  getAllTranslationParams,
  getPost,
  getPosts,
  getShowcase,
  getShowcases,
  getTranslations,
} from "./content";

describe("content queries", () => {
  it("loads all 4 original blog posts and 3 showcases sorted newest first", () => {
    const allPosts = getPosts();
    const allShowcases = getShowcases();
    const allEntries = getAllEntries();

    expect(allPosts).toHaveLength(4);
    expect(allShowcases).toHaveLength(3);
    expect(allEntries).toHaveLength(7);
    expect(allEntries[0]?.slug).toBe("yolov5-tfjs");
  });

  it("resolves original posts and the EN translation", () => {
    const original = getPost("bdc-satria-data-2021");
    expect(original?.locale).toBe("id");
    expect(original?.isTranslation).toBe(false);
    expect(original?.availableLocales).toEqual(["id", "en"]);

    const translated = getPost("bdc-satria-data-2021", "en");
    expect(translated?.locale).toBe("en");
    expect(translated?.isTranslation).toBe(true);
    expect(translated?.date).toBe(original?.date);
    expect(translated?.tags).toEqual(original?.tags);

    expect(getTranslations("bdc-satria-data-2021")).toHaveLength(1);
    expect(getAllTranslationParams()).toContainEqual({
      slug: "bdc-satria-data-2021",
      locale: "en",
    });
  });

  it("computes older (previous) and newer (next) adjacent posts by date", () => {
    const newest = getAdjacentPosts("bdc-satria-data-2021");
    expect(newest.next).toBeUndefined();
    expect(newest.previous?.slug).toBe("bdc-satria-data-2020");

    const middle = getAdjacentPosts("bdc-satria-data-2020");
    expect(middle.next?.slug).toBe("bdc-satria-data-2021");
    expect(middle.previous?.slug).toBe("cnn-keras-cv-0-996-tpu");

    const oldest = getAdjacentPosts("machine-translation-en-jp-seq2seq-tf");
    expect(oldest.previous).toBeUndefined();
    expect(oldest.next?.slug).toBe("cnn-keras-cv-0-996-tpu");
  });

  it("resolves showcase page metadata from the content layer", () => {
    expect(getShowcase("sa-corona")).toEqual({
      slug: "sa-corona",
      title: "Sentiment Detector [ID]",
      description: "Sentiment detector built with focused corona topic dataset using SVM",
      permalink: "/showcase/sa-corona/",
    });
    expect(() => getShowcase("does-not-exist")).toThrow(/Unknown showcase/);
  });
});
