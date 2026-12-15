import { expect, test } from "@playwright/test";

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

  test("emits BlogPosting JSON-LD on post pages and GA script in production", async ({ page }) => {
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

    await expect(async () => {
      await page.evaluate(() => window.dispatchEvent(new Event("pointerdown")));
      await expect(page.locator('script[src*="G-L2769CGXGX"]')).toHaveCount(1);
    }).toPass({ timeout: 10_000 });
  });
});
