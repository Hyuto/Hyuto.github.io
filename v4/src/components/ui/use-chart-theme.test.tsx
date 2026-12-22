import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useChartTheme } from "./use-chart-theme";

function Probe() {
  return <span>{useChartTheme().foreground}</span>;
}

describe("useChartTheme", () => {
  let root: Root;
  let container: HTMLElement;
  let style: HTMLStyleElement;

  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    style = document.createElement("style");
    style.textContent = ":root { --foreground: black; } :root.dark { --foreground: white; }";
    document.head.append(style);
    container = document.createElement("div");
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    style.remove();
    document.documentElement.className = "";
    vi.unstubAllGlobals();
  });

  it("returns the tokens of the new theme when the class on <html> changes", async () => {
    act(() => root.render(<Probe />));
    expect(container.textContent).toBe("black");

    await act(async () => {
      document.documentElement.className = "dark";
      await Promise.resolve();
    });
    expect(container.textContent).toBe("white");
  });
});
