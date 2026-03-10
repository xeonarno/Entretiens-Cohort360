export type PrescriptionStatus = "valide" | "en_attente" | "suppr";
export type MedicationStatus = "actif" | "suppr";

export interface Patient {
  id: number;
  last_name: string;
  first_name: string;
  birth_date: string | null;
}

export interface Medication {
  id: number;
  code: string;
  label: string;
  status: MedicationStatus;
}

export interface Prescription {
  id: number;
  patient: Patient;
  medication: Medication;
  start_date: string;
  end_date: string;
  status: PrescriptionStatus;
  comment: string;
}

export interface PrescriptionFilters {
  patient?: string;
  medication?: string;
  status?: PrescriptionStatus | "";
  start_date_gte?: string;
  start_date_lte?: string;
  end_date_gte?: string;
  end_date_lte?: string;
}

export interface CreatePrescriptionPayload {
  patient_id: number;
  medication_id: number;
  start_date: string;
  end_date: string;
  status: PrescriptionStatus;
  comment?: string;
}

export type ApiValidationErrors = Record<string, string[]>;

export interface HealthPayload {
  status: "ok";
}

export interface ApiRootPayload extends HealthPayload {
  name: string;
  health: string;
  schema: string;
  docs: string;
  redoc: string;
  resources: {
    patients: string;
    medications: string;
    prescriptions: string;
  };
}
