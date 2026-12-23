import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Phase 4 pages & interactive flows", () => {
  test("home tag filter uses v3 repeated query params and supports clear & empty state", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");

    // Click 'python' then 'nlp' from post card tag buttons
    await page.getByRole("button", { name: "python", exact: true }).first().click();
    await expect(page).toHaveURL(/\?tags=python$/);

    await page.getByRole("button", { name: "nlp", exact: true }).first().click();
    await expect(page).toHaveURL(/\?tags=python&tags=nlp$/);

    // Only posts with both python AND nlp remain (2 posts)
    await expect(page.locator("main ol > li")).toHaveCount(2);

    // Remove single tag chip
    await page.getByRole("button", { name: "Remove tag nlp" }).click();
    await expect(page).toHaveURL(/\?tags=python$/);

    // Clear all tags
    await page.getByRole("button", { name: "Clear all" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("main ol > li")).toHaveCount(7);

    // Empty filter state
    await page.goto("/?tags=does-not-exist");
    await expect(page.getByText("No blog posts.")).toBeVisible();
  });

  test("home language filter updates cards, remembers choice in localStorage, and restores on /", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\?lang=en$/);

    // Translated post should show its EN description and link to /blog/bdc-satria-data-2021/en/
    const enLink = page.getByRole("link", {
      name: "Gender Classification & Age Detection - BDC Satria Data 2021",
    });
    await expect(enLink).toHaveAttribute("href", "/blog/bdc-satria-data-2021/en/");
    await expect(
      page.getByText(
        "Gender Classification and Age Detection in the Big Data Competition - Satria Data 2021",
      ),
    ).toBeVisible();

    // Visiting / without query should restore remembered ?lang=en
    await page.goto("/");
    await expect(page).toHaveURL(/\?lang=en$/);

    // Reset back to All clears localStorage
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    const stored = await page.evaluate(() => window.localStorage.getItem("hyuto:lang"));
    expect(stored).toBeNull();
  });

  test("post language switcher and hreflang metadata work on bilingual post", async ({ page }) => {
    await page.goto("/blog/bdc-satria-data-2021/");

    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      /\/blog\/bdc-satria-data-2021\/en\/$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      /\/blog\/bdc-satria-data-2021\/$/,
    );

    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/blog\/bdc-satria-data-2021\/en\/$/);
    await expect(page.locator("article")).toHaveAttribute("lang", "en");

    await page.getByRole("link", { name: "Bahasa Indonesia" }).click();
    await expect(page).toHaveURL(/\/blog\/bdc-satria-data-2021\/$/);
    await expect(page.locator("article")).toHaveAttribute("lang", "id");
  });

  test("TOC bottom sheet on mobile and rail on desktop, plus lazy comments toggle", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/blog/bdc-satria-data-2021/");

    // Mobile TOC trigger opens bottom sheet and closes on item selection
    const tocButton = page.getByRole("button", { name: "On this page" });
    await expect(tocButton).toBeVisible();
    await tocButton.click();

    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await sheet.getByRole("link", { name: "Kesimpulan" }).click();
    await expect(sheet).toBeHidden();

    // No Disqus embed until toggled
    await expect(page.locator("#disqus_thread")).toHaveCount(0);
    const commentsBtn = page.getByRole("button", { name: "Show comments" });
    await expect(commentsBtn).toBeVisible();

    // Desktop TOC rail visible at 1280px
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('aside[aria-label="Table of contents"]')).toBeVisible();
  });

  test("theme toggle persists across navigation", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    await page.getByRole("button", { name: "Change color theme" }).click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    await page.getByRole("link", { name: "About me!" }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });

  test("about page switches between English and Indonesian with a matching resume", async ({
    page,
    request,
  }) => {
    await page.goto("/about/");
    await page.getByRole("link", { name: "Bahasa Indonesia" }).click();
    await expect(page).toHaveURL(/\/about\/id\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Tentang Saya!" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Lihat CV saya" })).toHaveAttribute(
      "href",
      "/CV_Wahyu_ID.pdf",
    );

    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "About Me!" })).toBeVisible();

    for (const resume of ["/CV_Wahyu.pdf", "/CV_Wahyu_ID.pdf"]) {
      const response = await request.get(resume);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
    }
  });

  test("about page and 404 page pass accessibility and overflow checks in light & dark", async ({
    page,
  }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 375, height: 812 });

      const aboutRes = await page.goto("/about/");
      expect(aboutRes?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: "About Me!" })).toBeVisible();
      await expect(page.getByRole("link", { name: "View my resume" })).toHaveAttribute(
        "href",
        "/CV_Wahyu.pdf",
      );

      const aboutOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(aboutOverflow).toBe(false);

      const axeAbout = await new AxeBuilder({ page }).analyze();
      expect(
        axeAbout.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
      ).toEqual([]);

      await page.goto("/404.html");
      await expect(page.getByRole("heading", { level: 1, name: "404: Not Found" })).toBeVisible();
      await expect(page.getByText("You just hit a route that doesn't exist.")).toBeVisible();

      const axe404 = await new AxeBuilder({ page }).analyze();
      expect(
        axe404.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
      ).toEqual([]);
    }
  });
});
