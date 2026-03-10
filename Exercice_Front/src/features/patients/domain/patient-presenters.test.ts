import { describe, expect, it } from "vitest";

import { formatPatientBirthDate, formatPatientName, toPatientOption } from "./patient-presenters";

describe("patient presenters", () => {
  it("formats patient names", () => {
    expect(formatPatientName({ last_name: "Andre", first_name: "Antoine" })).toBe(
      "Andre Antoine",
    );
  });

  it("formats birth dates with a readable fallback", () => {
    expect(formatPatientBirthDate({ birth_date: "1980-02-14" })).toBe("14 Feb 1980");
    expect(formatPatientBirthDate({ birth_date: null })).toBe("No birth date");
  });

  it("builds picker options", () => {
    expect(
      toPatientOption({
        id: 1,
        last_name: "Andre",
        first_name: "Antoine",
        birth_date: "1980-02-14",
      }),
    ).toEqual({
      id: 1,
      label: "Andre Antoine",
      description: "14 Feb 1980",
    });
  });
});
