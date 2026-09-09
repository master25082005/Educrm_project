import { test, expect } from "@playwright/test";

/**
 * TEST-001: Valid user login should redirect to the correct dashboard
 *
 * End-to-end authentication test verifying:
 *  1. Login UI accessibility and element visibility
 *  2. Form submission with valid credentials
 *  3. Successful authentication and role-based redirect
 *  4. Session persistence across browser reloads
 *  5. Protected route accessibility for authenticated sessions
 *  6. Session termination on logout and subsequent protected route denial
 */

test.describe("Authentication Tests", () => {
  const testEmail = process.env.E2E_TEST_EMAIL || "admin@educrm.ai";
  const testPassword = process.env.E2E_TEST_PASSWORD || "admin123";
  const expectedDashboard = process.env.E2E_EXPECTED_DASHBOARD || "/super-admin/dashboard";

  test("TEST-001: Valid user login should redirect to the correct dashboard", async ({ page }) => {
    // -------------------------------------------------------------------------
    // Step 1 — Open Login Page & Verify UI Elements
    // -------------------------------------------------------------------------
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    // Assert Login UI elements are visible and interactive
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const submitButton = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible({ timeout: 10000 });
    await expect(passwordInput).toBeVisible({ timeout: 10000 });
    await expect(submitButton).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Welcome to/i)).toBeVisible();

    // -------------------------------------------------------------------------
    // Step 2 — Enter Valid Credentials
    // -------------------------------------------------------------------------
    await emailInput.fill(testEmail);
    await passwordInput.fill(testPassword);

    // -------------------------------------------------------------------------
    // Step 3 — Submit Login & Await Auth Process
    // -------------------------------------------------------------------------
    await submitButton.click();

    // -------------------------------------------------------------------------
    // Step 4 — Verify Successful Authentication & Dashboard Redirection
    // -------------------------------------------------------------------------
    await expect(page).toHaveURL(new RegExp(expectedDashboard), { timeout: 15000 });

    // Assert core dashboard elements are visible (Sidebar, Navigation, Header)
    const sidebarOrNav = page.locator("aside, nav, header");
    await expect(sidebarOrNav.first()).toBeVisible({ timeout: 10000 });

    // -------------------------------------------------------------------------
    // Step 5 — Verify Session Persistence on Page Reload
    // -------------------------------------------------------------------------
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    await expect(page).toHaveURL(new RegExp(expectedDashboard), { timeout: 15000 });
    await expect(sidebarOrNav.first()).toBeVisible({ timeout: 10000 });

    // -------------------------------------------------------------------------
    // Step 6 — Verify Protected Route Access
    // -------------------------------------------------------------------------
    await page.goto(expectedDashboard);
    await page.waitForLoadState("domcontentloaded");

    await expect(page).toHaveURL(new RegExp(expectedDashboard), { timeout: 10000 });
    await expect(sidebarOrNav.first()).toBeVisible({ timeout: 10000 });

    // -------------------------------------------------------------------------
    // Step 7 — Verify Logout & Access Revocation
    // -------------------------------------------------------------------------
    // 1. Check for a direct logout button in top navigation
    const directLogoutBtn = page.getByRole("button", { name: /^Logout$/i });
    if (await directLogoutBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await directLogoutBtn.click();
    } else {
      // 2. Open User Profile dropdown menu via test ID or header profile button
      const userProfileTrigger = page.locator('[data-testid="user-profile-menu-button"]')
        .or(page.locator("header button:has(img)"));
      
      await expect(userProfileTrigger.first()).toBeVisible({ timeout: 5000 });
      await userProfileTrigger.first().click();

      // 3. Click Logout from the opened dropdown
      const logoutBtn = page.locator('[data-testid="logout-button"]')
        .or(page.getByRole("button", { name: /Logout/i }));
      
      await expect(logoutBtn.first()).toBeVisible({ timeout: 5000 });
      await logoutBtn.first().click();
    }

    // Verify session terminated and redirected to login page
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expect(emailInput).toBeVisible({ timeout: 10000 });

    // Verify protected dashboard route is inaccessible after logout
    await page.goto(expectedDashboard);
    await page.waitForLoadState("domcontentloaded");

    // Unauthenticated user must be redirected to /login
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });
});
