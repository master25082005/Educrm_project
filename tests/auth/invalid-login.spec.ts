import { test, expect } from "@playwright/test";

/**
 * TEST-002: Invalid credentials should not authenticate the user
 *
 * End-to-end negative authentication test verifying:
 *  1. Login UI accessibility and element visibility
 *  2. Authentication rejection for invalid credentials
 *  3. Visible error feedback and UI responsiveness
 *  4. Absence of session creation and enforcement of protected route redirection
 *  5. Stability and recovery on repeated invalid authentication attempts
 */

test.describe("Invalid Authentication Tests", () => {
  const testEmail = process.env.E2E_TEST_EMAIL || "admin@educrm.ai";
  const invalidPassword = process.env.E2E_INVALID_PASSWORD || "InvalidPass_98765!";
  const nonExistentEmail = "unregistered_test_account_99@educrm.ai";
  const protectedDashboard = "/super-admin/dashboard";

  test("TEST-002: Invalid credentials should not authenticate the user", async ({ page }) => {
    // -------------------------------------------------------------------------
    // Step 1 — Open Login Page & Verify UI Elements
    // -------------------------------------------------------------------------
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const submitButton = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible({ timeout: 10000 });
    await expect(passwordInput).toBeVisible({ timeout: 10000 });
    await expect(submitButton).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Welcome to/i)).toBeVisible();

    // -------------------------------------------------------------------------
    // Step 2 — Enter Invalid Credentials & Submit Form
    // -------------------------------------------------------------------------
    await emailInput.fill(testEmail);
    await passwordInput.fill(invalidPassword);

    await submitButton.click();

    // -------------------------------------------------------------------------
    // Step 3 — Verify Authentication Failure & Error Feedback
    // -------------------------------------------------------------------------
    // 1. User remains on /login
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });

    // 2. An appropriate authentication error is visible
    const errorAlert = page.locator("div.border-rose-500\\/20, div[class*='border-rose'], p.text-rose-400");
    await expect(errorAlert.first()).toBeVisible({ timeout: 10000 });
    await expect(errorAlert.first()).toContainText(/invalid|credentials|failed|denied|error/i);

    // 3. Submit button recovers from loading state and is interactive again
    await expect(submitButton).toBeEnabled({ timeout: 5000 });

    // 4. Core dashboard elements must NOT be visible
    const dashboardHeader = page.getByRole("heading", { name: /Super Admin Dashboard/i });
    await expect(dashboardHeader).not.toBeVisible();

    // -------------------------------------------------------------------------
    // Step 4 — Verify No Authenticated Session Created
    // -------------------------------------------------------------------------
    // 1. Reload the page
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    // 2. User should still be on login page, unauthenticated
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expect(emailInput).toBeVisible({ timeout: 10000 });

    // 3. Attempt direct navigation to protected dashboard route
    await page.goto(protectedDashboard);
    await page.waitForLoadState("domcontentloaded");

    // 4. Access must be denied and unauthenticated user redirected back to /login
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expect(emailInput).toBeVisible({ timeout: 10000 });

    // -------------------------------------------------------------------------
    // Step 5 — Verify Repeated Failure Stability
    // -------------------------------------------------------------------------
    // Attempt second invalid login with non-existent email
    await emailInput.fill(nonExistentEmail);
    await passwordInput.fill(invalidPassword);
    await submitButton.click();

    // Verify application remains stable and re-renders error feedback
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expect(errorAlert.first()).toBeVisible({ timeout: 10000 });
    await expect(submitButton).toBeEnabled({ timeout: 5000 });
    await expect(dashboardHeader).not.toBeVisible();
  });
});
