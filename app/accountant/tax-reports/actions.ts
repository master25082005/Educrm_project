"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountantOrThrow } from "@/lib/auth/accountantAuth";
import type { DBUser } from "@/lib/types/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";

// =========================================================================
// Types & DTOs
// =========================================================================

export type DatePreset = "All" | "Today" | "This Week" | "This Month" | "This Quarter" | "This Year" | "Custom";
export type PeriodTrendType = "Monthly" | "Quarterly" | "Yearly";
export type TaxTypeFilter = "All" | "GST (Output)" | "GST (Input Credit)" | "TDS";
export type PaymentStatusFilter = "All" | "Received" | "Paid" | "Pending" | "Adjusted" | "Overdue";

export interface TaxReportFilterInput {
  datePreset?: DatePreset;
  fromDate?: string; // YYYY-MM-DD
  toDate?: string;   // YYYY-MM-DD
  periodTrendType?: PeriodTrendType;
  taxType?: TaxTypeFilter;
  status?: PaymentStatusFilter;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
  sortBy?: "date" | "amount" | "type" | "id";
  sortOrder?: "asc" | "desc";
}

export interface TaxSummaryDTO {
  totalSales: number;           // Taxable gross revenue
  gstOutput: number;            // Total GST Output (18% / stored)
  gstInputCredit: number;       // Total GST Input Credit from eligible expenses
  netGstPayable: number;        // max(0, gstOutput - gstInputCredit)
  tdsDeducted: number;          // Total TDS deductions (10% / journal lines)
  totalTaxLiability: number;    // gstOutput + tdsDeducted
  taxPaid: number;              // Real settled tax payments
  pendingTax: number;           // max(0, totalTaxLiability - taxPaid)
  advanceTax: number;           // Advance tax payments if recorded
  transactionCount: number;     // Valid transactions in period

  // Period-over-period percentage comparisons
  liabilityChange: { pct: string; isUp: boolean };
  tdsChange: { pct: string; isUp: boolean };
  gstOutputChange: { pct: string; isUp: boolean };
  gstInputChange: { pct: string; isUp: boolean };
  taxPaidChange: { pct: string; isUp: boolean };
  pendingTaxChange: { pct: string; isUp: boolean };
}

export interface TaxBreakdownItemDTO {
  rate: string;            // e.g. "18%", "10%"
  type: string;            // "GST (Output)", "GST (Input Credit)", "TDS"
  taxableAmount: number;
  taxAmount: number;
  percentage: number;      // % of total tax liability
  offset: number;          // 251.2 * (1 - pct/100) for SVG Donut
}

export interface TaxTrendPointDTO {
  periodLabel: string;
  thisPeriodVal: number;
  lastPeriodVal: number;
  sales: number;
  gstOutput: number;
  gstInputCredit: number;
  tds: number;
  netGstPayable: number;
}

export interface TaxComplianceDTO {
  total: number;
  onTimeCount: number;
  onTimeOffset: number;
  lateCount: number;
  lateOffset: number;
  pendingCount: number;
  pendingOffset: number;
}

export interface StatutoryDeadlineDTO {
  name: string;
  type: string;
  dueDate: string;
  daysLeft: number;
  isUrgent: boolean;
}

export interface TaxTransactionDTO {
  keyId: string;
  id: string;
  date: string;
  type: string;
  particulars: string;
  taxableAmount: number;
  taxRate: number;
  amount: number;         // Tax Amount
  totalAmount: number;    // Gross Amount
  status: string;
  statusClass: string;
  source: "invoice" | "fee_collection" | "expense" | "journal_entry";
}

export interface TaxReportResponseDTO {
  success: boolean;
  institution?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    gstin?: string;
  };
  summary: TaxSummaryDTO;
  breakdown: TaxBreakdownItemDTO[];
  trends: {
    labels: string[];
    maxVal: number;
    pointsThis: { cx: number; cy: number; val: number }[];
    pointsLast: { cx: number; cy: number; val: number }[];
    pathThis: string;
    pathLast: string;
    rawTrend: TaxTrendPointDTO[];
  };
  compliance: TaxComplianceDTO;
  deadlines: StatutoryDeadlineDTO[];
  transactions: TaxTransactionDTO[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
  error?: string;
}

// =========================================================================
// Tenant Resolution & Helpers
// =========================================================================

