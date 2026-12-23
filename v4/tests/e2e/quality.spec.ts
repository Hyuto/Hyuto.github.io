import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { findEscapingElements } from "./helpers/containment";

const ALL_ROUTES = [
  "/",
  "/about/",
  "/about/id/",
  "/blog/bdc-satria-data-2020/",
  "/blog/bdc-satria-data-2021/",
  "/blog/bdc-satria-data-2021/en/",
  "/blog/cnn-keras-cv-0-996-tpu/",
  "/blog/machine-translation-en-jp-seq2seq-tf/",
  "/showcase/digit-recognizer/",
  "/showcase/sa-corona/",
  "/showcase/yolov5-tfjs/",
] as const;

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "desktop-1280", width: 1280, height: 720 },
] as const;

/**
 * Layout is checked at every supported width; axe runs only on `VIEWPORTS` because it is slow.
 * Widest first: a chart that cannot shrink only shows when the screen gets narrower.
 */
const LAYOUT_WIDTHS = [1280, 768, 375, 320] as const;

const COLOR_SCHEMES = ["light", "dark"] as const;

test.describe("Phase 7 full-route quality matrix", () => {
  test.setTimeout(90_000);

  for (const route of ALL_ROUTES) {
    for (const colorScheme of COLOR_SCHEMES) {
      test(`${route} (${colorScheme}) passes 200, console, overflow, and axe at 375px & 1280px`, async ({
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

        await page.emulateMedia({ colorScheme });
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        await expect
          .poll(() => page.evaluate(() => document.documentElement.classList.contains("dark")))
          .toBe(colorScheme === "dark");

        for (const viewport of VIEWPORTS) {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });

          const hasOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          );
          expect(
            hasOverflow,
            `Horizontal overflow on ${route} (${viewport.name} ${colorScheme})`,
          ).toBe(false);

          const axe = await new AxeBuilder({ page }).analyze();
          const violations = axe.violations.filter(
            (v) => v.impact === "serious" || v.impact === "critical",
          );
          expect(
            violations,
            `Axe violations on ${route} (${viewport.name} ${colorScheme})`,
          ).toEqual([]);
        }

        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
      });
    }

    test(`${route} keeps every element inside its parent from 1280px to 320px`, async ({
      page,
    }) => {
      await page.goto(route);
      if (route.startsWith("/showcase/")) {
        // The app mounts in the browser only; before that there is nothing to measure.
        await expect(page.locator("main canvas").first()).toBeAttached({ timeout: 30_000 });
      }

      for (const width of LAYOUT_WIDTHS) {
        await page.setViewportSize({ width, height: 812 });
        // Charts resize shortly after the viewport does: let that start, then poll until it settles.
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        await expect
          .poll(() => findEscapingElements(page), { message: `Escaping elements at ${width}px` })
          .toEqual([]);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          `Horizontal page overflow at ${width}px`,
        ).toBeLessThanOrEqual(0);
      }
    });
  }
});
