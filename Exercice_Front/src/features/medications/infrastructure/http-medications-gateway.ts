import { apiFetch, buildQueryString } from "../../../lib/api/client";
import type { Medication } from "../../../lib/api/types";
import { dedupeById } from "../../../lib/utils/collections";
import type { MedicationsGateway } from "../application/ports";

export const httpMedicationsGateway: MedicationsGateway = {
  async getById(id) {
    return apiFetch<Medication>(`/Medication/${id}`);
  },

  async search({ query, status }) {
    const normalizedQuery = query?.trim();

    if (!normalizedQuery && !status) {
      return [];
    }

    if (!normalizedQuery && status) {
      return apiFetch<Medication[]>(`/Medication${buildQueryString([["status", status]])}`);
    }

    const [byCode, byLabel] = await Promise.all([
      apiFetch<Medication[]>(
        `/Medication${buildQueryString([
          ["code", normalizedQuery],
          ["status", status],
        ])}`,
      ),
      apiFetch<Medication[]>(
        `/Medication${buildQueryString([
          ["label", normalizedQuery],
          ["status", status],
        ])}`,
      ),
    ]);

    return dedupeById([...byCode, ...byLabel]);
  },
};
