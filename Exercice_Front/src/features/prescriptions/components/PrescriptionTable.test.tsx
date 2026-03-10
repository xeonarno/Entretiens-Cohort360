import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { prescriptions } from "../../../../test-support/mock-data";
import { PrescriptionTable } from "./PrescriptionTable";

describe("PrescriptionTable", () => {
  it("renders readable values and forwards cell actions", () => {
    const onPatientClick = vi.fn();
    const onMedicationClick = vi.fn();
    const onStatusClick = vi.fn();

    render(
      <PrescriptionTable
        prescriptions={[prescriptions[0]]}
        onPatientClick={onPatientClick}
        onMedicationClick={onMedicationClick}
        onStatusClick={onStatusClick}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Andre Antoine" }));
    fireEvent.click(screen.getByRole("button", { name: /MED100/i }));
    fireEvent.click(screen.getByRole("button", { name: "Valid" }));

    expect(screen.getByText("10 Mar 2026")).toBeInTheDocument();
    expect(screen.getByText("--")).toBeInTheDocument();
    expect(onPatientClick).toHaveBeenCalledWith(prescriptions[0]);
    expect(onMedicationClick).toHaveBeenCalledWith(prescriptions[0]);
    expect(onStatusClick).toHaveBeenCalledWith(prescriptions[0]);
  });
});
