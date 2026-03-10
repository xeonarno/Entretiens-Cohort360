import { expect, test } from "@playwright/test";

import { prescriptions } from "../../test-support/mock-data";
import { mockApi } from "./support/mockApi";
import { expectNoRelationSelects, selectAsyncOption } from "./support/ui";

test("renders the initial prescriptions table", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await expect(page.getByRole("heading", { name: "Result set" })).toBeVisible();
  await expect(page.getByText("10 Mar 2026")).toBeVisible();
  await expect(page.getByRole("button", { name: "Andre Antoine" }).first()).toBeVisible();
});

test("shows a loading state for prescriptions", async ({ page }) => {
  await mockApi(page, { prescriptions: { delayMs: 700 } });
  await page.goto("/prescriptions");

  await expect(page.getByText("Loading prescriptions")).toBeVisible();
});

test("shows a backend error on prescriptions", async ({ page }) => {
  await mockApi(page, { prescriptions: { status: 500 } });
  await page.goto("/prescriptions");

  await expect(page.getByText("Prescription query failed")).toBeVisible();
});

test("shows an empty state when no prescriptions exist", async ({ page }) => {
  await mockApi(page, { data: { prescriptions: [] } });
  await page.goto("/prescriptions");

  await expect(page.getByText("No prescriptions match the current query")).toBeVisible();
});

test("filters prescriptions by status select", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByLabel("Status").selectOption("suppr");
  await expect(page.getByRole("button", { name: /Status: Removed/i })).toBeVisible();
  await expect(page.getByText("Legacy record")).toBeVisible();
});

test("filters prescriptions by patient async picker", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await selectAsyncOption(page, "Patient", "andre", /Andre Antoine/i);
  await expect(page.getByRole("button", { name: /Patient: Andre Antoine/i })).toBeVisible();
  await expect(page.getByText("2 prescription(s) returned by the API")).toBeVisible();
});

test("filters prescriptions by medication async picker", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await selectAsyncOption(page, "Medication", "MED100", /Loratadine 10 mg/i);
  await expect(page.getByRole("button", { name: /Medication: Loratadine 10 mg/i })).toBeVisible();
  await expect(page.getByText("1 prescription(s) returned by the API")).toBeVisible();
});

test("filters prescriptions by start date lower bound", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByLabel("Start date from").fill("2026-04-01");
  await expect(page.getByText("1 prescription(s) returned by the API")).toBeVisible();
  await expect(page.getByText("Martin Lucie")).toBeVisible();
});

test("filters prescriptions by end date upper bound", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByLabel("End date to").fill("2026-03-10");
  await expect(page.getByText("2 prescription(s) returned by the API")).toBeVisible();
  await expect(page.getByText("Completed")).toBeVisible();
  await expect(page.getByText("Legacy record")).toBeVisible();
});

test("clears active filters", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions?status=valide");

  await expect(page.getByRole("button", { name: /Status: Valid/i })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("button", { name: /Status: Valid/i })).toHaveCount(0);
  await expect(page.getByText(`${prescriptions.length} prescription(s) returned by the API`)).toBeVisible();
});

test("toggles the patient filter from a table cell", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByRole("button", { name: "Martin Lucie" }).click();
  await expect(page.getByRole("button", { name: /Patient: Martin Lucie/i })).toBeVisible();
});

test("toggles the medication filter from a table cell", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByRole("button", { name: /MED300 Ibuprofen 200 mg/i }).click();
  await expect(page.getByRole("button", { name: /Medication: Ibuprofen 200 mg/i })).toBeVisible();
});

test("toggles the status filter from a table cell and removes the chip", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await page.getByRole("button", { name: "Pending" }).click();
  const chip = page.getByRole("button", { name: /Status: Pending/i });
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(chip).toHaveCount(0);
});

test("keeps relation inputs asynchronous rather than preloaded selects", async ({ page }) => {
  await mockApi(page);
  await page.goto("/prescriptions");

  await expectNoRelationSelects(page);
});
