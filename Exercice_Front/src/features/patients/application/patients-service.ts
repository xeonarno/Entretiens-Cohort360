import { useQuery } from "@tanstack/react-query";

import type { SearchOption } from "../../../shared/types/search-option";
import { toPatientOption } from "../domain/patient-presenters";
import { httpPatientsGateway } from "../infrastructure/http-patients-gateway";
import type { PatientSearchFilters, PatientsGateway } from "./ports";

export function usePatientById(id?: number, gateway: PatientsGateway = httpPatientsGateway) {
  return useQuery({
    queryKey: ["patient", id],
    queryFn: () => gateway.getById(id!),
    enabled: typeof id === "number",
  });
}

export function usePatientsSearch(
  filters: PatientSearchFilters,
  enabled: boolean,
  gateway: PatientsGateway = httpPatientsGateway,
) {
  return useQuery({
    queryKey: ["patients", filters.query ?? "", filters.birthDate ?? ""],
    queryFn: () => gateway.search(filters),
    enabled,
  });
}

export async function searchPatientsAsOptions(
  term: string,
  gateway: PatientsGateway = httpPatientsGateway,
): Promise<SearchOption[]> {
  const results = await gateway.search({ query: term });
  return results.map(toPatientOption);
}
