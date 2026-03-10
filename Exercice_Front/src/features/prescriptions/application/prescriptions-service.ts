import { useQuery } from "@tanstack/react-query";

import type { CreatePrescriptionPayload, PrescriptionFilters } from "../../../lib/api/types";
import { httpPrescriptionsGateway } from "../infrastructure/http-prescriptions-gateway";
import type { PrescriptionsGateway } from "./ports";

export function usePrescriptions(
  filters: PrescriptionFilters,
  gateway: PrescriptionsGateway = httpPrescriptionsGateway,
) {
  return useQuery({
    queryKey: ["prescriptions", filters],
    queryFn: () => gateway.list(filters),
  });
}

export function createPrescription(
  payload: CreatePrescriptionPayload,
  gateway: PrescriptionsGateway = httpPrescriptionsGateway,
) {
  return gateway.create(payload);
}