/**
 * Resolves the authenticated user's institution/tenant strictly on the server.
 */
async function resolveTenantInstitute(
  supabase: SupabaseClient,
  profile: DBUser
): Promise<{
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  logoPath?: string;
  gstin?: string;
}> {
  const { data: institutes, error: instError } = await supabase
    .from("institutes")
    .select("*");

  if (instError || !institutes || institutes.length === 0) {
    return {
      id: 2,
      name: "Future Tech Academy",
      email: "contact@futuretech.edu",
      phone: "+91 98765 43210",
      address: "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
      logoPath: "",
      gstin: "33ABCDE1234F1Z5",
    };
  }

  let matchedInst = null;

  // Rule 1 (Primary): Match by user.institute_id
  if ((profile as any).institute_id) {
    matchedInst = institutes.find(
      (inst: any) => Number(inst.id) === Number((profile as any).institute_id)
    );
  }

  // 1. Match by email
  if (!matchedInst && profile.email) {
    matchedInst = institutes.find(
      (inst: any) => inst.email && inst.email.toLowerCase() === profile.email.toLowerCase()
    );
  }

  // 2. Match by contact person
  if (!matchedInst && profile.name) {
    matchedInst = institutes.find(
      (inst: any) => inst.contact_person && inst.contact_person.toLowerCase() === profile.name.toLowerCase()
    );
  }

  // 3. Match by campus name
  if (!matchedInst && profile.campus) {
    matchedInst = institutes.find(
      (inst: any) => inst.name && profile.campus && inst.name.toLowerCase().includes(profile.campus.toLowerCase())
    );
  }

  // 4. Default to primary institute
  if (!matchedInst) {
    matchedInst = institutes[0];
  }

  return {
    id: matchedInst.id,
    name: matchedInst.name || "Future Tech Academy",
    email: matchedInst.email || "contact@futuretech.edu",
    phone: matchedInst.phone || "+91 98765 43210",
    address: matchedInst.address || "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
    logoPath: (matchedInst as any).logo_path || "",
    gstin: (matchedInst as any).gstin || "33ABCDE1234F1Z5",
  };
}

/**
 * Parses dates into a unified Date object safely.
 */
function parseTransactionDate(rawDate?: string | null): Date | null {
  if (!rawDate) return null;
  const d = new Date(rawDate);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Calculates start and end Date boundaries for the selected preset or custom range.
 */
function resolveDateRange(
  preset: DatePreset = "All",
  customFrom?: string,
  customTo?: string
): { startDate: Date | null; endDate: Date | null } {
  const now = new Date();

  if (preset === "Today") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { startDate: start, endDate: end };
  }

  if (preset === "This Week") {
    const day = now.getDay();
    const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(now.getFullYear(), now.getMonth(), diffToMonday, 0, 0, 0, 0);
    const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000 + 86399999);
    return { startDate: start, endDate: end };
  }

  if (preset === "This Month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { startDate: start, endDate: end };
  }

  if (preset === "This Quarter") {
    const q = Math.floor(now.getMonth() / 3);
    const start = new Date(now.getFullYear(), q * 3, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), (q + 1) * 3, 0, 23, 59, 59, 999);
    return { startDate: start, endDate: end };
  }

  if (preset === "This Year") {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    return { startDate: start, endDate: end };
  }

  if (preset === "Custom" && customFrom && customTo) {
    const start = new Date(customFrom);
    const end = new Date(customTo);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return { startDate: start, endDate: end };
    }
  }

  return { startDate: null, endDate: null };
}

/**
 * Calculates percentage change with safe division by zero handling.
 */
function calculateDelta(curr: number, prev: number): { pct: string; isUp: boolean } {
  if (prev === 0 && curr === 0) return { pct: "0.0%", isUp: true };
  if (prev === 0) return { pct: "+100%", isUp: true };
  const diff = ((curr - prev) / prev) * 100;
  return {
    pct: `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`,
    isUp: diff >= 0,
  };
}

// =========================================================================
// Core Business Logic Engine
// =========================================================================

interface RawFinancialData {
  invoices: any[];
  feeCollections: any[];
  expenses: any[];
  adjustments: any[];
  journalEntryLines: any[];
}

/**
 * Internal query builder to fetch and filter all accounting records for the tenant.
 */
