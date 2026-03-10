import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryClientWrapper } from "../../../../test-support/render";
import { searchPatientsAsOptions, usePatientById, usePatientsSearch } from "./patients-service";

describe("patients service", () => {
  it("maps search results to async picker options", async () => {
    await expect(searchPatientsAsOptions("andre")).resolves.toEqual([
      {
        id: 1,
        label: "Andre Antoine",
        description: "14 Feb 1980",
      },
    ]);
  });

  it("fetches a patient by id through react-query", async () => {
    const { Wrapper } = createQueryClientWrapper();
    const { result } = renderHook(() => usePatientById(1), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe(1);
  });

  it("fetches patient search results through react-query", async () => {
    const { Wrapper } = createQueryClientWrapper("/patients");
    const { result } = renderHook(() => usePatientsSearch({ query: "an" }, true), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });
});
