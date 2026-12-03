import { expect, test } from "@playwright/test";

test("anonymous candidate is redirected from the protected profile to sign-in", async ({ page }) => {
  await page.goto("/#/account/profile");
  await expect(page).toHaveURL(/#\/sign-in\?next=/);
  await expect(page.getByRole("heading", { name: "Candidate account access" })).toBeVisible();
  await expect(page.getByLabel("Email address *")).toBeVisible();
});

test("invalid credentials show a generic message without exposing the provider error", async ({ page }) => {
  await page.route("**/auth/v1/token?grant_type=password**", async (route) => {
    await route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ code: "invalid_credentials", message: "Invalid login credentials" }),
    });
  });

  await page.goto("/#candidate-access");
  await page.getByLabel("Email address *").fill("candidate@example.test");
  await page.getByLabel("Password *").fill("incorrect-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Unable to complete authentication. Check your details and try again.",
  );
  await expect(page.getByText("Invalid login credentials")).toHaveCount(0);
});

test("registration rejects passwords shorter than 12 characters before network access", async ({ page }) => {
  let authRequests = 0;
  await page.route("**/auth/v1/**", async (route) => {
    authRequests += 1;
    await route.fulfill({ status: 500, body: "{}" });
  });

  await page.goto("/#candidate-access");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Full name *").fill("Candidate Test");
  await page.getByLabel("Email address *").fill("candidate@example.test");
  await page.getByLabel("Password *").fill("short-pass");
  await page.getByLabel("Confirm password *").fill("short-pass");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByText("Use at least 12 characters for this preview.")).toBeVisible();
  expect(authRequests).toBe(0);
});
