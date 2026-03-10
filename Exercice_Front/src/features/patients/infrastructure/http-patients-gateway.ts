import { apiFetch, buildQueryString } from "../../../lib/api/client";
import type { Patient } from "../../../lib/api/types";
import { dedupeById } from "../../../lib/utils/collections";
import type { PatientsGateway } from "../application/ports";

export const httpPatientsGateway: PatientsGateway = {
  async getById(id) {
    return apiFetch<Patient>(`/Patient/${id}`);
  },

  async search({ query, birthDate }) {
    const normalizedQuery = query?.trim();

    if (!normalizedQuery && !birthDate) {
      return [];
    }

    if (!normalizedQuery && birthDate) {
      return apiFetch<Patient[]>(`/Patient${buildQueryString([["birth_date", birthDate]])}`);
    }

    const [byLastName, byFirstName] = await Promise.all([
      apiFetch<Patient[]>(
        `/Patient${buildQueryString([
          ["last_name", normalizedQuery],
          ["birth_date", birthDate],
        ])}`,
      ),
      apiFetch<Patient[]>(
        `/Patient${buildQueryString([
          ["first_name", normalizedQuery],
          ["birth_date", birthDate],
        ])}`,
      ),
    ]);

    return dedupeById([...byLastName, ...byFirstName]);
  },
};
