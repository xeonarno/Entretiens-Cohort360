import type { PrescriptionFilters, PrescriptionStatus } from "../../../lib/api/types";
import { formatApiDate } from "../../../shared/format/date";
import type { SearchOption } from "../../../shared/types/search-option";
import type { ActiveFilterChip, PrescriptionStatusOption } from "../application/ports";

type StatusTone = "success" | "warning" | "danger";

interface PrescriptionStatusMetadata {
  label: string;
  tone: StatusTone;
}

const prescriptionStatusMetadata: Record<PrescriptionStatus, PrescriptionStatusMetadata> = {
  valide: { label: "Valid", tone: "success" },
  en_attente: { label: "Pending", tone: "warning" },
  suppr: { label: "Removed", tone: "danger" },
};

export const prescriptionStatusOptions: PrescriptionStatusOption[] = [
  { value: "valide", label: prescriptionStatusMetadata.valide.label },
  { value: "en_attente", label: prescriptionStatusMetadata.en_attente.label },
  { value: "suppr", label: prescriptionStatusMetadata.suppr.label },
];

export function getPrescriptionStatusMetadata(status: PrescriptionStatus) {
  return prescriptionStatusMetadata[status];
}

export function buildPrescriptionFilters(searchParams: URLSearchParams): PrescriptionFilters {
  return {
    patient: searchParams.get("patient") ?? undefined,
    medication: searchParams.get("medication") ?? undefined,
    status: (searchParams.get("status") as PrescriptionFilters["status"]) ?? undefined,
    start_date_gte: searchParams.get("start_date_gte") ?? undefined,
    start_date_lte: searchParams.get("start_date_lte") ?? undefined,
    end_date_gte: searchParams.get("end_date_gte") ?? undefined,
    end_date_lte: searchParams.get("end_date_lte") ?? undefined,
  };
}

export function buildActiveFilterChips(
  filters: PrescriptionFilters,
  patientOption: SearchOption | null,
  medicationOption: SearchOption | null,
): ActiveFilterChip[] {
  return [
    filters.patient && patientOption
      ? { key: "patient", label: `Patient: ${patientOption.label}` }
      : null,
    filters.medication && medicationOption
      ? { key: "medication", label: `Medication: ${medicationOption.label}` }
      : null,
    filters.status
      ? { key: "status", label: `Status: ${getPrescriptionStatusMetadata(filters.status).label}` }
      : null,
    filters.start_date_gte
      ? { key: "start_date_gte", label: `Start >= ${formatApiDate(filters.start_date_gte)}` }
      : null,
    filters.start_date_lte
      ? { key: "start_date_lte", label: `Start <= ${formatApiDate(filters.start_date_lte)}` }
      : null,
    filters.end_date_gte
      ? { key: "end_date_gte", label: `End >= ${formatApiDate(filters.end_date_gte)}` }
      : null,
    filters.end_date_lte
      ? { key: "end_date_lte", label: `End <= ${formatApiDate(filters.end_date_lte)}` }
      : null,
  ].filter((chip): chip is ActiveFilterChip => chip !== null);
}
