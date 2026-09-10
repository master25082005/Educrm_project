"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { supabase } from "@/lib/supabaseClient";
import { getExpensesAction, saveExpenseAction, deleteExpenseAction } from "./actions";
import {
  Search,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Briefcase,
  Save,
  TrendingUp,
  CreditCard,
  DollarSign,
  Receipt,
  FileSpreadsheet,
  Sparkles,
  MoreHorizontal,
  Pencil,
  Trash2,
  Download,
  X,
  Wallet,
  Calendar,
  CheckCircle2,
  FileText,
  Clock,
  XCircle
} from "lucide-react";
import {
  FinancePageHeader,
  FinanceSummaryCard,
  FinanceContentCard,
  FinanceTabs,
  FinanceSearchBar,
  FinanceStatusBadge,
  FinanceActionButton,
  FinancePagination
} from "@/components/finance/FinanceComponents";

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// --- Mock Data ---
interface ExpenseRecord {
  id: string;
  expense: string;
  vendor: string;
  category: string;
  date: string;
  amount: number;
  status: "Approved" | "Pending" | "Rejected";
  payment_mode?: string;
  payment_account?: string;
  ref_invoice_no?: string;
}

const initialExpenses: ExpenseRecord[] = Array.from({ length: 50 }, (_, i) => {
  const id = `EXP2500${512 - i}`;
  const expenses = ["Office Rent", "Internet Bill", "Printer Ink & Paper", "Staff Refreshments", "Software Subscription", "Electricity Bill", "Marketing Materials", "Travel Expense", "AC Maintenance", "Security Services"];
  const vendors = ["ABC Properties", "Airtel Business", "Office Point", "Fresh Bites Cafe", "Zoho Corporation", "Tata Power", "Printo Press", "Goibibo", "Cool Care Services", "SafeGuard Pvt. Ltd."];
  const categories = ["Rent", "Utilities", "Office Supplies", "Food & Beverages", "Software", "Utilities", "Marketing", "Travel", "Maintenance", "Security"];
  const statuses: ("Approved" | "Pending" | "Rejected")[] = ["Approved", "Pending", "Rejected"];
  
  return {
    id,
    expense: expenses[i % expenses.length],
    vendor: vendors[i % vendors.length],
    category: categories[i % categories.length],
    date: `May ${22 - Math.floor(i / 3)}, 2025`,
    amount: 75000 - (i * 1200) % 65000,
    status: statuses[i % statuses.length]
  };
});

