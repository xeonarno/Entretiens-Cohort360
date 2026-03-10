import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import type { CreatePrescriptionPayload, PrescriptionFilters } from "../src/lib/api/types";
import {
  apiRootPayload,
  cloneTestData,
  filterMedications,
  filterPatients,
  filterPrescriptions,
  validatePrescriptionPayload,
} from "./mock-data";

export function createHandlers() {
  const state = cloneTestData();

  return [
    http.get("/", () => HttpResponse.json(apiRootPayload)),
    http.get("/Patient", ({ request }) => {
      const url = new URL(request.url);
      const items = filterPatients(state.patients, {
        last_name: url.searchParams.get("last_name"),
        first_name: url.searchParams.get("first_name"),
        birth_date: url.searchParams.get("birth_date"),
      });
      return HttpResponse.json(items);
    }),
    http.get("/Patient/:id", ({ params }) => {
      const item = state.patients.find((patient) => patient.id === Number(params.id));
      return item
        ? HttpResponse.json(item)
        : HttpResponse.json({ detail: "Not found." }, { status: 404 });
    }),
    http.get("/Medication", ({ request }) => {
      const url = new URL(request.url);
      const items = filterMedications(state.medications, {
        code: url.searchParams.get("code"),
        label: url.searchParams.get("label"),
        status: url.searchParams.get("status"),
      });
      return HttpResponse.json(items);
    }),
    http.get("/Medication/:id", ({ params }) => {
      const item = state.medications.find((medication) => medication.id === Number(params.id));
      return item
        ? HttpResponse.json(item)
        : HttpResponse.json({ detail: "Not found." }, { status: 404 });
    }),
    http.get("/Prescription", ({ request }) => {
      const url = new URL(request.url);
      const filters: PrescriptionFilters = {
        patient: url.searchParams.get("patient") ?? undefined,
        medication: url.searchParams.get("medication") ?? undefined,
        status: (url.searchParams.get("status") as PrescriptionFilters["status"]) ?? undefined,
        start_date_gte: url.searchParams.get("start_date_gte") ?? undefined,
        start_date_lte: url.searchParams.get("start_date_lte") ?? undefined,
        end_date_gte: url.searchParams.get("end_date_gte") ?? undefined,
        end_date_lte: url.searchParams.get("end_date_lte") ?? undefined,
      };
      return HttpResponse.json(filterPrescriptions(state.prescriptions, filters));
    }),
    http.post("/Prescription", async ({ request }) => {
      const payload = (await request.json()) as Partial<CreatePrescriptionPayload>;
      const errors = validatePrescriptionPayload(payload, state.patients, state.medications);
      if (Object.keys(errors).length > 0) {
        return HttpResponse.json(errors, { status: 400 });
      }

      const patient = state.patients.find((item) => item.id === payload.patient_id)!;
      const medication = state.medications.find((item) => item.id === payload.medication_id)!;
      const created = {
        id: Math.max(...state.prescriptions.map((item) => item.id)) + 1,
        patient,
        medication,
        start_date: payload.start_date!,
        end_date: payload.end_date!,
        status: payload.status!,
        comment: payload.comment ?? "",
      };
      state.prescriptions.unshift(created);
      return HttpResponse.json(created, { status: 201 });
    }),
  ];
}

export const server = setupServer();
