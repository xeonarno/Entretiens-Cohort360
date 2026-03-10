import { StatusPill } from "../../../components/ui/StatusPill";
import type { Prescription } from "../../../lib/api/types";
import { formatApiDate } from "../../../shared/format/date";
import { formatPatientName } from "../../patients/domain/patient-presenters";
import { getPrescriptionStatusMetadata } from "../domain/prescription-presenters";

interface PrescriptionTableProps {
  prescriptions: Prescription[];
  onPatientClick: (prescription: Prescription) => void;
  onMedicationClick: (prescription: Prescription) => void;
  onStatusClick: (prescription: Prescription) => void;
}

export function PrescriptionTable({
  prescriptions,
  onPatientClick,
  onMedicationClick,
  onStatusClick,
}: PrescriptionTableProps) {
  return (
    <section className="table-card">
      <div className="table-card__header">
        <h3>Result set</h3>
        <p>{prescriptions.length} prescription(s) returned by the API</p>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Medication</th>
              <th>Start date</th>
              <th>End date</th>
              <th>Status</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {prescriptions.map((prescription) => {
              const statusMetadata = getPrescriptionStatusMetadata(prescription.status);

              return (
                <tr key={prescription.id}>
                  <td>{prescription.id}</td>
                  <td>
                    <button
                      type="button"
                      className="cell-button"
                      onClick={() => onPatientClick(prescription)}
                    >
                      {formatPatientName(prescription.patient)}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="cell-button"
                      onClick={() => onMedicationClick(prescription)}
                    >
                      <strong>{prescription.medication.code}</strong>
                      <span>{prescription.medication.label}</span>
                    </button>
                  </td>
                  <td>{formatApiDate(prescription.start_date)}</td>
                  <td>{formatApiDate(prescription.end_date)}</td>
                  <td>
                    <button
                      type="button"
                      className="cell-button cell-button--inline"
                      onClick={() => onStatusClick(prescription)}
                    >
                      <StatusPill
                        label={statusMetadata.label}
                        tone={statusMetadata.tone}
                        interactive
                      />
                    </button>
                  </td>
                  <td>{prescription.comment || "--"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
