import { apiFetch, buildQueryString } from "../../../lib/api/client";
import type {
  CreatePrescriptionPayload,
  Prescription,
  PrescriptionFilters,
} from "../../../lib/api/types";
import type { PrescriptionsGateway } from "../application/ports";

export const httpPrescriptionsGateway: PrescriptionsGateway = {
  list(filters: PrescriptionFilters) {
    return apiFetch<Prescription[]>(`/Prescription${buildQueryString(Object.entries(filters))}`);
  },

  create(payload: CreatePrescriptionPayload) {
    return apiFetch<Prescription>("/Prescription", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
