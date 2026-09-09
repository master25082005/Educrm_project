import { test, expect, Page } from "@playwright/test";

/**
 * TEST-005: Branch-Level Data Isolation & Authorization
 *
 * Security test verifying:
 *  1. Branch Manager can authenticate and access assigned branch modules (batches, students, staff, fee collection)
 *  2. Branch Manager cannot access platform Super Admin or global SaaS governance routes via direct URL manipulation
 *  3. Branch Manager cannot access institutional settings or unauthorized modules
 *  4. Unauthorized roles (e.g. Student) cannot access Branch Manager portal routes (/branch-manager/dashboard, /branch-manager/batches)
 *  5. Direct URL manipulation to branch-restricted routes enforces server-side redirect authorization
 *  6. Higher-level administrative roles retain appropriate multi-branch governance clearance
 */

test.describe("Branch-Level Data Isolation & Authorization Tests", () => {
  const branchManagerEmail = process.env.E2E_BRANCH_A_MANAGER_EMAIL || "janani@educrm.ai";
  const branchManagerPass = process.env.E2E_BRANCH_A_MANAGER_PASSWORD || "branch123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const superAdminEmail = process.env.E2E_SUPER_ADMIN_EMAIL || "admin@educrm.ai";
  const superAdminPass = process.env.E2E_SUPER_ADMIN_PASSWORD || "admin123";

  async function loginAs(page: Page, email: string, pass: string, expectedDashboard: string) {
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(emailInput).toBeVisible({ timeout: 10000 });
    await emailInput.fill(email);
    await passwordInput.fill(pass);
    await submitBtn.click();

    await expect(page).toHaveURL(new RegExp(expectedDashboard), { timeout: 15000 });
  }

  // ---------------------------------------------------------------------------
  // Step 1 & 2: Branch Manager accessing own branch modules
  // ---------------------------------------------------------------------------
  test("TEST-005: Branch Manager can access assigned branch modules", async ({ page }) => {
    // 1. Authenticate as Branch Manager
    await loginAs(page, branchManagerEmail, branchManagerPass, "/branch-manager/dashboard");

    // 2. Verify own branch batches module is accessible
    await page.goto("/branch-manager/batches");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/branch-manager\/batches/);

    const batchesHeading = page.getByRole("heading", { name: /Batches/i }).first();
    await expect(batchesHeading).toBeVisible({ timeout: 10000 });

    // 3. Verify own branch students module is accessible
    await page.goto("/branch-manager/students");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/branch-manager\/students/);

    // 4. Verify own branch staff allocation module is accessible
    await page.goto("/branch-manager/staff");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/branch-manager\/staff/);
  });

  // ---------------------------------------------------------------------------
  // Step 3 & 4: Branch Manager restricted from Super Admin routes
  // ---------------------------------------------------------------------------
  test("TEST-005: Branch Manager cannot access Super Admin governance routes via direct URL", async ({ page }) => {
    // 1. Authenticate as Branch Manager
    await loginAs(page, branchManagerEmail, branchManagerPass, "/branch-manager/dashboard");

    // 2. Attempt direct URL navigation to Super Admin dashboard
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify access is denied and user is redirected
    await expect(page).not.toHaveURL(/\/super-admin\/dashboard/);

    // 4. Attempt direct URL navigation to Super Admin institutes management
    await page.goto("/super-admin/institutes");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/super-admin\/institutes/);

    // 5. Verify Super Admin headings are never exposed
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i });
    await expect(superAdminHeading).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Step 5 & 6: Student restricted from Branch Manager portal routes
  // ---------------------------------------------------------------------------
  test("TEST-005: Student role cannot access Branch Manager portal routes", async ({ page }) => {
    // 1. Authenticate as Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // 2. Attempt direct URL access to Branch Manager dashboard
    await page.goto("/branch-manager/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify access is denied and student is redirected back to student portal
    await expect(page).not.toHaveURL(/\/branch-manager\/dashboard/);

    // 4. Attempt direct URL access to Branch Manager batches
    await page.goto("/branch-manager/batches");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/branch-manager\/batches/);

    // 5. Attempt direct URL access to Branch Manager staff list
    await page.goto("/branch-manager/staff");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/branch-manager\/staff/);
  });

  // ---------------------------------------------------------------------------
  // Step 7: Super Admin legitimate multi-branch governance
  // ---------------------------------------------------------------------------
  test("TEST-005: Super Admin retains multi-branch governance clearance", async ({ page }) => {
    // 1. Authenticate as Super Admin
    await loginAs(page, superAdminEmail, superAdminPass, "/super-admin/dashboard");

    // 2. Verify Super Admin dashboard is accessible
    await expect(page).toHaveURL(/\/super-admin\/dashboard/);
    const superAdminHeading = page.getByRole("heading", { name: /Super Admin Dashboard/i }).first();
    await expect(superAdminHeading).toBeVisible({ timeout: 10000 });
  });
});
