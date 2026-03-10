import type { ApiValidationErrors } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path: string) {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${API_BASE_URL}${path}`;
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status, data);
  }

  return data as T;
}

export function buildQueryString(entries: Iterable<[string, string | undefined]>) {
  const searchParams = new URLSearchParams();

  Array.from(entries).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function isValidationErrorPayload(data: unknown): data is ApiValidationErrors {
  if (!data || typeof data !== "object") {
    return false;
  }

  return Object.values(data as Record<string, unknown>).every(
    (value) => Array.isArray(value) && value.every((item) => typeof item === "string"),
  );
}
