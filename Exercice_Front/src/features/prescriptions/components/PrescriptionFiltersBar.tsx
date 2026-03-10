import { useId } from "react";

import type { PrescriptionFilters } from "../../../lib/api/types";
import type { SearchOption } from "../../../shared/types/search-option";
import { MedicationPicker } from "../../medications/components/MedicationPicker";
import { PatientPicker } from "../../patients/components/PatientPicker";
import { prescriptionStatusOptions } from "../domain/prescription-presenters";

interface PrescriptionFiltersBarProps {
  filters: PrescriptionFilters;
  patientOption: SearchOption | null;
  medicationOption: SearchOption | null;
  onPatientChange: (value: SearchOption | null) => void;
  onMedicationChange: (value: SearchOption | null) => void;
  onFilterChange: (key: keyof PrescriptionFilters, value: string) => void;
  onClearAll: () => void;
}

export function PrescriptionFiltersBar({
  filters,
  patientOption,
  medicationOption,
  onPatientChange,
  onMedicationChange,
  onFilterChange,
  onClearAll,
}: PrescriptionFiltersBarProps) {
  const statusInputId = useId();
  const startDateFromInputId = useId();
  const startDateToInputId = useId();
  const endDateFromInputId = useId();
  const endDateToInputId = useId();

  return (
    <section className="panel-card">
      <div className="toolbar toolbar--filters">
        <PatientPicker value={patientOption} onChange={onPatientChange} />
        <MedicationPicker value={medicationOption} onChange={onMedicationChange} />

        <div className="field">
          <label className="field__label" htmlFor={statusInputId}>
            Status
          </label>
          <select
            id={statusInputId}
            className="text-input"
            value={filters.status ?? ""}
            onChange={(event) => onFilterChange("status", event.target.value)}
          >
            <option value="">All statuses</option>
            {prescriptionStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={startDateFromInputId}>
            Start date from
          </label>
          <input
            id={startDateFromInputId}
            className="text-input"
            type="date"
            value={filters.start_date_gte ?? ""}
            onChange={(event) => onFilterChange("start_date_gte", event.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor={startDateToInputId}>
            Start date to
          </label>
          <input
            id={startDateToInputId}
            className="text-input"
            type="date"
            value={filters.start_date_lte ?? ""}
            onChange={(event) => onFilterChange("start_date_lte", event.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor={endDateFromInputId}>
            End date from
          </label>
          <input
            id={endDateFromInputId}
            className="text-input"
            type="date"
            value={filters.end_date_gte ?? ""}
            onChange={(event) => onFilterChange("end_date_gte", event.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor={endDateToInputId}>
            End date to
          </label>
          <input
            id={endDateToInputId}
            className="text-input"
            type="date"
            value={filters.end_date_lte ?? ""}
            onChange={(event) => onFilterChange("end_date_lte", event.target.value)}
          />
        </div>

        <button type="button" className="button button--ghost" onClick={onClearAll}>
          Clear filters
        </button>
      </div>
    </section>
  );
}
