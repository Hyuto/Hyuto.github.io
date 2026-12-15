import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LanguageSwitcher } from "./language-switcher";

afterEach(() => {
  cleanup();
});

describe("LanguageSwitcher", () => {
  it("renders nothing when only one locale is available", () => {
    const { container } = render(
      <LanguageSwitcher
        slug="cnn-keras-cv-0-996-tpu"
        currentLocale="en"
        originalLocale="en"
        availableLocales={["en"]}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders language links with aria-current on the active version", () => {
    render(
      <LanguageSwitcher
        slug="bdc-satria-data-2021"
        currentLocale="id"
        originalLocale="id"
        availableLocales={["id", "en"]}
      />,
    );

    const idLink = screen.getByRole("link", { name: "Bahasa Indonesia" });
    const enLink = screen.getByRole("link", { name: "English" });

    expect(idLink.getAttribute("aria-current")).toBe("page");
    expect(enLink.getAttribute("aria-current")).toBeNull();
    expect(idLink.getAttribute("href")).toMatch(/^\/blog\/bdc-satria-data-2021\/?$/);
    expect(enLink.getAttribute("href")).toMatch(/^\/blog\/bdc-satria-data-2021\/en\/?$/);
  });
});
