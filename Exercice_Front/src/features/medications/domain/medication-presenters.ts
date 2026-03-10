import type { Medication, MedicationStatus } from "../../../lib/api/types";
import type { SearchOption } from "../../../shared/types/search-option";

type StatusTone = "success" | "warning" | "danger";

interface MedicationStatusMetadata {
  label: string;
  tone: StatusTone;
}

const medicationStatusMetadata: Record<MedicationStatus, MedicationStatusMetadata> = {
  actif: { label: "Active", tone: "success" },
  suppr: { label: "Removed", tone: "danger" },
};

export const medicationStatusOptions = [
  { value: "actif" as const, label: medicationStatusMetadata.actif.label },
  { value: "suppr" as const, label: medicationStatusMetadata.suppr.label },
];

export function getMedicationStatusMetadata(status: MedicationStatus) {
  return medicationStatusMetadata[status];
}

export function toMedicationOption(medication: Medication): SearchOption {
  const status = getMedicationStatusMetadata(medication.status);
  return {
    id: medication.id,
    label: medication.label,
    description: `${medication.code} - ${status.label}`,
  };
}
