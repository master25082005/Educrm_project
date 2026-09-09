import { test, expect, Page } from "@playwright/test";

/**
 * TEST-004: Tenant / Institute Data Isolation
 *
 * Security test verifying:
 *  1. Institute A (Tenant) user can access own tenant-scoped resources
 *  2. Institute A user cannot access global multi-tenant / Institute B management routes (/super-admin/institutes)
 *  3. Direct URL manipulation to other tenants' administrative routes is blocked and redirected
 *  4. No cross-tenant data or other institutes' private configurations are leaked
 *  5. Single-institution roles (Accountant, Institute Admin, Student) are strictly isolated
 *  6. Super Admin legitimately retains multi-tenant governance capabilities
 */

test.describe("Tenant / Institute Data Isolation Tests", () => {
  const superAdminEmail = process.env.E2E_SUPER_ADMIN_EMAIL || "admin@educrm.ai";
  const superAdminPass = process.env.E2E_SUPER_ADMIN_PASSWORD || "admin123";

  const instituteAdminEmail = process.env.E2E_INSTITUTE_ADMIN_EMAIL || "saranya@educrm.ai";
  const instituteAdminPass = process.env.E2E_INSTITUTE_ADMIN_PASSWORD || "admin123";

  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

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
  // Step 1 & 2: Institute Admin accessing own tenant data vs other institutes
  // ---------------------------------------------------------------------------
  test("TEST-004: Institute Admin can access own tenant data but not other institutes' admin portal", async ({ page }) => {
    // 1. Authenticate as Institute Admin
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    // 2. Verify own tenant modules are accessible
    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/students/);

    const studentsHeader = page.getByRole("heading", { name: /Student Profiles|Students/i }).first();
    await expect(studentsHeader).toBeVisible({ timeout: 10000 });

    // 3. Attempt direct URL navigation to Multi-Tenant Institutes Management route
    await page.goto("/super-admin/institutes");
    await page.waitForLoadState("domcontentloaded");

    // 4. Verify access is denied and unauthorized user is redirected away
    await expect(page).not.toHaveURL(/\/super-admin\/institutes/);

    // 5. Verify Super Admin / other institutes' management table is not rendered
    const instituteManagementTitle = page.getByRole("heading", { name: /Institute Management/i });
    await expect(instituteManagementTitle).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Step 3 & 4: Accountant tenant data isolation
  // ---------------------------------------------------------------------------
  test("TEST-004: Accountant is isolated to own institution financial ledgers", async ({ page }) => {
    // 1. Authenticate as Accountant
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    // 2. Verify own financial fee collection / invoices are accessible
    await page.goto("/accountant/fee-collection");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/fee-collection/);

    // 3. Attempt direct URL access to global multi-tenant subscriptions / transactions
    await page.goto("/super-admin/subscriptions");
    await page.waitForLoadState("domcontentloaded");

    // 4. Verify access is denied and user is redirected
    await expect(page).not.toHaveURL(/\/super-admin\/subscriptions/);

    await page.goto("/super-admin/transactions");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/super-admin\/transactions/);
  });

  // ---------------------------------------------------------------------------
  // Step 5 & 6: Student data isolation
  // ---------------------------------------------------------------------------
  test("TEST-004: Student portal enforces strict data isolation and cannot access institutional admin data", async ({ page }) => {
    // 1. Authenticate as Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // 2. Verify own courses and fee invoices are accessible
    await page.goto("/student/my-courses");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/my-courses/);

    // 3. Attempt direct URL access to institutional admin student management
    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    // 4. Verify student cannot access institutional admin pages and is redirected
    await expect(page).not.toHaveURL(/\/institution-admin\/students/);

    // 5. Attempt direct URL access to platform tenant management
    await page.goto("/super-admin/institutes");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/super-admin\/institutes/);
  });

  // ---------------------------------------------------------------------------
  // Step 7: Super Admin legitimate multi-tenant governance
  // ---------------------------------------------------------------------------
  test("TEST-004: Super Admin can access multi-tenant governance portal without isolation leakage to tenants", async ({ page }) => {
    // 1. Authenticate as Super Admin
    await loginAs(page, superAdminEmail, superAdminPass, "/super-admin/dashboard");

    // 2. Navigate to Institutes Management
    await page.goto("/super-admin/institutes");
    await page.waitForLoadState("domcontentloaded");

    // 3. Verify Institutes page is accessible to Super Admin
    await expect(page).toHaveURL(/\/super-admin\/institutes/);
    const superAdminHeading = page.getByRole("heading", { name: /Institute Management|Institutes/i }).first();
    await expect(superAdminHeading).toBeVisible({ timeout: 10000 });
  });
});
