import { describe, expect, it } from "vitest";

import { dedupeById } from "./collections";

describe("dedupeById", () => {
  it("keeps only one item per id and preserves key order", () => {
    const items = dedupeById([
      { id: 1, label: "first" },
      { id: 2, label: "second" },
      { id: 1, label: "updated" },
    ]);

    expect(items).toEqual([
      { id: 1, label: "updated" },
      { id: 2, label: "second" },
    ]);
  });
});
