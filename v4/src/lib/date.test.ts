import { describe, expect, it } from "vitest";
import { formatPostDate } from "./date";

describe("formatPostDate", () => {
  it("formats ISO dates as MMMM DD, YYYY in UTC", () => {
    expect(formatPostDate("2020-10-17T00:28:47.000Z")).toBe("October 17, 2020");
    expect(formatPostDate("2021-12-01T10:00:00.000Z")).toBe("December 01, 2021");
  });

  it("throws on invalid date strings", () => {
    expect(() => formatPostDate("invalid")).toThrow();
  });
});
