import type { Medication, MedicationStatus } from "../../../lib/api/types";

export interface MedicationSearchFilters {
  query?: string;
  status?: MedicationStatus | "";
}

export interface MedicationsGateway {
  getById: (id: number) => Promise<Medication>;
  search: (filters: MedicationSearchFilters) => Promise<Medication[]>;
}
