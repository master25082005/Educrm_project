"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Eye,
  MoreVertical,
  Wallet,
  Info,
  BarChart2,
  GraduationCap,
  ClipboardCheck,
  Download,
  Check,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { jsPDF } from "jspdf";

export interface BranchProfitLossItem {
  branch: string;
  revenue: number;
  expenses: number;
  netProfit: number;
  margin: number;
  status: "Highly Profitable" | "Profitable" | "Loss-making";
}

export interface RecentReportItem {
  id: string;
  name: string;
  category: string;
  generatedBy: string;
  generatedOn: string;
  format: "PDF" | "Excel";
}

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [feeCollections, setFeeCollections] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [branchesList, setBranchesList] = useState<any[]>([]);
  const [reportsList, setReportsList] = useState<RecentReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Independent Pagination states
  const [reportsPage, setReportsPage] = useState(1);
  const [branchesPage, setBranchesPage] = useState(1);

  // Dropdown states
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number } | null>(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      const [stuRes, admRes, feeRes, expRes, brRes, repRes] = await Promise.all([
        supabase.from("students").select("*"),
        supabase.from("admissions").select("*"),
        supabase.from("fee_collections").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("branches").select("*"),
        supabase.from("reports").select("*")
      ]);

      setStudents(stuRes.data || []);
      setAdmissions(admRes.data || []);
      setFeeCollections(feeRes.data || []);
      setExpenses(expRes.data || []);
      setBranchesList(brRes.data || []);

      if (repRes.data && repRes.data.length > 0) {
        const mappedReports = repRes.data.map((r: any) => ({
          id: r.id || `REP-${r.report_no || "01"}`,
          name: r.name || r.title || "Report",
          category: r.category || "General",
          generatedBy: r.generated_by || r.created_by || "-",
          generatedOn: r.created_at ? new Date(r.created_at).toLocaleDateString() : "-",
          format: (r.format || "PDF") as "PDF" | "Excel"
        }));
        setReportsList(mappedReports);
      } else {
        setReportsList([]);
      }
    } catch (err) {
      console.error("Error fetching reports data:", err);
      setStudents([]);
      setAdmissions([]);
      setFeeCollections([]);
      setExpenses([]);
      setBranchesList([]);
      setReportsList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchReportsData();

    const channel = supabase
      .channel("realtime-reports-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchReportsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchReportsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchReportsData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Date Boundaries Calculation based on Filter
  const { dateRangeLabel, startDate, endDate } = useMemo(() => {
    const now = new Date();
    let start = new Date();
    let end = new Date();

    if (selectedFilter === "Today") {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    } else if (selectedFilter === "Yesterday") {
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
    } else if (selectedFilter === "This Week") {
      const day = now.getDay();
      start.setDate(now.getDate() - day);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    } else if (selectedFilter === "This Month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const formatDateStr = (d: Date) =>
      d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

    return {
      dateRangeLabel: `${formatDateStr(start)} - ${formatDateStr(end)}`,
      startDate: start,
      endDate: end
    };
  }, [selectedFilter]);

  // Filter collections and expenses by date
  const filteredCollections = useMemo(() => {
    return feeCollections.filter((item) => {
      const dStr = item.payment_date || item.created_at;
      if (!dStr) return true;
      const d = new Date(dStr);
      return d >= startDate && d <= endDate;
    });
  }, [feeCollections, startDate, endDate]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      const dStr = item.date || item.created_at;
      if (!dStr) return true;
      const d = new Date(dStr);
      return d >= startDate && d <= endDate;
    });
  }, [expenses, startDate, endDate]);

  // Calculated Real KPIs
  const totalStudentsCount = students.length;
  const totalAdmissionsCount = admissions.length;

  const totalFeeCollected = useMemo(() => {
    return filteredCollections.reduce((sum, item) => sum + Number(item.amount || item.amount_paid || 0), 0);
  }, [filteredCollections]);

  const totalExpensesAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredExpenses]);

  const netIncome = totalFeeCollected - totalExpensesAmount;

  const totalOutstanding = useMemo(() => {
    return admissions.reduce((sum, item) => {
      const fee = Number(item.fee_amount || item.total_fee || 0);
      const paid = Number(item.amount_paid || 0);
      return sum + Math.max(0, fee - paid);
    }, 0);
  }, [admissions]);

  // Calculated Branchwise Profit & Loss
  const branchProfitLossData = useMemo<BranchProfitLossItem[]>(() => {
    // Unique list of branches from DB branches table or transactions
    const branchNames = new Set<string>();
    branchesList.forEach((b) => { if (b.name || b.branch_name) branchNames.add(b.name || b.branch_name); });
    feeCollections.forEach((c) => { if (c.branch && c.branch !== "-") branchNames.add(c.branch); });
    expenses.forEach((e) => { if (e.branch && e.branch !== "-") branchNames.add(e.branch); });

    if (branchNames.size === 0) return [];

    return Array.from(branchNames).map((branchName) => {
      const bRevenue = feeCollections
        .filter((c) => c.branch === branchName)
        .reduce((sum, c) => sum + Number(c.amount || 0), 0);

      const bExpenses = expenses
        .filter((e) => e.branch === branchName)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const bNetProfit = bRevenue - bExpenses;
      const margin = bRevenue > 0 ? Number(((bNetProfit / bRevenue) * 100).toFixed(1)) : 0;
      const status: BranchProfitLossItem["status"] =
        bNetProfit > 500000 ? "Highly Profitable" : bNetProfit >= 0 ? "Profitable" : "Loss-making";

      return {
        branch: branchName,
        revenue: bRevenue,
        expenses: bExpenses,
        netProfit: bNetProfit,
        margin,
        status
      };
    });
  }, [branchesList, feeCollections, expenses]);

  // Pagination bounds - 5 entries per page
  const reportsPageSize = 5;
  const totalReportsItems = reportsList.length;
  const totalReportsPages = Math.ceil(totalReportsItems / reportsPageSize) || 1;
  const paginatedReports = reportsList.slice(
    (reportsPage - 1) * reportsPageSize,
    reportsPage * reportsPageSize
  );

  const branchesPageSize = 5;
  const totalBranchesItems = branchProfitLossData.length;
  const totalBranchesPages = Math.ceil(totalBranchesItems / branchesPageSize) || 1;
  const paginatedBranches = branchProfitLossData.slice(
    (branchesPage - 1) * branchesPageSize,
    branchesPage * branchesPageSize
  );

  // Functional Report Downloads
  const handleDownloadReport = (report: RecentReportItem) => {
    try {
      const filename = `${report.name.replace(/[^a-zA-Z0-9]/g, "_")}.${report.format === "PDF" ? "pdf" : "xlsx"}`;
      
      if (report.format === "PDF") {
        const doc = new jsPDF();
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.setTextColor(97, 58, 245);
        doc.text("EduCRM Generated Report", 15, 20);

        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text(report.name, 15, 30);

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(15, 36, 195, 36);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`Report ID: ${report.id}`, 15, 46);
        doc.text(`Category: ${report.category}`, 15, 53);
        doc.text(`Generated By: ${report.generatedBy}`, 15, 60);
        doc.text(`Generated On: ${report.generatedOn}`, 15, 67);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text("Summary Data Points", 15, 80);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        let contentY = 90;

        doc.text(`Total Fee Collected: INR ${totalFeeCollected.toLocaleString()}`, 15, contentY);
        doc.text(`Total Expenses Recorded: INR ${totalExpensesAmount.toLocaleString()}`, 15, contentY + 8);
        doc.text(`Net Profit: INR ${netIncome.toLocaleString()}`, 15, contentY + 16);

        doc.line(15, 255, 195, 255);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text("Generated automatically by EduCRM. Confidential document.", 15, 263);

        doc.save(filename);
        alert(`PDF Report downloaded successfully: ${filename}`);
      } else {
        const tableData = `
          <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
          <head><meta charset="utf-8" /></head>
          <body>
            <h2>EduCRM Report Details</h2>
            <table border="1">
              <tr style="background-color: #613AF5; color: white; font-weight: bold;">
                <td>Report ID</td>
                <td>Report Name</td>
                <td>Category</td>
                <td>Generated By</td>
                <td>Generated On</td>
              </tr>
              <tr>
                <td>${report.id}</td>
                <td>${report.name}</td>
                <td>${report.category}</td>
                <td>${report.generatedBy}</td>
                <td>${report.generatedOn}</td>
              </tr>
            </table>
          </body>
          </html>
        `;
        const blob = new Blob([tableData], { type: "application/vnd.ms-excel" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert(`Excel Report downloaded successfully: ${filename}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to download report. An unexpected error occurred.");
    }
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, report: RecentReportItem) => {
    e.stopPropagation();
    
    if (activeDropdownId === report.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 85;
      const popoverWidth = 112;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left });
      setActiveDropdownId(report.id);
    }
  };

  useEffect(() => {
    if (activeDropdownId !== null) {
      const handleClose = () => { setActiveDropdownId(null); setDropdownCoords(null); };
      const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
      window.addEventListener("scroll", handleClose, true);
      window.addEventListener("resize", handleClose);
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("scroll", handleClose, true);
        window.removeEventListener("resize", handleClose);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [activeDropdownId]);

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">

        {/* Reports Header / Breadcrumbs controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Reports</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Reports
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 font-sans">
              Generate and analyze reports to make informed decisions.
            </p>
          </div>

          {/* Date Range Selector & Filter dropdowns */}
          <div className="flex items-center gap-2 select-none shrink-0 text-[12px] font-bold font-sans">
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <span>{dateRangeLabel}</span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen(o => !o)}
                className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedFilter}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              {filterOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setFilterOpen(false)} />
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 bg-white border border-slate-200 rounded-xl shadow-lg py-1 min-w-[150px] animate-in fade-in slide-in-from-top-1 duration-150">
                    {filterOptions.map(opt => (
                      <button
                        key={opt}
                        onClick={() => { setSelectedFilter(opt); setFilterOpen(false); }}
                        className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-50 transition-colors ${selectedFilter === opt ? "text-indigo-600 font-bold" : "text-slate-700"}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 6 KPI Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 shrink-0 w-full select-none text-left">
          {/* Card 1: Total Students */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Total Students</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">{totalStudentsCount.toLocaleString()}</span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">Registered</span>
            </div>
          </div>

          {/* Card 2: Total Admissions */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Total Admissions</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">{totalAdmissionsCount.toLocaleString()}</span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">Total applications</span>
            </div>
          </div>

          {/* Card 3: Total Fee Collected */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Fee Collected</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">
                {totalFeeCollected >= 100000 ? `₹${(totalFeeCollected / 100000).toFixed(2)}L` : `₹${totalFeeCollected.toLocaleString()}`}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">In selected period</span>
            </div>
          </div>

          {/* Card 4: Total Expenses */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <BarChart2 className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Total Expenses</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">
                {totalExpensesAmount >= 100000 ? `₹${(totalExpensesAmount / 100000).toFixed(2)}L` : `₹${totalExpensesAmount.toLocaleString()}`}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">In selected period</span>
            </div>
          </div>

          {/* Card 5: Net Income */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Net Income</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">
                {Math.abs(netIncome) >= 100000 ? `₹${(netIncome / 100000).toFixed(2)}L` : `₹${netIncome.toLocaleString()}`}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">Revenue - Expenses</span>
            </div>
          </div>

          {/* Card 6: Outstanding Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md h-[74px]">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Info className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 leading-tight">
              <span className="text-[12px] font-bold text-slate-400 block truncate">Outstanding</span>
              <span className="text-[16px] font-black text-slate-800 block mt-0.5 leading-none">
                {totalOutstanding >= 100000 ? `₹${(totalOutstanding / 100000).toFixed(2)}L` : `₹${totalOutstanding.toLocaleString()}`}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium font-sans block mt-1 leading-none">Pending dues</span>
            </div>
          </div>
        </div>

        {/* Stacked Tables (Recent Reports first, Branchwise Profit & Loss second) */}
        <div className="flex flex-col gap-4 w-full">

          {/* 1. Recent Reports Container */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-200 p-4 bg-white">
              <span className="text-[14px] font-extrabold text-slate-850">Recent Reports</span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide">
                    <th className="py-2.5 px-4 rounded-tl-2xl">Report Name</th>
                    <th className="py-2.5 px-3 w-[150px]">Category</th>
                    <th className="py-2.5 px-3 w-[180px]">Generated By</th>
                    <th className="py-2.5 px-3 w-[200px]">Generated On</th>
                    <th className="py-2.5 px-3 w-[100px] text-center">Format</th>
                    <th className="py-2.5 px-4 w-[100px] text-center rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedReports.length > 0 ? (
                    paginatedReports.map((report) => (
                      <tr key={report.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[52px] align-middle">
                        <td className="py-3 px-4 font-bold text-slate-800 truncate max-w-[300px]" title={report.name}>
                          {report.name}
                        </td>
                        <td className="py-3 px-3">
                          <span className={cn(
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border leading-none uppercase tracking-wide",
                            report.category === "Finance" && "bg-indigo-50 text-indigo-700 border-indigo-100",
                            report.category === "Student" && "bg-blue-50 text-blue-700 border-blue-100",
                            report.category === "Admissions" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                            report.category === "Academics" && "bg-violet-50 text-violet-750 border-violet-100"
                          )}>
                            {report.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700 font-semibold truncate max-w-[150px]" title={report.generatedBy}>
                          {report.generatedBy}
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-medium">{report.generatedOn}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={cn(
                            "px-1.5 py-0.5 rounded-sm uppercase font-sans font-extrabold tracking-wide leading-none text-white text-[9.5px]",
                            report.format === "PDF" ? "bg-rose-500" : "bg-emerald-500"
                          )}>
                            {report.format}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={(e) => handleToggleActions(e, report)}
                              className={cn(
                                "w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-all bg-white",
                                activeDropdownId === report.id
                                  ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50"
                                  : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                              )}
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : loading ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                          <span>Loading reports...</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No reports found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer for reports table */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl">
              <span className="text-[12px] font-semibold text-slate-500">
                Showing {totalReportsItems > 0 ? (reportsPage - 1) * reportsPageSize + 1 : 0}–{Math.min(reportsPage * reportsPageSize, totalReportsItems)} of {totalReportsItems} reports
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={reportsPage === 1}
                  onClick={() => setReportsPage(prev => Math.max(1, prev - 1))}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-650" />
                </button>
                <div className="flex items-center gap-1 font-bold text-xs text-slate-700">
                  {reportsPage} / {totalReportsPages}
                </div>
                <button
                  disabled={reportsPage === totalReportsPages || totalReportsPages === 0}
                  onClick={() => setReportsPage(prev => Math.min(totalReportsPages, prev + 1))}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-650" />
                </button>
              </div>
            </div>
          </div>

          {/* 2. Branchwise Profit & Loss Container */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col w-full text-left">
            <div className="flex justify-between items-center border-b border-slate-200 p-4 bg-white">
              <span className="text-[14px] font-extrabold text-slate-850">Branchwise Profit & Loss</span>
              <span className="text-[12px] font-semibold text-slate-400">Active Branches: {branchProfitLossData.length}</span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide">
                    <th className="py-2.5 px-4 rounded-tl-2xl">Branch</th>
                    <th className="py-2.5 px-3 w-[150px] text-right">Revenue</th>
                    <th className="py-2.5 px-3 w-[150px] text-right">Expenses</th>
                    <th className="py-2.5 px-3 w-[150px] text-right">Net Profit</th>
                    <th className="py-2.5 px-3 w-[100px] text-center">Margin</th>
                    <th className="py-2.5 px-4 w-[160px] text-center rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedBranches.length > 0 ? (
                    paginatedBranches.map((item, index) => (
                      <tr key={index} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[52px] align-middle">
                        <td className="py-3 px-4 font-bold text-slate-800 truncate pr-1" title={item.branch}>
                          {item.branch}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-slate-700 font-sans">
                          ₹{item.revenue.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-slate-500 font-sans">
                          ₹{item.expenses.toLocaleString()}
                        </td>
                        <td className={cn(
                          "py-3 px-3 text-right font-extrabold font-sans",
                          item.netProfit >= 0 ? "text-emerald-600" : "text-red-500"
                        )}>
                          ₹{item.netProfit.toLocaleString()}
                        </td>
                        <td className={cn(
                          "py-3 px-3 text-center font-bold font-sans",
                          item.margin >= 0 ? "text-emerald-600" : "text-red-500"
                        )}>
                          {item.margin}%
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={cn(
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border leading-none uppercase tracking-wide",
                            item.status === "Highly Profitable" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                            item.status === "Profitable" && "bg-green-50 text-green-700 border-green-100",
                            item.status === "Loss-making" && "bg-rose-50 text-rose-700 border-rose-100"
                          )}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : loading ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                          <span>Loading branch data...</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No branch data found.
                      </td>
                    </tr>
                  )}
                  
                  {/* Total Summary Row (Calculated from real branch totals) */}
                  <tr className="bg-slate-50/60 font-bold border-t-2 border-slate-200 align-middle text-[12px] h-[52px]">
                    <td className="py-3 px-4 font-black text-slate-900">Total</td>
                    <td className="py-3 px-3 text-right font-black text-slate-900 font-sans">₹{totalFeeCollected.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-black text-slate-900 font-sans">₹{totalExpensesAmount.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-black text-emerald-600 font-sans">₹{netIncome.toLocaleString()}</td>
                    <td className="py-3 px-3 text-center font-black text-emerald-600 font-sans">
                      {totalFeeCollected > 0 ? ((netIncome / totalFeeCollected) * 100).toFixed(1) : 0}%
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={cn(
                        "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-black border leading-none uppercase tracking-wide",
                        netIncome >= 0 ? "bg-indigo-50 text-indigo-700 border-indigo-100" : "bg-rose-50 text-rose-700 border-rose-100"
                      )}>
                        {netIncome >= 0 ? "Profitable" : "Loss-making"}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Pagination footer for branches table */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl">
              <span className="text-[12px] font-semibold text-slate-500">
                Showing {totalBranchesItems > 0 ? (branchesPage - 1) * branchesPageSize + 1 : 0}–{Math.min(branchesPage * branchesPageSize, totalBranchesItems)} of {totalBranchesItems} branches
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={branchesPage === 1}
                  onClick={() => setBranchesPage(prev => Math.max(1, prev - 1))}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-650" />
                </button>
                <div className="flex items-center gap-1 font-bold text-xs text-slate-700">
                  {branchesPage} / {totalBranchesPages}
                </div>
                <button
                  disabled={branchesPage === totalBranchesPages || totalBranchesPages === 0}
                  onClick={() => setBranchesPage(prev => Math.min(totalBranchesPages, prev + 1))}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-650" />
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ================= PORTAL ACTIONS DROPDOWN ================= */}
      {activeDropdownId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveDropdownId(null); setDropdownCoords(null); }}
          />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "7.5rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const report = reportsList.find((r) => r.id === activeDropdownId);
              if (!report) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      alert(`Viewing Report: ${report.name}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownloadReport(report);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Download className="w-4 h-4 text-slate-400" /><span>Download</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

    </div>
  );
}
