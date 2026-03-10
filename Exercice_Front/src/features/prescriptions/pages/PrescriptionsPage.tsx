import { useState } from "react";

import { EmptyState } from "../../../components/ui/EmptyState";
import { ErrorState } from "../../../components/ui/ErrorState";
import { LoadingState } from "../../../components/ui/LoadingState";
import type { Prescription } from "../../../lib/api/types";
import { PrescriptionFiltersBar } from "../components/PrescriptionFiltersBar";
import { PrescriptionCreateDrawer } from "../components/PrescriptionCreateDrawer";
import { PrescriptionTable } from "../components/PrescriptionTable";
import { usePrescriptionFilters } from "../application/use-prescription-filters";
import { usePrescriptions } from "../application/prescriptions-service";

export function PrescriptionsPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {
    filters,
    patientOption,
    medicationOption,
    activeFilterChips,
    updateFilter,
    clearAllFilters,
    toggleExactFilter,
  } = usePrescriptionFilters();
  const prescriptionsQuery = usePrescriptions(filters);

  return (
    <div className="page-stack">
      <section className="page-header page-header--split">
        <div>
          <p className="eyebrow">Main workspace</p>
          <h2>Prescriptions</h2>
          <p>
            Database-like view backed by real Django filters. The interface stays honest about the
            absence of pagination and true server-side sorting.
          </p>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={() => setDrawerOpen(true)}
        >
          New prescription
        </button>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <span>Returned rows</span>
          <strong>{prescriptionsQuery.data?.length ?? 0}</strong>
          <p>Current API result set after active filters.</p>
        </article>
        <article className="metric-card">
          <span>Filter model</span>
          <strong>Server-driven</strong>
          <p>Uses only patient, medication, status, and date range query params.</p>
        </article>
        <article className="metric-card">
          <span>Creation UX</span>
          <strong>Async pickers</strong>
          <p>No giant relation selects, even when datasets grow.</p>
        </article>
      </section>

      <PrescriptionFiltersBar
        filters={filters}
        patientOption={patientOption}
        medicationOption={medicationOption}
        onPatientChange={(option) => updateFilter("patient", option ? String(option.id) : "")}
        onMedicationChange={(option) =>
          updateFilter("medication", option ? String(option.id) : "")
        }
        onFilterChange={updateFilter}
        onClearAll={clearAllFilters}
      />

      {activeFilterChips.length > 0 ? (
        <section className="chip-row">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="chip"
              onClick={() => updateFilter(chip.key, "")}
            >
              {chip.label} <span>x</span>
            </button>
          ))}
        </section>
      ) : null}

      {prescriptionsQuery.isLoading ? (
        <LoadingState
          title="Loading prescriptions"
          message="The current backend returns the full filtered result set in one request."
        />
      ) : null}

      {prescriptionsQuery.isError ? (
        <ErrorState
          title="Prescription query failed"
          message="The backend request could not be completed."
          onRetry={() => prescriptionsQuery.refetch()}
        />
      ) : null}

      {prescriptionsQuery.data ? (
        prescriptionsQuery.data.length > 0 ? (
          <PrescriptionTable
            prescriptions={prescriptionsQuery.data}
            onPatientClick={(prescription: Prescription) =>
              toggleExactFilter("patient", String(prescription.patient.id))
            }
            onMedicationClick={(prescription: Prescription) =>
              toggleExactFilter("medication", String(prescription.medication.id))
            }
            onStatusClick={(prescription: Prescription) =>
              toggleExactFilter("status", prescription.status)
            }
          />
        ) : (
          <EmptyState
            title="No prescriptions match the current query"
            message="Try clearing filters or create a new prescription from the drawer."
            action={
              <button
                type="button"
                className="button button--primary"
                onClick={() => setDrawerOpen(true)}
              >
                Create prescription
              </button>
            }
          />
        )
      ) : null}

      <section className="panel-card">
        <p className="eyebrow">Explicit limitations</p>
        <ul className="feature-list">
          <li>No frontend sorting toggles are exposed because backend ordering is not reliable here.</li>
          <li>No global free-text query is exposed because the API does not provide one.</li>
          <li>The table can grow large because the backend currently exposes no pagination.</li>
        </ul>
      </section>

      <PrescriptionCreateDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
