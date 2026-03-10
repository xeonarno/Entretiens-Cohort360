import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiFetch, buildQueryString, isValidationErrorPayload } from "./client";

describe("api client helpers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds query strings from defined values only", () => {
    expect(
      buildQueryString([
        ["patient", "1"],
        ["status", ""],
        ["medication", undefined],
      ]),
    ).toBe("?patient=1");
  });

  it("returns parsed json payloads on success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(apiFetch<{ ok: boolean }>("/health")).resolves.toEqual({ ok: true });
  });

  it("returns parsed text payloads on success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("plain", {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      }),
    );

    await expect(apiFetch<string>("/health")).resolves.toBe("plain");
  });

  it("throws an ApiError with parsed error data", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ detail: "bad request" }), {
        status: 400,
        statusText: "Bad Request",
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(apiFetch("/Prescription")).rejects.toEqual(
      expect.objectContaining<ApiError>({
        name: "ApiError",
        message: "Bad Request",
        status: 400,
        data: { detail: "bad request" },
      }),
    );
  });

  it("recognizes validation error payloads", () => {
    expect(isValidationErrorPayload({ patient_id: ["required"] })).toBe(true);
    expect(isValidationErrorPayload({ patient_id: "required" })).toBe(false);
    expect(isValidationErrorPayload(null)).toBe(false);
  });
});
