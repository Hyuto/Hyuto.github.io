import { expect, test, type Page } from "@playwright/test";

const GOOGLE_HOSTS = /googletagmanager\.com|google-analytics\.com/;

/** Records requests to Google and answers them locally, so that tests never send real visits. */
async function recordAnalyticsRequests(page: Page): Promise<string[]> {
  const requests: string[] = [];
  await page.route(GOOGLE_HOSTS, async (route) => {
    requests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
  });
  return requests;
}

test.describe("Feeds, SEO metadata, and static manifests", () => {
  test("serves /rss.xml, /id/rss.xml, and /en/rss.xml as valid RSS 2.0", async ({ request }) => {
    const mainRss = await request.get("/rss.xml");
    expect(mainRss.status()).toBe(200);
    const mainBody = await mainRss.text();
    expect(mainBody).toContain('<rss version="2.0"');
    expect((mainBody.match(/<item>/g) ?? []).length).toBeGreaterThanOrEqual(7);

    const idRss = await request.get("/id/rss.xml");
    expect(idRss.status()).toBe(200);
    expect(await idRss.text()).toContain("https://hyuto.github.io/blog/bdc-satria-data-2021/");

    const enRss = await request.get("/en/rss.xml");
    expect(enRss.status()).toBe(200);
    expect(await enRss.text()).toContain("https://hyuto.github.io/blog/bdc-satria-data-2021/en/");
  });

  test("serves /sitemap.xml, /robots.txt, and /manifest.webmanifest", async ({ request }) => {
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemap = await sitemapRes.text();
    expect(sitemap).toContain("https://hyuto.github.io/");
    expect(sitemap).toContain("https://hyuto.github.io/about/");
    expect(sitemap).toContain("https://hyuto.github.io/about/id/");
    expect(sitemap).toContain("https://hyuto.github.io/blog/bdc-satria-data-2021/en/");
    expect(sitemap).toContain("https://hyuto.github.io/showcase/yolov5-tfjs/");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robots = await robotsRes.text();
    expect(robots).toContain("Sitemap: https://hyuto.github.io/sitemap.xml");

    const manifestRes = await request.get("/manifest.webmanifest");
    expect(manifestRes.status()).toBe(200);
    const manifest = (await manifestRes.json()) as {
      name: string;
      short_name: string;
      theme_color: string;
    };
    expect(manifest.name).toBe("Hyuto's Blog");
    expect(manifest.short_name).toBe("Hyuto");
    expect(manifest.theme_color).toBe("#663399");
  });

  test("emits BlogPosting JSON-LD on post pages", async ({ page }) => {
    await page.goto("/blog/bdc-satria-data-2021/");

    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdRaw).toBeTruthy();
    const jsonLd = JSON.parse(jsonLdRaw ?? "{}") as {
      "@type": string;
      headline: string;
      inLanguage: string;
    };
    expect(jsonLd["@type"]).toBe("BlogPosting");
    expect(jsonLd.inLanguage).toBe("id");
    expect(jsonLd.headline).toContain("BDC Satria Data 2021");
  });

  test("loads Google Analytics on the live hostname", async ({ page, baseURL }) => {
    const requests = await recordAnalyticsRequests(page);
    await page.route("https://hyuto.github.io/**", async (route) => {
      const { pathname, search } = new URL(route.request().url());
      const response = await route.fetch({ url: `${baseURL}${pathname}${search}` });
      await route.fulfill({ response });
    });
    await page.goto("https://hyuto.github.io/");

    await expect(async () => {
      await page.evaluate(() => window.dispatchEvent(new Event("pointerdown")));
      await expect(page.locator('script[src*="G-L2769CGXGX"]')).toHaveCount(1);
    }).toPass({ timeout: 10_000 });
    expect(requests.some((url) => url.includes("G-L2769CGXGX"))).toBe(true);
    // Prefetches may still be running; without this they fail once the page closes.
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });

  test("never contacts Google Analytics from a local preview", async ({ page }) => {
    const requests = await recordAnalyticsRequests(page);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Change color theme" })).toBeVisible();

    // Analytics starts on the first interaction, or after 4.5 seconds without one.
    await page.waitForTimeout(1_000);
    await page.evaluate(() => window.dispatchEvent(new Event("pointerdown")));
    await page.waitForTimeout(4_500);

    await expect(page.locator('script[src*="G-L2769CGXGX"]')).toHaveCount(0);
    expect(requests).toEqual([]);
  });
});
