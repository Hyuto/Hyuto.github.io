import { describe, expect, it } from "vitest";
import { getAllEntries } from "./content";
import { buildRssFeed } from "./feed";

describe("buildRssFeed", () => {
  const entries = getAllEntries();

  it("generates a valid RSS 2.0 feed with all 7 original entries newest first", () => {
    const xml = buildRssFeed(entries);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<title>Hyuto's Blog Contents</title>");

    const itemCount = (xml.match(/<item>/g) ?? []).length;
    expect(itemCount).toBe(7);

    // Newest item (yolov5-tfjs, 2022) appears before oldest (machine-translation, 2020)
    const yoloPos = xml.indexOf("https://hyuto.github.io/showcase/yolov5-tfjs/");
    const mtPos = xml.indexOf("https://hyuto.github.io/blog/machine-translation-en-jp-seq2seq-tf/");
    expect(yoloPos).toBeGreaterThan(-1);
    expect(mtPos).toBeGreaterThan(yoloPos);
  });

  it("generates per-locale feeds containing originals and translations in that locale", () => {
    const idXml = buildRssFeed(entries, "id");
    expect((idXml.match(/<item>/g) ?? []).length).toBe(2);
    expect(idXml).toContain("https://hyuto.github.io/blog/bdc-satria-data-2021/");
    expect(idXml).not.toContain("/showcase/yolov5-tfjs/");

    const enXml = buildRssFeed(entries, "en");
    // 2 EN originals + 1 EN translation fixture + 3 EN showcases = 6 items
    expect((enXml.match(/<item>/g) ?? []).length).toBe(6);
    expect(enXml).toContain("https://hyuto.github.io/blog/bdc-satria-data-2021/en/");
  });
});
