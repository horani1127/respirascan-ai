import { expect, test } from "@playwright/test";

test("new assessment wizard renders the core flow", async ({ page }) => {
  await page.goto("/assessments/new");
  await expect(page.getByText("Use this as triage support, not a diagnosis.")).toBeVisible();
  await page.getByRole("button", { name: /i understand and want to continue/i }).click();
  await expect(page.getByRole("heading", { name: "Patient context and chest X-ray input" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Respiratory audio" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Clinical note, symptoms, and red flags" })).toBeVisible();
});
