"use client";

import { defaults } from "chart.js";
import { useMemo, useSyncExternalStore } from "react";

const TOKENS = [
  "--primary",
  "--heading",
  "--foreground",
  "--muted-foreground",
  "--border",
] as const;
const SEPARATOR = "|";

// Chart.js ignores a `font` option at the chart root, so the site font goes into its defaults.
if (typeof document !== "undefined") {
  const siteFont = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-montserrat")
    .trim();
  if (siteFont) defaults.font.family = siteFont;
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getSnapshot(): string {
  const styles = getComputedStyle(document.documentElement);
  return TOKENS.map((token) => styles.getPropertyValue(token).trim()).join(SEPARATOR);
}

function getServerSnapshot(): string {
  return "";
}

/**
 * Theme tokens for `<canvas>` charts, which cannot use CSS variables. It follows the class on
 * `<html>` because `useTheme()` changes before that class does, so reading tokens on its value
 * returns the colours of the previous theme.
 */
export function useChartTheme() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return useMemo(() => {
    const [primary = "", heading = "", foreground = "", mutedForeground = "", border = ""] =
      snapshot.split(SEPARATOR);
    return { primary, heading, foreground, mutedForeground, border };
  }, [snapshot]);
}
