import { expect, test } from "@playwright/test";

import { mockApi } from "./support/mockApi";
import { selectAsyncOption } from "./support/ui";

async function openDrawer(page: import("@playwright/test").Page) {
  await page.goto("/prescriptions");
  await page.getByRole("button", { name: "New prescription" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

test("opens the prescription drawer", async ({ page }) => {
  await mockApi(page);
  await openDrawer(page);
});

test("closes the prescription drawer with cancel", async ({ page }) => {
  await mockApi(page);
  const dialog = await openDrawer(page);

  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("shows human-readable status labels in the drawer", async ({ page }) => {
  await mockApi(page);
  const dialog = await openDrawer(page);

  await expect(dialog.getByLabel("Status")).toContainText("Valid");
  await expect(dialog.getByLabel("Status")).toContainText("Pending");
  await expect(dialog.getByLabel("Status")).toContainText("Removed");
});

test("searches patients asynchronously inside the drawer", async ({ page }) => {
  await mockApi(page);
  const dialog = await openDrawer(page);

  await dialog.getByLabel("Patient").fill("an");
  await expect(dialog.locator(".picker__panel .picker__option").filter({ hasText: /Andre Antoine/i })).toBeVisible();
});

test("searches medications asynchronously inside the drawer", async ({ page }) => {
  await mockApi(page);
  const dialog = await openDrawer(page);

  await dialog.getByLabel("Medication").fill("MED1");
  await expect(dialog.locator(".picker__panel .picker__option").filter({ hasText: /Loratadine 10 mg/i })).toBeVisible();
});

test("creates a prescription and refreshes the table", async ({ page }) => {
  await mockApi(page);
  const dialog = await openDrawer(page);

  await selectAsyncOption(dialog, "Patient", "andre", /Andre Antoine/i);
  await selectAsyncOption(dialog, "Medication", "MED1", /Loratadine 10 mg/i);
  await dialog.getByLabel("Start date").fill("2026-06-01");
  await dialog.getByLabel("End date").fill("2026-06-08");
  await dialog.getByLabel("Comment").fill("Created from Playwright");
  await dialog.getByRole("button", { name: "Create prescription" }).click();

  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Created from Playwright")).toBeVisible();
});

test("renders backend validation errors in the drawer", async ({ page }) => {
  await mockApi(page, { createPrescription: { mode: "validation" } });
  const dialog = await openDrawer(page);

  await selectAsyncOption(dialog, "Patient", "andre", /Andre Antoine/i);
  await selectAsyncOption(dialog, "Medication", "MED1", /Loratadine 10 mg/i);
  await dialog.getByLabel("Start date").fill("2026-06-10");
  await dialog.getByLabel("End date").fill("2026-06-01");
  await dialog.getByRole("button", { name: "Create prescription" }).click();

  await expect(
    dialog.getByText("end_date must be greater than or equal to start_date"),
  ).toBeVisible();
});

test("renders a generic server error in the drawer", async ({ page }) => {
  await mockApi(page, { createPrescription: { mode: "error" } });
  const dialog = await openDrawer(page);

  await selectAsyncOption(dialog, "Patient", "andre", /Andre Antoine/i);
  await selectAsyncOption(dialog, "Medication", "MED1", /Loratadine 10 mg/i);
  await dialog.getByLabel("Start date").fill("2026-06-01");
  await dialog.getByLabel("End date").fill("2026-06-08");
  await dialog.getByRole("button", { name: "Create prescription" }).click();

  await expect(
    dialog.getByText("The prescription could not be created. Check the backend connection."),
  ).toBeVisible();
});
