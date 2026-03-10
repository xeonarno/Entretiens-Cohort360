import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryClientWrapper } from "../../../../test-support/render";
import { usePrescriptionFilters } from "./use-prescription-filters";

describe("usePrescriptionFilters", () => {
  it("hydrates filters and related options from search params", async () => {
    const { Wrapper } = createQueryClientWrapper(
      "/prescriptions?patient=1&medication=10&status=valide&start_date_gte=2026-03-10",
    );
    const { result } = renderHook(() => usePrescriptionFilters(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.patientOption?.label).toBe("Andre Antoine"));
    await waitFor(() => expect(result.current.medicationOption?.label).toBe("Loratadine 10 mg"));

    expect(result.current.activeFilterChips).toEqual([
      { key: "patient", label: "Patient: Andre Antoine" },
      { key: "medication", label: "Medication: Loratadine 10 mg" },
      { key: "status", label: "Status: Valid" },
      { key: "start_date_gte", label: "Start >= 10 Mar 2026" },
    ]);
  });

  it("updates, toggles, and clears filters", async () => {
    const { Wrapper } = createQueryClientWrapper("/prescriptions?status=valide");
    const { result } = renderHook(() => usePrescriptionFilters(), { wrapper: Wrapper });

    act(() => {
      result.current.updateFilter("patient", "2");
    });
    await waitFor(() => expect(result.current.filters.patient).toBe("2"));

    act(() => {
      result.current.toggleExactFilter("status", "valide");
    });
    await waitFor(() => expect(result.current.filters.status).toBeUndefined());

    act(() => {
      result.current.clearAllFilters();
    });
    await waitFor(() => expect(result.current.activeFilterChips).toEqual([]));
  });
});
