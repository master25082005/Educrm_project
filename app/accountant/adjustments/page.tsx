"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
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
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  Download,
  Plus,
  Search,
  Sliders,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  Upload,
  PlusCircle,
  HelpCircle,
  Calendar,
  RefreshCw,
  FileSpreadsheet,
  Check,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Clock,
  Settings,
  RotateCcw
} from "lucide-react";
import {
  getAdjustmentsAction,
  getInvoicesForAdjustmentsAction,
  saveAdjustmentAction,
  updateAdjustmentStatusAction,
  deleteAdjustmentAction,
  uploadAdjustmentAttachmentAction,
  type AdjustmentDTO,
  type InvoiceWithCalculationDTO
} from "./actions";

// --- Types ---
export type AdjustmentReasonCategory =
  | "Registration Fees"
  | "Tuition Fees"
  | "Lab Fees"
  | "Exam Fees"
  | "Fee concession / Scholarship"
  | "Late Fee"
  | "Refund"
  | "Extra Payment"
  | "Other"
  | "Others"
  | string;

export interface Adjustment {
  id: string;
  studentName: string;
  rollNo: string;
  department: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  type: "Credit" | "Debit";
  reasonCategory: AdjustmentReasonCategory;
  reasonDetails: string;
  amount: number;
  affects: "Invoice" | "Receipt" | "Payment" | "None";
  affectsNo: string;
  status: "Draft" | "Pending" | "Approved" | "Rejected" | "Reversed";
  referenceNo?: string;
  tags?: string[];
  notes?: string;
  supportingDocuments?: string[];
  attachments?: {
    id: string;
    fileName: string;
    filePath: string;
    fileType: string | null;
    fileSize: number | null;
  }[];
}

export interface Invoice {
  invoiceNo: string;
  studentName: string;
  rollNo: string;
  department: string;
  amount: number;
  payments: number;
  previousAdjustments: number;
  approvedCredits: number;
  approvedDebits: number;
  currentBalance: number;
  status: string;
  dueDate: string;
}

