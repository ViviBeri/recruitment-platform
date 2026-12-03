import { expect, test } from "@playwright/test";

test("anonymous candidate is redirected from the protected profile to sign-in", async ({ page }) => {
  await page.goto("/#/account/profile");
  await expect(page).toHaveURL(/#\/sign-in\?next=/);
  await expect(page.getByRole("heading", { name: "Your next opportunity starts here" })).toBeVisible();
  await expect(page.getByLabel("Email address *")).toBeVisible();
});

test("invalid credentials show a generic message without exposing the provider error", async ({ page }) => {
  await page.route(/\/auth\/v1\/token\?grant_type=password/, async (route) => {
    await route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({ code: "invalid_credentials", message: "Invalid login credentials" }),
    });
  });

  await page.goto("/#candidate-access");
  await page.getByLabel("Email address *").fill("candidate@example.test");
  await page.getByLabel("Password *").fill("incorrect-password");
  await page.locator(".auth-form button[type=submit]").click();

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
  await page.getByRole("group", { name: "Account access mode" }).getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("Full name *").fill("Candidate Test");
  await page.getByLabel("Email address *").fill("candidate@example.test");
  await page.locator(".auth-form input[type=password]").nth(0).fill("short-pass");
  await page.locator(".auth-form input[type=password]").nth(1).fill("short-pass");
  await page.locator(".auth-form button[type=submit]").click();

  await expect(page.getByText("Use at least 12 characters for this preview.")).toBeVisible();
  expect(authRequests).toBe(0);
});

test("authenticated candidate can open the RLS-backed profile and sign out", async ({ page }) => {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({
    sub: "candidate-a",
    role: "authenticated",
    aud: "authenticated",
    exp: now + 3600,
    iat: now,
  })).toString("base64url");
  const accessToken = `eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.${payload}.signature`;

  await page.route(/\/auth\/v1\/token\?grant_type=password/, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: accessToken,
        token_type: "bearer",
        expires_in: 3600,
        refresh_token: "test-refresh-token",
        user: {
          id: "candidate-a",
          aud: "authenticated",
          role: "authenticated",
          email: "candidate-a@example.test",
          email_confirmed_at: new Date().toISOString(),
          app_metadata: { provider: "email", providers: ["email"] },
          user_metadata: { full_name: "Candidate A", role: "candidate" },
          identities: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      }),
    });
  });
  await page.route("**/rest/v1/profiles**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ id: "candidate-a", full_name: "Candidate A", phone: null }),
    });
  });
  await page.route("**/auth/v1/logout**", async (route) => {
    await route.fulfill({ status: 204, body: "" });
  });

  await page.goto("/#candidate-access");
  await page.getByLabel("Email address *").fill("candidate-a@example.test");
  await page.getByLabel("Password *").fill("correct-test-password");
  await page.locator(".auth-form button[type=submit]").click();

  await expect(page).toHaveURL(/#\/account\/profile$/);
  await expect(page.getByRole("heading", { name: "My profile" })).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Candidate A");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/#\/sign-in\?next=/);
  await expect(page.getByRole("heading", { name: "Your next opportunity starts here" })).toBeVisible();
});
