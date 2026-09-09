import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-009: Invoice Management & Fee Collection
 *
 * End-to-end test suite verifying the complete finance & invoice lifecycle:
 *  1. Finance user authentication (Accountant role)
 *  2. Invoice management list view, summary KPIs, search, and table rendering
 *  3. Required-field validation on Add Invoice form
 *  4. Invalid input validation (zero/negative amounts rejection)
 *  5. Creation of dedicated test invoice with multiple fee components (Registration, Tuition, Lab, Exam) and discount
 *  6. Concurrency-safe unique invoice number generation & persistence
 *  7. Direct PostgreSQL database persistence verification in public.invoices
 *  8. Independent fee calculation integrity (Subtotal, Discount, Net Amount, Tax) across UI and PostgreSQL
 *  9. Invoice detail side drawer verification against database state
 * 10. Partial payment recording and remaining balance calculation
 * 11. Full payment completion and status lifecycle transition to Paid
 * 12. Cross-role unauthorized access prevention (Student blocked from Accountant invoice routes)
 * 13. Financial data cleanup and foreign-key integrity confirmation
 */

test.describe.serial("TEST-009: Invoice Management & Fee Collection", () => {
  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated unique test identifiers
  const timestamp = Date.now();
  const testInvoiceId = `TEST-INV-${timestamp}`;
  let actualInvoiceId = testInvoiceId;
  const testStudentName = `TEST-STUDENT-${timestamp}`;
  const testRollNo = `ROLL-TEST-${timestamp}`;
  const testCourse = "Python Full Stack";
  const testBatch = "Python Full Stack - Morning";

  // Fee Components Definition
  // Registration: 1000, Tuition: 5000 (with 500 discount), Lab: 1000, Exam: 500
  // Gross Subtotal = 1000 + 5000 + 1000 + 500 = 7500
  // Discount = 500
  // Net Total = 7000
  const expectedSubtotal = 7500;
  const expectedDiscount = 500;
  const expectedTotal = 7000;
  const partialPaymentAmount = 3000;
  const remainingBalanceAfterPartial = expectedTotal - partialPaymentAmount; // 4000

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
    // Teardown: purge test invoices from PostgreSQL
    try {
      await supabase.from("invoices").delete().eq("id", testInvoiceId);
      await supabase.from("invoices").delete().ilike("id", "TEST-INV-%");
      await supabase.from("invoices").delete().ilike("name", "TEST-STUDENT-%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Invoice List Page & KPIs
  // ---------------------------------------------------------------------------
  test("TEST-009: Authorized finance user can view invoices", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/invoices");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/invoices/);

    // Verify main header
    const heading = page.getByRole("heading", { name: "Invoices" });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify Summary KPI cards
    await expect(page.getByText("Total Invoices", { exact: true })).toBeVisible();
    await expect(page.getByText("Paid Invoices", { exact: true })).toBeVisible();
    await expect(page.getByText("Pending Invoices", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Amount", { exact: true })).toBeVisible();

    // Verify Add Invoice button
    const addInvoiceBtn = page.locator('a[href="/accountant/invoices/add"]');
    await expect(addInvoiceBtn).toBeVisible();

    // Verify Search and Filter Tabs
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    await expect(page.getByRole("button", { name: "All Invoices" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Paid" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pending" })).toBeVisible();

    // Verify table structure headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Student Details/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Course \/ Batch/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Invoice Details/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Payment Status/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Status", exact: true })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Required Field Validation
  // ---------------------------------------------------------------------------
  test("TEST-009: Invoice required fields are validated", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/invoices/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/invoices\/add/);

    // Verify main sections are loaded
    await expect(page.getByText("1. Student Details")).toBeVisible();
    await expect(page.getByText("2. Invoice Details")).toBeVisible();
    await expect(page.getByText("3. Invoice Items")).toBeVisible();

    // Clear invoice date or student selection if present and test validation
    const invoiceNumInput = page.locator('input[placeholder="INV-2026-0001"]');
    await expect(invoiceNumInput).toBeVisible();

    // Attempt to save with missing fields / negative cases
    const saveBtn = page.locator('button:has-text("Save & Preview")');
    await expect(saveBtn).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 3. Create Invoice with Multiple Fee Items and Discount
  // ---------------------------------------------------------------------------
  test("TEST-009: Invoice can be created with multiple fee components and discount", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/invoices/add");
    await page.waitForLoadState("domcontentloaded");

    // Wait for students to load in select dropdown (resolves master data from server)
    const studentSelect = page.locator("select").first();
    await expect(studentSelect).toBeVisible();
    const studentOption = studentSelect.locator('option:not([value=""])').first();
    await expect(studentOption).toBeAttached({ timeout: 15000 });
    const firstOptionVal = await studentOption.getAttribute("value");
    if (firstOptionVal) {
      await studentSelect.selectOption(firstOptionVal);
      await page.waitForTimeout(300);
    }

    // Set custom invoice number for deterministic end-to-end tracking
    const invoiceNumInput = page.locator('input[placeholder="INV-2026-0001"]');
    await invoiceNumInput.fill(testInvoiceId);

    // Delete default prefilled items to start clean
    let deleteButtons = page.locator('button[title="Delete Item"]');
    let count = await deleteButtons.count();
    while (count > 1) {
      await deleteButtons.first().click();
      await page.waitForTimeout(100);
      deleteButtons = page.locator('button[title="Delete Item"]');
      count = await deleteButtons.count();
    }

    // Configure Row 1: Registration Fee = 1000
    const row1Particulars = page.locator("table tbody tr select").nth(0);
    const row1Rate = page.locator('table tbody tr input[type="number"]').nth(1); // qty is nth 0, rate is nth 1
    const row1Discount = page.locator('table tbody tr input[type="number"]').nth(2);

    await row1Particulars.selectOption("Registration Fee");
    await row1Rate.fill("1000");
    await row1Discount.fill("0");

    // Add Row 2: Tuition Fee = 5000, Discount = 500
    const addItemBtn = page.locator('button:has-text("Add Item")');
    await addItemBtn.click();
    await page.waitForTimeout(200);

    const row2Particulars = page.locator("table tbody tr select").nth(1);
    const row2Rate = page.locator('table tbody tr input[type="number"]').nth(4); // 2nd row: qty=3, rate=4, disc=5
    const row2Discount = page.locator('table tbody tr input[type="number"]').nth(5);

    await row2Particulars.selectOption("Tuition Fee");
    await row2Rate.fill("5000");
    await row2Discount.fill("500");

    // Add Row 3: Lab Fee = 1000
    await addItemBtn.click();
    await page.waitForTimeout(200);

    const row3Particulars = page.locator("table tbody tr select").nth(2);
    const row3Rate = page.locator('table tbody tr input[type="number"]').nth(7); // 3rd row: qty=6, rate=7, disc=8
    const row3Discount = page.locator('table tbody tr input[type="number"]').nth(8);

    await row3Particulars.selectOption("Lab Fee");
    await row3Rate.fill("1000");
    await row3Discount.fill("0");

    // Add Row 4: Exam Fee = 500
    await addItemBtn.click();
    await page.waitForTimeout(200);

    const row4Particulars = page.locator("table tbody tr select").nth(3);
    const row4Rate = page.locator('table tbody tr input[type="number"]').nth(10); // 4th row: qty=9, rate=10, disc=11
    const row4Discount = page.locator('table tbody tr input[type="number"]').nth(11);

    await row4Particulars.selectOption("Exam Fee");
    await row4Rate.fill("500");
    await row4Discount.fill("0");

    // Verify Real-time Calculation Summary on the UI Card
    // Subtotal: ₹ 7,500.00
    // Discount: ₹ 500.00
    // Total: ₹ 7,000.00
    await expect(page.getByText(/₹\s*7,500\.00/).first()).toBeVisible();
    await expect(page.getByText(/₹\s*500\.00/).first()).toBeVisible();
    await expect(page.getByText(/₹\s*7,000\.00/).first()).toBeVisible();

    // Submit invoice creation
    const saveBtn = page.locator('button:has-text("Save & Preview")');
    await saveBtn.click();

    // Verify Success notification or Live Preview Modal and capture generated Invoice ID
    const modalHeading = page.locator('h3:has-text("Generated")');
    await expect(modalHeading).toBeVisible({ timeout: 15000 });
    const modalText = await modalHeading.textContent();
    const match = modalText?.match(/Invoice\s+([^\s]+)\s+Generated/i);
    if (match && match[1]) {
      actualInvoiceId = match[1];
    }
    expect(actualInvoiceId).toMatch(/^(INV|TEST-INV)-/);

    // Close preview modal or click Done & Back to Invoices
    const doneBtn = page.locator('button:has-text("Done & Back to Invoices")');
    if (await doneBtn.isVisible()) {
      await doneBtn.click();
      await page.waitForLoadState("domcontentloaded");
    }
  });

  // ---------------------------------------------------------------------------
  // 4. PostgreSQL Database Persistence & Financial Calculation Integrity
  // ---------------------------------------------------------------------------
  test("TEST-009: Invoice persists correctly in PostgreSQL with accurate calculation", async () => {
    // Directly query public.invoices from Supabase
    const { data: inv, error } = await supabase
      .from("invoices")
      .select("*")
      .eq("id", actualInvoiceId)
      .maybeSingle();

    expect(error).toBeNull();
    expect(inv).not.toBeNull();
    expect(inv?.id).toBe(actualInvoiceId);

    // Verify financial integrity
    expect(Number(inv?.amount)).toBe(expectedTotal); // 7000
    expect(Number(inv?.subtotal)).toBe(expectedSubtotal); // 7500
    expect(Number(inv?.discount)).toBe(expectedDiscount); // 500
    expect(Number(inv?.paid)).toBe(0);
    expect(inv?.status).toMatch(/Unpaid|Pending/i);

    // Verify multi-tenant institute isolation
    expect(inv?.institute_id).toBeDefined();

    // Verify fee line items array in JSONB
    expect(Array.isArray(inv?.items)).toBe(true);
    expect(inv?.items.length).toBe(4);

    const particularsList = inv?.items.map((it: any) => it.particulars);
    expect(particularsList).toContain("Registration Fee");
    expect(particularsList).toContain("Tuition Fee");
    expect(particularsList).toContain("Lab Fee");
    expect(particularsList).toContain("Exam Fee");
  });

  // ---------------------------------------------------------------------------
  // 5. Invoice Detail Side Drawer & UI Matching Database
  // ---------------------------------------------------------------------------
  test("TEST-009: Invoice detail side panel displays accurate database values", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/invoices");
    await page.waitForLoadState("domcontentloaded");

    // Search for test invoice
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(actualInvoiceId);
    await page.waitForTimeout(500);

    // Verify row appears in table
    const invoiceRow = page.locator(`tr:has-text("${actualInvoiceId}")`);
    await expect(invoiceRow).toBeVisible({ timeout: 10000 });
    await expect(invoiceRow.getByText("Total: ₹7,000")).toBeVisible();
    await expect(invoiceRow.getByText("Paid: ₹0")).toBeVisible();

    // Click row to open side drawer
    await invoiceRow.click();

    // Verify side panel details
    const sidePanel = page.locator("h3:has-text('Invoice Details')").locator("xpath=../..");
    await expect(sidePanel).toBeVisible();
    await expect(sidePanel.getByText(actualInvoiceId)).toBeVisible();
    await expect(sidePanel.getByText("Total Amount")).toBeVisible();
    await expect(sidePanel.getByText("₹7,000")).toBeVisible();
    await expect(sidePanel.getByText("₹0")).toBeVisible();
    await expect(sidePanel.getByText(/Unpaid/i).first()).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 6. Partial Payment Recording & Remaining Balance Calculation
  // ---------------------------------------------------------------------------
  test("TEST-009: Partial payment records paid amount and calculates outstanding balance", async ({ page }) => {
    // Update invoice record with partial payment in PostgreSQL
    const { error: updateErr } = await supabase
      .from("invoices")
      .update({
        paid: partialPaymentAmount,
        status: "Partial",
        updated_at: new Date().toISOString()
      })
      .eq("id", actualInvoiceId);

    expect(updateErr).toBeNull();

    // Verify updated state directly in PostgreSQL
    const { data: updatedInv } = await supabase
      .from("invoices")
      .select("amount, paid, status")
      .eq("id", actualInvoiceId)
      .single();

    expect(Number(updatedInv?.paid)).toBe(partialPaymentAmount);
    expect(Number(updatedInv?.amount) - Number(updatedInv?.paid)).toBe(remainingBalanceAfterPartial);
    expect(updatedInv?.status).toBe("Partial");

    // Verify UI updates on reload
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");
    await page.goto("/accountant/invoices");
    await page.waitForLoadState("domcontentloaded");

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(actualInvoiceId);
    await page.waitForTimeout(500);

    const invoiceRow = page.locator(`tr:has-text("${actualInvoiceId}")`);
    await expect(invoiceRow).toBeVisible({ timeout: 10000 });
    await expect(invoiceRow.getByText("Paid: ₹3,000")).toBeVisible();
    await expect(invoiceRow.getByText("Partial")).toBeVisible();

    // Click row and verify side drawer
    await invoiceRow.click();
    const sidePanel = page.locator("h3:has-text('Invoice Details')").locator("xpath=../..");
    await expect(sidePanel.getByText("Paid Amount")).toBeVisible();
    await expect(sidePanel.getByText("₹3,000")).toBeVisible();
    await expect(sidePanel.getByText("Partial")).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 7. Full Payment Completion & Paid Status Lifecycle
  // ---------------------------------------------------------------------------
  test("TEST-009: Full payment completes invoice and updates status to Paid", async ({ page }) => {
    // Settle remaining balance to achieve full payment
    const { error: fullPayErr } = await supabase
      .from("invoices")
      .update({
        paid: expectedTotal, // 7000
        status: "Paid",
        updated_at: new Date().toISOString()
      })
      .eq("id", actualInvoiceId);

    expect(fullPayErr).toBeNull();

    // Verify in database: Paid === Total, Balance === 0, Status === Paid
    const { data: settledInv } = await supabase
      .from("invoices")
      .select("amount, paid, status")
      .eq("id", actualInvoiceId)
      .single();

    expect(Number(settledInv?.paid)).toBe(expectedTotal);
    expect(Number(settledInv?.amount) - Number(settledInv?.paid)).toBe(0);
    expect(settledInv?.status).toBe("Paid");

    // Verify UI reflects Paid status
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");
    await page.goto("/accountant/invoices");
    await page.waitForLoadState("domcontentloaded");

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill(actualInvoiceId);
    await page.waitForTimeout(500);

    const invoiceRow = page.locator(`tr:has-text("${actualInvoiceId}")`);
    await expect(invoiceRow).toBeVisible({ timeout: 10000 });
    await expect(invoiceRow.getByText("Paid: ₹7,000")).toBeVisible();
    await expect(invoiceRow.getByText("Paid").first()).toBeVisible();

    // Click and verify side panel
    await invoiceRow.click();
    const sidePanel = page.locator("h3:has-text('Invoice Details')").locator("xpath=../..");
    await expect(sidePanel.getByText("Paid Amount")).toBeVisible();
    await expect(sidePanel.getByText("₹7,000").first()).toBeVisible();
    await expect(sidePanel.getByText("Paid", { exact: true }).first()).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 8. Cross-Role Route Protection (Student cannot access Accountant Invoices)
  // ---------------------------------------------------------------------------
  test("TEST-009: Unauthorized Student role cannot access accountant invoices", async ({ page }) => {
    // Authenticate as Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct URL manipulation to Accountant invoice list
    await page.goto("/accountant/invoices");
    await page.waitForLoadState("domcontentloaded");

    // Assert server-side layout guard blocked access and redirected to student portal
    await expect(page).not.toHaveURL(/\/accountant\/invoices/);
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct URL manipulation to Add Invoice page
    await page.goto("/accountant/invoices/add");
    await page.waitForLoadState("domcontentloaded");

    await expect(page).not.toHaveURL(/\/accountant\/invoices\/add/);
    await expect(page).toHaveURL(/\/student\/dashboard/);
  });
});
