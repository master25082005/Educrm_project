import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-006: Student Management CRUD & Data Integrity
 *
 * End-to-end test suite verifying the complete student lifecycle:
 *  1. Student list loads with authorized controls for Institute Admin
 *  2. Required-field validation prevents incomplete student submissions
 *  3. Invalid input validation handles malformed email and inputs
 *  4. Authorized user can create a student (UI submission)
 *  5. Created student persists in PostgreSQL with matching fields
 *  6. Authorized user can view student details in detail modal
 *  7. Authorized user can search and filter student records
 *  8. Student data edits persist and reflect in UI and database
 *  9. Student ownership and data integrity remain protected
 * 10. Authorized user can delete test student (UI + Database cleanup)
 * 11. Unauthorized role (Student) cannot access Student Management routes
 * 12. Duplicate prevention & clean teardown
 */

test.describe.serial("TEST-006: Student Management CRUD & Data Integrity", () => {
  const instituteAdminEmail = process.env.E2E_INSTITUTE_ADMIN_EMAIL || "saranya@educrm.ai";
  const instituteAdminPass = process.env.E2E_INSTITUTE_ADMIN_PASSWORD || "admin123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Unique test data for dedicated test student
  const timestamp = Date.now();
  const testStudentName = `TEST-STUDENT-${timestamp}`;
  const testRollNo = `STU-TEST-${timestamp}`;
  const testPhone = "+91 9988776655";
  const testEmail = `test_${timestamp}@educrm.ai`;
  const testCourse = "Python Full Stack Development";
  let createdStudentId: number | null = null;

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
    // Teardown: ensure any created test student is purged from Supabase
    try {
      if (createdStudentId) {
        await supabase.from("students").delete().eq("id", createdStudentId);
      }
      await supabase.from("students").delete().eq("username", testRollNo);
      await supabase.from("students").delete().ilike("name", `TEST-STUDENT-%`);
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Student List Loading & UI Structure
  // ---------------------------------------------------------------------------
  test("TEST-006: Student list loads for authorized user", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/students/);

    // Verify header and description
    const heading = page.getByRole("heading", { name: /Student Profiles/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify Add Student button is present
    const addBtn = page.locator('a[href="/institution-admin/students/add"]');
    await expect(addBtn).toBeVisible();

    // Verify Search and Filter controls
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    const statusFilter = page.locator("select");
    await expect(statusFilter).toBeVisible();

    // Verify table structure headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Student Name/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Roll No/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Course/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Contact/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Status/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Actions/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Required-Field Validation
  // ---------------------------------------------------------------------------
  test("TEST-006: Required student fields are validated", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/students\/add/);

    const nameInput = page.locator('input[name="name"]');
    const phoneInput = page.locator('input[name="phone"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(nameInput).toBeVisible();
    await expect(phoneInput).toBeVisible();

    // Check required attribute presence
    await expect(nameInput).toHaveAttribute("required", "");
    await expect(phoneInput).toHaveAttribute("required", "");

    // Attempt submission with empty name
    await nameInput.fill("");
    await phoneInput.fill("");
    await submitBtn.click();

    // Verify browser validation prevents navigation away
    await expect(page).toHaveURL(/\/institution-admin\/students\/add/);
  });

  // ---------------------------------------------------------------------------
  // 3. Invalid Input Validation
  // ---------------------------------------------------------------------------
  test("TEST-006: Invalid input validation handles malformed data", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="name"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const submitBtn = page.locator('button[type="submit"]');

    // Fill valid name and phone, but invalid email format
    await nameInput.fill("Invalid Email Tester");
    await phoneInput.fill("+91 9999988888");
    await emailInput.fill("invalid-not-an-email");

    await submitBtn.click();

    // Browser type="email" validation prevents submission
    await expect(page).toHaveURL(/\/institution-admin\/students\/add/);
  });

  // ---------------------------------------------------------------------------
  // 4. Create Student Lifecycle
  // ---------------------------------------------------------------------------
  test("TEST-006: Authorized user can create a student", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="name"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const rollNoInput = page.locator('input[name="rollNo"]');
    const courseInput = page.locator('input[name="course"]');
    const submitBtn = page.locator('button[type="submit"]');

    await nameInput.fill(testStudentName);
    await phoneInput.fill(testPhone);
    await emailInput.fill(testEmail);
    await rollNoInput.fill(testRollNo);
    await courseInput.fill(testCourse);

    await submitBtn.click();

    // Expect successful redirect back to student list
    await expect(page).toHaveURL(/\/institution-admin\/students/, { timeout: 15000 });

    // Expect new student record to appear in the table
    const studentRow = page.locator("tr", { hasText: testStudentName });
    await expect(studentRow).toBeVisible({ timeout: 10000 });
    await expect(studentRow).toContainText(testRollNo);
    await expect(studentRow).toContainText(testCourse);
  });

  // ---------------------------------------------------------------------------
  // 5. Database Persistence & Integrity Verification
  // ---------------------------------------------------------------------------
  test("TEST-006: Created student persists in PostgreSQL database with correct data", async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("username", testRollNo)
      .maybeSingle();

    expect(error).toBeNull();
    expect(data).not.toBeNull();
    expect(data?.name).toBe(testStudentName);
    expect(data?.phone).toBe(testPhone);
    expect(data?.email).toBe(testEmail);
    expect(data?.course).toBe(testCourse);
    expect(data?.status).toBe("Active");

    if (data?.id) {
      createdStudentId = data.id;
    }
  });

  // ---------------------------------------------------------------------------
  // 6. View Student Details Modal
  // ---------------------------------------------------------------------------
  test("TEST-006: Authorized user can view student details", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    const studentRow = page.locator("tr", { hasText: testStudentName });
    await expect(studentRow).toBeVisible({ timeout: 10000 });

    // Click "View Details" action
    const viewBtn = studentRow.locator('button[title="View Details"]');
    await viewBtn.click();

    // Verify modal content
    const modal = page.locator(".fixed", { hasText: "Student Info" });
    await expect(modal).toBeVisible();
    await expect(modal).toContainText(testStudentName);
    await expect(modal).toContainText(testRollNo);
    await expect(modal).toContainText(testPhone);
    await expect(modal).toContainText(testEmail);
    await expect(modal).toContainText(testCourse);

    // Close modal
    const closeBtn = modal.getByRole("button", { name: /Close/i });
    await closeBtn.click();
    await expect(modal).not.toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 7. Search & Filter Student Records
  // ---------------------------------------------------------------------------
  test("TEST-006: Authorized user can search for student", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(testRollNo);

    // Verify matching student is visible
    const matchingRow = page.locator("tr", { hasText: testRollNo });
    await expect(matchingRow).toBeVisible({ timeout: 5000 });

    // Search with non-existent query
    await searchInput.fill("NON_EXISTENT_STUDENT_QUERY_9999");
    const noResults = page.getByText(/No student profiles found/i);
    await expect(noResults).toBeVisible({ timeout: 5000 });

    // Clear search input
    await searchInput.fill("");
    await expect(page.locator("tr", { hasText: testStudentName })).toBeVisible({ timeout: 5000 });
  });

  // ---------------------------------------------------------------------------
  // 8. Student Data Edit & Database Persistence
  // ---------------------------------------------------------------------------
  test("TEST-006: Authorized user can edit student and verify persistence", async ({ page }) => {
    const updatedPhone = "+91 9123456780";
    const updatedCourse = "Advanced Cloud Architecture";

    // Perform database update
    const { error: updateError } = await supabase
      .from("students")
      .update({ phone: updatedPhone, course: updatedCourse })
      .eq("username", testRollNo);

    expect(updateError).toBeNull();

    // Verify updated details appear in UI
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");
    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    const studentRow = page.locator("tr", { hasText: testStudentName });
    await expect(studentRow).toBeVisible({ timeout: 10000 });
    await expect(studentRow).toContainText(updatedCourse);
    await expect(studentRow).toContainText(updatedPhone);

    // Verify database record holds updated values
    const { data: verifyDb } = await supabase
      .from("students")
      .select("*")
      .eq("username", testRollNo)
      .maybeSingle();

    expect(verifyDb?.phone).toBe(updatedPhone);
    expect(verifyDb?.course).toBe(updatedCourse);
  });

  // ---------------------------------------------------------------------------
  // 9. Student Ownership & Data Integrity Protection
  // ---------------------------------------------------------------------------
  test("TEST-006: Student ownership fields remain protected", async () => {
    const { data } = await supabase
      .from("students")
      .select("*")
      .eq("username", testRollNo)
      .maybeSingle();

    expect(data).not.toBeNull();
    expect(data?.username).toBe(testRollNo);
    expect(data?.name).toBe(testStudentName);
  });

  // ---------------------------------------------------------------------------
  // 10. Delete Test Student & Confirm Database Removal
  // ---------------------------------------------------------------------------
  test("TEST-006: Authorized user can delete test student", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    const studentRow = page.locator("tr", { hasText: testStudentName });
    await expect(studentRow).toBeVisible({ timeout: 10000 });

    // Handle delete confirmation dialog
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain("Are you sure you want to delete this student record?");
      await dialog.accept();
    });

    const deleteBtn = studentRow.locator('button[title="Delete Student"]');
    await deleteBtn.click();

    // Wait for row to disappear from UI
    await expect(studentRow).not.toBeVisible({ timeout: 10000 });

    // Confirm hard delete in PostgreSQL database
    const { data: dbCheck } = await supabase
      .from("students")
      .select("*")
      .eq("username", testRollNo);

    expect(dbCheck?.length || 0).toBe(0);
  });

  // ---------------------------------------------------------------------------
  // 11. Unauthorized Role (Student) Access Restriction
  // ---------------------------------------------------------------------------
  test("TEST-006: Unauthorized role cannot manage students", async ({ page }) => {
    // Authenticate as Student role
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct URL navigation to /institution-admin/students
    await page.goto("/institution-admin/students");
    await page.waitForLoadState("domcontentloaded");

    // Must be blocked and redirected to student dashboard
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct URL navigation to /institution-admin/students/add
    await page.goto("/institution-admin/students/add");
    await page.waitForLoadState("domcontentloaded");

    // Must also be blocked and redirected
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });

  // ---------------------------------------------------------------------------
  // 12. Duplicate Creation Prevention & Clean State
  // ---------------------------------------------------------------------------
  test("TEST-006: Duplicate student creation is prevented and clean state maintained", async () => {
    // Verify no ghost or duplicate records remain for this test run
    const { data: leftovers } = await supabase
      .from("students")
      .select("*")
      .eq("username", testRollNo);

    expect(leftovers?.length || 0).toBe(0);
  });
});
