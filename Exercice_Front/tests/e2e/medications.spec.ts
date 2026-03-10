import { expect, test } from "@playwright/test";

import { mockApi } from "./support/mockApi";

test("shows the medications empty pre-search state", async ({ page }) => {
  await mockApi(page);
  await page.goto("/medications");

  await expect(page.getByText("Search before loading")).toBeVisible();
});

test("shows a loading state for medication search", async ({ page }) => {
  await mockApi(page, { medications: { delayMs: 700 } });
  await page.goto("/medications");

  await page.getByLabel("Medication search").fill("MED");
  await expect(page.getByText("Searching medications")).toBeVisible();
});

test("searches medications by text", async ({ page }) => {
  await mockApi(page);
  await page.goto("/medications");

  await page.getByLabel("Medication search").fill("MED");
  await expect(page.getByText("3 result(s)")).toBeVisible();
  await expect(page.getByText("Loratadine 10 mg")).toBeVisible();
});

test("filters medications by status", async ({ page }) => {
  await mockApi(page);
  await page.goto("/medications");

  await page.getByLabel("Status").selectOption("suppr");
  await expect(page.getByText("1 result(s)")).toBeVisible();
  await expect(page.getByText("Ibuprofen 200 mg")).toBeVisible();
});

test("combines medication search and status", async ({ page }) => {
  await mockApi(page);
  await page.goto("/medications");

  await page.getByLabel("Medication search").fill("MED2");
  await page.getByLabel("Status").selectOption("actif");
  await expect(page.getByText("1 result(s)")).toBeVisible();
  await expect(page.getByText("Paracetamol 500 mg")).toBeVisible();
});

test("shows a backend error on medication search", async ({ page }) => {
  await mockApi(page, { medications: { status: 500 } });
  await page.goto("/medications");

  await page.getByLabel("Medication search").fill("MED");
  await expect(page.getByText("Medication search failed")).toBeVisible();
});
