import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

type QueryScope = Page | Locator;

export async function selectAsyncOption(
  scope: QueryScope,
  label: string,
  query: string,
  optionPattern: RegExp,
) {
  await scope.getByLabel(label).fill(query);
  await scope.locator(".picker__panel .picker__option").filter({ hasText: optionPattern }).first().click();
}

export async function expectNoRelationSelects(scope: QueryScope) {
  await expect(scope.getByLabel("Patient")).toHaveAttribute(
    "placeholder",
    "Search by last name or first name",
  );
  await expect(scope.getByLabel("Medication")).toHaveAttribute(
    "placeholder",
    "Search by code or label",
  );
}
