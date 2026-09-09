import { test, expect, Page } from "@playwright/test";

/**
 * TEST-003: Role-Based Access Control (RBAC) — Unauthorized Route Access
 *
 * Security test verifying:
 *  1. Institute Admin cannot access Super Admin protected dashboard via direct URL manipulation
 *  2. Accountant cannot access Super Admin protected dashboard via direct URL manipulation
 *  3. Branch Manager cannot access Super Admin protected dashboard via direct URL manipulation
 *  4. Super Admin protected data/UI elements are never rendered to unauthorized roles
 *  5. Legitimate Super Admin can access the Super Admin dashboard without regressions
 */

test.describe("Role-Based Access Control (RBAC) Tests", () => {
  const superAdminEmail = process.env.E2E_SUPER_ADMIN_EMAIL || "admin@educrm.ai";
  const superAdminPass = process.env.E2E_SUPER_ADMIN_PASSWORD || "admin123";

  const instituteAdminEmail = process.env.E2E_INSTITUTE_ADMIN_EMAIL || "saranya@educrm.ai";
  const instituteAdminPass = process.env.E2E_INSTITUTE_ADMIN_PASSWORD || "admin123";

  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const branchManagerEmail = process.env.E2E_BRANCH_MANAGER_EMAIL || "janani@educrm.ai";
  const branchManagerPass = process.env.E2E_BRANCH_MANAGER_PASSWORD || "branch123";

  async function loginAs(page: Page, email: string, pass: string, expectedInitialDashboard: string) {
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible({ timeout: 10000 });
    await emailInput.fill(email);
    await passwordInput.fill(pass);
    await submitBtn.click();

    await expect(page).toHaveURL(new RegExp(expectedInitialDashboard), { timeout: 15000 });
  }

  // ---------------------------------------------------------------------------
  // Scenario A: Institute Admin attempting Super Admin route
  // ---------------------------------------------------------------------------
  test("TEST-003: Institute Admin cannot access Super Admin dashboard", async ({ page }) => {
    // 1. Authenticate as Institute Admin
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    // 2. Attempt direct URL manipulation to access Super Admin route
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify access is denied and unauthorized user is redirected
    await expect(page).not.toHaveURL(/\/super-admin\/dashboard/);

    // 4. Verify no Super Admin protected data or headings are rendered
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i });
    await expect(superAdminHeading).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Scenario B: Accountant attempting Super Admin route
  // ---------------------------------------------------------------------------
  test("TEST-003: Accountant cannot access Super Admin dashboard", async ({ page }) => {
    // 1. Authenticate as Accountant
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    // 2. Attempt direct URL manipulation to access Super Admin route
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify access is denied and unauthorized user is redirected
    await expect(page).not.toHaveURL(/\/super-admin\/dashboard/);

    // 4. Verify no Super Admin protected data or headings are rendered
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i });
    await expect(superAdminHeading).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Scenario C: Branch Manager attempting Super Admin route
  // ---------------------------------------------------------------------------
  test("TEST-003: Branch Manager cannot access Super Admin dashboard", async ({ page }) => {
    // 1. Authenticate as Branch Manager
    await loginAs(page, branchManagerEmail, branchManagerPass, "/branch-manager/dashboard");

    // 2. Attempt direct URL manipulation to access Super Admin route
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify access is denied and unauthorized user is redirected
    await expect(page).not.toHaveURL(/\/super-admin\/dashboard/);

    // 4. Verify no Super Admin protected data or headings are rendered
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i });
    await expect(superAdminHeading).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Scenario D: Authorized Super Admin can access Super Admin dashboard
  // ---------------------------------------------------------------------------
  test("TEST-003: Super Admin can access Super Admin dashboard", async ({ page }) => {
    // 1. Authenticate as Super Admin
    await loginAs(page, superAdminEmail, superAdminPass, "/super-admin/dashboard");

    // 2. Verify Super Admin dashboard is accessible and rendered
    await expect(page).toHaveURL(/\/super-admin\/dashboard/);
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i }).first();
    await expect(superAdminHeading).toBeVisible({ timeout: 10000 });
  });
});
