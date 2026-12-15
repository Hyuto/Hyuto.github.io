import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "desktop", width: 1280, height: 720 },
] as const;

const COLOR_SCHEMES = ["light", "dark"] as const;

test.describe("Home smoke test", () => {
  for (const viewport of VIEWPORTS) {
    for (const colorScheme of COLOR_SCHEMES) {
      test(`renders cleanly on ${viewport.name} (${colorScheme})`, async ({ page }) => {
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

        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.emulateMedia({ colorScheme });

        const response = await page.goto("/");
        expect(response?.status()).toBe(200);

        await expect(page.getByRole("heading", { level: 1, name: "Hyuto's Blog" })).toBeVisible();

        const hasHorizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(hasHorizontalOverflow).toBe(false);

        const axeResults = await new AxeBuilder({ page }).analyze();
        const seriousViolations = axeResults.violations.filter(
          (violation) => violation.impact === "serious" || violation.impact === "critical",
        );
        expect(seriousViolations).toEqual([]);

        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
      });
    }
  }
});
