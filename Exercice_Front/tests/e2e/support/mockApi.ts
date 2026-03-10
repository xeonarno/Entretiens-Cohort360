import type { Page, Route } from "@playwright/test";

import type { CreatePrescriptionPayload, PrescriptionFilters } from "../../../src/lib/api/types";
import {
  apiRootPayload,
  cloneTestData,
  filterMedications,
  filterPatients,
  filterPrescriptions,
  validatePrescriptionPayload,
} from "../../../test-support/mock-data";

interface EndpointOverride {
  delayMs?: number;
  status?: number;
  body?: unknown;
}

interface MockApiOptions {
  root?: EndpointOverride;
  patients?: EndpointOverride;
  medications?: EndpointOverride;
  prescriptions?: EndpointOverride;
  createPrescription?: EndpointOverride & {
    mode?: "success" | "validation" | "error";
  };
  data?: Partial<ReturnType<typeof cloneTestData>>;
}

async function fulfillJson(route: Route, payload: unknown, status = 200, delayMs = 0) {
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(payload),
  });
}

function readPrescriptionFilters(url: URL): PrescriptionFilters {
  return {
    patient: url.searchParams.get("patient") ?? undefined,
    medication: url.searchParams.get("medication") ?? undefined,
    status: (url.searchParams.get("status") as PrescriptionFilters["status"]) ?? undefined,
    start_date_gte: url.searchParams.get("start_date_gte") ?? undefined,
    start_date_lte: url.searchParams.get("start_date_lte") ?? undefined,
    end_date_gte: url.searchParams.get("end_date_gte") ?? undefined,
    end_date_lte: url.searchParams.get("end_date_lte") ?? undefined,
  };
}

export async function mockApi(page: Page, options: MockApiOptions = {}) {
  const state = cloneTestData();
  const isRootPath = (url: URL) => url.pathname === "/";
  const isPatientPath = (url: URL) => /^\/Patient(?:\/\d+)?$/.test(url.pathname);
  const isMedicationPath = (url: URL) => /^\/Medication(?:\/\d+)?$/.test(url.pathname);
  const isPrescriptionPath = (url: URL) => /^\/Prescription(?:\/\d+)?$/.test(url.pathname);

  if (options.data?.patients) {
    state.patients = structuredClone(options.data.patients);
  }
  if (options.data?.medications) {
    state.medications = structuredClone(options.data.medications);
  }
  if (options.data?.prescriptions) {
    state.prescriptions = structuredClone(options.data.prescriptions);
  }

  await page.route(isRootPath, async (route) => {
    if (route.request().resourceType() === "document") {
      await route.continue();
      return;
    }

    if (options.root?.status && options.root.status !== 200) {
      await fulfillJson(route, options.root.body ?? { detail: "Backend unavailable" }, options.root.status, options.root.delayMs);
      return;
    }

    await fulfillJson(route, options.root?.body ?? apiRootPayload, options.root?.status ?? 200, options.root?.delayMs ?? 0);
  });

  await page.route(isPatientPath, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const id = url.pathname.match(/\/Patient\/(\d+)$/)?.[1];

    if (options.patients?.status && options.patients.status !== 200) {
      await fulfillJson(route, options.patients.body ?? { detail: "Patient error" }, options.patients.status, options.patients.delayMs);
      return;
    }

    if (id) {
      const patient = state.patients.find((item) => item.id === Number(id));
      await fulfillJson(
        route,
        patient ?? { detail: "Not found." },
        patient ? 200 : 404,
        options.patients?.delayMs ?? 0,
      );
      return;
    }

    const filtered = filterPatients(state.patients, {
      last_name: url.searchParams.get("last_name"),
      first_name: url.searchParams.get("first_name"),
      birth_date: url.searchParams.get("birth_date"),
    });
    await fulfillJson(route, options.patients?.body ?? filtered, options.patients?.status ?? 200, options.patients?.delayMs ?? 0);
  });

  await page.route(isMedicationPath, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const id = url.pathname.match(/\/Medication\/(\d+)$/)?.[1];

    if (options.medications?.status && options.medications.status !== 200) {
      await fulfillJson(route, options.medications.body ?? { detail: "Medication error" }, options.medications.status, options.medications.delayMs);
      return;
    }

    if (id) {
      const medication = state.medications.find((item) => item.id === Number(id));
      await fulfillJson(
        route,
        medication ?? { detail: "Not found." },
        medication ? 200 : 404,
        options.medications?.delayMs ?? 0,
      );
      return;
    }

    const filtered = filterMedications(state.medications, {
      code: url.searchParams.get("code"),
      label: url.searchParams.get("label"),
      status: url.searchParams.get("status"),
    });
    await fulfillJson(route, options.medications?.body ?? filtered, options.medications?.status ?? 200, options.medications?.delayMs ?? 0);
  });

  await page.route(isPrescriptionPath, async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (request.method() === "POST") {
      const override = options.createPrescription;
      const payload = JSON.parse(request.postData() ?? "{}") as Partial<CreatePrescriptionPayload>;

      if (override?.mode === "error" || (override?.status && override.status >= 500)) {
        await fulfillJson(route, override.body ?? { detail: "Server error" }, override.status ?? 500, override.delayMs);
        return;
      }

      if (override?.mode === "validation") {
        await fulfillJson(
          route,
          override.body ?? { end_date: ["end_date must be greater than or equal to start_date"] },
          override.status ?? 400,
          override.delayMs,
        );
        return;
      }

      const errors = validatePrescriptionPayload(payload, state.patients, state.medications);
      if (Object.keys(errors).length > 0) {
        await fulfillJson(route, errors, 400, override?.delayMs ?? 0);
        return;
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
      await fulfillJson(route, override?.body ?? created, override?.status ?? 201, override?.delayMs ?? 0);
      return;
    }

    if (options.prescriptions?.status && options.prescriptions.status !== 200) {
      await fulfillJson(route, options.prescriptions.body ?? { detail: "Prescription error" }, options.prescriptions.status, options.prescriptions.delayMs);
      return;
    }

    const filtered = filterPrescriptions(state.prescriptions, readPrescriptionFilters(url));
    await fulfillJson(
      route,
      options.prescriptions?.body ?? filtered,
      options.prescriptions?.status ?? 200,
      options.prescriptions?.delayMs ?? 0,
    );
  });
}
