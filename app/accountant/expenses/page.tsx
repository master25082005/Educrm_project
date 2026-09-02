"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { supabase } from "@/lib/supabaseClient";
import {
  Search,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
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
  const pageSize = 8;

  const fetchExpenses = async () => {
    try {
      const { data, error } = await supabase
        .from("expenses")
        .select("*");
      if (error) {
        console.warn("Could not fetch expenses from Supabase:", error.message);
        setRecords([]);
        return;
      }
      if (data) {
        const mapped: ExpenseRecord[] = data.map((row: any) => ({
          id: row.id,
          expense: row.expense_name,
          vendor: row.vendor,
          category: row.category,
          date: row.date,
          amount: Number(row.amount),
          status: row.status as "Approved" | "Pending" | "Rejected"
        }));
        setRecords(mapped);
      }
    } catch (err) {
      console.warn("Exception during fetchExpenses:", err);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    fetchExpenses();
  }, []);

  // Form state variables
  const [expenseDate, setExpenseDate] = useState("2025-05-22");
  const [category, setCategory] = useState("Rent");
  const [expenseAmount, setExpenseAmount] = useState(75000);
  const [vendor, setVendor] = useState("ABC Properties");
  const [paymentMode, setPaymentMode] = useState("Bank Transfer");
  const [paymentAccount, setPaymentAccount] = useState("HDFC Bank - 50200012345678");
  const [referenceNo, setReferenceNo] = useState("INV-2025-0522");
  const [billDate, setBillDate] = useState("2025-05-22");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("Office rent for May 2025 (Main Branch)");
  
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

  const handleSubmit = (e: React.FormEvent) => {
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

    const dateObj = new Date(expenseDate);
    const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
    const formattedDate = dateObj.toLocaleDateString("en-US", options);

    const actualVendor = vendor === "Others" ? otherVendorName.trim() : vendor;

    const newRecord: ExpenseRecord = {
      id: `EXP2500${records.length + 503}`,
      expense: category === "Rent" ? "Office Rent" : `${category} Payment`,
      vendor: actualVendor,
      category: category,
      date: formattedDate,
      amount: expenseAmount,
      status: "Pending"
    };

    // Format notes with cash denominations if applicable
    const notesToSubmit = paymentMode === "Cash"
      ? `${notes}\n[Cash Denominations: ${Object.entries(cashDenominations)
          .filter(([_, qty]) => qty !== "" && qty > 0)
          .map(([denom, qty]) => `₹${denom}x${qty}`)
          .join(", ")}]`.trim()
      : notes;

    // Save to Supabase
    supabase.from("expenses").insert([{
      id: newRecord.id,
      expense_name: newRecord.expense,
      vendor: newRecord.vendor,
      category: newRecord.category,
      date: newRecord.date,
      amount: newRecord.amount,
      status: newRecord.status,
      payment_mode: paymentMode,
      payment_account: paymentAccount,
      ref_invoice_no: referenceNo,
      bill_invoice_date: billDate,
      due_date: dueDate,
      department: department,
      cost_center: costCenter,
      project: project,
      tags: tags,
      notes: notesToSubmit
    }]).then(({ error }) => {
      if (error) {
        console.warn("Failed to insert into Supabase expenses table:", error.message);
      }
    });

    setRecords([newRecord, ...records]);
    setSuccessMessage(`Expense ${newRecord.id} has been recorded successfully.`);
    setView("list");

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
  const handleDelete = (id: string) => {
    supabase.from("expenses").delete().eq("id", id).then(({ error }) => {
      if (error) {
        console.warn("Failed to delete from Supabase expenses table:", error.message);
      }
    });
    setRecords(prev => prev.filter(r => r.id !== id));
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
    
    setExpenseDate("2025-05-22");
    setPaymentMode("Bank Transfer");
    setPaymentAccount("HDFC Bank - 50200012345678");
    setReferenceNo("INV-2025-0522");
    setBillDate("2025-05-22");
    setDescription(rec.expense === "Office Rent" ? "Office rent for May 2025 (Main Branch)" : `${rec.expense} payment details`);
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
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-4 items-stretch">
          {/* Main Form Fields */}
          <div className="space-y-4">
            
            {/* 1. Expense Information */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-3 shadow-xs space-y-2.5">
              <h2 className="text-[11.5px] font-extrabold text-[#4f46e5] border-b border-[#f1f5f9] pb-1.5">
                1. Expense Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Expense Date */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                    Expense Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Expense Amount */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                    Expense Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(Number(e.target.value))}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                  <p className="text-[8.5px] text-[#64748b] font-medium mt-0.5">Include tax if applicable</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Vendor */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                      Vendor <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={vendor}
                      onChange={(e) => handleVendorChange(e.target.value)}
                      className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                    >
                      <option value="ABC Properties">ABC Properties</option>
                      <option value="Airtel Business">Airtel Business</option>
                      <option value="Office Point">Office Point</option>
                      <option value="Fresh Bites Cafe">Fresh Bites Cafe</option>
                      <option value="Zoho Corporation">Zoho Corporation</option>
                      <option value="Others">Others</option>
                    </select>
                    <button type="button" className="text-[8.5px] text-[#4f46e5] font-bold hover:underline mt-0.5 block">
                      + Add New Vendor
                    </button>
                  </div>

                  {vendor === "Others" && (
                    <div className="space-y-1 animate-in fade-in duration-200">
                      <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                        Other Vendor Name <span className="text-red-500">*</span>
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
                          "w-full bg-[#f8fafc] border rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none",
                          otherVendorError 
                            ? "border-rose-350 focus:border-rose-500" 
                            : "border-[#e2e8f0] focus:border-[#4f46e5]"
                        )}
                      />
                      {otherVendorError && (
                        <span className="text-[9px] font-bold text-rose-500 mt-0.5 block">
                          {otherVendorError}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Payment Mode */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                    Payment Mode <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => handlePaymentModeChange(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                  </select>
                </div>

                {/* Payment Account */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                    Payment Account <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={paymentAccount}
                    onChange={(e) => setPaymentAccount(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    <option value="HDFC Bank - 50200012345678">HDFC Bank - 50200012345678</option>
                    <option value="ICICI Bank - 00200012348912">ICICI Bank - 00200012348912</option>
                    <option value="Cash Account">Cash Account</option>
                  </select>
                  <p className="text-[8.5px] text-[#64748b] font-medium mt-0.5">Account used for this expense</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Reference/Invoice No */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Reference / Invoice No.</label>
                  <input
                    type="text"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                  <p className="text-[8.5px] text-[#64748b] font-medium mt-0.5">Invoice, bill or reference number</p>
                </div>

                {/* Bill/Invoice Date */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Bill/Invoice Date</label>
                  <input
                    type="date"
                    value={billDate}
                    onChange={(e) => setBillDate(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                {/* Due Date */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Due Date (Optional)</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-[#334155] flex items-center gap-0.5">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter details..."
                  maxLength={500}
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] placeholder-[#94a3b8] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                />
                <p className="text-[8px] text-right text-[#94a3b8] font-bold mt-0.5">{description.length} / 500</p>
              </div>
            </div>

            {/* Cash Denomination Section */}
            {paymentMode === "Cash" && (
              <div className="bg-white border border-[#e2e8f0] rounded-xl p-3 shadow-xs space-y-2.5 animate-in fade-in duration-300">
                <h2 className="text-[11.5px] font-extrabold text-[#4f46e5] border-b border-[#f1f5f9] pb-1.5 flex justify-between items-center">
                  <span>Cash Denomination</span>
                  {cashTotalError && (
                    <span className="text-[9.5px] font-bold text-rose-500 animate-pulse">
                      {cashTotalError}
                    </span>
                  )}
                </h2>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#f1f5f9] text-[10px] font-bold text-[#64748b] uppercase tracking-wider">
                        <th className="pb-2">Denomination</th>
                        <th className="pb-2 text-center w-24">Quantity</th>
                        <th className="pb-2 text-right">Calculation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9] text-[11.5px] font-bold text-[#334155]">
                      {[500, 200, 100, 50, 20, 10, 5, 1].map((denom) => {
                        const qty = cashDenominations[denom];
                        const amount = (qty === "" ? 0 : qty) * denom;
                        return (
                          <tr key={denom} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2 flex items-center gap-1.5 font-bold text-[#0f172a]">
                              <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-[#475569] text-[10px]">₹ {denom}</span>
                            </td>
                            <td className="py-2 text-center w-24">
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                placeholder="0"
                                value={qty}
                                onChange={(e) => handleDenominationChange(denom, e.target.value)}
                                className="w-16 text-center bg-[#f8fafc] border border-[#e2e8f0] rounded-lg py-1 px-1.5 text-[11.5px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] focus:ring-1 focus:ring-[#4f46e5]/10"
                              />
                            </td>
                            <td className="py-2 text-right font-semibold text-[#475569]">
                              ₹ {denom} × {qty === "" ? 0 : qty} = <span className="font-extrabold text-[#0f172a]">₹ {amount.toLocaleString()}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-[#f1f5f9] flex justify-between items-center text-[12px] font-extrabold text-[#0f172a]">
                  <span>Total Cash</span>
                  <span className={cn(
                    "text-[12px] px-2.5 py-0.5 rounded-lg font-bold",
                    totalCashAmount === expenseAmount 
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                      : "bg-amber-50 text-amber-700 border border-amber-100"
                  )}>
                    ₹ {totalCashAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* 2. Additional Details */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-3 shadow-xs space-y-2.5">
              <h2 className="text-[11.5px] font-extrabold text-[#4f46e5] border-b border-[#f1f5f9] pb-1.5">
                2. Additional Details (Optional)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Department */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    <option value="Administration">Administration</option>
                    <option value="Finance">Finance</option>
                    <option value="HR">HR</option>
                    <option value="IT">IT</option>
                  </select>
                </div>

                {/* Cost Center */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Cost Center</label>
                  <select
                    value={costCenter}
                    onChange={(e) => setCostCenter(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    <option value="Head Office">Head Office</option>
                    <option value="Branch Office">Branch Office</option>
                  </select>
                </div>

                {/* Project */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Project (Optional)</label>
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5] cursor-pointer"
                  >
                    <option value="">Select project</option>
                    <option value="Campus Expansion">Campus Expansion</option>
                    <option value="ERP Upgrade">ERP Upgrade</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Tags */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Tags</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="Add tags"
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                  <p className="text-[8.5px] text-[#64748b] font-medium mt-0.5">E.g. Office, Rent, May-2025</p>
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#334155]">Notes</label>
                  <textarea
                    rows={1}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any additional notes..."
                    maxLength={300}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-[12px] placeholder-[#94a3b8] font-bold text-[#0f172a] focus:outline-none focus:border-[#4f46e5]"
                  />
                  <p className="text-[8px] text-right text-[#94a3b8] font-bold mt-0.5">{notes.length} / 300</p>
                </div>
              </div>
            </div>

            {/* 3. Attach Supporting Documents */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-2.5 shadow-xs space-y-1.5">
              <h2 className="text-[11px] font-extrabold text-[#4f46e5] border-b border-[#f1f5f9] pb-1">
                3. Attach Supporting Documents
              </h2>
              <p className="text-[9px] text-[#64748b] font-medium">Upload bills, invoices or any supporting documents.</p>

              <input
                type="file"
                multiple
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-[#cbd5e1] rounded-lg py-1.5 px-3 flex items-center justify-center gap-2 bg-[#f8fafc] hover:bg-[#f1f5f9] transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-[10px] font-bold text-[#475569]">
                  Drag & drop files here or click to <span className="text-[#4f46e5] underline">browse</span>
                </p>
                <span className="text-[8px] text-[#64748b] font-medium border-l border-[#e2e8f0] pl-2 ml-1">
                  Supports: JPG, PNG, PDF (Max. 10MB)
                </span>
              </div>

              {/* Attached Files List */}
              {attachedFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {attachedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded px-2.5 py-1.5 text-[9px] font-bold text-[#0f172a]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <svg className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="truncate">{file.name}</span>
                        <span className="text-[#64748b] font-medium shrink-0">({file.size})</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(idx);
                        }}
                        className="text-red-500 hover:text-red-700 font-extrabold ml-2 cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Preview Area */}
          <div className="flex flex-col gap-4 h-full">
            
            {/* Preview Card 1: Expense Summary */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-sm space-y-4 font-sans flex flex-col flex-1">
              <div className="flex items-center gap-1.5 border-b border-[#f1f5f9] pb-2.5">
                <span className="p-1.5 bg-indigo-50 text-[#4f46e5] rounded-md">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </span>
                <h2 className="text-[12px] font-extrabold text-[#0f172a]">Expense Summary</h2>
              </div>

              <div className="flex flex-col flex-1 justify-between text-[10.5px] font-bold">
                <div className="flex justify-between">
                  <span className="text-[#64748b] font-medium">Date</span>
                  <span className="text-[#0f172a]">{expenseDate || "May 22, 2025"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b] font-medium">Category</span>
                  <span className="bg-[#f5f3ff] text-[#4f46e5] px-2 py-0.5 rounded font-bold text-[8.5px]">
                    {category}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b] font-medium">Vendor</span>
                  <span className="text-[#0f172a]">{vendor === "Others" ? (otherVendorName || "Others") : vendor}</span>
                </div>
                <div className="flex flex-col gap-0.5 border-b border-[#f1f5f9] pb-2.5">
                  <span className="text-[#64748b] font-medium">Description</span>
                  <span className="text-[#0f172a] font-semibold break-words leading-tight">{description || "No description provided"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b] font-medium">Amount</span>
                  <span className="text-[#0f172a]">₹ {expenseAmount.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b] font-medium">Payment Mode</span>
                  <span className="text-[#0f172a]">{paymentMode}</span>
                </div>
                {paymentMode === "Cash" && (
                  <div className="flex justify-between">
                    <span className="text-[#64748b] font-medium">Cash Total</span>
                    <span className="text-[#0f172a]">₹ {totalCashAmount.toLocaleString()}.00</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-[#f1f5f9] pb-2.5">
                  <span className="text-[#64748b] font-medium">Payment Account</span>
                  <span className="text-[#0f172a] truncate max-w-[120px]">{paymentAccount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#64748b] font-medium">Attachments</span>
                  <span className="text-[#0f172a] font-bold">{attachedFiles.length} file{attachedFiles.length !== 1 ? "s" : ""}</span>
                </div>
              </div>


            </div>

            {/* Preview Card 2: Important Notes */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-sm space-y-3.5">
              <h2 className="text-[12px] font-extrabold text-[#0f172a] border-b border-[#f1f5f9] pb-2.5">
                Important Notes
              </h2>
              <ul className="space-y-3">
                {[
                  "Please ensure all information is correct before saving.",
                  "Expenses will be routed for approval as per your organization's workflow.",
                  "You can edit the expense after saving if needed."
                ].map((note, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <svg className="w-3.5 h-3.5 text-[#4f46e5] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-[9.5px] text-[#64748b] leading-tight font-medium">{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preview Card 3: Actions */}
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-3 shadow-sm space-y-2">
              <h2 className="text-[11.5px] font-extrabold text-[#0f172a] border-b border-[#f1f5f9] pb-1.5">
                Actions
              </h2>
              <div className="space-y-1.5">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-[#4f46e5] text-white py-1.5 rounded-lg font-bold hover:bg-[#4338ca] shadow-sm shadow-[#4f46e5]/10 text-[10px]"
                >
                  <span>Save Expense</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setView("list");
                    }}
                    className="flex items-center justify-center px-2 py-1.5 border border-[#e2e8f0] rounded-lg bg-white font-bold text-[#475569] hover:bg-[#f8fafc] transition-all text-[10px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setView("list");
                    }}
                    className="flex items-center justify-center gap-1 px-2 py-1.5 border border-[#e2e8f0] rounded-lg bg-white font-bold text-[#475569] hover:bg-[#f8fafc] transition-all text-[10px]"
                  >
                    <svg className="w-3 h-3 text-[#64748b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2v-9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                    </svg>
                    <span>Save Draft</span>
                  </button>
                </div>
              </div>
              <p className="text-[8.5px] text-[#64748b] text-center font-medium">
                You can save the expense as draft or submit for approval.
              </p>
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
