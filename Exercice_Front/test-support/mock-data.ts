import type {
  ApiRootPayload,
  CreatePrescriptionPayload,
  Medication,
  Patient,
  Prescription,
  PrescriptionFilters,
  PrescriptionStatus,
} from "../src/lib/api/types";

export const apiRootPayload: ApiRootPayload = {
  status: "ok",
  name: "Medical API",
  health: "/health",
  schema: "/api/schema/",
  docs: "/api/docs/",
  redoc: "/api/redoc/",
  resources: {
    patients: "/Patient",
    medications: "/Medication",
    prescriptions: "/Prescription",
  },
};

export const patients: Patient[] = [
  { id: 1, last_name: "Andre", first_name: "Antoine", birth_date: "1980-02-14" },
  { id: 2, last_name: "Martin", first_name: "Lucie", birth_date: "1992-11-03" },
  { id: 3, last_name: "Durand", first_name: "Lea", birth_date: null },
  { id: 4, last_name: "Bernard", first_name: "Hugo", birth_date: "1976-09-20" },
];

export const medications: Medication[] = [
  { id: 10, code: "MED100", label: "Loratadine 10 mg", status: "actif" },
  { id: 11, code: "MED200", label: "Paracetamol 500 mg", status: "actif" },
  { id: 12, code: "MED300", label: "Ibuprofen 200 mg", status: "suppr" },
];

export const prescriptions: Prescription[] = [
  {
    id: 100,
    patient: patients[0],
    medication: medications[0],
    start_date: "2026-03-10",
    end_date: "2026-03-20",
    status: "valide",
    comment: "",
  },
  {
    id: 101,
    patient: patients[1],
    medication: medications[1],
    start_date: "2026-04-01",
    end_date: "2026-04-15",
    status: "en_attente",
    comment: "Morning intake",
  },
  {
    id: 102,
    patient: patients[2],
    medication: medications[2],
    start_date: "2026-01-05",
    end_date: "2026-01-20",
    status: "suppr",
    comment: "Legacy record",
  },
  {
    id: 103,
    patient: patients[0],
    medication: medications[1],
    start_date: "2026-03-01",
    end_date: "2026-03-08",
    status: "valide",
    comment: "Completed",
  },
];

export function filterPatients(
  source: Patient[],
  filters: { last_name?: string | null; first_name?: string | null; birth_date?: string | null },
) {
  return source.filter((patient) => {
    const byLastName = filters.last_name
      ? patient.last_name.toLowerCase().includes(filters.last_name.toLowerCase())
      : true;
    const byFirstName = filters.first_name
      ? patient.first_name.toLowerCase().includes(filters.first_name.toLowerCase())
      : true;
    const byBirthDate = filters.birth_date ? patient.birth_date === filters.birth_date : true;
    return byLastName && byFirstName && byBirthDate;
  });
}

export function filterMedications(
  source: Medication[],
  filters: { code?: string | null; label?: string | null; status?: string | null },
) {
  return source.filter((medication) => {
    const byCode = filters.code
      ? medication.code.toLowerCase().includes(filters.code.toLowerCase())
      : true;
    const byLabel = filters.label
      ? medication.label.toLowerCase().includes(filters.label.toLowerCase())
      : true;
    const byStatus = filters.status ? medication.status === filters.status : true;
    return byCode && byLabel && byStatus;
  });
}

export function filterPrescriptions(source: Prescription[], filters: PrescriptionFilters) {
  return source.filter((prescription) => {
    if (filters.patient && String(prescription.patient.id) !== filters.patient) {
      return false;
    }
    if (filters.medication && String(prescription.medication.id) !== filters.medication) {
      return false;
    }
    if (filters.status && prescription.status !== filters.status) {
      return false;
    }
    if (filters.start_date_gte && prescription.start_date < filters.start_date_gte) {
      return false;
    }
    if (filters.start_date_lte && prescription.start_date > filters.start_date_lte) {
      return false;
    }
    if (filters.end_date_gte && prescription.end_date < filters.end_date_gte) {
      return false;
    }
    if (filters.end_date_lte && prescription.end_date > filters.end_date_lte) {
      return false;
    }
    return true;
  });
}

export function cloneTestData() {
  return {
    patients: structuredClone(patients),
    medications: structuredClone(medications),
    prescriptions: structuredClone(prescriptions),
  };
}

function isPrescriptionStatus(value: string): value is PrescriptionStatus {
  return value === "valide" || value === "en_attente" || value === "suppr";
}

export function validatePrescriptionPayload(
  payload: Partial<CreatePrescriptionPayload>,
  patientList: Patient[],
  medicationList: Medication[],
) {
  const errors: Record<string, string[]> = {};

  if (typeof payload.patient_id !== "number") {
    errors.patient_id = ["patient is required"];
  } else if (!patientList.find((patient) => patient.id === payload.patient_id)) {
    errors.patient_id = ["Invalid pk"];
  }

  if (typeof payload.medication_id !== "number") {
    errors.medication_id = ["medication is required"];
  } else if (!medicationList.find((medication) => medication.id === payload.medication_id)) {
    errors.medication_id = ["Invalid pk"];
  }

  if (!payload.start_date) {
    errors.start_date = ["start_date is required"];
  }

  if (!payload.end_date) {
    errors.end_date = ["end_date is required"];
  }

  if (!payload.status) {
    errors.status = ["status is required"];
  } else if (!isPrescriptionStatus(payload.status)) {
    errors.status = ["invalid status"];
  }

  if (payload.start_date && payload.end_date && payload.end_date < payload.start_date) {
    errors.end_date = ["end_date must be greater than or equal to start_date"];
  }

  return errors;
}
