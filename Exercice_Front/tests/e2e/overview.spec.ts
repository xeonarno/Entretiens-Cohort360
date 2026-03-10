import { expect, test } from "@playwright/test";

import { mockApi } from "./support/mockApi";

test("shows the overview route cards", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Prescription workspace/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Patients" })).toBeVisible();
  await expect(page.getByText("Known backend limits")).toBeVisible();
});

test("shows a backend error on the overview page", async ({ page }) => {
  await mockApi(page, { root: { status: 500 } });
  await page.goto("/");

  await expect(page.getByText("Backend entrypoint unavailable")).toBeVisible();
});

test("navigates from overview to patients", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");

  await page.getByRole("link", { name: "Open Patients" }).click();
  await expect(page).toHaveURL(/\/patients$/);
  await expect(page.getByRole("heading", { name: "Patients" })).toBeVisible();
});

test("navigates from overview to prescriptions", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");

  await page.getByRole("link", { name: "Open Prescriptions" }).click();
  await expect(page).toHaveURL(/\/prescriptions$/);
  await expect(page.getByRole("heading", { name: "Prescriptions" })).toBeVisible();
});
