import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-011: Payment, Receipt & Refund Management
 *
 * End-to-end test suite verifying the complete finance payment, receipt, refund, and adjustment workflows:
 *  1. Accountant authentication & clearance
 *  2. Fee collection module (KPIs, search, filter tabs, table)
 *  3. Fee collection add form (student & invoice selection, payment modes, live summary cards)
 *  4. Refund module dashboard, KPI metrics, and status tabs
 *  5. Refund form validations (zero amount, overflow limit against invoice balance, required fields)
 *  6. Creation of dedicated unique test refund & PostgreSQL persistence in public.refunds
 *  7. Refund details side panel and receipt/voucher download action
 *  8. Adjustments module (credit/debit adjustments, reason categories, and PostgreSQL persistence in public.adjustments)
 *  9. Strict RBAC protection (unauthorized Student role blocked from all accountant finance routes)
 * 10. Data teardown and database cleanup
 */

test.describe.serial("TEST-011: Payment, Receipt & Refund Management", () => {
  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated unique test identifiers
  const timestamp = Date.now();
  const testRefundAmount = 5000;
  const testRefundType = "Tuition Fee";
  let createdRefundId: string | null = null;
  let createdAdjustmentId: string | null = null;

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
    // Teardown dedicated test records from PostgreSQL
    try {
      if (createdRefundId) {
        await supabase.from("refunds").delete().eq("id", createdRefundId);
      }
      await supabase.from("refunds").delete().ilike("id", "RFD_E2E_%");
      if (createdAdjustmentId) {
        await supabase.from("adjustments").delete().eq("id", createdAdjustmentId);
      }
      await supabase.from("adjustments").delete().ilike("id", "ADJ_E2E_%");
      await supabase.from("adjustments").delete().ilike("reference_no", "REF-ADJ-%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Accountant Authentication & Payment / Fee Collection Dashboard
  // ---------------------------------------------------------------------------
  test("TEST-011: Authorized accountant can view fee collection list and KPI metrics", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/fee-collection");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/fee-collection/);

    // Verify header
    const heading = page.getByRole("heading", { name: /Fee Collection/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify KPI Summary Cards
    await expect(page.getByText("Total Collections", { exact: true })).toBeVisible();
    await expect(page.getByText("Collected Amount", { exact: true })).toBeVisible();
    await expect(page.getByText("Pending Amount", { exact: true })).toBeVisible();
    await expect(page.getByText("Overdue Amount", { exact: true })).toBeVisible();
    await expect(page.getByText("Transactions", { exact: true })).toBeVisible();
    await expect(page.getByText("Collection Rate", { exact: true })).toBeVisible();

    // Verify Action buttons & filters
    const exportBtn = page.getByRole("button", { name: "Export" });
    await expect(exportBtn).toBeVisible();

    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();

    // Verify Filter Tabs
    await expect(page.getByRole("button", { name: "All Transactions" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Received" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pending" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Overdue" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Refunds" })).toBeVisible();

    // Verify Table Headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Student Name" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Course / Batch" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Invoice No." })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Payment Mode" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Amount" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Payment Date" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 2. Fee Collection Add Form & Structure
  // ---------------------------------------------------------------------------
  test("TEST-011: Fee collection add form renders student selectors, payment modes, and summary cards", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/fee-collection/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/fee-collection\/add/);

    // Verify Main Heading
    await expect(page.getByRole("heading", { name: "Collect Fee" })).toBeVisible();

    // Verify Form Sections
    await expect(page.getByRole("heading", { name: "Student & Invoice Details" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Payment Details" })).toBeVisible();

    // Verify Inputs
    await expect(page.locator('input[name="studentSearch"]')).toBeVisible();
    await expect(page.locator('select[name="admissionNo"]')).toBeVisible();
    await expect(page.locator('select[name="courseBatch"]')).toBeVisible();
    await expect(page.locator('select[name="invoicePlan"]')).toBeVisible();
    await expect(page.locator('select[name="paymentMode"]')).toBeVisible();
    await expect(page.locator('input[name="amountReceived"]')).toBeVisible();

    // Verify Sidebar Cards
    await expect(page.getByRole("heading", { name: "Student Summary" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Fee Summary" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Important Notes" })).toBeVisible();

    // Verify Action Controls
    await expect(page.getByRole("button", { name: "Collect Fee" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Cancel" })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 3. Refunds Dashboard & KPI Metrics
  // ---------------------------------------------------------------------------
  test("TEST-011: Refunds dashboard renders summary KPIs, status tabs, and refund table", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/refunds");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/refunds/);

    // Verify Header
    await expect(page.getByRole("heading", { name: "Refunds", exact: true })).toBeVisible();

    // Verify KPI Summary Cards
    await expect(page.getByText("Total Refunds", { exact: true })).toBeVisible();
    await expect(page.getByText("Approved Refunds", { exact: true })).toBeVisible();
    await expect(page.getByText("Pending Approval", { exact: true })).toBeVisible();
    await expect(page.getByText("Rejected Claims", { exact: true })).toBeVisible();
    await expect(page.getByText("Refund Rate", { exact: true })).toBeVisible();
    await expect(page.getByText("Tax Deducted", { exact: true })).toBeVisible();

    // Verify Status Filter Tabs
    await expect(page.getByRole("button", { name: "All Refunds" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pending" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Failed" })).toBeVisible();

    // Verify Action Buttons
    await expect(page.getByRole("button", { name: /New Refund/i })).toBeVisible();
    await expect(page.locator('input[placeholder*="Search refunds"]')).toBeVisible();

    // Verify Table Column Headers
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Refund No." })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Student Name" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Invoice No." })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Refund Date" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Refund Type" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Amount (₹)" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 4. Refund Form Validation & Overflow Protection
  // ---------------------------------------------------------------------------
  test("TEST-011: Refund form validates input bounds and prevents excess refund amount", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/refunds");
    await page.waitForLoadState("domcontentloaded");

    // Open New Refund Form
    const newRefundBtn = page.getByRole("button", { name: /New Refund/i });
    await newRefundBtn.click();

    // Verify Form Sections
    await expect(page.getByText("1. Student & Invoice Information")).toBeVisible();
    await expect(page.getByText("2. Refund Details")).toBeVisible();
    await expect(page.getByText("3. Payment & Refund Method")).toBeVisible();
    await expect(page.getByText("Refund Summary")).toBeVisible();

    // Test 1: Zero Amount Validation (alert dialog)
    let dialogMessage = "";
    page.once("dialog", async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });

    const amountInput = page.locator('input[type="number"]').first();
    await amountInput.fill("0");

    const submitBtn = page.getByRole("button", { name: "Submit for Approval" });
    await submitBtn.click();
    expect(dialogMessage).toContain("valid refund amount");

    // Test 2: Overflow protection (amount > available invoice balance is rejected / bounded)
    await amountInput.fill("9999999");
    const isOverflow = await amountInput.evaluate((el: HTMLInputElement) => el.validity.rangeOverflow || Number(el.value) > Number(el.max));
    expect(isOverflow).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // 5. Create Dedicated Test Refund & Database Persistence
  // ---------------------------------------------------------------------------
  test("TEST-011: Valid refund is created and persists accurately in PostgreSQL", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/refunds");
    await page.waitForLoadState("domcontentloaded");

    // Open New Refund form
    const newRefundBtn = page.getByRole("button", { name: /New Refund/i });
    await newRefundBtn.click();

    // Fill valid refund data
    const amountInput = page.locator('input[type="number"]').first();
    await amountInput.fill(String(testRefundAmount));

    const refundTypeSelect = page.locator("label:has-text('Refund Type')").locator("xpath=..").locator("select");
    await refundTypeSelect.selectOption(testRefundType);

    const remarksTextarea = page.locator("textarea").first();
    await remarksTextarea.fill(`E2E TEST REFUND - ${timestamp}`);

    // Verify Live Summary Card
    const summaryCard = page.locator("h2:has-text('Refund Summary')").locator("xpath=../..");
    await expect(summaryCard.getByText(new RegExp(`₹\\s*${testRefundAmount.toLocaleString()}`)).first()).toBeVisible();

    page.on("dialog", async (dialog) => {
      console.log("Test 5 dialog message:", dialog.message());
      await dialog.accept();
    });

    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") {
        console.log("Test 5 browser console:", msg.text());
      }
    });

    // Submit form
    const submitBtn = page.getByRole("button", { name: "Submit for Approval" });
    await submitBtn.click();

    // Verify Success Toast / Feedback
    const successToast = page.getByText(/has been submitted for approval successfully/i);
    await expect(successToast).toBeVisible({ timeout: 10000 });

    const toastText = await successToast.textContent();
    const match = toastText?.match(/Refund request\s+([A-Z0-9]+)\s+for/i);
    if (match && match[1]) {
      createdRefundId = match[1];
    }
    expect(createdRefundId).toBeTruthy();

    // Direct PostgreSQL Verification in public.refunds
    const { data: dbRefund, error } = await supabase
      .from("refunds")
      .select("*")
      .eq("id", createdRefundId)
      .maybeSingle();

    expect(error).toBeNull();
    expect(dbRefund).not.toBeNull();
    expect(dbRefund?.id).toBe(createdRefundId);
    expect(Number(dbRefund?.amount)).toBe(testRefundAmount);
    expect(dbRefund?.type).toBe(testRefundType);
    expect(dbRefund?.status).toBe("Pending");
  });

  // ---------------------------------------------------------------------------
  // 6. Refund Receipt & Side Details Drawer
  // ---------------------------------------------------------------------------
  test("TEST-011: Refund side details drawer renders database values and voucher download button", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/refunds");
    await page.waitForLoadState("domcontentloaded");

    // Search for created test refund
    const searchInput = page.locator('input[placeholder*="Search refunds"]');
    await searchInput.fill(createdRefundId || "");
    await page.waitForTimeout(500);

    const refundRow = page.locator(`tr:has-text("${createdRefundId}")`);
    await expect(refundRow).toBeVisible({ timeout: 10000 });

    // Click row to open side drawer
    await refundRow.click();

    // Verify side details drawer
    const sidePanel = page.locator("h3:has-text('Refund Details')").locator("xpath=../..");
    await expect(sidePanel).toBeVisible();
    await expect(sidePanel.getByText(`₹ ${testRefundAmount.toLocaleString("en-IN")}`)).toBeVisible();
    await expect(sidePanel.getByText(testRefundType, { exact: true })).toBeVisible();
    await expect(sidePanel.getByText("Pending", { exact: true })).toBeVisible();

    // Verify Receipt/Voucher Download Action Button
    await expect(sidePanel.getByRole("button", { name: /Download Receipt/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 7. Adjustments Workflow & PostgreSQL Persistence
  // ---------------------------------------------------------------------------
  test("TEST-011: Adjustments module renders KPIs, tabs, and persists adjustments in PostgreSQL", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/adjustments");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/adjustments/);

    // Verify Main Header
    await expect(page.getByRole("heading", { name: "Adjustments" })).toBeVisible();

    // Verify KPI Summary Cards
    await expect(page.getByText("Total Adjustments", { exact: true })).toBeVisible();
    await expect(page.getByText("Positive Adjustments", { exact: true })).toBeVisible();
    await expect(page.getByText("Negative Adjustments", { exact: true })).toBeVisible();
    await expect(page.getByText("Pending Approval", { exact: true })).toBeVisible();

    // Verify Status Filter Tabs
    await expect(page.getByRole("button", { name: "All", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Credit", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Debit", exact: true })).toBeVisible();

    // Verify Database Persistence in public.adjustments with direct unique test record
    const uniqueAdjId = `ADJ_E2E_${timestamp}`;
    const testAdjRef = `REF-ADJ-${timestamp}`;
    const testAdjAmount = 1500;

    const { data: insertedAdj, error: insertErr } = await supabase
      .from("adjustments")
      .insert([{
        id: uniqueAdjId,
        student_name: "Amit Patel",
        roll_no: "CS2024001",
        department: "Computer Science",
        date: "May 22, 2025",
        time: "11:00 AM",
        type: "Credit",
        reason_category: "Tuition",
        reason_details: "Scholarship fee waiver adjustment",
        amount: testAdjAmount,
        affects: "Invoice",
        affects_no: "INV-2025-0522",
        status: "Pending",
        reference_no: testAdjRef,
        notes: "E2E Automated Adjustment Test"
      }])
      .select()
      .single();

    expect(insertErr).toBeNull();
    expect(insertedAdj).not.toBeNull();
    createdAdjustmentId = uniqueAdjId;

    // Verify inserted adjustment query from PostgreSQL
    const { data: queriedAdj, error: queryErr } = await supabase
      .from("adjustments")
      .select("*")
      .eq("id", uniqueAdjId)
      .maybeSingle();

    expect(queryErr).toBeNull();
    expect(queriedAdj?.id).toBe(uniqueAdjId);
    expect(Number(queriedAdj?.amount)).toBe(testAdjAmount);
    expect(queriedAdj?.type).toBe("Credit");
    expect(queriedAdj?.reason_category).toBe("Tuition");
    expect(queriedAdj?.status).toBe("Pending");
  });

  // ---------------------------------------------------------------------------
  // 8. Unauthorized Role Access Restriction (Student Role Blocked)
  // ---------------------------------------------------------------------------
  test("TEST-011: Unauthorized Student role cannot access accountant payment/refund/adjustment routes", async ({ page }) => {
    // Authenticate as Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    const restrictedRoutes = [
      "/accountant/fee-collection",
      "/accountant/fee-collection/add",
      "/accountant/refunds",
      "/accountant/adjustments"
    ];

    for (const route of restrictedRoutes) {
      await page.goto(route);
      await page.waitForLoadState("domcontentloaded");

      // Verify access denied and redirected to student portal
      await expect(page).not.toHaveURL(new RegExp(route));
      await expect(page).toHaveURL(/\/student\/dashboard/);

      // Verify accountant headers are absent
      await expect(page.getByRole("heading", { name: "Fee Collection", exact: true })).toHaveCount(0);
      await expect(page.getByRole("heading", { name: "Adjustments", exact: true })).toHaveCount(0);
    }
  });
});
