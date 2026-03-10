import { useQuery } from "@tanstack/react-query";

import type { SearchOption } from "../../../shared/types/search-option";
import { toMedicationOption } from "../domain/medication-presenters";
import { httpMedicationsGateway } from "../infrastructure/http-medications-gateway";
import type { MedicationSearchFilters, MedicationsGateway } from "./ports";

export function useMedicationById(
  id?: number,
  gateway: MedicationsGateway = httpMedicationsGateway,
) {
  return useQuery({
    queryKey: ["medication", id],
    queryFn: () => gateway.getById(id!),
    enabled: typeof id === "number",
  });
}

export function useMedicationsSearch(
  filters: MedicationSearchFilters,
  enabled: boolean,
  gateway: MedicationsGateway = httpMedicationsGateway,
) {
  return useQuery({
    queryKey: ["medications", filters.query ?? "", filters.status ?? ""],
    queryFn: () => gateway.search(filters),
    enabled,
  });
}

export async function searchMedicationsAsOptions(
  term: string,
  gateway: MedicationsGateway = httpMedicationsGateway,
): Promise<SearchOption[]> {
  const results = await gateway.search({ query: term });
  return results.map(toMedicationOption);
}