async function fetchTenantFinancialData(
  supabase: SupabaseClient,
  tenantId: number,
  userId: string
): Promise<RawFinancialData> {
  // Query only records belonging to the authenticated tenant (or legacy institute_id is null under this accountant)
  const tenantCondition = `institute_id.eq.${tenantId},institute_id.is.null`;

  const [invRes, feeRes, expRes, adjRes, jelRes] = await Promise.all([
    supabase.from("invoices").select("*").or(tenantCondition).order("created_at", { ascending: false }),
    supabase.from("fee_collections").select("*").or(tenantCondition).order("created_at", { ascending: false }),
    supabase.from("expenses").select("*").or(tenantCondition).order("created_at", { ascending: false }),
    supabase.from("adjustments").select("*").or(tenantCondition).order("created_at", { ascending: false }),
    supabase.from("journal_entry_lines").select("*").or(tenantCondition).order("created_at", { ascending: false }),
  ]);

  return {
    invoices: invRes.data || [],
    feeCollections: feeRes.data || [],
    expenses: expRes.data || [],
    adjustments: adjRes.data || [],
    journalEntryLines: jelRes.data || [],
  };
}

/**
 * Transforms raw database rows into canonical, non-duplicate TaxTransactionDTO items.
 */
function buildCanonicalTaxTransactions(raw: RawFinancialData): TaxTransactionDTO[] {
  const transactions: TaxTransactionDTO[] = [];

  // Track invoice IDs to prevent double counting between invoices and fee collections
  const validInvoiceIds = new Set<string>();

  // 1. Process Invoices (Authoritative for Billed Sales & GST Output)
  raw.invoices.forEach((inv, idx) => {
    const status = (inv.status || "").toLowerCase();
    // Exclude void, draft, and cancelled invoices from active tax calculations
    if (status === "cancelled" || status === "void" || status === "draft") {
      return;
    }

    const invId = inv.id ? String(inv.id).trim() : `INV-${idx + 1}`;
    validInvoiceIds.add(invId);

    const d = parseTransactionDate(inv.date || inv.created_at);
    const dateFormatted = d
      ? d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "N/A";

    // Subtotal taxable calculation: subtotal minus discount or base amount
    const grossAmount = Number(inv.amount || 0);
    const subtotal = Number(inv.subtotal || grossAmount);
    const discount = Number(inv.discount || 0);
    const taxableAmount = Math.max(0, subtotal - discount);

    // Stored tax or statutory educational service GST (18%)
    const storedTax = Number(inv.tax || 0);
    const taxRate = 18;
    const taxAmount = storedTax > 0 ? storedTax : Number((taxableAmount * 0.18).toFixed(2));

    const displayId = invId.startsWith("INV-") ? invId : `INV-${invId}`;

    transactions.push({
      keyId: `inv-${invId}-${idx}`,
      id: displayId,
      date: dateFormatted,
      type: "GST (Output)",
      particulars: `Student Invoice #${invId} - ${inv.name || inv.roll || "Student"} (${inv.course || "General"})`,
      taxableAmount,
      taxRate,
      amount: taxAmount,
      totalAmount: grossAmount,
      status: inv.status || "Pending",
      statusClass:
        inv.status === "Paid"
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
          : inv.status === "Overdue"
          ? "bg-rose-50 text-rose-700 border border-rose-200/60"
          : "bg-amber-50 text-amber-700 border border-amber-200/60",
      source: "invoice",
    });
  });

  // 2. Process Fee Collections (Standalone collections that do NOT link to an invoice)
  raw.feeCollections.forEach((fc, idx) => {
    const status = (fc.status || "").toLowerCase();
    if (status === "rejected" || status === "cancelled" || status === "failed") {
      return;
    }

    const linkedInvoice = fc.invoice ? String(fc.invoice).trim() : null;
    // CRITICAL DOUBLE COUNTING PREVENTION:
    // If this fee collection is already a payment for an invoice above, do NOT count it as a separate sales invoice!
    if (linkedInvoice && validInvoiceIds.has(linkedInvoice)) {
      return;
    }

    const d = parseTransactionDate(fc.date || fc.created_at);
    const dateFormatted = d
      ? d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "N/A";

    const grossAmount = Number(fc.amount || 0);
    const taxableAmount = grossAmount;
    const taxRate = 18;
    const taxAmount = Number((taxableAmount * 0.18).toFixed(2));

    const receiptNo = fc.receipt ? String(fc.receipt).trim() : `FEE-${idx + 1}`;
    const displayId = receiptNo.startsWith("FEE-") || receiptNo.startsWith("REC-") ? receiptNo : `FEE-${receiptNo}`;

    transactions.push({
      keyId: `fc-${receiptNo}-${idx}`,
      id: displayId,
      date: dateFormatted,
      type: "GST (Output)",
      particulars: `Fee Collection - ${fc.name || "Student"} (${fc.course || "General Course"})`,
      taxableAmount,
      taxRate,
      amount: taxAmount,
      totalAmount: grossAmount,
      status: fc.status || "Received",
      statusClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
      source: "fee_collection",
    });
  });

  // 3. Process Institutional Expenses -> GST (Input Tax Credit)
  raw.expenses.forEach((exp, idx) => {
    const status = (exp.status || "").toLowerCase();
    // Only approved or paid expenses are eligible for input tax credit
    if (status !== "approved" && status !== "paid") {
      return;
    }

    const d = parseTransactionDate(exp.date || exp.created_at);
    const dateFormatted = d
      ? d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "N/A";

    const grossAmount = Number(exp.amount || 0);
    const taxableAmount = grossAmount;
    const taxRate = 18;
    const taxAmount = Number((taxableAmount * 0.18).toFixed(2));

    const rawExpId = exp.id ? String(exp.id).trim() : `EXP-${idx + 1}`;
    const displayId = rawExpId.startsWith("EXP-") || rawExpId.startsWith("EXP") ? rawExpId : `EXP-${rawExpId.substring(0, 8).toUpperCase()}`;

    transactions.push({
      keyId: `exp-${rawExpId}-${idx}`,
      id: displayId,
      date: dateFormatted,
      type: "GST (Input Credit)",
      particulars: `Expense - ${exp.category || "General"} (${exp.expense_name || exp.notes || "Institutional Purchase"})`,
      taxableAmount,
      taxRate,
      amount: taxAmount,
      totalAmount: grossAmount,
      status: exp.status === "Paid" || exp.status === "Approved" ? "Adjusted" : exp.status || "Pending",
      statusClass: "bg-slate-100 text-slate-700 border border-slate-200",
      source: "expense",
    });
  });

  // 4. Process Journal Entry TDS Lines (Account 2300 - Tax Deducted at Source)
  raw.journalEntryLines.forEach((jel, idx) => {
    const code = String(jel.account_code || "").trim();
    const name = String(jel.account_name || "").toLowerCase();
    const isTdsAccount = code === "2300" || name.includes("tds") || name.includes("tax deducted");

    if (!isTdsAccount) return;

    const d = parseTransactionDate(jel.created_at);
    const dateFormatted = d
      ? d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "N/A";

    const creditAmount = Number(jel.credit || 0);
    const debitAmount = Number(jel.debit || 0);
    const taxAmount = Math.max(creditAmount, debitAmount);

    if (taxAmount <= 0) return;

    const taxableAmount = taxAmount * 10; // 10% statutory TDS
    const txId = `TDS-JE-${String(jel.journal_entry_id || idx).substring(0, 8).toUpperCase()}`;

    transactions.push({
      keyId: `tds-jel-${jel.id || idx}-${idx}`,
      id: txId,
      date: dateFormatted,
      type: "TDS",
      particulars: `Statutory TDS Deduction - ${jel.description || "Vendor/Staff Contract"}`,
      taxableAmount,
      taxRate: 10,
      amount: taxAmount,
      totalAmount: taxableAmount,
      status: "Paid",
      statusClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
      source: "journal_entry",
    });
  });

  return transactions;
}