export default function AdjustmentsPage() {
  // --- View States ---
  // 'dashboard' = main list view
  // 'new-adjustment' = create form view
  // 'edit-adjustment' = edit form view
  const [view, setView] = useState<"dashboard" | "new-adjustment" | "edit-adjustment">("dashboard");
  const [selectedAdjustment, setSelectedAdjustment] = useState<Adjustment | null>(null);

  // --- Core Database State ---
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [reversalModalOpen, setReversalModalOpen] = useState(false);
  const [reversalTargetId, setReversalTargetId] = useState<string | null>(null);
  const [reversalReason, setReversalReason] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [adjRes, invRes] = await Promise.all([
        getAdjustmentsAction(),
        getInvoicesForAdjustmentsAction()
      ]);

      if (adjRes.success && adjRes.adjustments) {
        setAdjustments(adjRes.adjustments as Adjustment[]);
      } else {
        console.warn("Could not fetch adjustments:", adjRes.error);
        setAdjustments([]);
      }

      if (invRes.success && invRes.invoices) {
        setInvoices(invRes.invoices);
      } else {
        console.warn("Could not fetch invoices:", invRes.error);
        setInvoices([]);
      }
    } catch (err) {
      console.error("Exception during fetchData:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Filtering States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // --- Pagination States ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // --- Form States for New/Edit ---
  const [formDate, setFormDate] = useState("");
  const [formType, setFormType] = useState<"Credit" | "Debit">("Credit");
  const [formAmount, setFormAmount] = useState("");
  const [formAffects, setFormAffects] = useState<"Invoice" | "Receipt" | "Payment" | "None">("Invoice");
  const [formInvoiceNo, setFormInvoiceNo] = useState("");
  const [formReasonCategory, setFormReasonCategory] = useState<AdjustmentReasonCategory>("Registration Fees");
  const [formDescription, setFormDescription] = useState("");
  const [formRefNo, setFormRefNo] = useState("");
  const [formTagsString, setFormTagsString] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [supportingDocs, setSupportingDocs] = useState<string[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const amountInputWheelRef = (node: HTMLInputElement | null) => {
    if (node) {
      node.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    }
  };

  // --- Dynamic Stats Calculations from Database Data ---
  const stats = useMemo(() => {
    let totalVal = 0;
    let positiveVal = 0;
    let negativeVal = 0;
    let pendingVal = 0;
    let pendingCount = 0;
    let approvedVal = 0;
    let rejectedVal = 0;

    adjustments.forEach((adj) => {
      totalVal += adj.amount;
      if (adj.type === "Credit") {
        positiveVal += adj.amount;
      } else {
        negativeVal += adj.amount;
      }

      if (adj.status === "Pending") {
        pendingVal += adj.amount;
        pendingCount++;
      } else if (adj.status === "Approved") {
        approvedVal += adj.amount;
      } else if (adj.status === "Rejected") {
        rejectedVal += adj.amount;
      }
    });

    return {
      totalVolume: totalVal,
      positiveVolume: positiveVal,
      negativeVolume: negativeVal,
      pendingVolume: pendingVal,
      pendingCount: pendingCount,
      approvedVolume: approvedVal,
      rejectedVolume: rejectedVal
    };
  }, [adjustments]);

  // --- Dynamic Breakdown for This Month ---
  const donutBreakdown = useMemo(() => {
    const categories: Record<string, number> = {};
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const thisMonthAdjustments = adjustments.filter((a) => a.date?.startsWith(currentMonthPrefix));
    let totalThisMonthAmount = 0;

    thisMonthAdjustments.forEach((a) => {
      categories[a.reasonCategory] = (categories[a.reasonCategory] || 0) + a.amount;
      totalThisMonthAmount += a.amount;
    });

    const activeTotal = totalThisMonthAmount || 1;

    return {
      total: totalThisMonthAmount,
      breakdown: Object.keys(categories).map((key) => {
        const amount = categories[key];
        const percent = ((amount / activeTotal) * 100).toFixed(1);
        return {
          name: key,
          amount: amount,
          percentage: percent
        };
      })
    };
  }, [adjustments]);

  // --- Active Invoice Lookup from Real Invoices ---
  const activeInvoiceDetails = useMemo(() => {
    if (formAffects !== "Invoice") return null;
    return invoices.find((i) => i.invoiceNo === formInvoiceNo) || null;
  }, [formAffects, formInvoiceNo, invoices]);

  // Calculations for real impact & allocation strip
  const allocationCalc = useMemo(() => {
    if (!activeInvoiceDetails) return null;
    const invAmount = activeInvoiceDetails.amount;
    const payments = activeInvoiceDetails.payments;
    const prevAdjs = activeInvoiceDetails.previousAdjustments;
    const currentBalance = activeInvoiceDetails.currentBalance;

    const currentAdjustmentVal = parseFloat(formAmount) || 0;
    let newBalance = currentBalance;

    if (formType === "Credit") {
      newBalance = currentBalance - currentAdjustmentVal;
    } else {
      newBalance = currentBalance + currentAdjustmentVal;
    }

    return {
      invoiceAmount: invAmount,
      payments: payments,
      previousAdjustments: prevAdjs,
      balanceBeforeAdjustment: currentBalance,
      newAdjustmentAmount: currentAdjustmentVal,
      newBalanceDue: newBalance < 0 ? 0 : newBalance
    };
  }, [activeInvoiceDetails, formAmount, formType]);

  // --- Filtering & Searching Grid logic ---
  const filteredAdjustments = useMemo(() => {
    return adjustments.filter((adj) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        adj.id.toLowerCase().includes(query) ||
        adj.studentName.toLowerCase().includes(query) ||
        adj.rollNo.toLowerCase().includes(query) ||
        adj.affectsNo.toLowerCase().includes(query) ||
        adj.reasonCategory.toLowerCase().includes(query) ||
        adj.reasonDetails.toLowerCase().includes(query) ||
        (adj.referenceNo && adj.referenceNo.toLowerCase().includes(query));

      // 2. Type Filter
      const matchesType = selectedType === "All" || adj.type === selectedType;

      // 3. Status Filter
      const matchesStatus = selectedStatus === "All" || adj.status === selectedStatus;

      // 4. Date Range Filter
      const matchesDate =
        (!dateRange.start || adj.date >= dateRange.start) &&
        (!dateRange.end || adj.date <= dateRange.end);

      return matchesSearch && matchesType && matchesStatus && matchesDate;
    });
  }, [adjustments, searchQuery, selectedType, selectedStatus, dateRange]);

  // --- Pagination Logic ---
  const paginatedAdjustments = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAdjustments.slice(startIndex, startIndex + pageSize);
  }, [filteredAdjustments, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAdjustments.length / pageSize) || 1;

  // --- Helpers for Formatting ---
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return "-";
    try {
      if (dateStr.includes("-")) {
        const [year, month, day] = dateStr.split("-");
        const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        return d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric"
        });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  // --- Form Action Operations ---
  const handleOpenNew = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    setFormDate(todayStr);
    setFormType("Credit");
    setFormAmount("");
    setFormAffects("Invoice");
    setFormInvoiceNo(invoices.length > 0 ? invoices[0].invoiceNo : "");
    setFormReasonCategory("Registration Fees");
    setFormDescription("");
    setFormRefNo("");
    setFormTagsString("");
    setFormNotes("");
    setSupportingDocs([]);
    setSelectedAdjustment(null);
    setView("new-adjustment");
  };

  const handleOpenEdit = (adj: Adjustment) => {
    setSelectedAdjustment(adj);
    setFormDate(adj.date);
    setFormType(adj.type);
    setFormAmount(adj.amount.toString());
    setFormAffects(adj.affects);
    setFormInvoiceNo(adj.affectsNo.startsWith("INV") ? adj.affectsNo : (invoices[0]?.invoiceNo || ""));
    setFormReasonCategory(adj.reasonCategory);
    setFormDescription(adj.reasonDetails);
    setFormRefNo(adj.referenceNo || "");
    setFormTagsString(adj.tags?.join(", ") || "");
    setFormNotes(adj.notes || "");
    setSupportingDocs(adj.supportingDocuments || []);
    setView("edit-adjustment");
  };

  const handleDelete = async (id: string) => {
    if (confirm(`Are you sure you want to delete draft adjustment ${id}?`)) {
      setActionLoading(true);
      const res = await deleteAdjustmentAction(id);
      setActionLoading(false);
      if (res.success) {
        await fetchData();
      } else {
        alert(res.error || "Failed to delete adjustment.");
      }
    }
  };

  const handleStatusChangeDirect = async (
    id: string,
    newStatus: "Approved" | "Pending" | "Rejected" | "Reversed",
    reason?: string
  ) => {
    setActionLoading(true);
    const res = await updateAdjustmentStatusAction(id, newStatus, reason);
    setActionLoading(false);
    if (res.success) {
      await fetchData();
      setSelectedAdjustment(null);
    } else {
      alert(res.error || `Failed to update status to ${newStatus}.`);
    }
  };

  const handleSave = async (statusToSet: "Draft" | "Pending") => {
    if (!formAmount || parseFloat(formAmount) <= 0 || isNaN(parseFloat(formAmount))) {
      alert("Please enter a valid positive adjustment amount.");
      return;
    }

    if (!formDescription.trim()) {
      alert("Please enter a description for the adjustment.");
      return;
    }

    const studentInfo =
      formAffects === "Invoice" && activeInvoiceDetails
        ? activeInvoiceDetails
        : {
            studentName: selectedAdjustment?.studentName || "Walk-in Student",
            rollNo: selectedAdjustment?.rollNo || "GEN2025001",
            department: selectedAdjustment?.department || "General Administration"
          };

    const tagsArray = formTagsString
      ? formTagsString
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      : [];

    setActionLoading(true);

    const payload = {
      id: view === "edit-adjustment" && selectedAdjustment ? selectedAdjustment.id : undefined,
      date: formDate || new Date().toISOString().split("T")[0],
      type: formType,
      amount: parseFloat(formAmount),
      affects: formAffects,
      affectsNo: formAffects === "Invoice" ? formInvoiceNo : formAffects === "None" ? "-" : "RCP-GEN",
      studentName: studentInfo.studentName,
      rollNo: studentInfo.rollNo,
      department: studentInfo.department,
      reasonCategory: formReasonCategory,
      reasonDetails: formDescription.trim(),
      referenceNo: formRefNo.trim() || undefined,
      tags: tagsArray,
      notes: formNotes.trim() || undefined,
      supportingDocuments: supportingDocs,
      status: statusToSet
    };

    const res = await saveAdjustmentAction(payload);
    setActionLoading(false);

    if (res.success && res.adjustment) {
      alert(
        statusToSet === "Draft"
          ? `Adjustment ${res.adjustment.id} saved as Draft successfully!`
          : `Adjustment ${res.adjustment.id} submitted for approval successfully!`
      );
      await fetchData();
      setView("dashboard");
    } else {
      alert(res.error || "Failed to save adjustment.");
    }
  };

  // --- Export to CSV ---
  const handleExportCSV = () => {
    if (filteredAdjustments.length === 0) {
      alert("No data available to export.");
      return;
    }

    const headers = [
      "Adjustment No",
      "Student Name",
      "Roll No",
      "Date",
      "Type",
      "Reason",
      "Amount (INR)",
      "Affects",
      "Status"
    ];

    const rows = filteredAdjustments.map((a) => [
      a.id,
      a.studentName,
      a.rollNo,
      a.date,
      a.type,
      a.reasonCategory,
      a.amount,
      a.affectsNo,
      a.status
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Manual_Adjustments_Export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Real File Upload Handler (Supabase Storage) ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingFile(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);

      const res = await uploadAdjustmentAttachmentAction(formData);
      if (res.success && res.fileName) {
        setSupportingDocs((prev) => [...prev, res.fileName!]);
      } else {
        alert(res.error || `Failed to upload ${file.name}`);
      }
    }

    setUploadingFile(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeDoc = (index: number) => {
    setSupportingDocs((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 font-sans text-left">
      {/* ---------------------------------------------------- */}
      {/* 1. DASHBOARD VIEW                                    */}
      {/* ---------------------------------------------------- */}
      {view === "dashboard" && (
        <div className="space-y-6">
          <FinancePageHeader title="Adjustments" />

          {/* 5 KPI Summary Cards */}
          {(() => {
            return (
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                <FinanceSummaryCard
                  label="Total Adjustments"
                  value={formatCurrency(stats.totalVolume)}
                  icon={FileSpreadsheet}
                  color="bg-indigo-50 border-indigo-100 text-indigo-600"
                  hoverBorderClass="hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5"
                  onClick={() => {
                    setSelectedType("All");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                />
                <FinanceSummaryCard
                  label="This Month"
                  value={formatCurrency(donutBreakdown.total)}
                  icon={Calendar}
                  color="bg-emerald-50 border-emerald-100 text-emerald-600"
                  hoverBorderClass="hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5"
                />
                <FinanceSummaryCard
                  label="Positive Adjustments"
                  value={formatCurrency(stats.positiveVolume)}
                  icon={ArrowUpRight}
                  color="bg-cyan-50 border-cyan-100 text-cyan-600"
                  hoverBorderClass="hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5"
                  change={`${((stats.positiveVolume / (stats.totalVolume || 1)) * 100).toFixed(1)}% of total`}
                  isUp={true}
                  onClick={() => {
                    setSelectedType("Credit");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                />
                <FinanceSummaryCard
                  label="Negative Adjustments"
                  value={formatCurrency(stats.negativeVolume)}
                  icon={ArrowDownRight}
                  color="bg-rose-50 border-rose-100 text-rose-500"
                  hoverBorderClass="hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5"
                  change={`${((stats.negativeVolume / (stats.totalVolume || 1)) * 100).toFixed(1)}% of total`}
                  isUp={false}
                  onClick={() => {
                    setSelectedType("Debit");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                />
                <FinanceSummaryCard
                  label="Pending Approval"
                  value={formatCurrency(stats.pendingVolume)}
                  icon={Clock}
                  color="bg-amber-50 border-amber-100 text-amber-600"
                  hoverBorderClass="hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5"
                  change={`${stats.pendingCount} adjustments`}
                  isUp={true}
                  onClick={() => {
                    setSelectedStatus("Pending");
                    setSelectedType("All");
                    setCurrentPage(1);
                  }}
                />
              </div>
            );
          })()}

          {/* Adjustments Table Container (Search + Table merged, Full Width) */}
          <FinanceContentCard>
            {/* Search and filter panel (now part of the same card) */}
            <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-3 sm:px-4 gap-3 sm:gap-4 py-2 bg-slate-50/10">
              <FinanceTabs
                tabs={["All", "Credit", "Debit"]}
                activeTab={selectedType}
                setActiveTab={(type) => {
                  setSelectedType(type);
                  setCurrentPage(1);
                }}
              />

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
                <FinanceSearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search..."
                />
                <FinanceActionButton
                  label="Export"
                  onClick={handleExportCSV}
                  icon={Download}
                  variant="secondary"
                />
                <FinanceActionButton
                  label="New Adjustment"
                  onClick={handleOpenNew}
                  icon={Plus}
                />
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[780px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">ADJUSTMENT NO.</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">STUDENT NAME</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">DATE</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">TYPE</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">REASON</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">AMOUNT</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">AFFECTS</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">STATUS</th>
                    <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider text-center">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && paginatedAdjustments.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                          <span className="text-[12.5px] font-bold text-slate-500">Loading adjustments from database...</span>
                        </div>
                      </td>
                    </tr>
                  )}

                  {!loading && paginatedAdjustments.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300">
                            <FileSpreadsheet className="w-5 h-5" />
                          </div>
                          <span className="text-[12.5px] font-bold text-slate-500">No adjustments found</span>
                          <span className="text-[11px] text-slate-400 font-semibold">
                            Try adjusting your filters or create a new adjustment.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}

                  {paginatedAdjustments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/30 transition-colors group">
                      {/* ID */}
                      <td className="px-5 py-4">
                        <span className="text-[12px] font-bold text-indigo-650 block">{a.id}</span>
                        <button
                          onClick={() => {
                            setSelectedAdjustment(a);
                          }}
                          className="text-[10px] text-slate-400 font-extrabold uppercase hover:text-violet-600 mt-1 cursor-pointer block leading-none"
                        >
                          VIEW
                        </button>
                      </td>

                      {/* Student Name */}
                      <td className="px-5 py-4">
                        <span className="text-[12px] font-bold text-slate-800 block">{a.studentName}</span>
                        <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.rollNo}</span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4">
                        <span className="text-[12px] font-semibold text-slate-700 block">{formatDateString(a.date)}</span>
                        <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.time}</span>
                      </td>

                      {/* Type */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide ${
                            a.type === "Credit"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-rose-50 text-rose-600 border border-rose-100"
                          }`}
                        >
                          {a.type.toUpperCase()}
                        </span>
                      </td>

                      {/* Reason */}
                      <td className="px-5 py-4 max-w-[140px]">
                        <span className="text-[10px] font-semibold text-slate-700 block truncate">{a.reasonCategory}</span>
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4">
                        <span
                          className={`text-[12px] font-extrabold ${
                            a.type === "Credit" ? "text-emerald-600" : "text-rose-500"
                          }`}
                        >
                          {formatCurrency(a.amount)}
                        </span>
                      </td>

                      {/* Affects */}
                      <td className="px-5 py-4">
                        <span className="text-[12px] font-semibold text-slate-700 block">{a.affects}</span>
                        <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.affectsNo}</span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <FinanceStatusBadge status={a.status} />
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Context Action Menu Dropdown */}
                          <div className="relative group/menu">
                            <button
                              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                            <div className="absolute right-0 bottom-full mb-1 bg-white border border-slate-100 rounded-xl shadow-xl w-40 py-1.5 hidden group-hover/menu:block hover:block z-40">
                              {a.status === "Pending" && (
                                <>
                                  <button
                                    onClick={() => handleStatusChangeDirect(a.id, "Approved")}
                                    className="w-full text-left px-3 py-1.5 text-[11px] text-emerald-600 font-bold hover:bg-emerald-50 transition-colors flex items-center gap-1.5"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    onClick={() => handleStatusChangeDirect(a.id, "Rejected")}
                                    className="w-full text-left px-3 py-1.5 text-[11px] text-rose-500 font-bold hover:bg-rose-50 transition-colors flex items-center gap-1.5"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}

                              {a.status === "Approved" && (
                                <button
                                  onClick={() => {
                                    setReversalTargetId(a.id);
                                    setReversalReason("");
                                    setReversalModalOpen(true);
                                  }}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-amber-600 font-bold hover:bg-amber-50 transition-colors flex items-center gap-1.5"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Reverse</span>
                                </button>
                              )}

                              {/* View Detail button */}
                              <button
                                onClick={() => {
                                  setSelectedAdjustment(a);
                                }}
                                className="w-full text-left px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Details</span>
                              </button>

                              {/* Edit button (Only Draft and Pending) */}
                              {(a.status === "Draft" || a.status === "Pending") && (
                                <button
                                  onClick={() => handleOpenEdit(a)}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                                  title="Edit"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                              )}

                              {/* Delete button (Only Drafts) */}
                              {a.status === "Draft" && (
                                <button
                                  onClick={() => handleDelete(a.id)}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Section */}
            <div className="border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between">
              <div className="flex-1">
                <FinancePagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredAdjustments.length}
                  itemsLabel="adjustments"
                  itemsPerPage={pageSize}
                  onPageChange={setCurrentPage}
                />
              </div>
              <div className="px-4 py-2 flex items-center gap-1 sm:border-l border-slate-100">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-slate-200 rounded-lg py-1 px-2 text-[11.5px] text-slate-650 font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </FinanceContentCard>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. CREATE / EDIT VIEW (New / Edit Adjustment Form)    */}
      {/* ---------------------------------------------------- */}
      {(view === "new-adjustment" || view === "edit-adjustment") && (
        <div className="space-y-6">
          {/* Breadcrumbs & Form Title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <Link href="/accountant/dashboard" className="hover:text-slate-600">Dashboard</Link>
                <span>&gt;</span>
                <span className="text-slate-400">Finance</span>
                <span>&gt;</span>
                <button onClick={() => setView("dashboard")} className="hover:text-slate-600 text-slate-400 cursor-pointer">
                  Adjustments
                </button>
                <span>&gt;</span>
                <span className="text-slate-600">
                  {view === "new-adjustment" ? "New Adjustment" : "Edit Adjustment"}
                </span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">
                {view === "new-adjustment" ? "New Adjustment" : "Edit Adjustment"}
              </h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1">
                {view === "new-adjustment" ? "Create a new manual adjustment." : "Update details for this manual adjustment."}
              </p>
            </div>

            <div>
              <button
                onClick={() => setView("dashboard")}
                className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[12px] font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Adjustments</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            {/* Form Column (72% Width) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Section 1: Adjustment Information */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-5">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  1. Adjustment Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Adjustment Date */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Date <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  {/* Adjustment Type */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as "Credit" | "Debit")}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-bold ${
                        formType === "Credit" ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      <option value="Credit">Credit</option>
                      <option value="Debit">Debit</option>
                    </select>
                  </div>

                  {/* Adjustment Amount */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Amount (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-extrabold text-slate-500">₹</span>
                      <input
                        ref={amountInputWheelRef}
                        type="number"
                        min="1"
                        step="any"
                        placeholder="5,600.00"
                        value={formAmount}
                        onChange={(e) => setFormAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2 text-[12px] text-slate-700 font-extrabold focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1.5">
                      Enter a positive numeric amount
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Affects Select */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Affects <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formAffects}
                      onChange={(e) => setFormAffects(e.target.value as "Invoice" | "Receipt" | "Payment" | "None")}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    >
                      <option value="Invoice">Invoice</option>
                      <option value="Receipt">Receipt</option>
                      <option value="Payment">Payment</option>
                      <option value="None">None</option>
                    </select>
                  </div>

                  {/* Invoice selector (conditional) */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Invoice <span className="text-rose-500">*</span>
                    </label>
                    {formAffects === "Invoice" ? (
                      invoices.length > 0 ? (
                        <>
                          <select
                            value={formInvoiceNo}
                            onChange={(e) => setFormInvoiceNo(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-bold"
                          >
                            {invoices.map((i) => (
                              <option key={i.invoiceNo} value={i.invoiceNo}>
                                {i.invoiceNo} - {i.studentName}
                              </option>
                            ))}
                          </select>
                          {activeInvoiceDetails && (
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-[10px] text-slate-500 font-bold">
                                Balance Due: {formatCurrency(activeInvoiceDetails.currentBalance)}
                              </span>
                              <span className="text-[10px] text-violet-600 font-extrabold">
                                Total: {formatCurrency(activeInvoiceDetails.amount)}
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        <input
                          type="text"
                          placeholder="Enter Invoice No. (e.g. INV-001)"
                          value={formInvoiceNo}
                          onChange={(e) => setFormInvoiceNo(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-bold"
                        />
                      )
                    ) : (
                      <input
                        type="text"
                        disabled
                        value="N/A"
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-400 font-semibold cursor-not-allowed"
                      />
                    )}
                  </div>

                  {/* Student card */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Student
                    </label>
                    {activeInvoiceDetails ? (
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 border border-violet-200 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                          {activeInvoiceDetails.studentName.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div className="min-w-0 leading-tight">
                          <p className="text-[11.5px] font-extrabold text-slate-800 truncate">{activeInvoiceDetails.studentName}</p>
                          <p className="text-[9px] text-slate-400 font-bold truncate mt-0.5">{activeInvoiceDetails.rollNo} | {activeInvoiceDetails.department}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11.5px] text-slate-400 font-semibold flex items-center justify-center h-12">
                        {formAffects === "Invoice" ? "Derived from selected invoice" : "General Administration"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Adjustment Reason category */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Reason <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formReasonCategory}
                      onChange={(e) => setFormReasonCategory(e.target.value as AdjustmentReasonCategory)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    >
                      <option value="Registration Fees">Registration Fees</option>
                      <option value="Tuition Fees">Tuition Fees</option>
                      <option value="Lab Fees">Lab Fees</option>
                      <option value="Exam Fees">Exam Fees</option>
                      <option value="Fee concession / Scholarship">Fee concession / Scholarship</option>
                      <option value="Late Fee">Late Fee</option>
                      <option value="Refund">Refund</option>
                      <option value="Extra Payment">Extra Payment</option>
                      <option value="Other">Other</option>
                      {formReasonCategory === "Others" && <option value="Others">Others</option>}
                    </select>
                  </div>

                  {/* Description textarea */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Description <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      placeholder="Scholarship 20% granted as per academic performance."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      maxLength={500}
                      rows={2}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                    ></textarea>
                    <div className="text-right text-[10px] text-slate-400 font-semibold mt-1">
                      {formDescription.length} / 500
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Impact & Allocation */}
              {formAffects === "Invoice" && allocationCalc && (
                <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                    2. Impact & Allocation
                  </h3>

                  <div className="p-3.5 bg-violet-50/50 border border-violet-100/50 rounded-xl text-violet-700 text-[11.5px] font-semibold flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 flex-shrink-0" />
                    <span>This adjustment will be automatically allocated to the selected invoice.</span>
                  </div>

                  {/* Impact Calculation Boxes */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-9 gap-2 sm:gap-3 items-center text-center py-2">
                    {/* Invoice Amount */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Invoice Amount</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.invoiceAmount)}</span>
                    </div>

                    {/* Operator - */}
                    <div className="text-slate-400 font-bold text-lg hidden xl:block">-</div>

                    {/* Total Payments */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Total Payments</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.payments)}</span>
                    </div>

                    {/* Operator - */}
                    <div className="text-slate-400 font-bold text-lg hidden xl:block">-</div>

                    {/* Previous Adjustments */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Prev. Adjustments</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.previousAdjustments)}</span>
                    </div>

                    {/* Operator -/+ */}
                    <div className="text-slate-400 font-bold text-lg hidden xl:block">
                      {formType === "Credit" ? "-" : "+"}
                    </div>

                    {/* New Adjustment */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">New Adjustment</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.newAdjustmentAmount)}</span>
                    </div>

                    {/* Operator = */}
                    <div className="text-slate-400 font-bold text-lg hidden xl:block">=</div>

                    {/* New Balance Due */}
                    <div className="p-3.5 rounded-xl bg-violet-600 text-white shadow-md shadow-violet-100 col-span-2 sm:col-span-1">
                      <span className="text-[9.5px] text-violet-200 font-extrabold uppercase block tracking-wider leading-none">New Balance Due</span>
                      <span className="text-[13px] font-black block mt-2">{formatCurrency(allocationCalc.newBalanceDue)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Section 3: Additional Details (Optional) */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  3. Additional Details (Optional)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Reference No */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Reference No.
                    </label>
                    <input
                      type="text"
                      placeholder="Enter reference no."
                      value={formRefNo}
                      onChange={(e) => setFormRefNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    />
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1">External reference if any</span>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Tags
                    </label>
                    <input
                      type="text"
                      placeholder="Add tags (comma separated)"
                      value={formTagsString}
                      onChange={(e) => setFormTagsString(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    />
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1">E.g. Scholarship, Concession, Promotion</span>
                  </div>
                </div>

                {/* Additional Notes */}
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                    Notes
                  </label>
                  <textarea
                    placeholder="Add any additional notes..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    maxLength={300}
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                  ></textarea>
                  <div className="text-right text-[10px] text-slate-400 font-semibold mt-1">
                    {formNotes.length} / 300
                  </div>
                </div>
              </div>

              {/* Section 4: Attach Supporting Documents (Optional) */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  4. Attach Supporting Documents (Optional)
                </h3>

                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.pdf"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  className="border-2 border-dashed border-slate-200/80 rounded-2xl p-6 hover:border-violet-500 hover:bg-violet-50/10 transition-all cursor-pointer flex flex-col md:flex-row items-center justify-between gap-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-violet-50 flex items-center justify-center text-violet-600">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-[12px] font-bold text-slate-700">
                        {uploadingFile ? "Uploading file..." : <>Drag & drop files here or click to <span className="text-violet-600 underline">browse</span></>}
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">Supports: JPG, PNG, PDF (Max. 10MB each)</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={uploadingFile}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-[12px] font-bold rounded-xl flex items-center gap-2 pointer-events-none"
                  >
                    <span>Browse Files</span>
                  </button>
                </div>

                {/* List of uploaded files */}
                {supportingDocs.length > 0 && (
                  <div className="space-y-2 mt-4">
                    {supportingDocs.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-violet-600 flex-shrink-0" />
                          <span className="text-[12px] font-bold text-slate-700 truncate">{doc}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDoc(idx);
                          }}
                          className="text-[11.5px] text-rose-500 font-bold hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Summary & Notes (28% Width) */}
            <div className="lg:col-span-3 space-y-6">
              {/* Card 1: Live Adjustment Summary */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                  Adjustment Summary
                </h3>

                <div className="space-y-3 pt-1 border-b border-slate-100 pb-3">
                  {/* ID */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Adjustment No.</span>
                    <span className="text-slate-800 font-bold">
                      {view === "new-adjustment" ? "(Auto Generate)" : selectedAdjustment?.id}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Date</span>
                    <span className="text-slate-800 font-bold">
                      {formDate ? formatDateString(formDate) : "Not Selected"}
                    </span>
                  </div>

                  {/* Type */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Type</span>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        formType === "Credit" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                      }`}
                    >
                      {formType}
                    </span>
                  </div>

                  {/* Affects */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Affects</span>
                    <span className="text-slate-800 font-bold">{formAffects}</span>
                  </div>

                  {/* Invoice/Reference No */}
                  {formAffects === "Invoice" && (
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-slate-500 font-semibold">Invoice No.</span>
                      <span className="text-slate-800 font-extrabold">{formInvoiceNo || "-"}</span>
                    </div>
                  )}

                  {/* Student */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Student</span>
                    <span className="text-slate-800 font-bold truncate max-w-[120px]">
                      {activeInvoiceDetails ? activeInvoiceDetails.studentName : (selectedAdjustment?.studentName || "-")}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Amount</span>
                    <span className="text-slate-800 font-extrabold">
                      {formAmount ? formatCurrency(parseFloat(formAmount)) : "₹ 0.00"}
                    </span>
                  </div>

                  {/* Reason */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Reason</span>
                    <span className="text-slate-800 font-bold truncate max-w-[140px]">{formReasonCategory}</span>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col text-[11.5px] gap-1">
                    <span className="text-slate-500 font-semibold">Description</span>
                    <span className="text-slate-600 text-[10.5px] font-semibold italic bg-slate-50 p-2 rounded-lg leading-relaxed">
                      {formDescription || "No description provided."}
                    </span>
                  </div>
                </div>

                {/* Financial Allocations */}
                {formAffects === "Invoice" && allocationCalc && (
                  <div className="space-y-2.5 text-[11.5px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Affects Invoice Amount</span>
                      <span className="text-slate-800 font-bold">{formatCurrency(allocationCalc.invoiceAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Previous Payments</span>
                      <span>(-) {formatCurrency(allocationCalc.payments)}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Previous Adjustments</span>
                      <span>(-) {formatCurrency(allocationCalc.previousAdjustments)}</span>
                    </div>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <div className="flex items-center justify-between text-emerald-600 font-bold">
                      <span>New Adjustment Amount</span>
                      <span>
                        {formType === "Credit" ? "(-)" : "(+)"} {formatCurrency(allocationCalc.newAdjustmentAmount)}
                      </span>
                    </div>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <div className="flex items-center justify-between text-violet-700 font-extrabold text-[12.5px]">
                      <span>New Balance Due</span>
                      <span>{formatCurrency(allocationCalc.newBalanceDue)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card 2: Important Notes */}
              <div className="bg-violet-50/40 border border-violet-100/50 p-5 rounded-2xl shadow-sm space-y-3.5">
                <h4 className="text-[12px] font-extrabold text-violet-800 flex items-center gap-1.5 uppercase tracking-wider font-sora">
                  <AlertCircle className="w-4 h-4 text-violet-600" />
                  <span>Important Notes</span>
                </h4>
                <ul className="space-y-2.5 text-[11.5px] text-slate-500 font-semibold leading-relaxed list-disc pl-4">
                  <li>Please verify all details before submitting the adjustment.</li>
                  <li>Draft and Pending adjustments do not affect the official invoice balance until Approved.</li>
                  <li>Approved adjustments are saved permanently in PostgreSQL and can be reversed if necessary.</li>
                </ul>
              </div>

              {/* Card 3: Actions Box */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3">
                <h4 className="text-[12px] font-extrabold text-slate-800 uppercase tracking-wider font-sora">
                  Actions
                </h4>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    onClick={() => handleSave("Pending")}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-violet-100 transition-all disabled:opacity-50"
                  >
                    {actionLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                    <span>Submit for Approval</span>
                  </button>
                  <button
                    onClick={() => handleSave("Draft")}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                  >
                    <span>Save as Draft</span>
                  </button>
                  <button
                    onClick={() => setView("dashboard")}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-white text-slate-500 hover:bg-slate-50 font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors border border-transparent"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold text-center mt-2 leading-none">
                  You can save as draft and submit for approval later.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. MODAL: DETAILED ADJUSTMENT AUDIT VIEW              */}
      {/* ---------------------------------------------------- */}
      {selectedAdjustment && view === "dashboard" && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-xl w-full overflow-hidden transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 tracking-tight font-sora">
                  Adjustment Details - {selectedAdjustment.id}
                </h3>
                <p className="text-[10.5px] text-slate-400 font-semibold mt-1">Audit log and allocation details</p>
              </div>
              <button
                onClick={() => setSelectedAdjustment(null)}
                className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Student Name</span>
                  <span className="text-[12px] font-extrabold text-slate-800 block mt-1.5">{selectedAdjustment.studentName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Roll Number</span>
                  <span className="text-[12px] font-extrabold text-slate-800 block mt-1.5">{selectedAdjustment.rollNo}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Adjustment Date</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{formatDateString(selectedAdjustment.date)} • {selectedAdjustment.time}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Department</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{selectedAdjustment.department}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Type</span>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mt-1.5 ${
                    selectedAdjustment.type === "Credit" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                  }`}>
                    {selectedAdjustment.type}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Amount</span>
                  <span className={`text-[12.5px] font-black block mt-1.5 ${
                    selectedAdjustment.type === "Credit" ? "text-emerald-600" : "text-rose-500"
                  }`}>
                    {formatCurrency(selectedAdjustment.amount)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Affects Target</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{selectedAdjustment.affects} ({selectedAdjustment.affectsNo})</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Status</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold mt-1.5 ${
                    selectedAdjustment.status === "Approved"
                      ? "bg-emerald-50 text-emerald-600"
                      : selectedAdjustment.status === "Pending"
                      ? "bg-amber-50 text-amber-600"
                      : selectedAdjustment.status === "Draft"
                      ? "bg-slate-100 text-slate-600"
                      : selectedAdjustment.status === "Reversed"
                      ? "bg-purple-50 text-purple-600"
                      : "bg-rose-50 text-rose-500"
                  }`}>
                    {selectedAdjustment.status}
                  </span>
                </div>
              </div>

              <div className="h-px bg-slate-100 my-4"></div>

              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Reason Category</span>
                <span className="text-[12.5px] font-bold text-slate-800 block mt-1.5">{selectedAdjustment.reasonCategory}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Details</span>
                <span className="text-[12px] text-slate-600 block leading-relaxed mt-1.5 bg-slate-50 p-3 rounded-xl italic border border-slate-100">
                  {selectedAdjustment.reasonDetails || "No additional details."}
                </span>
              </div>

              {selectedAdjustment.referenceNo && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Reference Code</span>
                  <span className="text-[12px] font-bold text-slate-800 block mt-1.5">{selectedAdjustment.referenceNo}</span>
                </div>
              )}

              {selectedAdjustment.tags && selectedAdjustment.tags.length > 0 && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Tags</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedAdjustment.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedAdjustment.notes && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Internal Notes</span>
                  <span className="text-[11.5px] text-slate-500 block leading-relaxed mt-1.5">{selectedAdjustment.notes}</span>
                </div>
              )}

              {selectedAdjustment.supportingDocuments && selectedAdjustment.supportingDocuments.length > 0 && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Supporting Files</span>
                  <div className="space-y-1.5 mt-2">
                    {selectedAdjustment.supportingDocuments.map((doc, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[11.5px] text-violet-600">
                        <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="font-semibold">{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedAdjustment(null)}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>

              {selectedAdjustment.status === "Pending" && (
                <>
                  <button
                    onClick={() => handleStatusChangeDirect(selectedAdjustment.id, "Rejected")}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[12px] font-bold rounded-xl cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleStatusChangeDirect(selectedAdjustment.id, "Approved")}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold rounded-xl cursor-pointer shadow-md shadow-violet-100"
                  >
                    Approve
                  </button>
                </>
              )}

              {selectedAdjustment.status === "Approved" && (
                <button
                  onClick={() => {
                    setReversalTargetId(selectedAdjustment.id);
                    setReversalReason("");
                    setReversalModalOpen(true);
                  }}
                  className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[12px] font-bold rounded-xl cursor-pointer"
                >
                  Reverse Adjustment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. MODAL: REVERSAL CONFIRMATION DIALOG                */}
      {/* ---------------------------------------------------- */}
      {reversalModalOpen && reversalTargetId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800 tracking-tight font-sora">
                Reverse Adjustment ({reversalTargetId})
              </h3>
              <button
                onClick={() => setReversalModalOpen(false)}
                className="p-1 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-[12px] text-slate-600 font-semibold leading-relaxed">
                Are you sure you want to reverse this approved adjustment? Reversing this adjustment will restore the original invoice balance.
              </p>
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Reversal Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  placeholder="Enter reason for reversal (e.g. Granted in error, duplicate entry)..."
                  value={reversalReason}
                  onChange={(e) => setReversalReason(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500"
                ></textarea>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setReversalModalOpen(false)}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!reversalReason.trim()) {
                    alert("Please provide a reason for the reversal.");
                    return;
                  }
                  setReversalModalOpen(false);
                  await handleStatusChangeDirect(reversalTargetId, "Reversed", reversalReason);
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-[12px] font-bold rounded-xl cursor-pointer shadow-md shadow-amber-100"
              >
                Confirm Reversal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 5. MODAL: DETAILED SEARCH FILTER POPUP                */}
      {/* ---------------------------------------------------- */}
      {showFiltersModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800 tracking-tight font-sora">
                Advanced Filter Settings
              </h3>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="p-1 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4.5">
              {/* Type Selection */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Adjustment Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                >
                  <option value="All">All Types</option>
                  <option value="Credit">Credit Only</option>
                  <option value="Debit">Debit Only</option>
                </select>
              </div>

              {/* Status Selection */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Approval Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Reversed">Reversed</option>
                </select>
              </div>

              {/* Date Filters */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Date Range
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Start Date</span>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange((r) => ({ ...r, start: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">End Date</span>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange((r) => ({ ...r, end: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setSelectedType("All");
                  setSelectedStatus("All");
                  setDateRange({ start: "", end: "" });
                }}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}