export default function ExpensesPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseRecord | null>(null);
  const [activeTab, setActiveTab] = useState("All Expenses");
  const [view, setView] = useState<"list" | "new">("list");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState<ExpenseRecord[]>([]);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [viewingExpense, setViewingExpense] = useState<ExpenseRecord | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const pageSize = 8;

  const fetchExpenses = async () => {
    try {
      const res = await getExpensesAction();
      if (res.success && res.data) {
        setRecords(res.data);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.warn("Exception during fetchExpenses:", err);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    fetchExpenses();
  }, []);

  // Form state variables - Expense Date defaults to current local date dynamically
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState("Rent");
  const [expenseAmount, setExpenseAmount] = useState(75000);
  const [vendor, setVendor] = useState("ABC Properties");
  const [paymentMode, setPaymentMode] = useState("Bank Transfer");
  const [paymentAccount, setPaymentAccount] = useState("HDFC Bank - 50200012345678");
  const [referenceNo, setReferenceNo] = useState("");
  const [billDate, setBillDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  
  const [department, setDepartment] = useState("Administration");
  const [costCenter, setCostCenter] = useState("Head Office");
  const [project, setProject] = useState("");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");

  // Custom Vendor and Cash Denomination state
  const [otherVendorName, setOtherVendorName] = useState("");
  const [otherVendorError, setOtherVendorError] = useState("");
  const [cashDenominations, setCashDenominations] = useState<{ [key: number]: number | "" }>({
    500: "",
    200: "",
    100: "",
    50: "",
    20: "",
    10: "",
    5: "",
    1: "",
  });
  const [cashTotalError, setCashTotalError] = useState("");

  // Cash denomination total calculation
  const totalCashAmount = useMemo(() => {
    return Object.entries(cashDenominations).reduce((sum, [denom, qty]) => {
      const quantity = qty === "" ? 0 : qty;
      return sum + parseInt(denom, 10) * quantity;
    }, 0);
  }, [cashDenominations]);

  // Handle vendor selection change
  const handleVendorChange = (val: string) => {
    setVendor(val);
    if (val !== "Others") {
      setOtherVendorName("");
      setOtherVendorError("");
    }
  };

  // Handle payment mode change
  const handlePaymentModeChange = (val: string) => {
    setPaymentMode(val);
    if (val !== "Cash") {
      setCashDenominations({
        500: "",
        200: "",
        100: "",
        50: "",
        20: "",
        10: "",
        5: "",
        1: "",
      });
      setCashTotalError("");
    }
  };

  // Handle denomination quantity change
  const handleDenominationChange = (denom: number, value: string) => {
    if (value === "") {
      setCashDenominations(prev => ({
        ...prev,
        [denom]: "",
      }));
      return;
    }
    // Only allow whole positive numbers
    if (/^\d+$/.test(value)) {
      const num = parseInt(value, 10);
      setCashDenominations(prev => ({
        ...prev,
        [denom]: num,
      }));
    }
  };

  // Automatically clear cash total error if it matches the expense amount
  useEffect(() => {
    if (paymentMode === "Cash" && totalCashAmount === expenseAmount) {
      setCashTotalError("");
    }
  }, [totalCashAmount, expenseAmount, paymentMode]);

  // Working files attachment and success messages
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; size: string }[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(f => ({
        name: f.name,
        size: (f.size / (1024 * 1024)).toFixed(2) + " MB"
      }));
      setAttachedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleRemoveFile = (idxToRemove: number) => {
    setAttachedFiles(prev => prev.filter((_, idx) => idx !== idxToRemove));
  };

  const categories = ["Rent", "Utilities", "Office Supplies", "Food & Beverages", "Software", "Marketing", "Travel", "Maintenance", "Security"];

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Rent": return "bg-purple-50 text-purple-600";
      case "Utilities": return "bg-blue-50 text-blue-600";
      case "Office Supplies": return "bg-orange-50 text-orange-600";
      case "Food & Beverages": return "bg-emerald-50 text-emerald-600";
      case "Software": return "bg-indigo-50 text-indigo-600";
      case "Marketing": return "bg-pink-50 text-pink-600";
      case "Travel": return "bg-amber-50 text-amber-600";
      case "Maintenance": return "bg-teal-50 text-teal-600";
      case "Security": return "bg-slate-50 text-slate-600";
      default: return "bg-slate-50 text-slate-600";
    }
  };

  // Filter logic
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      // Tab filter
      if (activeTab !== "All Expenses") {
        if (rec.status !== activeTab) return false;
      }
      return (
        rec.expense.toLowerCase().includes(search.toLowerCase()) ||
        rec.vendor.toLowerCase().includes(search.toLowerCase()) ||
        rec.id.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [records, search, activeTab]);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage]);

  const totalCount = records.length;
  const approvedCount = records.filter(r => r.status === "Approved").length;
  const pendingCount = records.filter(r => r.status === "Pending").length;
  const rejectedCount = records.filter(r => r.status === "Rejected").length;
  const totalAmountSum = records.reduce((sum, r) => sum + r.amount, 0);
  const approvedAmountSum = records.filter(r => r.status === "Approved").reduce((sum, r) => sum + r.amount, 0);
  const pendingAmountSum = records.filter(r => r.status === "Pending").reduce((sum, r) => sum + r.amount, 0);
  const outflowRate = totalAmountSum > 0 ? (approvedAmountSum / totalAmountSum) * 100 : 100;

  const dynamicKpiData = [
    { label: "Total Expenses", value: "₹" + totalAmountSum.toLocaleString("en-IN"), change: "", isUp: true, icon: Wallet, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    { label: "Approved Expenses", value: "₹" + approvedAmountSum.toLocaleString("en-IN"), change: "", isUp: true, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { label: "Pending Approval", value: "₹" + pendingAmountSum.toLocaleString("en-IN"), change: "", isUp: false, icon: Clock, color: "bg-amber-50 text-amber-600 border-amber-100" },
    { label: "Rejected Claims", value: rejectedCount.toString(), change: "", isUp: false, icon: XCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
    { label: "Transactions", value: totalCount.toString(), change: "", isUp: true, icon: FileSpreadsheet, color: "bg-purple-50 text-purple-600 border-purple-100" },
    { label: "Outflow Rate", value: outflowRate.toFixed(2) + "%", change: "", isUp: true, icon: Sparkles, color: "bg-blue-50 text-blue-600 border-blue-100" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validation for Vendor = "Others"
    if (vendor === "Others" && !otherVendorName.trim()) {
      setOtherVendorError("Other Vendor Name is required");
      return;
    }

    // 2. Validation for Payment Mode = "Cash"
    if (paymentMode === "Cash" && totalCashAmount !== expenseAmount) {
      setCashTotalError(`Total Cash (₹${totalCashAmount.toLocaleString()}) must match the Expense Amount (₹${expenseAmount.toLocaleString()})`);
      return;
    }

    const actualVendor = vendor === "Others" ? otherVendorName.trim() : vendor;

    // Format notes with cash denominations if applicable
    const notesToSubmit = paymentMode === "Cash"
      ? `${notes}\n[Cash Denominations: ${Object.entries(cashDenominations)
          .filter(([_, qty]) => qty !== "" && qty > 0)
          .map(([denom, qty]) => `₹${denom}x${qty}`)
          .join(", ")}]`.trim()
      : notes;

    const res = await saveExpenseAction({
      id: editingExpenseId || undefined,
      expenseName: category === "Rent" ? "Office Rent" : `${category} Payment`,
      vendor: actualVendor,
      category: category,
      date: expenseDate,
      amount: expenseAmount,
      status: "Pending",
      paymentMode: paymentMode,
      paymentAccount: paymentAccount,
      referenceNo: referenceNo,
      billDate: billDate,
      dueDate: dueDate,
      department: department,
      costCenter: costCenter,
      project: project,
      tags: tags,
      notes: notesToSubmit
    });

    if (res.success && res.expense) {
      const saved = res.expense;
      setRecords(prev => [saved, ...prev.filter(r => r.id !== saved.id)]);
      setSuccessMessage(`Expense ${saved.id} has been recorded successfully.`);
      setView("list");
      setEditingExpenseId(null);
    } else {
      console.error("Failed to save expense:", res.error);
      return;
    }

    // Clear form inputs
    setExpenseDate("2025-05-22");
    setCategory("Rent");
    setExpenseAmount(75000);
    setVendor("ABC Properties");
    setPaymentMode("Bank Transfer");
    setPaymentAccount("HDFC Bank - 50200012345678");
    setReferenceNo("INV-2025-0522");
    setBillDate("2025-05-22");
    setDueDate("");
    setDescription("Office rent for May 2025 (Main Branch)");
    setDepartment("Administration");
    setCostCenter("Head Office");
    setProject("");
    setTags("");
    setNotes("");
    setAttachedFiles([]);
    setOtherVendorName("");
    setOtherVendorError("");
    setCashDenominations({
      500: "",
      200: "",
      100: "",
      50: "",
      20: "",
      10: "",
      5: "",
      1: "",
    });
    setCashTotalError("");
  };

  // Row actions
  const handleDelete = async (id: string) => {
    const res = await deleteExpenseAction(id);
    if (res.success) {
      setRecords(prev => prev.filter(r => r.id !== id));
      setIsSidePanelOpen(false);
    } else {
      console.error("Failed to delete expense:", res.error);
    }
    setActiveActionId(null);
  };

  const handleExport = () => {
    const exportData = records.map((rec) => ({
      "Expense No.": rec.id,
      "Expense": rec.expense,
      "Vendor": rec.vendor,
      "Category": rec.category,
      "Date": rec.date,
      "Amount (₹)": rec.amount,
      "Status": rec.status,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Expenses");
    XLSX.writeFile(wb, "Expenses_Export.xlsx");
  };

  const handleDownloadLead = (rec: ExpenseRecord) => {
    const doc = new jsPDF();
    
    // --- Header Section ---
    doc.setFillColor(79, 70, 229); // Indigo brand header block
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("VIP ACADEMY", 20, 26);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Premium Training Institution", 20, 32);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("EXPENSE VOUCHER", 115, 27);
    
    // --- Metadata Details ---
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    
    // Left: Company Info
    doc.setFont("helvetica", "bold");
    doc.text("VIP Academy Accounts Department", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text("123 Education Boulevard", 20, 60);
    doc.text("Chennai, Tamil Nadu - 600001", 20, 65);
    doc.text("Email: accounts@vipacademy.com", 20, 70);
    
    // Right: Voucher Details
    doc.setFont("helvetica", "bold");
    doc.text("Voucher Details:", 140, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Voucher No:   ${rec.id}`, 140, 60);
    doc.text(`Voucher Date: ${rec.date}`, 140, 65);
    doc.text(`Category:     ${rec.category}`, 140, 70);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 80, 190, 80);
    
    // --- Paid To Section ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("PAID TO / VENDOR:", 20, 92);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(rec.vendor, 20, 98);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Expense Description: ${rec.expense}`, 20, 104);
    doc.text(`Payment Mode:        Bank Transfer / NEFT`, 20, 109);
    doc.text(`Account Debited:     HDFC Bank - ****5678`, 20, 114);
    
    // --- Status Badge ---
    let badgeColor = [71, 85, 105]; // grey
    if (rec.status === "Approved") badgeColor = [16, 185, 129];
    else if (rec.status === "Pending") badgeColor = [245, 158, 11];
    else if (rec.status === "Rejected") badgeColor = [239, 68, 68];
    
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(140, 94, 50, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(rec.status.toUpperCase(), 165, 105, { align: "center" });
    
    // --- Items Table ---
    let tableY = 130;
    doc.setFillColor(248, 250, 252);
    doc.rect(20, tableY, 170, 8, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text("Particulars / Item", 24, tableY + 5.5);
    doc.text("Expense Date", 125, tableY + 5.5);
    doc.text("Amount (INR)", 165, tableY + 5.5, { align: "right" });
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, tableY + 8, 190, tableY + 8);
    
    // Row 1
    let rowY = tableY + 8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(rec.expense, 24, rowY + 6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(rec.date, 125, rowY + 6.5);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`₹${rec.amount.toLocaleString("en-IN")}.00`, 185, rowY + 6.5, { align: "right" });
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, rowY + 15, 190, rowY + 15);
    
    // --- Summary ---
    let summaryY = rowY + 25;
    doc.setTextColor(71, 85, 105);
    doc.text("Total Expense Amount:", 120, summaryY);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`₹${rec.amount.toLocaleString("en-IN")}.00`, 185, summaryY, { align: "right" });
    doc.line(115, summaryY + 3, 190, summaryY + 3);
    
    // --- Terms ---
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Verification & Authorization:", 20, summaryY + 32);
    doc.text("1. All expense claims must be supported by original receipts/invoices.", 20, summaryY + 37);
    doc.text("2. This voucher is subject to audit validation by the finance department.", 20, summaryY + 41);
    doc.text("3. This is an electronically approved document. No physical signature is required.", 20, summaryY + 45);
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 275, 190, 275);
    doc.text("VIP Academy Accounts Team • accounts@vipacademy.com", 105, 281, { align: "center" });
    
    doc.save(`Expense_${rec.id}.pdf`);
  };

  const handleEdit = (rec: ExpenseRecord) => {
    setEditingExpenseId(rec.id);
    setCategory(rec.category);
    setExpenseAmount(rec.amount);
    
    // Check if the vendor is one of the predefined options
    const predefinedVendors = ["ABC Properties", "Airtel Business", "Office Point", "Fresh Bites Cafe", "Zoho Corporation"];
    if (predefinedVendors.includes(rec.vendor)) {
      setVendor(rec.vendor);
      setOtherVendorName("");
      setOtherVendorError("");
    } else {
      setVendor("Others");
      setOtherVendorName(rec.vendor);
      setOtherVendorError("");
    }
    
    // Preserve existing expense date when editing
    let parsedDate = rec.date;
    const d = new Date(rec.date);
    if (!isNaN(d.getTime())) {
      parsedDate = d.toISOString().split("T")[0];
    }
    setExpenseDate(parsedDate);
    setBillDate(parsedDate);
    setPaymentMode(rec.payment_mode || "Bank Transfer");
    setPaymentAccount(rec.payment_account || "HDFC Bank - 50200012345678");
    setReferenceNo(rec.ref_invoice_no || "");
    setDescription(rec.expense || `${rec.category} payment details`);
    setView("new");
    setActiveActionId(null);
  };

  if (!isMounted) return null;

  return (
    <div className="space-y-4 font-sans text-left">
      {/* Toast Notification Banner */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center justify-between text-emerald-800 text-[10px] font-bold animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-emerald-500 hover:text-emerald-700 font-extrabold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <FinancePageHeader title={view === "list" ? "Expenses" : "Add Expense"} />

      {view === "list" ? (
        /* --- LIST VIEW --- */
        <div className="space-y-6">
          
          {/* --- KPI SUMMARY METRICS ROW --- */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
            {dynamicKpiData.map((kpi, idx) => {
              let hoverBorderClass = "";
              if (idx === 0) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
              else if (idx === 1) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
              else if (idx === 2) hoverBorderClass = "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5";
              else if (idx === 3) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
              else if (idx === 4) hoverBorderClass = "hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/5";
              else if (idx === 5) hoverBorderClass = "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5";

              return (
                <FinanceSummaryCard
                  key={idx}
                  label={kpi.label}
                  value={kpi.value}
                  icon={kpi.icon}
                  color={kpi.color}
                  hoverBorderClass={hoverBorderClass}
                  change={kpi.change}
                  isUp={kpi.isUp}
                />
              );
            })}
          </div>

          {/* --- CONTENT LAYOUT CONTAINER SPLIT --- */}
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start w-full">
            <FinanceContentCard isSidePanelOpen={isSidePanelOpen}>
              {/* Ribbon Header tabs and Search bar */}
              <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-3 sm:px-4 gap-3 sm:gap-4 py-2 bg-slate-50/10">
                <FinanceTabs
                  tabs={["All Expenses", "Approved", "Pending", "Rejected"]}
                  activeTab={activeTab}
                  setActiveTab={(t) => {
                    setActiveTab(t);
                    setCurrentPage(1);
                  }}
                />

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
                  <FinanceSearchBar value={search} onChange={(s) => { setSearch(s); setCurrentPage(1); }} placeholder="Search expenses..." />
                  
                  <FinanceActionButton
                    label="Add Expense"
                    onClick={() => {
                      setEditingExpenseId(null);
                      setExpenseDate(new Date().toISOString().split("T")[0]);
                      setBillDate(new Date().toISOString().split("T")[0]);
                      setDueDate("");
                      setCategory("Rent");
                      setExpenseAmount(0);
                      setVendor("ABC Properties");
                      setOtherVendorName("");
                      setOtherVendorError("");
                      setPaymentMode("Bank Transfer");
                      setPaymentAccount("HDFC Bank - 50200012345678");
                      setReferenceNo("");
                      setDescription("");
                      setDepartment("Administration");
                      setCostCenter("Head Office");
                      setProject("");
                      setTags("");
                      setNotes("");
                      setAttachedFiles([]);
                      setSuccessMessage("");
                      setView("new");
                      setCurrentPage(1);
                    }}
                    icon={Plus}
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                      <th className="p-3 pl-4">Expense No.</th>
                      <th className="p-3">Expense</th>
                      <th className="p-3">Vendor</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Expense Date</th>
                      <th className="p-3">Amount (₹)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-center">Download Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                    {paginatedRecords.length > 0 ? (
                      paginatedRecords.map((rec) => (
                        <tr
                          key={rec.id}
                          onClick={() => {
                            setSelectedExpense(rec);
                            setIsSidePanelOpen(true);
                          }}
                          className={cn(
                            "hover:bg-slate-50/40 transition-colors cursor-pointer",
                            selectedExpense?.id === rec.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                          )}
                        >
                          <td className="p-3 pl-4">
                            <span className="font-extrabold text-[#4f46e5] block">{rec.id}</span>
                          </td>
                          <td className="p-3 text-slate-900">{rec.expense}</td>
                          <td className="p-3 text-slate-700">{rec.vendor}</td>
                          <td className="p-3">
                            <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold ${getCategoryColor(rec.category)}`}>
                              {rec.category}
                            </span>
                          </td>
                          <td className="p-3 text-slate-650 font-normal">{rec.date}</td>
                          <td className="p-3 text-slate-900 font-bold">₹ {rec.amount.toLocaleString("en-IN")}</td>
                          <td className="p-3">
                            <FinanceStatusBadge status={rec.status} />
                          </td>
                          <td className="p-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => handleDownloadLead(rec)}
                                className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400 cursor-pointer"
                                title="Download Voucher"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                          No matching expenses found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer Pagination */}
              <FinancePagination
                currentPage={currentPage}
                totalPages={Math.ceil(filteredRecords.length / pageSize) || 1}
                totalItems={filteredRecords.length}
                itemsLabel="expenses"
                itemsPerPage={pageSize}
                onPageChange={setCurrentPage}
              />
            </FinanceContentCard>

            {/* Side Details Panel */}
            {isSidePanelOpen && selectedExpense && (
              <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6 text-left">
                {/* Header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-indigo-600" />
                    <span>Expense Details</span>
                  </h3>
                  <button
                    onClick={() => setIsSidePanelOpen(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                      {selectedExpense.expense.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{selectedExpense.expense}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{selectedExpense.id}</p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Expense Category</span>
                      <span className="text-slate-800">{selectedExpense.category}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Vendor</span>
                      <span className="text-slate-800">{selectedExpense.vendor}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Expense Date</span>
                      <span className="text-slate-700">{selectedExpense.date}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Amount</span>
                      <span className="text-slate-900 font-bold">₹ {selectedExpense.amount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-400 font-normal">Status</span>
                      <FinanceStatusBadge status={selectedExpense.status} />
                    </div>
                  </div>

                  {/* Action buttons inside detail view */}
                  <div className="pt-4 flex gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleDownloadLead(selectedExpense)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Voucher</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(selectedExpense)}
                      className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedExpense.id)}
                      className="px-3 py-2 border border-slate-200 hover:bg-red-50 hover:text-red-650 text-slate-600 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6 pb-8 font-sans">
          {/* Form Header / Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView("list")}
                className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-all cursor-pointer"
                title="Back to Expenses"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-lg font-black text-slate-900 tracking-tight">
                  {editingExpenseId ? "Edit Expense Record" : "Add New Expense Record"}
                </h1>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  Enter expense information, payment mode, department, and attach vouchers.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-100">
                {editingExpenseId ? `ID: ${editingExpenseId}` : "New Entry"}
              </span>
            </div>
          </div>

          {/* 1. Expense Information Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              <span>1. Expense Information</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Expense Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Expense Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Category <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Expense Amount */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Expense Amount (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={expenseAmount || ""}
                  onChange={(e) => setExpenseAmount(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
                <p className="text-[10px] text-slate-400 font-medium">Include tax if applicable</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Vendor */}
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Vendor <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={vendor}
                      onChange={(e) => handleVendorChange(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                    >
                      <option value="ABC Properties">ABC Properties</option>
                      <option value="Airtel Business">Airtel Business</option>
                      <option value="Office Point">Office Point</option>
                      <option value="Fresh Bites Cafe">Fresh Bites Cafe</option>
                      <option value="Zoho Corporation">Zoho Corporation</option>
                      <option value="Others">Others</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                  </div>
                </div>

                {vendor === "Others" && (
                  <div className="space-y-1.5 animate-in fade-in duration-200">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Other Vendor Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter vendor name manually"
                      value={otherVendorName}
                      onChange={(e) => {
                        setOtherVendorName(e.target.value);
                        if (e.target.value.trim()) {
                          setOtherVendorError("");
                        }
                      }}
                      className={cn(
                        "w-full bg-white border rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none",
                        otherVendorError 
                          ? "border-rose-300 focus:ring-rose-500" 
                          : "border-slate-200 focus:ring-indigo-500"
                      )}
                    />
                    {otherVendorError && (
                      <span className="text-[10px] font-bold text-rose-500 mt-0.5 block">
                        {otherVendorError}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Payment Mode */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Payment Mode <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={paymentMode}
                    onChange={(e) => handlePaymentModeChange(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Payment Account */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Payment Account <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={paymentAccount}
                    onChange={(e) => setPaymentAccount(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="HDFC Bank - 50200012345678">HDFC Bank - 50200012345678</option>
                    <option value="ICICI Bank - 00200012348912">ICICI Bank - 00200012348912</option>
                    <option value="Cash Account">Cash Account</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Account used for this expense</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Reference/Invoice No */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Reference / Invoice No.</label>
                <input
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="e.g. INV-2026-001"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Bill/Invoice Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Bill/Invoice Date</label>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter detailed description of expense..."
                maxLength={500}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <p className="text-[10px] text-right text-slate-400 font-bold">{description.length} / 500</p>
            </div>
          </div>

          {/* Cash Denomination Section */}
          {paymentMode === "Cash" && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4 animate-in fade-in duration-300">
              <h2 className="text-xs sm:text-sm font-black text-slate-900 flex justify-between items-center pb-3 border-b border-slate-100">
                <span>Cash Denomination Breakdown</span>
                {cashTotalError && (
                  <span className="text-xs font-bold text-rose-600 animate-pulse">
                    {cashTotalError}
                  </span>
                )}
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-2">Denomination</th>
                      <th className="pb-2 text-center w-24">Quantity</th>
                      <th className="pb-2 text-right">Calculation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                    {[500, 200, 100, 50, 20, 10, 5, 1].map((denom) => {
                      const qty = cashDenominations[denom];
                      const amount = (qty === "" ? 0 : qty) * denom;
                      return (
                        <tr key={denom} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-2.5 flex items-center gap-1.5 font-bold text-slate-900">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-mono">₹ {denom}</span>
                          </td>
                          <td className="py-2.5 text-center w-24">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              placeholder="0"
                              value={qty}
                              onChange={(e) => handleDenominationChange(denom, e.target.value)}
                              className="w-16 text-center bg-white border border-slate-200 rounded-lg py-1 px-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                            />
                          </td>
                          <td className="py-2.5 text-right font-semibold text-slate-600">
                            ₹ {denom} × {qty === "" ? 0 : qty} = <span className="font-extrabold text-slate-900 font-mono">₹ {amount.toLocaleString()}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-black text-slate-900">
                <span>Total Cash Breakdown</span>
                <span className={cn(
                  "px-3 py-1 rounded-xl text-xs font-bold font-mono",
                  totalCashAmount === expenseAmount 
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                    : "bg-amber-50 text-amber-700 border border-amber-100"
                )}>
                  ₹ {totalCashAmount.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {/* 2. Additional Details Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              <span>2. Department & Cost Center (Optional)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Department */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Department</label>
                <div className="relative">
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="Administration">Administration</option>
                    <option value="Finance">Finance</option>
                    <option value="HR">HR</option>
                    <option value="IT">IT</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Cost Center */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Cost Center</label>
                <div className="relative">
                  <select
                    value={costCenter}
                    onChange={(e) => setCostCenter(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="Head Office">Head Office</option>
                    <option value="Branch Office">Branch Office</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Project */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Project (Optional)</label>
                <div className="relative">
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  >
                    <option value="">Select project</option>
                    <option value="Campus Expansion">Campus Expansion</option>
                    <option value="ERP Upgrade">ERP Upgrade</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tags */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Tags</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. Office, Rent, May-2026"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Internal Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any internal remarks..."
                  maxLength={300}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 3. Supporting Documents Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>3. Supporting Documents & Attachments</span>
            </h2>

            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50 hover:bg-slate-100/50 transition-all cursor-pointer space-y-2"
            >
              <div className="w-10 h-10 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                Drag & drop files here or <span className="text-indigo-600 underline">click to browse</span>
              </p>
              <p className="text-[10px] text-slate-400 font-medium">Supports JPG, PNG, PDF (Max. 10MB per file)</p>
            </div>

            {attachedFiles.length > 0 && (
              <div className="space-y-2 pt-2">
                {attachedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <span className="truncate">{file.name}</span>
                      <span className="text-slate-400 text-[10px] font-normal">({file.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile(idx);
                      }}
                      className="text-rose-600 hover:text-rose-700 font-bold text-xs cursor-pointer ml-3 flex-shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Action Buttons Bar */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setView("list")}
              className="w-full sm:w-auto px-5 py-2.5 border border-slate-200 rounded-xl bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setView("list")}
                className="flex-1 sm:flex-none px-5 py-2.5 border border-slate-200 rounded-xl bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Expense</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Sleek Custom Details Modal Popup inside page */}
      {viewingExpense && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#e2e8f0] rounded-xl shadow-xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="px-4 py-2.5 bg-[#f8fafc] border-b border-[#e2e8f0] flex items-center justify-between">
              <h2 className="text-[11px] font-extrabold text-[#0f172a]">Expense Details - {viewingExpense.id}</h2>
              <button
                type="button"
                onClick={() => setViewingExpense(null)}
                className="p-1 rounded-lg hover:bg-slate-200 text-[#64748b] hover:text-[#0f172a] transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Content */}
            <div className="p-3.5 space-y-2.5 text-[10.5px] text-[#475569]">
              <div className="grid grid-cols-2 gap-2 pb-2.5 border-b border-[#f1f5f9]">
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Expense Item</span>
                  <span className="font-extrabold text-[#0f172a] text-[11px]">{viewingExpense.expense}</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Category</span>
                  <span className="font-bold text-[#0f172a]">{viewingExpense.category}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pb-2.5 border-b border-[#f1f5f9]">
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Vendor</span>
                  <span className="font-bold text-[#0f172a]">{viewingExpense.vendor}</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Expense Date</span>
                  <span className="font-bold text-[#0f172a]">{viewingExpense.date}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pb-2.5 border-b border-[#f1f5f9]">
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Status</span>
                  <span className={`inline-block px-1.5 py-0.2 rounded-full text-[8px] font-bold mt-0.5 ${
                    viewingExpense.status === "Approved" ? "bg-emerald-50 text-emerald-600" :
                    viewingExpense.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                  }`}>{viewingExpense.status}</span>
                </div>
                <div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-[#94a3b8] block">Amount (₹)</span>
                  <span className="text-[11.5px] font-black text-emerald-600">₹ {viewingExpense.amount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2 bg-[#f8fafc] border-t border-[#e2e8f0] flex justify-end">
              <button
                type="button"
                onClick={() => setViewingExpense(null)}
                className="px-2.5 py-1 bg-[#4f46e5] text-white font-semibold rounded-lg hover:bg-[#4338ca] text-[9.5px] transition-all cursor-pointer shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
