import { expect, test } from "@playwright/test";

test("walks the local control plane smoke path", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Welcome to Landscape" }),
  ).toBeVisible();
  await expect(page.getByLabel("Landscape API URL")).toHaveValue(
    "http://localhost:8000",
  );

  await page.evaluate(() => {
    window.localStorage.setItem(
      "landscape.auth",
      JSON.stringify({
        accessToken: "playwright-token",
        apiOrigin: "http://localhost:8000",
        expiresAt: Date.now() + 60_000,
        refreshToken: "playwright-refresh",
        scope: "frontend",
      }),
    );
  });
  await page.reload();

  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.getByRole("link", { name: "Start ingestion" }).click();
  await expect(page).toHaveURL(/\/ingest\?intent=upload$/);
  await expect(page.getByTestId("upload-panel")).toHaveAttribute(
    "data-focused",
    "true",
  );

  await page.getByRole("link", { name: "Graph" }).click();
  await expect(
    page.getByRole("heading", { name: "Memory Graph" }),
  ).toBeVisible();
  await expect(page.getByLabel("Include historical facts")).not.toBeChecked();

  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByText("CORS: configurable")).toBeVisible();
  await expect(page.getByText("OAuth session: connected")).toBeVisible();
});