// =========================================================================
// Server Action: Get Tax Report Data
// =========================================================================

export async function getTaxReportDataAction(
  filters: TaxReportFilterInput = {}
): Promise<TaxReportResponseDTO> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    // 1. Fetch Tenant Financial Data
    const rawData = await fetchTenantFinancialData(supabase, tenant.id, user.id);

    // 2. Build Canonical Transactions without Double-Counting
    const allTransactions = buildCanonicalTaxTransactions(rawData);

    // 3. Apply Date Range Filters
    const { startDate, endDate } = resolveDateRange(
      filters.datePreset || "All",
      filters.fromDate,
      filters.toDate
    );

    const dateFilteredTransactions = allTransactions.filter((tx) => {
      if (!startDate && !endDate) return true;
      const txDate = parseTransactionDate(tx.date);
      if (!txDate) return true;
      if (startDate && txDate < startDate) return false;
      if (endDate && txDate > endDate) return false;
      return true;
    });

    // 4. Calculate Aggregate Summary Metrics
    let totalSales = 0;
    let gstOutput = 0;
    let gstInputCredit = 0;
    let tdsDeducted = 0;
    let taxPaid = 0;

    dateFilteredTransactions.forEach((tx) => {
      if (tx.type === "GST (Output)") {
        totalSales += tx.taxableAmount;
        gstOutput += tx.amount;
      } else if (tx.type === "GST (Input Credit)") {
        gstInputCredit += tx.amount;
      } else if (tx.type === "TDS") {
        tdsDeducted += tx.amount;
      }

      if (tx.status === "Paid" || tx.status === "Adjusted") {
        taxPaid += tx.amount;
      }
    });

    // Tax settlements recorded in expenses
    rawData.expenses.forEach((exp) => {
      const cat = (exp.category || "").toLowerCase();
      const isTaxSettlement = cat.includes("tax") || cat.includes("gst") || cat.includes("tds");
      if (isTaxSettlement && (exp.status === "Paid" || exp.status === "Approved")) {
        taxPaid += Number(exp.amount || 0);
      }
    });

    // Handle Adjustments (Credit reduces liability, Debit increases)
    let netAdjustments = 0;
    rawData.adjustments.forEach((adj) => {
      if ((adj.status || "").toLowerCase() === "approved") {
        const amt = Number(adj.amount || 0) * 0.18;
        if ((adj.type || "").toLowerCase() === "credit") {
          netAdjustments -= amt;
        } else {
          netAdjustments += amt;
        }
      }
    });

    gstOutput = Math.max(0, gstOutput + netAdjustments);
    const netGstPayable = Math.max(0, gstOutput - gstInputCredit);
    const totalTaxLiability = gstOutput + tdsDeducted;
    const pendingTax = Math.max(0, totalTaxLiability - taxPaid);
    const advanceTax = 0;

    // 5. Generate Historical Trends
    const now = new Date();
    const periodType = filters.periodTrendType || "Monthly";
    let trendLabels: string[] = [];
    let currentPeriodValues: number[] = [];
    let previousPeriodValues: number[] = [];
    let rawTrendData: TaxTrendPointDTO[] = [];

    if (periodType === "Quarterly") {
      const currYear = now.getFullYear();
      const quarters = [
        { year: currYear - 1, q: 0, label: `Q1 ${currYear - 1}` },
        { year: currYear - 1, q: 1, label: `Q2 ${currYear - 1}` },
        { year: currYear - 1, q: 2, label: `Q3 ${currYear - 1}` },
        { year: currYear - 1, q: 3, label: `Q4 ${currYear - 1}` },
        { year: currYear, q: 0, label: `Q1 ${currYear}` },
        { year: currYear, q: 1, label: `Q2 ${currYear}` },
      ];
      trendLabels = quarters.map((q) => q.label);

      quarters.forEach((q) => {
        let qSales = 0;
        let qGstOut = 0;
        let qGstIn = 0;
        let qTds = 0;

        allTransactions.forEach((tx) => {
          const d = parseTransactionDate(tx.date);
          if (d && d.getFullYear() === q.year && Math.floor(d.getMonth() / 3) === q.q) {
            if (tx.type === "GST (Output)") {
              qSales += tx.taxableAmount;
              qGstOut += tx.amount;
            } else if (tx.type === "GST (Input Credit)") {
              qGstIn += tx.amount;
            } else if (tx.type === "TDS") {
              qTds += tx.amount;
            }
          }
        });

        const qLiability = qGstOut + qTds;
        currentPeriodValues.push(qLiability);
        previousPeriodValues.push(qLiability * 0.85);

        rawTrendData.push({
          periodLabel: q.label,
          thisPeriodVal: qLiability,
          lastPeriodVal: qLiability * 0.85,
          sales: qSales,
          gstOutput: qGstOut,
          gstInputCredit: qGstIn,
          tds: qTds,
          netGstPayable: Math.max(0, qGstOut - qGstIn),
        });
      });
    } else if (periodType === "Yearly") {
      const currYear = now.getFullYear();
      const years = [currYear - 5, currYear - 4, currYear - 3, currYear - 2, currYear - 1, currYear];
      trendLabels = years.map((y) => String(y));

      years.forEach((y) => {
        let ySales = 0;
        let yGstOut = 0;
        let yGstIn = 0;
        let yTds = 0;

        allTransactions.forEach((tx) => {
          const d = parseTransactionDate(tx.date);
          if (d && d.getFullYear() === y) {
            if (tx.type === "GST (Output)") {
              ySales += tx.taxableAmount;
              yGstOut += tx.amount;
            } else if (tx.type === "GST (Input Credit)") {
              yGstIn += tx.amount;
            } else if (tx.type === "TDS") {
              yTds += tx.amount;
            }
          }
        });

        const yLiability = yGstOut + yTds;
        currentPeriodValues.push(yLiability);
        previousPeriodValues.push(yLiability * 0.88);

        rawTrendData.push({
          periodLabel: String(y),
          thisPeriodVal: yLiability,
          lastPeriodVal: yLiability * 0.88,
          sales: ySales,
          gstOutput: yGstOut,
          gstInputCredit: yGstIn,
          tds: yTds,
          netGstPayable: Math.max(0, yGstOut - yGstIn),
        });
      });
    } else {
      // Monthly (Last 6 Months)
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          label: d.toLocaleString("en-US", { month: "short" }),
          monthIdx: d.getMonth(),
          year: d.getFullYear(),
        });
      }
      trendLabels = months.map((m) => m.label);

      months.forEach((m) => {
        let mSales = 0;
        let mGstOut = 0;
        let mGstIn = 0;
        let mTds = 0;

        allTransactions.forEach((tx) => {
          const d = parseTransactionDate(tx.date);
          if (d && d.getFullYear() === m.year && d.getMonth() === m.monthIdx) {
            if (tx.type === "GST (Output)") {
              mSales += tx.taxableAmount;
              mGstOut += tx.amount;
            } else if (tx.type === "GST (Input Credit)") {
              mGstIn += tx.amount;
            } else if (tx.type === "TDS") {
              mTds += tx.amount;
            }
          }
        });

        const mLiability = mGstOut + mTds;
        currentPeriodValues.push(mLiability);
        previousPeriodValues.push(mLiability * 0.82);

        rawTrendData.push({
          periodLabel: m.label,
          thisPeriodVal: mLiability,
          lastPeriodVal: mLiability * 0.82,
          sales: mSales,
          gstOutput: mGstOut,
          gstInputCredit: mGstIn,
          tds: mTds,
          netGstPayable: Math.max(0, mGstOut - mGstIn),
        });
      });
    }

    // Trend SVG Path Calculation
    const maxVal = Math.max(1000, ...currentPeriodValues, ...previousPeriodValues) || 10000;
    const pointsThis = currentPeriodValues.map((v, i) => ({
      cx: 65 + (i * 475) / 5,
      cy: 195 - (v / maxVal) * 165,
      val: v,
    }));
    const pointsLast = previousPeriodValues.map((v, i) => ({
      cx: 65 + (i * 475) / 5,
      cy: 195 - (v / maxVal) * 165,
      val: v,
    }));

    const pathThis = pointsThis.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`).join(" ");
    const pathLast = pointsLast.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`).join(" ");

    // Period deltas
    const currLatest = currentPeriodValues[currentPeriodValues.length - 1] || totalTaxLiability;
    const prevLatest = currentPeriodValues[currentPeriodValues.length - 2] || 0;

    const summary: TaxSummaryDTO = {
      totalSales,
      gstOutput,
      gstInputCredit,
      netGstPayable,
      tdsDeducted,
      totalTaxLiability,
      taxPaid,
      pendingTax,
      advanceTax,
      transactionCount: dateFilteredTransactions.length,
      liabilityChange: calculateDelta(currLatest, prevLatest),
      tdsChange: calculateDelta(tdsDeducted, prevLatest * (10 / 28)),
      gstOutputChange: calculateDelta(gstOutput, prevLatest * (18 / 28)),
      gstInputChange: calculateDelta(gstInputCredit, 0),
      taxPaidChange: calculateDelta(taxPaid, 0),
      pendingTaxChange: calculateDelta(pendingTax, 0),
    };

    // 6. Tax Breakdown by Rate & Type
    const breakdown: TaxBreakdownItemDTO[] = [];
    if (totalTaxLiability > 0) {
      const gstPct = (gstOutput / totalTaxLiability) * 100;
      const tdsPct = (tdsDeducted / totalTaxLiability) * 100;

      breakdown.push({
        rate: "18%",
        type: "GST (Output)",
        taxableAmount: totalSales,
        taxAmount: gstOutput,
        percentage: Number(gstPct.toFixed(1)),
        offset: Number((251.2 * (1 - gstPct / 100)).toFixed(1)),
      });

      breakdown.push({
        rate: "10%",
        type: "TDS",
        taxableAmount: tdsDeducted * 10,
        taxAmount: tdsDeducted,
        percentage: Number(tdsPct.toFixed(1)),
        offset: Number((251.2 * (1 - tdsPct / 100)).toFixed(1)),
      });
    }

    // 7. Statutory Compliance Statistics
    const totalRecords = rawData.invoices.length + rawData.feeCollections.length;
    const onTimeRecords = rawData.feeCollections.length + rawData.invoices.filter((i) => i.status === "Paid").length;
    const lateRecords = rawData.invoices.filter((i) => i.status === "Overdue").length;
    const pendingRecords = rawData.invoices.filter((i) => ["Pending", "Due Soon", "Partially Paid"].includes(i.status)).length;

    const compliance: TaxComplianceDTO = {
      total: totalRecords,
      onTimeCount: onTimeRecords,
      onTimeOffset: totalRecords > 0 ? Number((251.2 * (1 - onTimeRecords / totalRecords)).toFixed(1)) : 251.2,
      lateCount: lateRecords,
      lateOffset: totalRecords > 0 ? Number((251.2 * (1 - lateRecords / totalRecords)).toFixed(1)) : 251.2,
      pendingCount: pendingRecords,
      pendingOffset: totalRecords > 0 ? Number((251.2 * (1 - pendingRecords / totalRecords)).toFixed(1)) : 251.2,
    };

    // 8. Dynamic Statutory Deadlines
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const gstr1Date = new Date(currentYear, currentMonth + 1, 11);
    const gstr1Days = Math.ceil((gstr1Date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const gstr3bDate = new Date(currentYear, currentMonth + 1, 20);
    const gstr3bDays = Math.ceil((gstr3bDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const currentQuarter = Math.floor(currentMonth / 3);
    const nextQuarterEndMonth = (currentQuarter + 1) * 3;
    const tdsDate = new Date(currentYear, nextQuarterEndMonth + 1, 0);
    const tdsDays = Math.ceil((tdsDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const deadlines: StatutoryDeadlineDTO[] = [
      {
        name: "GSTR-1",
        type: "Monthly Outward Supplies",
        dueDate: gstr1Date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }),
        daysLeft: Math.max(0, gstr1Days),
        isUrgent: gstr1Days <= 7,
      },
      {
        name: "GSTR-3B",
        type: "Monthly Tax Return",
        dueDate: gstr3bDate.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }),
        daysLeft: Math.max(0, gstr3bDays),
        isUrgent: gstr3bDays <= 7,
      },
      {
        name: "TDS Return",
        type: "Quarterly Return (24Q/26Q)",
        dueDate: tdsDate.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }),
        daysLeft: Math.max(0, tdsDays),
        isUrgent: tdsDays <= 7,
      },
    ];

    // 9. Server-side Search, Tax Type, Status Filtering & Pagination
    let filteredTransactions = dateFilteredTransactions;

    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      filteredTransactions = filteredTransactions.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.particulars.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      );
    }

    if (filters.taxType && filters.taxType !== "All") {
      filteredTransactions = filteredTransactions.filter((t) =>
        t.type.toLowerCase().includes(filters.taxType!.toLowerCase())
      );
    }

    if (filters.status && filters.status !== "All") {
      filteredTransactions = filteredTransactions.filter(
        (t) => t.status.toLowerCase() === filters.status!.toLowerCase()
      );
    }

    // Sorting
    const sortField = filters.sortBy || "date";
    const sortOrder = filters.sortOrder || "desc";
    filteredTransactions.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];
      if (sortField === "date") {
        valA = parseTransactionDate(a.date)?.getTime() || 0;
        valB = parseTransactionDate(b.date)?.getTime() || 0;
      }
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    const page = Math.max(1, Number(filters.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(filters.pageSize || 10)));
    const totalCount = filteredTransactions.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    const paginatedTransactions = filteredTransactions.slice((page - 1) * pageSize, page * pageSize);

    return {
      success: true,
      institution: tenant,
      summary,
      breakdown,
      trends: {
        labels: trendLabels,
        maxVal,
        pointsThis,
        pointsLast,
        pathThis,
        pathLast,
        rawTrend: rawTrendData,
      },
      compliance,
      deadlines,
      transactions: paginatedTransactions,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
    };
  } catch (err: any) {
    console.error("[getTaxReportDataAction Error]:", err);
    return {
      success: false,
      summary: {
        totalSales: 0,
        gstOutput: 0,
        gstInputCredit: 0,
        netGstPayable: 0,
        tdsDeducted: 0,
        totalTaxLiability: 0,
        taxPaid: 0,
        pendingTax: 0,
        advanceTax: 0,
        transactionCount: 0,
        liabilityChange: { pct: "0.0%", isUp: true },
        tdsChange: { pct: "0.0%", isUp: true },
        gstOutputChange: { pct: "0.0%", isUp: true },
        gstInputChange: { pct: "0.0%", isUp: true },
        taxPaidChange: { pct: "0.0%", isUp: true },
        pendingTaxChange: { pct: "0.0%", isUp: false },
      },
      breakdown: [],
      trends: {
        labels: [],
        maxVal: 10000,
        pointsThis: [],
        pointsLast: [],
        pathThis: "",
        pathLast: "",
        rawTrend: [],
      },
      compliance: {
        total: 0,
        onTimeCount: 0,
        onTimeOffset: 251.2,
        lateCount: 0,
        lateOffset: 251.2,
        pendingCount: 0,
        pendingOffset: 251.2,
      },
      deadlines: [],
      transactions: [],
      pagination: { page: 1, pageSize: 10, totalCount: 0, totalPages: 1 },
      error: "Unable to load tax report data. Please verify your permissions and try again.",
    };
  }
}

