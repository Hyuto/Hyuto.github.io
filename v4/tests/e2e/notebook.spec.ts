import { expect, test } from "@playwright/test";

const COLLAPSED_HEIGHT_PX = 320;

test.describe("Notebook output", () => {
  test("cell output is a labelled block that sits close to its cell", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/blog/bdc-satria-data-2020/");

    const output = page.getByRole("group", { name: "Cell output" }).first();
    await output.scrollIntoViewIfNeeded();
    await expect(output).toBeVisible();
    await expect(output.getByText("Output", { exact: true })).toBeVisible();

    const gap = await output.evaluate((element) => {
      const cell = element.previousElementSibling;
      if (!cell) throw new Error("The output has no cell before it");
      return element.getBoundingClientRect().top - cell.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThanOrEqual(12);
  });

  test("long output is collapsed, expands in full, and returns to its start", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/blog/bdc-satria-data-2021/");

    const showAll = page.getByRole("button", { name: /^Show all \(\d{3,} lines\)$/ }).first();
    await showAll.scrollIntoViewIfNeeded();
    const block = page
      .getByRole("group", { name: "Cell output" })
      .filter({ has: page.getByRole("button", { name: /^Show all \(\d{3,} lines\)$/ }) })
      .first();
    const blockHandle = await block.elementHandle();
    const log = await blockHandle?.$("pre");
    if (!log) throw new Error("The long output has no <pre>");

    const collapsed = await log.evaluate((pre) => ({
      visible: pre.clientHeight,
      full: pre.scrollHeight,
    }));
    expect(collapsed.visible).toBeLessThanOrEqual(COLLAPSED_HEIGHT_PX);
    expect(collapsed.full).toBeGreaterThan(COLLAPSED_HEIGHT_PX);

    await showAll.click();
    await expect
      .poll(() => log.evaluate((pre) => pre.scrollHeight - pre.clientHeight))
      .toBeLessThanOrEqual(1);

    await page.getByRole("button", { name: "Show less" }).first().click();
    await expect
      .poll(() => log.evaluate((pre) => pre.clientHeight))
      .toBeLessThanOrEqual(COLLAPSED_HEIGHT_PX);
    await expect
      .poll(() =>
        log.evaluate((pre) => {
          const { top } = pre.getBoundingClientRect();
          return top >= -1 && top < window.innerHeight;
        }),
      )
      .toBe(true);
  });

  test("wide tables scroll inside their wrapper and keep whole words", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/blog/bdc-satria-data-2020/");
    await page.addStyleTag({ content: ".prose > * { content-visibility: visible !important; }" });

    const tables = await page.locator(".prose table").evaluateAll((elements) =>
      elements.map((table) => {
        const wrapper = table.parentElement;
        if (!wrapper) throw new Error("The table has no wrapper");

        const brokenWords: string[] = [];
        const walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent ?? "").matchAll(/[\p{L}\p{N}]+/gu)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
            if (lines.size > 1) brokenWords.push(match[0]);
          }
        }

        wrapper.scrollLeft = wrapper.scrollWidth;
        return {
          brokenWords,
          overflows: wrapper.scrollWidth > wrapper.clientWidth,
          scrolled: wrapper.scrollLeft > 0,
        };
      }),
    );

    expect(tables.flatMap((table) => table.brokenWords)).toEqual([]);
    const wideTables = tables.filter((table) => table.overflows);
    expect(wideTables.length).toBeGreaterThan(0);
    expect(wideTables.every((table) => table.scrolled)).toBe(true);
  });
});
