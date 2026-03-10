import { describe, expect, it } from "vitest";

import { formatApiDate } from "./date";

describe("formatApiDate", () => {
  it("returns the fallback for empty values", () => {
    expect(formatApiDate(undefined)).toBe("--");
    expect(formatApiDate(null, "n/a")).toBe("n/a");
  });

  it("returns the original value when parsing fails", () => {
    expect(formatApiDate("not-a-date")).toBe("not-a-date");
  });

  it("formats API dates into a human-readable label", () => {
    expect(formatApiDate("2026-03-10")).toBe("10 Mar 2026");
  });
});