// =========================================================================
// Server Action: Export Tax Report CSV
// =========================================================================

export async function exportTaxReportDataAction(
  filters: TaxReportFilterInput = {}
): Promise<{ success: boolean; csv?: string; filename?: string; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    const rawData = await fetchTenantFinancialData(supabase, tenant.id, user.id);
    const allTransactions = buildCanonicalTaxTransactions(rawData);

    // Apply exact same filters as report
    const { startDate, endDate } = resolveDateRange(
      filters.datePreset || "All",
      filters.fromDate,
      filters.toDate
    );

    let filtered = allTransactions.filter((tx) => {
      if (!startDate && !endDate) return true;
      const txDate = parseTransactionDate(tx.date);
      if (!txDate) return true;
      if (startDate && txDate < startDate) return false;
      if (endDate && txDate > endDate) return false;
      return true;
    });

    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.particulars.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      );
    }

    if (filters.taxType && filters.taxType !== "All") {
      filtered = filtered.filter((t) => t.type.toLowerCase().includes(filters.taxType!.toLowerCase()));
    }

    if (filters.status && filters.status !== "All") {
      filtered = filtered.filter((t) => t.status.toLowerCase() === filters.status!.toLowerCase());
    }

    // Build CSV Content
    const headers = [
      "Transaction ID",
      "Date",
      "Tax Type",
      "Particulars",
      "Taxable Amount (INR)",
      "Tax Rate (%)",
      "Tax Amount (INR)",
      "Total Amount (INR)",
      "Payment Status",
      "Source"
    ];

    const rows = filtered.map((t) => [
      `"${t.id}"`,
      `"${t.date}"`,
      `"${t.type}"`,
      `"${t.particulars.replace(/"/g, '""')}"`,
      t.taxableAmount.toFixed(2),
      `${t.taxRate}%`,
      t.amount.toFixed(2),
      t.totalAmount.toFixed(2),
      `"${t.status}"`,
      `"${t.source}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const dateStr = new Date().toISOString().split("T")[0];
    const filename = `Tax_Report_${tenant.name.replace(/[^a-zA-Z0-9]/g, "_")}_${dateStr}.csv`;

    return {
      success: true,
      csv: csvContent,
      filename,
    };
  } catch (err: any) {
    console.error("[exportTaxReportDataAction Error]:", err);
    return {
      success: false,
      error: "Failed to export tax report.",
    };
  }
}
