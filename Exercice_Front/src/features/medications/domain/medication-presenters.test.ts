import { describe, expect, it } from "vitest";

import {
  getMedicationStatusMetadata,
  medicationStatusOptions,
  toMedicationOption,
} from "./medication-presenters";

describe("medication presenters", () => {
  it("maps medication statuses to human labels", () => {
    expect(getMedicationStatusMetadata("actif")).toEqual({
      label: "Active",
      tone: "success",
    });
    expect(getMedicationStatusMetadata("suppr")).toEqual({
      label: "Removed",
      tone: "danger",
    });
    expect(medicationStatusOptions).toHaveLength(2);
  });

  it("builds picker options", () => {
    expect(
      toMedicationOption({
        id: 10,
        code: "MED100",
        label: "Loratadine 10 mg",
        status: "actif",
      }),
    ).toEqual({
      id: 10,
      label: "Loratadine 10 mg",
      description: "MED100 - Active",
    });
  });
});
