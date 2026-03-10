import type { Patient } from "../../../lib/api/types";
import { formatApiDate } from "../../../shared/format/date";
import type { SearchOption } from "../../../shared/types/search-option";

export function formatPatientName(patient: Pick<Patient, "last_name" | "first_name">) {
  return `${patient.last_name} ${patient.first_name}`;
}

export function formatPatientBirthDate(patient: Pick<Patient, "birth_date">) {
  return formatApiDate(patient.birth_date, "No birth date");
}

export function toPatientOption(patient: Patient): SearchOption {
  return {
    id: patient.id,
    label: formatPatientName(patient),
    description: formatPatientBirthDate(patient),
  };
}
