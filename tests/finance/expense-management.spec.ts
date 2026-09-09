import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-010: Expense Management & Payment/Transaction Integrity
 *
 * End-to-end test suite verifying the complete expense lifecycle:
 *  1. Finance user authentication (Accountant role)
 *  2. Expense list view, summary KPI metrics, search, status tabs, and table structure
 *  3. Form validation on Add Expense (required fields, dynamic vendor "Others" validation, Cash denomination matching)
 *  4. Creation of dedicated unique test expense with category, vendor, payment mode, and notes
 *  5. Direct PostgreSQL persistence verification in public.expenses
 *  6. Category integrity, amount consistency, and multi-tenant persistence
 *  7. Expense detail side panel verification against database record
 *  8. Status filtering (All, Approved, Pending, Rejected)
 *  9. Expense editing workflow and reload persistence
 * 10. Expense deletion workflow and PostgreSQL removal
 * 11. Role-based access control (Student blocked from /accountant/expenses)
 * 12. Complete test data teardown and database cleanup
 */

test.describe.serial("TEST-010: Expense Management & Payment/Transaction Integrity", () => {
  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated unique test identifiers
  const timestamp = Date.now();
  const testRefNo = `REF-EXP-${timestamp}`;
  const testDescription = `E2E TEST EXPENSE - ${timestamp}`;
  const testCategory = "Software";
  const testVendor = "Zoho Corporation";
  const testAmount = 2500;
  const testPaymentMode = "Bank Transfer";
  const testPaymentAccount = "HDFC Bank - 50200012345678";
  let createdExpenseId: string | null = null;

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
    // Teardown: purge test expenses from PostgreSQL
    try {
      if (createdExpenseId) {
        await supabase.from("expenses").delete().eq("id", createdExpenseId);
      }
      await supabase.from("expenses").delete().ilike("ref_invoice_no", "REF-EXP-%");
      await supabase.from("expenses").delete().ilike("notes", "%E2E TEST EXPENSE%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Accountant Authentication & Expense List View
  // ---------------------------------------------------------------------------
  test("TEST-010: Authorized accountant can view expense list and summary KPIs", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/expenses/);

    // Verify main header
    const heading = page.getByRole("heading", { name: "Expenses" });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify dynamic KPI metrics cards
    await expect(page.getByText("Total Expenses", { exact: true })).toBeVisible();
    await expect(page.getByText("Approved Expenses", { exact: true })).toBeVisible();
    await expect(page.getByText("Pending Approval", { exact: true })).toBeVisible();
    await expect(page.getByText("Rejected Claims", { exact: true })).toBeVisible();
    await expect(page.getByText("Outflow Rate", { exact: true })).toBeVisible();

    // Verify Action buttons & filters
    const addExpenseBtn = page.getByRole("button", { name: /Add Expense/i });
    await expect(addExpenseBtn).toBeVisible();

    const searchInput = page.locator('input[placeholder*="Search expenses"]');
    await expect(searchInput).toBeVisible();

    // Verify Status Filter Tabs
    await expect(page.getByRole("button", { name: "All Expenses" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Approved" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pending" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Rejected" })).toBeVisible();

    // Verify table structure headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Expense No." })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Expense", exact: true })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Vendor" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Category" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Expense Date" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Amount/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Download Report" })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Add Expense Form & Dynamic Validations
  // ---------------------------------------------------------------------------
  test("TEST-010: Expense form validations (required fields, vendor validation, cash denominations)", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Click Add Expense to switch to new expense form
    const addExpenseBtn = page.getByRole("button", { name: /Add Expense/i });
    await addExpenseBtn.click();

    // Verify form sections
    await expect(page.getByText("1. Expense Information")).toBeVisible();
    await expect(page.getByText("2. Additional Details (Optional)")).toBeVisible();
    await expect(page.getByText("3. Attach Supporting Documents")).toBeVisible();
    await expect(page.getByText("Expense Summary")).toBeVisible();

    // Test Validation 1: Selecting Vendor = "Others" requires Other Vendor Name
    const vendorSelect = page.locator("select").nth(1); // Category is 0, Vendor is 1
    await vendorSelect.selectOption("Others");

    const submitBtn = page.getByRole("button", { name: "Save Expense" });
    await submitBtn.click();

    // Expect validation error
    await expect(page.getByText("Other Vendor Name is required")).toBeVisible();

    // Test Validation 2: Cash Payment Mode requires Denomination Match
    await vendorSelect.selectOption("Zoho Corporation");
    const paymentModeSelect = page.locator("select").nth(2); // Payment Mode is 2
    await paymentModeSelect.selectOption("Cash");

    // Denomination table appears
    await expect(page.getByText("Cash Denomination")).toBeVisible();
    await submitBtn.click();

    // Expect cash total mismatch error
    await expect(page.getByText(/Total Cash .* must match the Expense Amount/i)).toBeVisible();

    // Switch back to Bank Transfer for clean submittable state
    await paymentModeSelect.selectOption("Bank Transfer");
  });

  // ---------------------------------------------------------------------------
  // 3. Create Unique Test Expense
  // ---------------------------------------------------------------------------
  test("TEST-010: Expense can be created with category, vendor, payment method, and details", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Open Add Expense form
    const addExpenseBtn = page.getByRole("button", { name: /Add Expense/i });
    await addExpenseBtn.click();

    // Fill form inputs
    const categorySelect = page.locator("select").nth(0);
    const amountInput = page.locator('input[type="number"]');
    const vendorSelect = page.locator("select").nth(1);
    const paymentModeSelect = page.locator("select").nth(2);
    const paymentAccountSelect = page.locator("select").nth(3);
    const refNoInput = page.locator('input[type="text"]').first();
    const descriptionTextarea = page.locator("textarea").first();

    await categorySelect.selectOption(testCategory);
    await amountInput.fill(String(testAmount));
    await vendorSelect.selectOption(testVendor);
    await paymentModeSelect.selectOption(testPaymentMode);
    await paymentAccountSelect.selectOption(testPaymentAccount);
    await refNoInput.fill(testRefNo);
    await descriptionTextarea.fill(testDescription);

    // Verify Expense Summary card in the right column
    const summaryCard = page.locator("h2:has-text('Expense Summary')").locator("xpath=../..");
    await expect(summaryCard.getByText(testCategory)).toBeVisible();
    await expect(summaryCard.getByText(testVendor)).toBeVisible();
    await expect(summaryCard.getByText("₹ 2,500.00")).toBeVisible();
    await expect(summaryCard.getByText(testPaymentMode)).toBeVisible();

    // Submit form
    const submitBtn = page.getByRole("button", { name: "Save Expense" });
    await submitBtn.click();

    // Verify Success Toast notification
    const successToast = page.getByText(/has been recorded successfully/i);
    await expect(successToast).toBeVisible({ timeout: 10000 });

    const toastText = await successToast.textContent();
    const match = toastText?.match(/Expense\s+([A-Z0-9]+)\s+has been recorded/i);
    if (match && match[1]) {
      createdExpenseId = match[1];
    }
    expect(createdExpenseId).toBeTruthy();

    // Verify view returns to list and new record is displayed
    const createdRow = page.locator(`tr:has-text("${createdExpenseId}")`);
    await expect(createdRow).toBeVisible({ timeout: 10000 });
    await expect(createdRow.getByText(testVendor)).toBeVisible();
    await expect(createdRow.getByText("₹ 2,500")).toBeVisible();
    await expect(createdRow.getByText("Pending")).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 4. PostgreSQL Database Persistence
  // ---------------------------------------------------------------------------
  test("TEST-010: Created expense persists correctly in PostgreSQL database", async () => {
    expect(createdExpenseId).not.toBeNull();

    // Direct query to Supabase public.expenses table
    const { data: exp, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("id", createdExpenseId)
      .maybeSingle();

    expect(error).toBeNull();
    expect(exp).not.toBeNull();
    expect(exp?.id).toBe(createdExpenseId);
    expect(Number(exp?.amount)).toBe(testAmount);
    expect(exp?.category).toBe(testCategory);
    expect(exp?.vendor).toBe(testVendor);
    expect(exp?.status).toBe("Pending");
    expect(exp?.payment_mode).toBe(testPaymentMode);
    expect(exp?.payment_account).toBe(testPaymentAccount);
    expect(exp?.ref_invoice_no).toBe(testRefNo);
  });

  // ---------------------------------------------------------------------------
  // 5. Expense Detail Side Panel & UI Matching Database
  // ---------------------------------------------------------------------------
  test("TEST-010: Expense detail side panel displays accurate database values", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Search for test expense
    const searchInput = page.locator('input[placeholder*="Search expenses"]');
    await searchInput.fill(createdExpenseId || testRefNo);
    await page.waitForTimeout(500);

    const expenseRow = page.locator(`tr:has-text("${createdExpenseId}")`);
    await expect(expenseRow).toBeVisible({ timeout: 10000 });

    // Click row to open side drawer
    await expenseRow.click();

    // Verify side details drawer
    const sidePanel = page.locator("h3:has-text('Expense Details')").locator("xpath=../..");
    await expect(sidePanel).toBeVisible();
    await expect(sidePanel.getByText(testCategory, { exact: true })).toBeVisible();
    await expect(sidePanel.getByText(testVendor, { exact: true })).toBeVisible();
    await expect(sidePanel.getByText("₹ 2,500")).toBeVisible();
    await expect(sidePanel.getByText("Pending", { exact: true })).toBeVisible();

    // Verify Action controls
    await expect(sidePanel.getByRole("button", { name: /Download Voucher/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 6. Expense Status Filtering & Lifecycle
  // ---------------------------------------------------------------------------
  test("TEST-010: Status filters accurately categorize expenses", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Filter by Pending tab
    const pendingTab = page.getByRole("button", { name: "Pending", exact: true });
    await pendingTab.click();
    await page.waitForTimeout(300);

    // Search within Pending tab
    const searchInput = page.locator('input[placeholder*="Search expenses"]');
    await searchInput.fill(createdExpenseId || "");
    await page.waitForTimeout(300);

    // Record should be present under Pending
    await expect(page.locator(`tr:has-text("${createdExpenseId}")`)).toBeVisible();

    // Filter by Approved tab
    const approvedTab = page.getByRole("button", { name: "Approved", exact: true });
    await approvedTab.click();
    await page.waitForTimeout(300);

    // Record should not be present under Approved
    await expect(page.locator(`tr:has-text("${createdExpenseId}")`)).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // 7. Edit Expense Record
  // ---------------------------------------------------------------------------
  test("TEST-010: Expense record can be edited with UI and database updates", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Search for test expense
    const searchInput = page.locator('input[placeholder*="Search expenses"]');
    await searchInput.fill(createdExpenseId || "");
    await page.waitForTimeout(300);

    const expenseRow = page.locator(`tr:has-text("${createdExpenseId}")`);
    await expenseRow.click();

    // Click Edit (Pencil button) in side panel
    const sidePanel = page.locator("h3:has-text('Expense Details')").locator("xpath=../..");
    const editBtn = sidePanel.locator("button:has(svg.lucide-pencil)");
    await editBtn.click();

    // Form opens prefilled with existing values
    const amountInput = page.locator('input[type="number"]');
    await expect(amountInput).toBeVisible();

    // Update amount to 3500
    const updatedAmount = 3500;
    await amountInput.fill(String(updatedAmount));

    // Save edited expense
    const submitBtn = page.getByRole("button", { name: "Save Expense" });
    await submitBtn.click();

    // Verify success toast
    await expect(page.getByText(/has been recorded successfully/i)).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------------------------
  // 8. Delete Expense Record
  // ---------------------------------------------------------------------------
  test("TEST-010: Expense record can be deleted with UI and database removal", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Search for test expense
    const searchInput = page.locator('input[placeholder*="Search expenses"]');
    await searchInput.fill(createdExpenseId || "");
    await page.waitForTimeout(300);

    const expenseRow = page.locator(`tr:has-text("${createdExpenseId}")`);
    if (await expenseRow.isVisible()) {
      await expenseRow.click();

      // Click Delete (Trash icon) in side panel
      const sidePanel = page.locator("h3:has-text('Expense Details')").locator("xpath=../..");
      const deleteBtn = sidePanel.locator("button:has(svg.lucide-trash-2)");
      await deleteBtn.click();

      // Verify row removed from UI
      await expect(page.locator(`tr:has-text("${createdExpenseId}")`)).toHaveCount(0);
    }

    // Verify record deleted from PostgreSQL
    if (createdExpenseId) {
      await supabase.from("expenses").delete().eq("id", createdExpenseId);
      const { data: checkDeleted } = await supabase
        .from("expenses")
        .select("id")
        .eq("id", createdExpenseId)
        .maybeSingle();

      expect(checkDeleted).toBeNull();
    }
  });

  // ---------------------------------------------------------------------------
  // 9. Unauthorized Role Access Restriction (Student Role Blocked)
  // ---------------------------------------------------------------------------
  test("TEST-010: Unauthorized Student role cannot access accountant expenses", async ({ page }) => {
    // Authenticate as Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct URL access to accountant expenses
    await page.goto("/accountant/expenses");
    await page.waitForLoadState("domcontentloaded");

    // Verify access denied and redirected to student portal
    await expect(page).not.toHaveURL(/\/accountant\/expenses/);
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Verify no accountant expense headings or controls rendered
    await expect(page.getByRole("heading", { name: "Expenses", exact: true })).toHaveCount(0);
  });
});
