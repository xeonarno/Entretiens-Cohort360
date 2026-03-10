import { describe, expect, it, vi } from "vitest";

import { ApiError } from "../api/client";
import { applyApiErrorsToForm } from "./forms";

describe("applyApiErrorsToForm", () => {
  it("maps backend field errors to form fields", () => {
    const setError = vi.fn();

    const handled = applyApiErrorsToForm(
      new ApiError("bad", 400, {
        patient_id: ["patient is required"],
        medication_id: ["medication is required"],
        ignored: ["not mapped"],
      }),
      setError,
      {
        patient_id: "patient",
        medication_id: "medication",
      },
    );

    expect(handled).toBe(true);
    expect(setError).toHaveBeenCalledTimes(2);
    expect(setError).toHaveBeenCalledWith("patient", {
      type: "server",
      message: "patient is required",
    });
  });

  it("returns false for unsupported errors", () => {
    const setError = vi.fn();

    expect(applyApiErrorsToForm(new Error("boom"), setError, {})).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
