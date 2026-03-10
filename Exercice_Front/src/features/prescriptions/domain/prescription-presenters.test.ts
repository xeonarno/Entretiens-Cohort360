import { describe, expect, it } from "vitest";

import {
  buildActiveFilterChips,
  buildPrescriptionFilters,
  getPrescriptionStatusMetadata,
  prescriptionStatusOptions,
} from "./prescription-presenters";

describe("prescription presenters", () => {
  it("maps prescription statuses to human labels", () => {
    expect(getPrescriptionStatusMetadata("valide")).toEqual({
      label: "Valid",
      tone: "success",
    });
    expect(prescriptionStatusOptions.map((option) => option.label)).toEqual([
      "Valid",
      "Pending",
      "Removed",
    ]);
  });

  it("builds filters from URL search params", () => {
    const params = new URLSearchParams("patient=1&status=valide&end_date_lte=2026-03-20");
    expect(buildPrescriptionFilters(params)).toEqual({
      patient: "1",
      medication: undefined,
      status: "valide",
      start_date_gte: undefined,
      start_date_lte: undefined,
      end_date_gte: undefined,
      end_date_lte: "2026-03-20",
    });
  });

  it("builds readable active filter chips", () => {
    expect(
      buildActiveFilterChips(
        {
          patient: "1",
          medication: "10",
          status: "en_attente",
          start_date_gte: "2026-03-10",
          end_date_lte: "2026-03-20",
        },
        { id: 1, label: "Andre Antoine", description: "14 Feb 1980" },
        { id: 10, label: "Loratadine 10 mg", description: "MED100 - Active" },
      ),
    ).toEqual([
      { key: "patient", label: "Patient: Andre Antoine" },
      { key: "medication", label: "Medication: Loratadine 10 mg" },
      { key: "status", label: "Status: Pending" },
      { key: "start_date_gte", label: "Start >= 10 Mar 2026" },
      { key: "end_date_lte", label: "End <= 20 Mar 2026" },
    ]);
  });
});
