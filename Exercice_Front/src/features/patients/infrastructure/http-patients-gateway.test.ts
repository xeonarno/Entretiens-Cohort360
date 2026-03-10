import { describe, expect, it } from "vitest";

import { httpPatientsGateway } from "./http-patients-gateway";

describe("httpPatientsGateway", () => {
  it("returns an empty array without search criteria", async () => {
    await expect(httpPatientsGateway.search({ query: "", birthDate: "" })).resolves.toEqual([]);
  });

  it("searches by birth date only", async () => {
    await expect(
      httpPatientsGateway.search({ query: "", birthDate: "1992-11-03" }),
    ).resolves.toEqual([
      expect.objectContaining({
        id: 2,
        last_name: "Martin",
      }),
    ]);
  });

  it("searches by last and first name then dedupes results", async () => {
    const results = await httpPatientsGateway.search({ query: "an" });
    expect(results.map((item) => item.id)).toEqual([1, 3]);
  });

  it("fetches a patient by id", async () => {
    await expect(httpPatientsGateway.getById(1)).resolves.toEqual(
      expect.objectContaining({
        id: 1,
        first_name: "Antoine",
      }),
    );
  });
});
