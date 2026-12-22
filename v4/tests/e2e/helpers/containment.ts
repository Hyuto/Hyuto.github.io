import type { Page } from "@playwright/test";

/**
 * Lists elements that stick out of the content box of their parent. Page-level overflow checks miss
 * these, because a child can leave its card without making the page scroll. Content inside a
 * horizontal scroll container is skipped: scrolling is how it stays contained.
 */
export async function findEscapingElements(page: Page): Promise<string[]> {
  // Blocks further down a post skip layout until they come near the screen.
  await page.addStyleTag({ content: ".prose > * { content-visibility: visible !important; }" });

  return page.evaluate(() => {
    const TOLERANCE_PX = 1;
    const escaping = new Set<string>();

    function isInsideHorizontalScroller(element: Element): boolean {
      for (let node = element.parentElement; node; node = node.parentElement) {
        if (["auto", "scroll"].includes(getComputedStyle(node).overflowX)) return true;
      }
      return false;
    }

    for (const element of document.querySelectorAll("header *, main *, footer *")) {
      const parent = element.parentElement;
      if (!parent || element.closest("svg, .katex, .sr-only")) continue;

      const style = getComputedStyle(element);
      const parentStyle = getComputedStyle(parent);
      const isOutOfFlow = style.position === "absolute" || style.position === "fixed";
      const isInline = style.display === "inline" || parentStyle.display === "inline";
      const hasNegativeMargin =
        Number.parseFloat(style.marginLeft) < 0 || Number.parseFloat(style.marginRight) < 0;
      if (isOutOfFlow || isInline || hasNegativeMargin) continue;

      const box = element.getBoundingClientRect();
      if (box.width < 2 || box.height < 2 || isInsideHorizontalScroller(element)) continue;

      const parentBox = parent.getBoundingClientRect();
      const contentLeft =
        parentBox.left +
        Number.parseFloat(parentStyle.borderLeftWidth) +
        Number.parseFloat(parentStyle.paddingLeft);
      const contentRight =
        parentBox.right -
        Number.parseFloat(parentStyle.borderRightWidth) -
        Number.parseFloat(parentStyle.paddingRight);
      const overflow = Math.max(contentLeft - box.left, box.right - contentRight);

      if (overflow > TOLERANCE_PX) {
        const name = element.getAttribute("class")?.slice(0, 60) ?? "";
        escaping.add(
          `<${element.tagName.toLowerCase()} class="${name}"> by ${overflow.toFixed(1)}px`,
        );
      }
    }

    return [...escaping];
  });
}
