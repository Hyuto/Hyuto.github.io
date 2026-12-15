import { cleanup, render, screen } from "@testing-library/react";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/config/site";
import HomePage from "./page";

afterEach(() => {
  cleanup();
});

describe("HomePage", () => {
  it("renders the author bio, language filter, and entries", () => {
    render(
      <NuqsTestingAdapter>
        <HomePage />
      </NuqsTestingAdapter>,
    );

    expect(screen.getByText(siteConfig.author.name)).toBeTruthy();
    const aboutLink = screen.getByRole("link", { name: "About me!" });
    expect(aboutLink.getAttribute("href")).toMatch(/^\/about\/?$/);
    expect(screen.getByRole("button", { name: "All" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "ID" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "EN" })).toBeTruthy();
  });
});

describe("SiteFooter", () => {
  it("renders copyright, Next.js link, and RSS link", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("link", { name: "Next.js" }).getAttribute("href")).toBe(
      "https://nextjs.org",
    );
    expect(screen.getByRole("link", { name: "RSS Feed" }).getAttribute("href")).toBe("/rss.xml");
  });
});
