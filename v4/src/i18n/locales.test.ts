import { describe, expect, it } from "vitest";
import {
  getOtherLocale,
  isLocale,
  LOCALE_LABELS,
  LOCALE_SHORT_LABELS,
  LOCALES,
  OG_LOCALES,
} from "./locales";

describe("locales", () => {
  it("supports exactly id and en with labels and OG codes", () => {
    expect(LOCALES).toEqual(["id", "en"]);
    expect(isLocale("id")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(getOtherLocale("id")).toBe("en");
    expect(getOtherLocale("en")).toBe("id");
    expect(LOCALE_LABELS.id).toBe("Bahasa Indonesia");
    expect(LOCALE_LABELS.en).toBe("English");
    expect(LOCALE_SHORT_LABELS.id).toBe("ID");
    expect(LOCALE_SHORT_LABELS.en).toBe("EN");
    expect(OG_LOCALES.id).toBe("id_ID");
    expect(OG_LOCALES.en).toBe("en_US");
  });
});
