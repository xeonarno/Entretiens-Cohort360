import { startTransition, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import type { PrescriptionFilters } from "../../../lib/api/types";
import type { SearchOption } from "../../../shared/types/search-option";
import { toMedicationOption } from "../../medications/domain/medication-presenters";
import { useMedicationById } from "../../medications/application/medications-service";
import { toPatientOption } from "../../patients/domain/patient-presenters";
import { usePatientById } from "../../patients/application/patients-service";
import { buildActiveFilterChips, buildPrescriptionFilters } from "../domain/prescription-presenters";

export function usePrescriptionFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => buildPrescriptionFilters(searchParams), [searchParams]);

  const activePatientId = filters.patient ? Number(filters.patient) : undefined;
  const activeMedicationId = filters.medication ? Number(filters.medication) : undefined;
  const patientQuery = usePatientById(activePatientId);
  const medicationQuery = useMedicationById(activeMedicationId);

  const patientOption: SearchOption | null = patientQuery.data ? toPatientOption(patientQuery.data) : null;
  const medicationOption: SearchOption | null = medicationQuery.data
    ? toMedicationOption(medicationQuery.data)
    : null;

  function updateFilter(key: keyof PrescriptionFilters, value: string) {
    startTransition(() => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (value) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
        return next;
      });
    });
  }

  function clearAllFilters() {
    startTransition(() => {
      setSearchParams(new URLSearchParams());
    });
  }

  function toggleExactFilter(key: "patient" | "medication" | "status", value: string) {
    updateFilter(key, filters[key] === value ? "" : value);
  }

  return {
    filters,
    patientOption,
    medicationOption,
    activeFilterChips: buildActiveFilterChips(filters, patientOption, medicationOption),
    updateFilter,
    clearAllFilters,
    toggleExactFilter,
  };
}
