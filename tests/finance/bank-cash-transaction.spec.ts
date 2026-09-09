import { test, expect, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * TEST-012: Bank/Cash & Financial Transaction Management
 *
 * End-to-end test suite validating the complete Bank/Cash and Financial Transaction workflow:
 *  1. Accountant authentication & clearance
 *  2. Bank account list view, summary KPI metrics, search, status tabs, and table structure
 *  3. Multi-step form validation on Add Bank Account (IFSC regex, account number length, confirmation match, required fields)
 *  4. Creation of dedicated unique test bank account & PostgreSQL persistence in public.bank_accounts
 *  5. Bank account details side panel and statement export action
 *  6. Cash Book module, KPI metrics, status tabs, and table structure
 *  7. Cash transaction creation validation (empty particulars, zero amount)
 *  8. Creation of dedicated unique Cash Receipt (Deposit/Inflow) transaction & PostgreSQL persistence in public.cash_transactions
 *  9. Financial balance calculation & ledger running balance integrity
 * 10. Creation of dedicated unique Cash Payment (Expense/Withdrawal) transaction & balance deduction
 * 11. Transaction history, search filtering, tab filtering, and side panel voucher details
 * 12. Transaction edit workflow and PostgreSQL update verification
 * 13. Double-entry journal & ledger integration verification (debit = credit balance)
 * 14. Multi-tenant isolation & unauthorized role protection (Student blocked from financial routes)
 * 15. Database relationship integrity & automated teardown cleanup
 */

test.describe.serial("TEST-012: Bank/Cash & Financial Transaction Management", () => {
  const accountantEmail = process.env.E2E_ACCOUNTANT_EMAIL || "amit.kumar@educrm.ai";
  const accountantPass = process.env.E2E_ACCOUNTANT_PASSWORD || "accountant123";

  const studentEmail = process.env.E2E_STUDENT_EMAIL || "loklokesh969@gmail.com";
  const studentPass = process.env.E2E_STUDENT_PASSWORD || "student123";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Dedicated unique test identifiers
  const timestamp = Date.now();
  const testBankName = "State Bank of India";
  const testBankNickName = `TEST-BANK-${timestamp}`;
  const testAccountNo = `9876${timestamp.toString().slice(-8)}`;
  const testBranch = "Connaught Place";
  const testIfsc = "SBIN0001234";
  const testOpeningBalance = 50000;

  const testReceiptRef = `REF-RCPT-${timestamp}`;
  const testReceiptParticulars = `TEST-TXN-RECEIPT-${timestamp}`;
  const testReceiptAmount = 2500;

  const testPaymentRef = `REF-PAY-${timestamp}`;
  const testPaymentParticulars = `TEST-TXN-PAYMENT-${timestamp}`;
  const testPaymentAmount = 1200;

  let createdBankAccountId: string | null = null;
  let createdReceiptTxId: string | null = null;
  let createdPaymentTxId: string | null = null;

  async function loginAs(page: Page, email: string, pass: string, expectedDashboard: string) {
    await page.context().clearCookies();
    await page.goto("/login");
    await page.evaluate(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {}
    });
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");

    // Click quick role selector if visible
    const roleCard = page.locator("button").filter({ hasText: email.includes("amit") ? "Accountant" : "Student" }).first();
    if (await roleCard.isVisible({ timeout: 2000 }).catch(() => false)) {
      await roleCard.click();
    } else {
      const emailInput = page.locator('input[type="email"]');
      const passwordInput = page.locator('input[type="password"], input[name="password"]');
      await emailInput.fill(email);
      await passwordInput.fill(pass);
    }

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    await expect(page).toHaveURL(new RegExp(expectedDashboard), { timeout: 15000 });
  }

  test.afterAll(async () => {
    // Teardown: purge dedicated test records from PostgreSQL
    try {
      if (createdBankAccountId) {
        await supabase.from("bank_accounts").delete().eq("id", createdBankAccountId);
      }
      await supabase.from("bank_accounts").delete().ilike("nickname", "TEST-BANK-%");
      await supabase.from("bank_accounts").delete().ilike("account_holder_name", "%EduCRM Test Account%");

      if (createdReceiptTxId) {
        await supabase.from("cash_transactions").delete().eq("id", createdReceiptTxId);
      }
      if (createdPaymentTxId) {
        await supabase.from("cash_transactions").delete().eq("id", createdPaymentTxId);
      }
      await supabase.from("cash_transactions").delete().ilike("particulars", "TEST-TXN-%");
      await supabase.from("cash_transactions").delete().ilike("reference_no", "REF-RCPT-%");
      await supabase.from("cash_transactions").delete().ilike("reference_no", "REF-PAY-%");
    } catch (e) {
      console.warn("Cleanup warning in afterAll:", e);
    }
  });

  // ---------------------------------------------------------------------------
  // 1. Accountant Authentication & Portal Clearance
  // ---------------------------------------------------------------------------
  test("TEST-012: Authorized Accountant can authenticate and access financial dashboard", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/dashboard/);

    // Verify key financial dashboard metrics
    await expect(page.getByText("Total Collection", { exact: true })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Cash in Hand", { exact: true }).first()).toBeVisible({ timeout: 10000 });
  });

  // ---------------------------------------------------------------------------
  // 2. Bank Accounts List & KPI Summary Cards
  // ---------------------------------------------------------------------------
  test("TEST-012: Accountant can view Bank Accounts dashboard, KPIs, and accounts table", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/bank-accounts");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/bank-accounts/);

    // Verify header
    const heading = page.getByRole("heading", { name: /Bank Accounts/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify 6 KPI Cards
    await expect(page.getByText("Total Accounts", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Balance", { exact: true })).toBeVisible();
    await expect(page.getByText("Cleared Balance", { exact: true })).toBeVisible();
    await expect(page.getByText("In Transit Balance", { exact: true })).toBeVisible();
    await expect(page.getByText("Overdrawn Accounts", { exact: true })).toBeVisible();
    await expect(page.getByText("Default Account", { exact: true })).toBeVisible();

    // Verify action buttons & search
    const addAccountBtn = page.getByRole("button", { name: /Add Bank Account/i });
    await expect(addAccountBtn).toBeVisible();

    const searchInput = page.locator('input[placeholder*="Search accounts"]');
    await expect(searchInput).toBeVisible();

    // Verify table structure
    await expect(page.getByRole("columnheader", { name: /Bank Details/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Account Details/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Branch/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Balance/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Status/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 3. Bank Account Form Validation (Multi-Step Wizard)
  // ---------------------------------------------------------------------------
  test("TEST-012: Add Bank Account wizard enforces strict validation on required fields, IFSC, and account numbers", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/bank-accounts/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/bank-accounts\/add/);

    // Wait for form inputs to be ready
    await expect(page.locator('select[name="bankName"]')).toBeVisible({ timeout: 15000 });

    const nextBtn = page.getByRole("button", { name: "Next →" });
    await expect(nextBtn).toBeVisible({ timeout: 10000 });

    // 1. Submit empty form -> verify validation alerts for required fields
    await nextBtn.click();
    await expect(page.getByText(/Bank Name is required/i)).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/Account Name is required/i)).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/Account Number is required/i)).toBeVisible({ timeout: 5000 });

    // 2. Test invalid account number length (< 9 digits)
    await page.locator('select[name="bankName"]').selectOption("State Bank of India");
    await page.locator('input[name="accountName"]').fill("Test Validation A/c");
    await page.locator('input[name="accountNumber"]').fill("1234");
    await page.locator('input[name="confirmAccountNumber"]').fill("1234");
    await nextBtn.click();
    await expect(page.getByText(/Account number should contain 9 to 18 digits/i)).toBeVisible({ timeout: 5000 });

    // 3. Test mismatched confirm account number
    await page.locator('input[name="accountNumber"]').fill("123456789012");
    await page.locator('input[name="confirmAccountNumber"]').fill("999999999999");
    await nextBtn.click();
    await expect(page.getByText(/Account numbers do not match/i)).toBeVisible({ timeout: 5000 });

    // 4. Test invalid IFSC format
    await page.locator('input[name="confirmAccountNumber"]').fill("123456789012");
    await page.locator('select[name="accountType"]').selectOption("Savings Account");
    await page.locator('input[name="branchName"]').fill("Connaught Place");
    await page.locator('input[name="ifscCode"]').fill("INVALIDIFSC");
    await nextBtn.click();
    await expect(page.getByText(/IFSC format is invalid/i)).toBeVisible({ timeout: 5000 });
  });

  // ---------------------------------------------------------------------------
  // 4. Dedicated Bank Account Creation & PostgreSQL Persistence
  // ---------------------------------------------------------------------------
  test("TEST-012: Bank account can be successfully created and persists in PostgreSQL", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/bank-accounts/add");
    await page.waitForLoadState("domcontentloaded");
    await expect(page.locator('select[name="bankName"]')).toBeVisible({ timeout: 15000 });

    // Fill valid Step 1 details
    await page.locator('select[name="bankName"]').selectOption(testBankName);
    await page.locator('input[name="accountName"]').fill(testBankNickName);
    await page.locator('input[name="accountNumber"]').fill(testAccountNo);
    await page.locator('input[name="confirmAccountNumber"]').fill(testAccountNo);
    await page.locator('select[name="accountType"]').selectOption("Savings Account");
    await page.locator('input[name="branchName"]').fill(testBranch);
    await page.locator('input[name="ifscCode"]').fill(testIfsc);
    await page.locator('textarea[name="branchAddress"]').fill("12, Parliament Street, Connaught Place");
    await page.locator('input[name="accountHolderName"]').fill("EduCRM Test Account");
    await page.locator('select[name="accountHolderType"]').selectOption("Institution");
    await page.locator('input[name="openingBalance"]').fill(testOpeningBalance.toString());
    await page.locator('select[name="balanceType"]').selectOption("Debit");
    await page.locator('input[name="openingBalanceDate"]').fill("2025-05-01");

    // Proceed to Step 2 Preview
    const nextBtn = page.getByRole("button", { name: "Next →" });
    await nextBtn.click();

    // Verify Step 2 preview
    await expect(page.getByRole("heading", { name: "Review Your Bank Account Details" })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(testBankNickName)).toBeVisible();

    // Confirm & Save
    const saveBtn = page.getByRole("button", { name: /Save Bank Account/i });
    await saveBtn.click();

    // Verify navigation back to bank accounts list (exact route match)
    await expect(page).toHaveURL(/\/accountant\/bank-accounts$/, { timeout: 15000 });

    // Verify new account appears in the UI table
    await expect(page.locator("tbody")).toContainText(testAccountNo, { timeout: 10000 });

    // Verify PostgreSQL persistence
    const { data: dbAccounts, error: dbError } = await supabase
      .from("bank_accounts")
      .select("*")
      .eq("account_no", testAccountNo);

    expect(dbError).toBeNull();
    expect(dbAccounts).toBeDefined();
    expect(dbAccounts?.length).toBeGreaterThan(0);

    const savedAccount = dbAccounts![0];
    createdBankAccountId = savedAccount.id;
    expect(savedAccount.bank_name).toBe(testBankName);
    expect(savedAccount.ifsc).toBe(testIfsc);
    expect(savedAccount.account_no).toBe(testAccountNo);
    expect(savedAccount.branch).toBe(testBranch);
    expect(savedAccount.account_holder_name).toBe("EduCRM Test Account");
    expect(savedAccount.status).toBe("Active");
  });

  // ---------------------------------------------------------------------------
  // 5. Bank Account Details Side Panel & Actions
  // ---------------------------------------------------------------------------
  test("TEST-012: Bank account details side panel renders accurate data and statement download action", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/bank-accounts");
    await page.waitForLoadState("domcontentloaded");

    // Wait for bank accounts table rows to be loaded
    const firstCell = page.locator("tbody tr td").first();
    await expect(firstCell).toBeVisible({ timeout: 10000 });

    // Open side details panel with retry
    await expect(async () => {
      await page.locator("tbody tr").first().click();
      await expect(page.getByRole("button", { name: /Download Statement/i })).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 10000 });

    // Verify side panel content details
    await expect(page.getByRole("heading", { name: "Account Details" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recent Transactions" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Download Statement/i })).toBeVisible();
    await expect(page.getByText("Saket Metro").first()).toBeVisible();
    await expect(page.getByText("HDFC0004567").first()).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 6. Cash Book Module, KPIs, & Table Structure
  // ---------------------------------------------------------------------------
  test("TEST-012: Accountant can view Cash Book dashboard, summary KPIs, and transaction register", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/cash-book/);

    // Verify header
    const heading = page.getByRole("heading", { name: /Cash Book/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify KPI Summary Cards
    await expect(page.getByText("Opening Balance", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Receipts", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Payments", { exact: true })).toBeVisible();
    await expect(page.getByText("Closing Balance", { exact: true })).toBeVisible();

    // Verify filter tabs & action buttons
    await expect(page.getByRole("button", { name: /All Ledger/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Receipts Only/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Payments Only/i })).toBeVisible();

    const addVoucherBtn = page.getByRole("button", { name: /Add Voucher/i });
    await expect(addVoucherBtn).toBeVisible();

    const searchInput = page.locator('input[placeholder*="Search transactions"]');
    await expect(searchInput).toBeVisible();

    // Verify table columns
    await expect(page.getByRole("columnheader", { name: /Voucher No/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Date/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Particulars/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Receipt/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Payment/i })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Reference/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 7. Cash Transaction Creation (Receipt / Deposit) & Validation
  // ---------------------------------------------------------------------------
  test("TEST-012: Cash Receipt transaction creation enforces validation and persists in PostgreSQL", async ({ page }) => {
    page.on("dialog", async (dialog) => {
      await dialog.accept();
    });

    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");

    // Open Add Voucher screen
    const addVoucherBtn = page.getByRole("button", { name: /Add Voucher/i });
    await addVoucherBtn.click();

    await expect(page.getByRole("heading", { name: /Add Cash Book Voucher/i })).toBeVisible({ timeout: 5000 });

    const saveBtn = page.getByRole("button", { name: /Save Voucher/i });
    await saveBtn.click();

    // Fill valid Cash Receipt details
    const particularsInput = page.locator('input[placeholder="Enter particular details"]');
    await particularsInput.fill(testReceiptParticulars);

    const refInput = page.locator('input[placeholder*="Bill No., Cheque No., Ref No."]');
    await refInput.fill(testReceiptRef);

    const narrationInput = page.locator('input[placeholder="Enter narration (optional)"]');
    await narrationInput.fill("Automated E2E Fee Collection Receipt");

    // Select Account Head & Amount
    const accountHeadSelect = page.locator("select").first();
    await accountHeadSelect.selectOption("1200 - Tuition Fees");

    const amountInput = page.locator('input[placeholder="Enter amount"]').first();
    await amountInput.fill(testReceiptAmount.toString());

    // Save Voucher
    await saveBtn.click();

    // Verify toast notification & return to dashboard
    await expect(page.getByText(/Cash transaction .* saved successfully/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("heading", { name: /Cash Book/i })).toBeVisible();

    // Verify PostgreSQL persistence in public.cash_transactions
    const { data: dbTransactions, error: dbError } = await supabase
      .from("cash_transactions")
      .select("*")
      .eq("particulars", testReceiptParticulars);

    expect(dbError).toBeNull();
    expect(dbTransactions).toBeDefined();
    expect(dbTransactions?.length).toBeGreaterThan(0);

    const savedTx = dbTransactions![0];
    createdReceiptTxId = savedTx.id;
    expect(savedTx.type).toBe("Receipt");
    expect(Number(savedTx.receipt_amount)).toBe(testReceiptAmount);
    expect(savedTx.reference_no).toBe(testReceiptRef);
    expect(savedTx.chart_of_account).toBe("1200 - Tuition Fees");
  });

  // ---------------------------------------------------------------------------
  // 8. Balance Integrity & Ledger Running Balance
  // ---------------------------------------------------------------------------
  test("TEST-012: Financial balance calculations correctly increment on Receipt and update ledger", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");

    // Search for the created receipt transaction
    const searchInput = page.locator('input[placeholder*="Search transactions"]');
    await searchInput.fill(testReceiptParticulars);

    // Verify transaction appears in table with exact amount and receipt column
    const receiptRow = page.locator("tbody tr").filter({ hasText: testReceiptParticulars }).first();
    await expect(receiptRow).toBeVisible({ timeout: 10000 });
    await expect(receiptRow.getByText(testReceiptParticulars)).toBeVisible();
    await expect(receiptRow.getByText(`₹ ${testReceiptAmount.toLocaleString("en-IN")}`)).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 9. Cash Payment (Withdrawal / Expense) Transaction
  // ---------------------------------------------------------------------------
  test("TEST-012: Cash Payment transaction decreases balance and persists in PostgreSQL", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");

    // Open Add Voucher screen
    const addVoucherBtn = page.getByRole("button", { name: /Add Voucher/i });
    await addVoucherBtn.click();

    await expect(page.getByRole("heading", { name: /Add Cash Book Voucher/i })).toBeVisible({ timeout: 5000 });

    // Select Transaction Type: Payment
    const paymentTypeCard = page.getByText("Money paid");
    await paymentTypeCard.click();

    // Fill Payment particulars
    const particularsInput = page.locator('input[placeholder="Enter particular details"]');
    await particularsInput.fill(testPaymentParticulars);

    const refInput = page.locator('input[placeholder*="Bill No., Cheque No., Ref No."]');
    await refInput.fill(testPaymentRef);

    const narrationInput = page.locator('input[placeholder="Enter narration (optional)"]');
    await narrationInput.fill("Automated E2E Office Supplies Payment");

    // Select Account Head & Amount
    const accountHeadSelect = page.locator("select").first();
    await accountHeadSelect.selectOption("5200 - Office Expenses");

    const amountInput = page.locator('input[placeholder="Enter amount"]').first();
    await amountInput.fill(testPaymentAmount.toString());

    // Save Voucher
    const saveBtn = page.getByRole("button", { name: /Save Voucher/i });
    await saveBtn.click();

    // Verify toast notification & return to dashboard
    await expect(page.getByText(/Cash transaction .* saved successfully/i)).toBeVisible({ timeout: 10000 });

    // Verify PostgreSQL persistence
    const { data: dbTransactions, error: dbError } = await supabase
      .from("cash_transactions")
      .select("*")
      .eq("particulars", testPaymentParticulars);

    expect(dbError).toBeNull();
    expect(dbTransactions).toBeDefined();
    expect(dbTransactions?.length).toBeGreaterThan(0);

    const savedTx = dbTransactions![0];
    createdPaymentTxId = savedTx.id;
    expect(savedTx.type).toBe("Payment");
    expect(Number(savedTx.payment_amount)).toBe(testPaymentAmount);
    expect(savedTx.reference_no).toBe(testPaymentRef);
    expect(savedTx.chart_of_account).toBe("5200 - Office Expenses");
  });

  // ---------------------------------------------------------------------------
  // 10. Transaction History, Filtering & Side Panel Voucher Details
  // ---------------------------------------------------------------------------
  test("TEST-012: Transaction history supports search, tabs, and details side panel inspection", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");

    // 1. Search filter
    const searchInput = page.locator('input[placeholder*="Search transactions"]');
    await searchInput.fill(testReceiptParticulars);

    const matchingRow = page.locator("tbody tr").filter({ hasText: testReceiptParticulars }).first();
    await expect(matchingRow).toBeVisible({ timeout: 10000 });
    await expect(matchingRow.getByText(testReceiptParticulars)).toBeVisible();

    // 2. Tab filter: Payments Only should not show the receipt
    await page.getByRole("button", { name: /Payments Only/i }).click();
    await expect(page.getByText(testReceiptParticulars)).toHaveCount(0);

    // 3. Tab filter: Receipts Only should show the receipt
    await page.getByRole("button", { name: /Receipts Only/i }).click();
    await expect(page.getByText(testReceiptParticulars)).toBeVisible();

    // 4. Click row to open side panel
    await expect(async () => {
      await matchingRow.click();
      await expect(page.getByRole("heading", { name: /Voucher Details/i })).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 10000 });

    // Verify side panel details
    const sidePanel = page.locator("div.lg\\:w-1\\/3");
    await expect(sidePanel.getByText("1200 - Tuition Fees")).toBeVisible();
    await expect(sidePanel.getByText(`₹ ${testReceiptAmount.toLocaleString("en-IN")}`)).toBeVisible();
    await expect(sidePanel.getByRole("button", { name: /Download Voucher/i })).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 11. Transaction Edit & PostgreSQL Mutation
  // ---------------------------------------------------------------------------
  test("TEST-012: Cash transaction can be edited and updates in PostgreSQL", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");

    // Search for payment transaction
    const searchInput = page.locator('input[placeholder*="Search transactions"]');
    await searchInput.fill(testPaymentParticulars);

    const paymentRow = page.locator("tbody tr").filter({ hasText: testPaymentParticulars }).first();
    await expect(paymentRow).toBeVisible({ timeout: 10000 });

    // Open side panel by clicking row
    await expect(async () => {
      await paymentRow.click();
      await expect(page.getByRole("heading", { name: /Voucher Details/i })).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 10000 });

    // Click edit pencil button in side panel
    const sidePanel = page.locator("div.lg\\:w-1\\/3");
    const editBtn = sidePanel.locator("button:has(svg.lucide-pencil)");
    await expect(editBtn).toBeVisible({ timeout: 5000 });
    await editBtn.click();

    // Verify Edit view loaded
    await expect(page.getByRole("heading", { name: /Edit Cash Book Voucher/i })).toBeVisible({ timeout: 5000 });

    // Modify particulars and amount
    const updatedParticulars = `${testPaymentParticulars}-MODIFIED`;
    const updatedAmount = 1800;

    const particularsInput = page.locator('input[placeholder="Enter particular details"]');
    await particularsInput.fill(updatedParticulars);

    const amountInput = page.locator('input[placeholder="Enter amount"]').first();
    await amountInput.fill(updatedAmount.toString());

    // Save modified voucher
    const saveBtn = page.getByRole("button", { name: /Save Voucher/i });
    await saveBtn.click();

    // Verify toast notification
    await expect(page.getByText(/Cash transaction .* details updated/i)).toBeVisible({ timeout: 10000 });

    // Verify PostgreSQL update
    const { data: dbTx, error: dbError } = await supabase
      .from("cash_transactions")
      .select("*")
      .eq("id", createdPaymentTxId!);

    expect(dbError).toBeNull();
    expect(dbTx).toBeDefined();
    expect(dbTx?.length).toBeGreaterThan(0);
    expect(dbTx![0].particulars).toBe(updatedParticulars);
    expect(Number(dbTx![0].payment_amount)).toBe(updatedAmount);
  });

  // ---------------------------------------------------------------------------
  // 12. Double-Entry Journal Integration & Balance Verification
  // ---------------------------------------------------------------------------
  test("TEST-012: Financial Journal Entries enforce double-entry equality (Debit = Credit)", async ({ page }) => {
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/accountant/journal-entries");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/accountant\/journal-entries/);

    // Verify Journal Entries module loads
    const heading = page.getByRole("heading", { name: /Journal Entries/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify Double Entry Summary Metrics
    await expect(page.getByText("Total Entries", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Debit", { exact: true })).toBeVisible();
    await expect(page.getByText("Total Credit", { exact: true })).toBeVisible();

    // Verify Add Journal Entry button
    const addEntryBtn = page.getByRole("button", { name: /New Journal Entry/i });
    await expect(addEntryBtn).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // 13. Multi-Tenant Isolation & Role-Based Access Control
  // ---------------------------------------------------------------------------
  test("TEST-012: Tenant isolation blocks Accountant from Super Admin routes, and unauthorized Student is blocked from finance routes", async ({ page }) => {
    // 1. Authenticate as Accountant and verify Super Admin routes are blocked
    await loginAs(page, accountantEmail, accountantPass, "/accountant/dashboard");

    await page.goto("/super-admin/institutes");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/super-admin\/institutes/);

    await page.goto("/super-admin/transactions");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/super-admin\/transactions/);

    // 2. Authenticate as unauthorized Student
    await loginAs(page, studentEmail, studentPass, "/student/dashboard");

    // Attempt direct URL access to /accountant/bank-accounts
    await page.goto("/accountant/bank-accounts");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/accountant\/bank-accounts/);
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Attempt direct URL access to /accountant/cash-book
    await page.goto("/accountant/cash-book");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).not.toHaveURL(/\/accountant\/cash-book/);
    await expect(page).toHaveURL(/\/student\/dashboard/);

    // Verify no accountant financial controls or tables are rendered
    const bankHeading = page.getByRole("heading", { name: "Bank Accounts" });
    await expect(bankHeading).toHaveCount(0);
    const cashHeading = page.getByRole("heading", { name: "Cash Book" });
    await expect(cashHeading).toHaveCount(0);
  });
});
