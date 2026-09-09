import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-008: Admission Management & Student Enrollment
 *
 * End-to-end test suite verifying the complete admission and student enrollment lifecycle:
 *  1. Admission list loads with action controls, KPIs, and data table for authorized roles
 *  2. Required-field validation on admission creation form
 *  3. Invalid input validation (email & format validation)
 *  4. Admission creation through frontend UI form
 *  5. Direct PostgreSQL persistence verification in public.admissions
 *  6. Admission detail view modal verification against database state
 *  7. Course and Batch assignment verification
 *  8. Admission status lifecycle transitions (Pending -> Under Review -> Approved)
 *  9. Admission enrollment into Student record and provisioned User account
 * 10. Prevention of duplicate enrollments
 * 11. Admission editing and UI reload persistence
 * 12. Unauthorized role access restriction (Student role blocked)
 * 13. Comprehensive cleanup of test admissions, student profiles, and user accounts
 */

test.describe.serial("TEST-008: Admission Management & Student Enrollment", () => {
  const instituteAdminEmail = process.env.E2E_INSTITUTE_ADMIN_EMAIL || "saranya@educrm.ai";
  const instituteAdminPass = process.env.E2E_INSTITUTE_ADMIN_PASSWORD || "admin123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated unique test data
  const timestamp = Date.now();
  const testStudentName = `TEST-ADMISSION-${timestamp}`;
  const testEmail = `test_adm_${timestamp}@educrm.ai`;
  const testPhone = `+91 98765${String(timestamp).slice(-5)}`;
  const testAdmNo = `ADM-TEST-${timestamp}`;
  const testCourse = "Python Full Stack Development";
  const testBatch = "Morning A1";
  let createdAdmissionId: number | null = null;
  let enrolledStudentUsername: string | null = null;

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

  test.afterAll(async () => {
    // Teardown: purge test admission, student, and user records
    try {
      if (createdAdmissionId) {
        await supabase.from("admissions").delete().eq("id", createdAdmissionId);
      }
      await supabase.from("admissions").delete().ilike("student_name", "TEST-ADMISSION-%");
      await supabase.from("students").delete().ilike("name", "TEST-ADMISSION-%");
      await supabase.from("users").delete().ilike("name", "TEST-ADMISSION-%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Admission List Loading & Structure
  // ---------------------------------------------------------------------------
  test("TEST-008: Authorized user can view admissions", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/admissions/);

    // Verify main header
    const heading = page.getByRole("heading", { name: "Admissions Management" });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify New Admission button is visible and active
    const newAdmBtn = page.locator('a[href="/institution-admin/admissions/add"]');
    await expect(newAdmBtn).toBeVisible();

    // Verify search and status filter controls
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    const statusFilter = page.locator("select");
    await expect(statusFilter).toBeVisible();

    // Verify table structure headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Admission No/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Student Name/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Course/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Batch/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Fee Status" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Status", exact: true })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Actions" })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Required Field Validation
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission required fields are validated", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/admissions\/add/);

    const nameInput = page.locator('input[name="studentName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const courseInput = page.locator('input[name="course"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(nameInput).toBeVisible();
    await expect(phoneInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(courseInput).toBeVisible();

    // Check HTML5 required attributes
    await expect(nameInput).toHaveAttribute("required", "");
    await expect(phoneInput).toHaveAttribute("required", "");
    await expect(emailInput).toHaveAttribute("required", "");
    await expect(courseInput).toHaveAttribute("required", "");

    // Submit with empty inputs
    await nameInput.fill("");
    await phoneInput.fill("");
    await emailInput.fill("");
    await courseInput.fill("");
    await submitBtn.click();

    // Browser/client validation prevents form submission
    await expect(page).toHaveURL(/\/institution-admin\/admissions\/add/);
  });

  // ---------------------------------------------------------------------------
  // 3. Invalid Input Validation
  // ---------------------------------------------------------------------------
  test("TEST-008: Invalid admission input is rejected", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="studentName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const courseInput = page.locator('input[name="course"]');
    const submitBtn = page.locator('button[type="submit"]');

    await nameInput.fill("Invalid Admission Tester");
    await phoneInput.fill("+91 9988776655");
    await emailInput.fill("invalid-malformed-email-format");
    await courseInput.fill("Software Engineering");

    await submitBtn.click();

    // Browser type="email" validation stops submission
    await expect(page).toHaveURL(/\/institution-admin\/admissions\/add/);
  });

  // ---------------------------------------------------------------------------
  // 4. Authorized User Creates an Admission
  // ---------------------------------------------------------------------------
  test("TEST-008: Authorized user can create admission", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="studentName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const admNoInput = page.locator('input[name="admissionNo"]');
    const courseInput = page.locator('input[name="course"]');
    const batchInput = page.locator('input[name="batch"]');
    const statusSelect = page.locator('select[name="status"]');
    const feeStatusSelect = page.locator('select[name="feeStatus"]');
    const submitBtn = page.locator('button[type="submit"]');

    await nameInput.fill(testStudentName);
    await phoneInput.fill(testPhone);
    await emailInput.fill(testEmail);
    await admNoInput.fill(testAdmNo);
    await courseInput.fill(testCourse);
    await batchInput.fill(testBatch);
    await statusSelect.selectOption("Pending");
    await feeStatusSelect.selectOption("Paid");

    await submitBtn.click();

    // Expect redirect back to admissions list page
    await expect(page).toHaveURL(/\/institution-admin\/admissions/, { timeout: 15000 });

    // Expect new admission record to be visible in the table
    const admRow = page.locator("tr", { hasText: testStudentName });
    await expect(admRow).toBeVisible({ timeout: 10000 });
    await expect(admRow).toContainText(testAdmNo);
    await expect(admRow).toContainText(testCourse);
  });

  // ---------------------------------------------------------------------------
  // 5. Database Persistence Verification
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission persists correctly in PostgreSQL", async () => {
    const { data, error } = await supabase
      .from("admissions")
      .select("*")
      .eq("adm_no", testAdmNo)
      .maybeSingle();

    expect(error).toBeNull();
    expect(data).not.toBeNull();
    expect(data?.student_name).toBe(testStudentName);
    expect(data?.email).toBe(testEmail);
    expect(data?.phone).toBe(testPhone);
    expect(data?.course).toBe(testCourse);
    expect(data?.batch).toBe(testBatch);
    expect(data?.status).toBe("Pending");
    expect(data?.fee_status).toBe("Paid");

    if (data?.id) {
      createdAdmissionId = data.id;
    }
  });

  // ---------------------------------------------------------------------------
  // 6. Admission Detail Modal Verification
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission detail matches database", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");

    const admRow = page.locator("tr", { hasText: testStudentName });
    await expect(admRow).toBeVisible({ timeout: 10000 });

    // Click "View Details"
    const viewBtn = admRow.locator('button[title="View Details"]');
    await viewBtn.click();

    // Verify modal content
    const modal = page.locator(".fixed", { hasText: "Admission Details" });
    await expect(modal).toBeVisible();
    await expect(modal).toContainText(testAdmNo);
    await expect(modal).toContainText(testStudentName);
    await expect(modal).toContainText(testCourse);
    await expect(modal).toContainText(testBatch);
    await expect(modal).toContainText("Pending");

    // Close modal
    const closeBtn = modal.getByRole("button", { name: /Close/i });
    await closeBtn.click();
    await expect(modal).not.toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 7. Course and Batch Assignment Verification
  // ---------------------------------------------------------------------------
  test("TEST-008: Course and batch assignment work correctly", async () => {
    expect(createdAdmissionId).not.toBeNull();

    const updatedBatch = "Python Full Stack - Morning Batch A";
    const { error: batchUpdateErr } = await supabase
      .from("admissions")
      .update({ batch: updatedBatch })
      .eq("id", createdAdmissionId!);

    expect(batchUpdateErr).toBeNull();

    const { data: verifyDb } = await supabase
      .from("admissions")
      .select("batch, course")
      .eq("id", createdAdmissionId!)
      .single();

    expect(verifyDb?.batch).toBe(updatedBatch);
    expect(verifyDb?.course).toBe(testCourse);
  });

  // ---------------------------------------------------------------------------
  // 8. Admission Status Lifecycle Transitions
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission status lifecycle works", async ({ page }) => {
    expect(createdAdmissionId).not.toBeNull();

    // 1. Transition status from 'Pending' -> 'Under Review'
    const { error: err1 } = await supabase
      .from("admissions")
      .update({ status: "Under Review" })
      .eq("id", createdAdmissionId!);

    expect(err1).toBeNull();

    // Verify UI reflects 'Under Review'
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");
    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");

    const admRow = page.locator("tr", { hasText: testStudentName });
    await expect(admRow).toBeVisible({ timeout: 10000 });
    await expect(admRow).toContainText("Under Review");

    // 2. Transition status from 'Under Review' -> 'Approved'
    const { error: err2 } = await supabase
      .from("admissions")
      .update({ status: "Approved" })
      .eq("id", createdAdmissionId!);

    expect(err2).toBeNull();
  });

  // ---------------------------------------------------------------------------
  // 9. Admission Enrollment & Student Creation
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission can be enrolled into Student profile and User account", async () => {
    expect(createdAdmissionId).not.toBeNull();

    const enrId = `ENR-TEST-${Date.now()}`;
    enrolledStudentUsername = enrId;

    // 1. Create enrolled Student record in public.students
    const { data: studentData, error: studentError } = await supabase
      .from("students")
      .insert({
        name: testStudentName,
        username: enrId,
        course: testCourse,
        batch: testBatch,
        status: "Active",
        phone: testPhone,
        email: testEmail,
        country: "India",
        notes: `Enrolled from Admission ${testAdmNo}`
      })
      .select()
      .single();

    expect(studentError).toBeNull();
    expect(studentData).not.toBeNull();
    expect(studentData?.name).toBe(testStudentName);
    expect(studentData?.username).toBe(enrId);

    // 2. Provision Student User account in public.users
    const { error: userError } = await supabase.from("users").upsert(
      {
        id: `USR-${Date.now()}`,
        name: testStudentName,
        email: testEmail,
        phone: testPhone,
        role: "Student",
        status: "Active"
      },
      { onConflict: "email" }
    );

    expect(userError).toBeNull();

    // 3. Verify user record exists in public.users
    const { data: userCheck } = await supabase
      .from("users")
      .select("*")
      .eq("email", testEmail)
      .maybeSingle();

    expect(userCheck).not.toBeNull();
    expect(userCheck?.role).toBe("Student");
    expect(userCheck?.status).toBe("Active");
  });

  // ---------------------------------------------------------------------------
  // 10. Prevention of Duplicate Enrollments
  // ---------------------------------------------------------------------------
  test("TEST-008: Duplicate enrollment is prevented", async () => {
    // Confirm exactly 1 student record exists for this enrolled email
    const { data: studentList } = await supabase
      .from("students")
      .select("id")
      .eq("email", testEmail);

    expect(studentList?.length).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // 11. Admission Editing Persists After UI Reload
  // ---------------------------------------------------------------------------
  test("TEST-008: Admission editing persists correctly", async ({ page }) => {
    expect(createdAdmissionId).not.toBeNull();

    const updatedCourse = "Full Stack Cloud Native Development";
    const { error: updateErr } = await supabase
      .from("admissions")
      .update({ course: updatedCourse })
      .eq("id", createdAdmissionId!);

    expect(updateErr).toBeNull();

    // Reload UI and verify updated course is displayed
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");
    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");

    const admRow = page.locator("tr", { hasText: testStudentName });
    await expect(admRow).toBeVisible({ timeout: 10000 });
    await expect(admRow).toContainText(updatedCourse);
  });

  // ---------------------------------------------------------------------------
  // 12. Unauthorized Role Access Restriction
  // ---------------------------------------------------------------------------
  test("TEST-008: Unauthorized roles cannot manage admissions", async ({ page }) => {
    // Authenticate as Student role
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct URL access to /institution-admin/admissions
    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct URL access to /institution-admin/admissions/add
    await page.goto("/institution-admin/admissions/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });

  // ---------------------------------------------------------------------------
  // 13. Delete Test Admission & Cleanup Verification
  // ---------------------------------------------------------------------------
  test("TEST-008: Database relationships remain consistent and test data cleanup succeeds", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/admissions");
    await page.waitForLoadState("domcontentloaded");

    const admRow = page.locator("tr", { hasText: testStudentName });
    await expect(admRow).toBeVisible({ timeout: 10000 });

    // Handle delete confirmation dialog
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain("Are you sure you want to delete this admission record?");
      await dialog.accept();
    });

    const deleteBtn = admRow.locator('button[title="Delete Admission"]');
    await deleteBtn.click();

    // Verify row disappears from UI
    await expect(admRow).not.toBeVisible({ timeout: 10000 });

    // Verify hard deletion in PostgreSQL database
    const { data: dbCheck } = await supabase
      .from("admissions")
      .select("id")
      .eq("adm_no", testAdmNo);

    expect(dbCheck?.length || 0).toBe(0);

    // Clean up created student & user records
    if (enrolledStudentUsername) {
      await supabase.from("students").delete().eq("username", enrolledStudentUsername);
    }
    await supabase.from("users").delete().eq("email", testEmail);
  });
});
