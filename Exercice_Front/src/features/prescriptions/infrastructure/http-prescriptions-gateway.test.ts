import { describe, expect, it } from "vitest";

import { httpPrescriptionsGateway } from "./http-prescriptions-gateway";

describe("httpPrescriptionsGateway", () => {
  it("lists prescriptions with backend filters", async () => {
    const results = await httpPrescriptionsGateway.list({ status: "valide", patient: "1" });
    expect(results.map((item) => item.id)).toEqual([100, 103]);
  });

  it("creates a prescription", async () => {
    const created = await httpPrescriptionsGateway.create({
      patient_id: 1,
      medication_id: 10,
      start_date: "2026-05-01",
      end_date: "2026-05-10",
      status: "valide",
      comment: "Created from test",
    });

    expect(created).toEqual(
      expect.objectContaining({
        id: 104,
        status: "valide",
        comment: "Created from test",
      }),
    );
  });
});
