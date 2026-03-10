import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryClientWrapper } from "../../../../test-support/render";
import {
  searchMedicationsAsOptions,
  useMedicationById,
  useMedicationsSearch,
} from "./medications-service";

describe("medications service", () => {
  it("maps search results to async picker options", async () => {
    await expect(searchMedicationsAsOptions("med")).resolves.toEqual([
      { id: 10, label: "Loratadine 10 mg", description: "MED100 - Active" },
      { id: 11, label: "Paracetamol 500 mg", description: "MED200 - Active" },
      { id: 12, label: "Ibuprofen 200 mg", description: "MED300 - Removed" },
    ]);
  });

  it("fetches a medication by id through react-query", async () => {
    const { Wrapper } = createQueryClientWrapper();
    const { result } = renderHook(() => useMedicationById(10), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.code).toBe("MED100");
  });

  it("fetches medication search results through react-query", async () => {
    const { Wrapper } = createQueryClientWrapper("/medications");
    const { result } = renderHook(
      () => useMedicationsSearch({ query: "MED", status: "actif" }, true),
      {
        wrapper: Wrapper,
      },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });
});
