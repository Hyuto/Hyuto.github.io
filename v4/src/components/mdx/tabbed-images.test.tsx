import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { TabbedImages } from "./tabbed-images";

afterEach(() => {
  cleanup();
});

describe("TabbedImages", () => {
  it("renders accessible tabs labeled by image alt text and switches panels", async () => {
    const user = userEvent.setup();

    render(
      <TabbedImages>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/static/a.png" alt="English WC" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/static/b.png" alt="Japanese WC" />
      </TabbedImages>,
    );

    const englishTab = screen.getByRole("tab", { name: "English WC" });
    const japaneseTab = screen.getByRole("tab", { name: "Japanese WC" });

    expect(englishTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("img", { name: "English WC" }).getAttribute("src")).toBe(
      "/static/a.png",
    );

    await user.click(japaneseTab);

    expect(japaneseTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("img", { name: "Japanese WC" }).getAttribute("src")).toBe(
      "/static/b.png",
    );
  });
});
