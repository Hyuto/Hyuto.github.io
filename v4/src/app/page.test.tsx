import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import HomePage from "./page";

afterEach(() => {
  cleanup();
});

describe("HomePage", () => {
  it("renders the blog heading inside the main landmark", () => {
    render(<HomePage />);

    const main = screen.getByRole("main");
    const heading = screen.getByRole("heading", { level: 1, name: "Hyuto's Blog" });

    expect(main.contains(heading)).toBe(true);
  });
});
