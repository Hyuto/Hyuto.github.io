import { expect, test } from "@playwright/test";

const POST_ROUTES = [
  { url: "/blog/bdc-satria-data-2020/", lang: "id", expectCharts: true, expectTabs: false },
  { url: "/blog/bdc-satria-data-2021/", lang: "id", expectCharts: false, expectTabs: false },
  { url: "/blog/bdc-satria-data-2021/en/", lang: "en", expectCharts: false, expectTabs: false },
  { url: "/blog/cnn-keras-cv-0-996-tpu/", lang: "en", expectCharts: false, expectTabs: true },
  {
    url: "/blog/machine-translation-en-jp-seq2seq-tf/",
    lang: "en",
    expectCharts: false,
    expectTabs: true,
  },
] as const;

test.describe("MDX content rendering", () => {
  for (const route of POST_ROUTES) {
    test(`renders ${route.url} cleanly on mobile and desktop without errors or overflow`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on("console", (message) => {
        if (message.type() === "error") {
          consoleErrors.push(message.text());
        }
      });
      page.on("pageerror", (error) => {
        pageErrors.push(error.message);
      });

      await page.setViewportSize({ width: 375, height: 812 });
      await page.emulateMedia({ colorScheme: "dark" });

      const response = await page.goto(route.url);
      expect(response?.status()).toBe(200);

      const article = page.locator("article");
      await expect(article).toHaveAttribute("lang", route.lang);
      await expect(page.locator("article pre").first()).toBeVisible();

      if (route.expectCharts) {
        const chartFrames = page.locator("article [data-mdx-chart]");
        await expect(chartFrames).toHaveCount(2);
        for (let i = 0; i < 2; i += 1) {
          await chartFrames.nth(i).scrollIntoViewIfNeeded();
        }
        await expect(page.locator("article canvas")).toHaveCount(2);
      }

      if (route.expectTabs) {
        const tabs = page.getByRole("tab");
        expect(await tabs.count()).toBeGreaterThanOrEqual(2);
        await tabs.nth(1).click();
        await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
      }

      const mobileOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(mobileOverflow).toBe(false);

      await page.setViewportSize({ width: 1280, height: 720 });
      await page.emulateMedia({ colorScheme: "light" });
      const desktopOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(desktopOverflow).toBe(false);

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  test("renders KaTeX math on math posts and shared images on the EN translation", async ({
    page,
  }) => {
    await page.goto("/blog/cnn-keras-cv-0-996-tpu/");
    await expect(page.locator(".katex").first()).toBeVisible();

    await page.goto("/blog/bdc-satria-data-2021/en/");
    await expect(page.getByRole("heading", { name: "Conclusion" })).toBeVisible();
    const img = page.locator("article img[src*='arsitektur-model-gender']").first();
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    // Intrinsic width/height reserve the box before the lazy image loads, so wait for the pixels.
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    await expect(img).toHaveAttribute("width", /^\d+$/);
    await expect(img).toHaveAttribute("height", /^\d+$/);
  });
});
