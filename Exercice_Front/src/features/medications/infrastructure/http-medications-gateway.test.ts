import { describe, expect, it } from "vitest";

import { httpMedicationsGateway } from "./http-medications-gateway";

describe("httpMedicationsGateway", () => {
  it("returns an empty array without search criteria", async () => {
    await expect(httpMedicationsGateway.search({ query: "", status: "" })).resolves.toEqual([]);
  });

  it("searches by status only", async () => {
    const results = await httpMedicationsGateway.search({ query: "", status: "suppr" });
    expect(results).toEqual([
      expect.objectContaining({
        id: 12,
        status: "suppr",
      }),
    ]);
  });

  it("searches by code and label then dedupes results", async () => {
    const results = await httpMedicationsGateway.search({ query: "med" });
    expect(results.map((item) => item.id)).toEqual([10, 11, 12]);
  });

  it("fetches a medication by id", async () => {
    await expect(httpMedicationsGateway.getById(10)).resolves.toEqual(
      expect.objectContaining({
        code: "MED100",
      }),
    );
  });
});
