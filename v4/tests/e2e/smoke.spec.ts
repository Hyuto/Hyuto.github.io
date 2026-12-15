import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 640 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "desktop-1280", width: 1280, height: 720 },
] as const;

const THEMES = ["light", "dark"] as const;

test.describe("Shell & theming smoke test", () => {
  for (const viewport of VIEWPORTS) {
    for (const theme of THEMES) {
      test(`renders cleanly on ${viewport.name} (${theme})`, async ({ page }) => {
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
        await page.emulateMedia({ colorScheme: theme });

        const response = await page.goto("/");
        expect(response?.status()).toBe(200);

        await expect(page.getByRole("heading", { level: 1, name: "Hyuto's Blog" })).toBeVisible();
        await expect(page.getByRole("main")).toBeVisible();
        await expect(page.getByRole("contentinfo")).toBeVisible();

        // Verify next-themes applies the expected dark class on <html>
        const htmlClass = await page.locator("html").getAttribute("class");
        if (theme === "dark") {
          expect(htmlClass).toContain("dark");
        } else {
          expect(htmlClass ?? "").not.toContain("dark");
        }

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

  test("theme toggle switches between light, dark, and system", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Change color theme" });
    await toggle.click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    await toggle.click();
    await page.getByRole("menuitemradio", { name: "Light" }).click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

    await toggle.click();
    await page.getByRole("menuitemradio", { name: "System" }).click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  });
});
