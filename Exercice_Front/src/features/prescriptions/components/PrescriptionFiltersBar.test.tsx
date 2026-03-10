import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PrescriptionFiltersBar } from "./PrescriptionFiltersBar";

vi.mock("../../patients/components/PatientPicker", () => ({
  PatientPicker: ({ onChange }: { onChange: (value: { id: number; label: string } | null) => void }) => (
    <button type="button" onClick={() => onChange({ id: 1, label: "Andre Antoine" })}>
      Pick patient
    </button>
  ),
}));

vi.mock("../../medications/components/MedicationPicker", () => ({
  MedicationPicker: ({
    onChange,
  }: {
    onChange: (value: { id: number; label: string } | null) => void;
  }) => (
    <button type="button" onClick={() => onChange({ id: 10, label: "Loratadine 10 mg" })}>
      Pick medication
    </button>
  ),
}));

describe("PrescriptionFiltersBar", () => {
  it("forwards picker and filter changes", () => {
    const onPatientChange = vi.fn();
    const onMedicationChange = vi.fn();
    const onFilterChange = vi.fn();
    const onClearAll = vi.fn();

    render(
      <PrescriptionFiltersBar
        filters={{ status: "valide", start_date_gte: "2026-03-10" }}
        patientOption={null}
        medicationOption={null}
        onPatientChange={onPatientChange}
        onMedicationChange={onMedicationChange}
        onFilterChange={onFilterChange}
        onClearAll={onClearAll}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pick patient" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick medication" }));
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "suppr" } });
    fireEvent.change(screen.getByLabelText("Start date from"), {
      target: { value: "2026-03-12" },
    });
    fireEvent.change(screen.getByLabelText("Start date to"), {
      target: { value: "2026-03-21" },
    });
    fireEvent.change(screen.getByLabelText("End date from"), {
      target: { value: "2026-03-13" },
    });
    fireEvent.change(screen.getByLabelText("End date to"), {
      target: { value: "2026-03-24" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(onPatientChange).toHaveBeenCalledWith({ id: 1, label: "Andre Antoine" });
    expect(onMedicationChange).toHaveBeenCalledWith({ id: 10, label: "Loratadine 10 mg" });
    expect(onFilterChange).toHaveBeenCalledWith("status", "suppr");
    expect(onFilterChange).toHaveBeenCalledWith("start_date_gte", "2026-03-12");
    expect(onFilterChange).toHaveBeenCalledWith("start_date_lte", "2026-03-21");
    expect(onFilterChange).toHaveBeenCalledWith("end_date_gte", "2026-03-13");
    expect(onFilterChange).toHaveBeenCalledWith("end_date_lte", "2026-03-24");
    expect(onClearAll).toHaveBeenCalledOnce();
    expect(screen.getByRole("option", { name: "Pending" })).toBeInTheDocument();
  });
});
