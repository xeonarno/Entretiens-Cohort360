import { useDeferredValue, useId, useState } from "react";

import { EmptyState } from "../../../components/ui/EmptyState";
import { ErrorState } from "../../../components/ui/ErrorState";
import { LoadingState } from "../../../components/ui/LoadingState";
import { StatusPill } from "../../../components/ui/StatusPill";
import type { MedicationStatus } from "../../../lib/api/types";
import { useMedicationsSearch } from "../application/medications-service";
import {
  getMedicationStatusMetadata,
  medicationStatusOptions,
} from "../domain/medication-presenters";

export function MedicationsPage() {
  const queryInputId = useId();
  const statusInputId = useId();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<MedicationStatus | "">("");
  const deferredQuery = useDeferredValue(query);
  const canSearch = deferredQuery.trim().length >= 2 || Boolean(status);
  const medicationsQuery = useMedicationsSearch({ query: deferredQuery, status }, canSearch);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Exploration page</p>
          <h2>Medications</h2>
          <p>Search by code or label and refine with the real backend status filter.</p>
        </div>
      </section>

      <section className="panel-card">
        <div className="toolbar toolbar--compact">
          <div className="field field--grow">
            <label className="field__label" htmlFor={queryInputId}>
              Medication search
            </label>
            <input
              id={queryInputId}
              className="text-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Type a code or label"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor={statusInputId}>
              Status
            </label>
            <select
              id={statusInputId}
              className="text-input"
              value={status}
              onChange={(event) => setStatus(event.target.value as MedicationStatus | "")}
            >
              <option value="">All statuses</option>
              {medicationStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {!canSearch ? (
        <EmptyState
          title="Search before loading"
          message="This keeps the page credible even if the medication catalog grows a lot."
        />
      ) : null}

      {medicationsQuery.isLoading ? <LoadingState title="Searching medications" /> : null}
      {medicationsQuery.isError ? (
        <ErrorState
          title="Medication search failed"
          message="The backend request could not be completed."
          onRetry={() => medicationsQuery.refetch()}
        />
      ) : null}

      {medicationsQuery.data && canSearch ? (
        medicationsQuery.data.length > 0 ? (
          <section className="table-card">
            <div className="table-card__header">
              <h3>{medicationsQuery.data.length} result(s)</h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Code</th>
                    <th>Label</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {medicationsQuery.data.map((medication) => {
                    const statusMetadata = getMedicationStatusMetadata(medication.status);

                    return (
                      <tr key={medication.id}>
                        <td>{medication.id}</td>
                        <td>{medication.code}</td>
                        <td>{medication.label}</td>
                        <td>
                          <StatusPill label={statusMetadata.label} tone={statusMetadata.tone} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <EmptyState
            title="No medication found"
            message="Try a broader search or remove the status filter."
          />
        )
      ) : null}
    </div>
  );
}
