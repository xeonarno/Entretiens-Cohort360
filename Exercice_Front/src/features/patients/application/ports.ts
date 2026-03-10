import type { Patient } from "../../../lib/api/types";

export interface PatientSearchFilters {
  query?: string;
  birthDate?: string;
}

export interface PatientsGateway {
  getById: (id: number) => Promise<Patient>;
  search: (filters: PatientSearchFilters) => Promise<Patient[]>;
}
