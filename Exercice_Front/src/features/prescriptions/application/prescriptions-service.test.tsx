import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryClientWrapper } from "../../../../test-support/render";
import { createPrescription, usePrescriptions } from "./prescriptions-service";

describe("prescriptions service", () => {
  it("fetches prescriptions through react-query", async () => {
    const { Wrapper } = createQueryClientWrapper("/prescriptions");
    const { result } = renderHook(() => usePrescriptions({ status: "valide" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });

  it("creates prescriptions through the gateway", async () => {
    const created = await createPrescription({
      patient_id: 2,
      medication_id: 10,
      start_date: "2026-06-01",
      end_date: "2026-06-08",
      status: "en_attente",
      comment: "Follow-up",
    });

    expect(created).toEqual(
      expect.objectContaining({
        id: 104,
        status: "en_attente",
      }),
    );
  });
});
