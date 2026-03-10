import { useDeferredValue, useId, useState } from "react";

import { EmptyState } from "../../../components/ui/EmptyState";
import { ErrorState } from "../../../components/ui/ErrorState";
import { LoadingState } from "../../../components/ui/LoadingState";
import { usePatientsSearch } from "../application/patients-service";
import { formatPatientBirthDate } from "../domain/patient-presenters";

export function PatientsPage() {
  const queryInputId = useId();
  const birthDateInputId = useId();
  const [query, setQuery] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const deferredQuery = useDeferredValue(query);
  const canSearch = deferredQuery.trim().length >= 2 || Boolean(birthDate);
  const patientsQuery = usePatientsSearch({ query: deferredQuery, birthDate }, canSearch);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Exploration page</p>
          <h2>Patients</h2>
          <p>
            This page stays search-first because the backend does not expose pagination for large
            datasets.
          </p>
        </div>
      </section>

      <section className="panel-card">
        <div className="toolbar toolbar--compact">
          <div className="field field--grow">
            <label className="field__label" htmlFor={queryInputId}>
              Patient search
            </label>
            <input
              id={queryInputId}
              className="text-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Type a last or first name"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor={birthDateInputId}>
              Birth date
            </label>
            <input
              id={birthDateInputId}
              className="text-input"
              type="date"
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </div>
        </div>
      </section>

      {!canSearch ? (
        <EmptyState
          title="Start with a focused search"
          message="Use a name or a birth date to avoid loading the full patient dataset."
        />
      ) : null}

      {patientsQuery.isLoading ? <LoadingState title="Searching patients" /> : null}
      {patientsQuery.isError ? (
        <ErrorState
          title="Patient search failed"
          message="The backend request could not be completed."
          onRetry={() => patientsQuery.refetch()}
        />
      ) : null}

      {patientsQuery.data && canSearch ? (
        patientsQuery.data.length > 0 ? (
          <section className="table-card">
            <div className="table-card__header">
              <h3>{patientsQuery.data.length} result(s)</h3>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Last name</th>
                    <th>First name</th>
                    <th>Birth date</th>
                  </tr>
                </thead>
                <tbody>
                  {patientsQuery.data.map((patient) => (
                    <tr key={patient.id}>
                      <td>{patient.id}</td>
                      <td>{patient.last_name}</td>
                      <td>{patient.first_name}</td>
                      <td>{formatPatientBirthDate(patient)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <EmptyState
            title="No patient found"
            message="Try a broader name search or remove the date filter."
          />
        )
      ) : null}
    </div>
  );
}
