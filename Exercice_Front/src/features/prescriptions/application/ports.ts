import type {
  CreatePrescriptionPayload,
  Prescription,
  PrescriptionFilters,
  PrescriptionStatus,
} from "../../../lib/api/types";

export interface PrescriptionsGateway {
  list: (filters: PrescriptionFilters) => Promise<Prescription[]>;
  create: (payload: CreatePrescriptionPayload) => Promise<Prescription>;
}

export interface ActiveFilterChip {
  key: keyof PrescriptionFilters;
  label: string;
}

export interface PrescriptionStatusOption {
  value: PrescriptionStatus;
  label: string;
}
