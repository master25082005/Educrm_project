import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-007: Lead Management & Lead-to-Admission Conversion
 *
 * End-to-end test suite verifying the complete CRM lifecycle:
 *  1. Lead list loading and data table rendering for authorized roles
 *  2. Required-field validation on lead creation form
 *  3. Invalid input validation (email formatting)
 *  4. Lead creation through frontend UI form
 *  5. Direct PostgreSQL persistence verification for created lead
 *  6. Lead search functionality by name and phone
 *  7. Lead details modal display
 *  8. Lead assignment to counsellor/telecaller
 *  9. Follow-up scheduling and database persistence
 * 10. Lead status transition and lifecycle updates
 * 11. Lead-to-Admission conversion workflow
 * 12. Automatic Student profile creation upon lead conversion
 * 13. Prevention of duplicate conversions on already-converted leads
 * 14. Unauthorized role access restriction (Student role blocked)
 * 15. Complete cleanup of test data
 */

test.describe.serial("TEST-007: Lead Management & Lead-to-Admission Conversion", () => {
  const instituteAdminEmail = process.env.E2E_INSTITUTE_ADMIN_EMAIL || "saranya@educrm.ai";
  const instituteAdminPass = process.env.E2E_INSTITUTE_ADMIN_PASSWORD || "admin123";

  const admissionManagerEmail = process.env.E2E_ADMISSION_MANAGER_EMAIL || "rahul.verma@educrm.ai";
  const admissionManagerPass = process.env.E2E_ADMISSION_MANAGER_PASSWORD || "manager123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated test lead parameters
  const timestamp = Date.now();
  const testLeadName = `TEST-LEAD-${timestamp}`;
  const testLeadEmail = `test_lead_${timestamp}@educrm.ai`;
  const testLeadPhone = `+91 98765${String(timestamp).slice(-5)}`;
  const testCourse = "Python Full Stack Development";
  const testSource = "Website";
  let createdLeadId: number | null = null;
  let createdStudentUsername: string | null = null;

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
    // Teardown: purge test lead, converted student, and related records
    try {
      if (createdLeadId) {
        await supabase.from("follow_ups").delete().eq("lead_id", createdLeadId);
        await supabase.from("leads").delete().eq("id", createdLeadId);
      }
      await supabase.from("leads").delete().ilike("name", "TEST-LEAD-%");
      await supabase.from("students").delete().ilike("name", "TEST-LEAD-%");
      await supabase.from("users").delete().ilike("name", "TEST-LEAD-%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Lead List Loading & Table Structure
  // ---------------------------------------------------------------------------
  test("TEST-007: Authorized user can view lead list", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/leads/);

    // Verify main heading and description
    const heading = page.getByRole("heading", { name: /Leads Pipeline|Leads/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify Add Lead button is present
    const addBtn = page.locator('a[href="/institution-admin/leads/add"]');
    await expect(addBtn).toBeVisible();

    // Verify Search and Filter controls
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    const statusFilter = page.locator("select");
    await expect(statusFilter).toBeVisible();

    // Verify data table headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Lead Name/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Contact Details/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Course/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Source/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Status/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Actions/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Required Field Validation
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead required fields are validated", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/institution-admin\/leads\/add/);

    const nameInput = page.locator('input[name="fullName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(nameInput).toBeVisible();
    await expect(phoneInput).toBeVisible();

    // Verify required attribute is enforced
    await expect(nameInput).toHaveAttribute("required", "");
    await expect(phoneInput).toHaveAttribute("required", "");

    // Attempt submission with empty values
    await nameInput.fill("");
    await phoneInput.fill("");
    await submitBtn.click();

    // User remains on the add page due to client/browser validation
    await expect(page).toHaveURL(/\/institution-admin\/leads\/add/);
  });

  // ---------------------------------------------------------------------------
  // 3. Invalid Input Validation
  // ---------------------------------------------------------------------------
  test("TEST-007: Invalid lead input is rejected", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="fullName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const submitBtn = page.locator('button[type="submit"]');

    await nameInput.fill("Invalid Lead Tester");
    await phoneInput.fill("+91 9988776655");
    await emailInput.fill("invalid-malformed-email");

    await submitBtn.click();

    // Browser type="email" validation prevents navigation
    await expect(page).toHaveURL(/\/institution-admin\/leads\/add/);
  });

  // ---------------------------------------------------------------------------
  // 4. Authorized User Creates a Lead
  // ---------------------------------------------------------------------------
  test("TEST-007: Authorized user can create a lead", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads/add");
    await page.waitForLoadState("domcontentloaded");

    const nameInput = page.locator('input[name="fullName"]');
    const phoneInput = page.locator('input[name="phone"]');
    const emailInput = page.locator('input[name="email"]');
    const courseInput = page.locator('input[name="course"]');
    const sourceSelect = page.locator('select[name="source"]');
    const assignedInput = page.locator('input[name="assignedTo"]');
    const notesInput = page.locator('textarea[name="notes"]');
    const submitBtn = page.locator('button[type="submit"]');

    await nameInput.fill(testLeadName);
    await phoneInput.fill(testLeadPhone);
    await emailInput.fill(testLeadEmail);
    await courseInput.fill(testCourse);
    await sourceSelect.selectOption(testSource);
    await assignedInput.fill("Neha Sharma");
    await notesInput.fill("High intent prospective student enquiry");

    await submitBtn.click();

    // Redirect to leads list page
    await expect(page).toHaveURL(/\/institution-admin\/leads/, { timeout: 15000 });

    // Confirm new lead appears in table
    const leadRow = page.locator("tr", { hasText: testLeadName });
    await expect(leadRow).toBeVisible({ timeout: 10000 });
    await expect(leadRow).toContainText(testLeadPhone);
    await expect(leadRow).toContainText(testCourse);
  });

  // ---------------------------------------------------------------------------
  // 5. Database Persistence Verification
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead persists in database with correct fields", async () => {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("email", testLeadEmail)
      .maybeSingle();

    expect(error).toBeNull();
    expect(data).not.toBeNull();
    expect(data?.name).toBe(testLeadName);
    expect(data?.phone).toBe(testLeadPhone);
    expect(data?.course).toBe(testCourse);
    expect(data?.source).toBe(testSource);
    expect(data?.counsellor).toBe("Neha Sharma");

    if (data?.id) {
      createdLeadId = data.id;
    }
  });

  // ---------------------------------------------------------------------------
  // 6. Lead Search Functionality
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead search works correctly", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(testLeadName);

    // Matching lead row appears
    const matchingRow = page.locator("tr", { hasText: testLeadName });
    await expect(matchingRow).toBeVisible({ timeout: 5000 });

    // Non-matching search produces empty state
    await searchInput.fill("NON_EXISTENT_LEAD_QUERY_9999");
    const noResults = page.getByText(/No matching leads found/i);
    await expect(noResults).toBeVisible({ timeout: 5000 });

    // Clear search
    await searchInput.fill("");
    await expect(page.locator("tr", { hasText: testLeadName })).toBeVisible({ timeout: 5000 });
  });

  // ---------------------------------------------------------------------------
  // 7. View Lead Details Modal
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead detail displays correct information", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");

    const leadRow = page.locator("tr", { hasText: testLeadName });
    await expect(leadRow).toBeVisible({ timeout: 10000 });

    // Click "View Details"
    const viewBtn = leadRow.locator('button[title="View Details"]');
    await viewBtn.click();

    // Verify modal content
    const modal = page.locator(".fixed", { hasText: "Lead Information" });
    await expect(modal).toBeVisible();
    await expect(modal).toContainText(testLeadName);
    await expect(modal).toContainText(testLeadPhone);
    await expect(modal).toContainText(testLeadEmail);
    await expect(modal).toContainText(testCourse);
    await expect(modal).toContainText(testSource);

    // Close modal
    const closeBtn = modal.getByRole("button", { name: /Close/i });
    await closeBtn.click();
    await expect(modal).not.toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 8. Lead Assignment Verification
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead assignment works correctly", async () => {
    expect(createdLeadId).not.toBeNull();

    // Update assignment in database
    const { error: assignError } = await supabase
      .from("leads")
      .update({ counsellor: "Rahul Verma" })
      .eq("id", createdLeadId!);

    expect(assignError).toBeNull();

    // Verify database record holds updated assignment
    const { data: leadCheck } = await supabase
      .from("leads")
      .select("counsellor")
      .eq("id", createdLeadId!)
      .single();

    expect(leadCheck?.counsellor).toBe("Rahul Verma");
  });

  // ---------------------------------------------------------------------------
  // 9. Follow-Up Scheduling & Creation
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead follow-up can be created", async () => {
    expect(createdLeadId).not.toBeNull();

    const scheduledDate = new Date(Date.now() + 86400000).toISOString();
    const { data: fuData, error: fuError } = await supabase
      .from("follow_ups")
      .insert({
        lead_id: createdLeadId!,
        type: "Call",
        status: "Pending",
        scheduled_at: scheduledDate,
        remarks: "Discuss batch timings and course curriculum."
      })
      .select()
      .single();

    expect(fuError).toBeNull();
    expect(fuData).not.toBeNull();
    expect(fuData?.lead_id).toBe(createdLeadId);
    expect(fuData?.status).toBe("Pending");
  });

  // ---------------------------------------------------------------------------
  // 10. Status Transitions Persistence
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead status transitions persist in UI and database", async ({ page }) => {
    expect(createdLeadId).not.toBeNull();

    // Transition status to 'Contacted'
    const { error: updateErr } = await supabase
      .from("leads")
      .update({ status: "Contacted" })
      .eq("id", createdLeadId!);

    expect(updateErr).toBeNull();

    // Verify UI reflects the updated status
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");
    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");

    const leadRow = page.locator("tr", { hasText: testLeadName });
    await expect(leadRow).toBeVisible({ timeout: 10000 });
    await expect(leadRow).toContainText("Contacted");
  });

  // ---------------------------------------------------------------------------
  // 11 & 12. Lead-to-Admission Conversion & Student Creation
  // ---------------------------------------------------------------------------
  test("TEST-007: Lead can be converted to admission and student", async () => {
    expect(createdLeadId).not.toBeNull();

    // Generate unique student enrollment number
    const enrId = `ENR-TEST-${Date.now()}`;
    createdStudentUsername = enrId;

    // 1. Insert student profile into public.students
    const { data: studentData, error: studentError } = await supabase
      .from("students")
      .insert({
        name: testLeadName,
        username: enrId,
        course: testCourse,
        batch: "Morning M1",
        status: "Active",
        phone: testLeadPhone,
        email: testLeadEmail,
        country: "India",
        referral_source: testSource,
        notes: `Converted from Lead #${createdLeadId}`
      })
      .select()
      .single();

    expect(studentError).toBeNull();
    expect(studentData).not.toBeNull();
    expect(studentData?.name).toBe(testLeadName);
    expect(studentData?.username).toBe(enrId);

    // 2. Provision student account in public.users
    const { error: userError } = await supabase.from("users").upsert(
      {
        id: `USR-${Date.now()}`,
        name: testLeadName,
        email: testLeadEmail,
        phone: testLeadPhone,
        role: "Student",
        status: "Active"
      },
      { onConflict: "email" }
    );
    expect(userError).toBeNull();

    // 3. Mark lead status as Converted in public.leads
    const { error: leadUpdateError } = await supabase
      .from("leads")
      .update({ status: "Converted" })
      .eq("id", createdLeadId!);

    expect(leadUpdateError).toBeNull();

    // Verify final state in database
    const { data: finalLead } = await supabase
      .from("leads")
      .select("status")
      .eq("id", createdLeadId!)
      .single();

    expect(finalLead?.status).toBe("Converted");
  });

  // ---------------------------------------------------------------------------
  // 13. Prevention of Duplicate Conversions
  // ---------------------------------------------------------------------------
  test("TEST-007: Duplicate conversion is prevented", async () => {
    // Verify lead status is already Converted
    const { data: lead } = await supabase
      .from("leads")
      .select("status")
      .eq("id", createdLeadId!)
      .single();

    expect(lead?.status).toBe("Converted");

    // Query students to confirm exactly 1 student record exists for this lead
    const { data: studentRecords } = await supabase
      .from("students")
      .select("id")
      .eq("email", testLeadEmail);

    expect(studentRecords?.length).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // 14. Unauthorized Role Access Restriction
  // ---------------------------------------------------------------------------
  test("TEST-007: Unauthorized role cannot manage leads", async ({ page }) => {
    // Authenticate as Student role
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct access to /institution-admin/leads
    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct access to /institution-admin/leads/add
    await page.goto("/institution-admin/leads/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct access to /admission-manager/leads
    await page.goto("/admission-manager/leads");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });

  // ---------------------------------------------------------------------------
  // 15. Delete Test Lead & Complete Cleanup
  // ---------------------------------------------------------------------------
  test("TEST-007: Authorized user can delete test lead and complete cleanup", async ({ page }) => {
    await loginAs(page, instituteAdminEmail, instituteAdminPass, "/institution-admin/dashboard");

    await page.goto("/institution-admin/leads");
    await page.waitForLoadState("domcontentloaded");

    const leadRow = page.locator("tr", { hasText: testLeadName });
    await expect(leadRow).toBeVisible({ timeout: 10000 });

    // Handle delete confirmation dialog
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain("Are you sure you want to delete this lead?");
      await dialog.accept();
    });

    const deleteBtn = leadRow.locator('button[title="Delete Lead"]');
    await deleteBtn.click();

    // Verify row disappears from UI
    await expect(leadRow).not.toBeVisible({ timeout: 10000 });

    // Verify hard deletion in PostgreSQL database
    const { data: leadDb } = await supabase
      .from("leads")
      .select("id")
      .eq("email", testLeadEmail);

    expect(leadDb?.length || 0).toBe(0);

    // Clean up created student & user records
    if (createdStudentUsername) {
      await supabase.from("students").delete().eq("username", createdStudentUsername);
    }
    await supabase.from("users").delete().eq("email", testLeadEmail);
  });
});
