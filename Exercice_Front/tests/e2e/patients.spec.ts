import { expect, test } from "@playwright/test";

import { mockApi } from "./support/mockApi";

test("shows the patients empty pre-search state", async ({ page }) => {
  await mockApi(page);
  await page.goto("/patients");

  await expect(page.getByText("Start with a focused search")).toBeVisible();
});

test("shows a loading state for patient search", async ({ page }) => {
  await mockApi(page, { patients: { delayMs: 700 } });
  await page.goto("/patients");

  await page.getByLabel("Patient search").fill("an");
  await expect(page.getByText("Searching patients")).toBeVisible();
});

test("searches patients by text", async ({ page }) => {
  await mockApi(page);
  await page.goto("/patients");

  await page.getByLabel("Patient search").fill("an");
  await expect(page.getByText("2 result(s)")).toBeVisible();
  await expect(page.getByText("Andre")).toBeVisible();
  await expect(page.getByText("Durand")).toBeVisible();
});

test("searches patients by birth date", async ({ page }) => {
  await mockApi(page);
  await page.goto("/patients");

  await page.getByLabel("Birth date").fill("1992-11-03");
  await expect(page.getByText("1 result(s)")).toBeVisible();
  await expect(page.getByText("Martin")).toBeVisible();
});

test("shows an empty result when no patient matches", async ({ page }) => {
  await mockApi(page);
  await page.goto("/patients");

  await page.getByLabel("Patient search").fill("zz");
  await expect(page.getByText("No patient found")).toBeVisible();
});

test("shows a backend error on patient search", async ({ page }) => {
  await mockApi(page, { patients: { status: 500 } });
  await page.goto("/patients");

  await page.getByLabel("Patient search").fill("an");
  await expect(page.getByText("Patient search failed")).toBeVisible();
});
