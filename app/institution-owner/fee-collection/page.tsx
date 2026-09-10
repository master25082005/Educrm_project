"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  SlidersHorizontal,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  MoreVertical,
  Wallet,
  Building,
  Users,
  Info,
  Clock,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  Trash2,
  FileCheck,
  RefreshCw,
  Loader2,
  AlertCircle,
  Eye,
  X
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import { supabase } from "@/lib/supabase";
import KPICard from "@/components/dashboard/KPICard";

export interface TransactionItem {
  id?: number | string;
  receiptNo: string;
  studentName: string;
  stuCode: string;
  courseBatch: string;
  invoiceNo: string;
  paymentMode: string;
  amount: number;
  paymentDate: string;
  status: "Received" | "Pending" | "Overdue" | string;
  branch: string;
  course: string;
  batch: string;
  rawDate?: Date;
}

function parseDate(dStr?: string | Date | null): Date | null {
  if (!dStr) return null;
  if (dStr instanceof Date) return isNaN(dStr.getTime()) ? null : dStr;
  
  let d = new Date(dStr);
  if (!isNaN(d.getTime())) return d;

  if (typeof dStr === "string" && dStr.includes("/")) {
    const parts = dStr.split("/");
    if (parts.length === 3) {
      d = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
      if (!isNaN(d.getTime())) return d;
    }
  }

  return null;
}

export default function FeeCollectionPage() {
  const [mounted, setMounted] = useState(false);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("All Transactions");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBatch, setSelectedBatch] = useState("All");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("All");
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "This Year", "All Time", "Custom Range"];
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedViewTransaction, setSelectedViewTransaction] = useState<TransactionItem | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab, searchQuery, selectedBranch, selectedCourse, selectedBatch, selectedPaymentMode, selectedFilter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      // Query real fee_collections table from Supabase
      let { data, error } = await supabase
        .from("fee_collections")
        .select("*")
        .order("created_at", { ascending: false });

      // Fallback ordering if created_at column is missing
      if (error && (error.code === "42703" || error.message?.includes("created_at"))) {
        const retry = await supabase
          .from("fee_collections")
          .select("*")
          .order("receipt", { ascending: false });
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        console.error("Fee collections database query failed:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        setErrorMessage(error.message || "Failed to load fee collections from database.");
        setTransactions([]);
        return;
      }

      if (!data || data.length === 0) {
        setTransactions([]);
        return;
      }

      const mappedTransactions: TransactionItem[] = data.map((item: any, idx: number) => {
        const dStr = item.date || item.payment_date || item.created_at;
        const rawDate = parseDate(dStr) || new Date();
        return {
          id: item.receipt || item.id || `fee-${idx}`,
          receiptNo: item.receipt || item.receipt_no || item.receiptNo || `RCPT-${idx + 1}`,
          studentName: item.name || item.student_name || item.studentName || "-",
          stuCode: item.student_id || item.student_code || item.stuCode || "-",
          courseBatch: item.course_batch || `${item.course || "-"} / ${item.batch || "-"}`,
          invoiceNo: item.invoice || item.invoice_no || item.invoiceNo || "-",
          paymentMode: item.mode || item.payment_mode || item.paymentMode || "Bank Transfer",
          amount: Number(item.amount || item.amount_paid || 0),
          paymentDate: dStr && typeof dStr === "string" ? dStr : rawDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          status: item.status || "Received",
          branch: item.branch || "Main Campus",
          course: item.course || "-",
          batch: item.batch || "-",
          rawDate
        };
      });

      setTransactions(mappedTransactions);
    } catch (err: any) {
      console.error("Error fetching fee collections exception:", err);
      setErrorMessage("Unexpected error loading fee collection records.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchTransactions();

    const channel = supabase
      .channel("realtime-fee-collections-owner-single")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchTransactions())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleRefund = (receiptNo: string, studentName: string) => {
    if (confirm(`Do you want to process a refund for ${studentName}'s receipt ${receiptNo}?`)) {
      alert("Refund request submitted successfully!");
    }
  };

  const handleDelete = async (id: number | string, receiptNo: string, studentName: string) => {
    if (confirm(`Are you sure you want to delete the transaction for ${studentName} (${receiptNo})?`)) {
      try {
        if (typeof id === "number" || (!String(id).startsWith("stu-") && !String(id).startsWith("inv-"))) {
          const { error } = await supabase.from("fee_collections").delete().eq("receipt", receiptNo);
          if (error) {
            console.error("Error deleting fee collection:", {
              message: error.message,
              details: error.details,
              hint: error.hint,
              code: error.code
            });
            alert("Failed to delete transaction: " + error.message);
            return;
          }
        }
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        alert("Transaction deleted successfully!");
      } catch (err: any) {
        console.error("Delete exception:", err);
      }
    }
  };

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
    } else if (selectedFilter === "This Year") {
      start = new Date(2025, 3, 1);
      end = new Date(2026, 2, 31, 23, 59, 59, 999);
    } else if (selectedFilter === "All Time") {
      start = new Date(2020, 0, 1);
      end = new Date(2030, 11, 31, 23, 59, 59, 999);
    } else {
      start = new Date(2020, 0, 1);
      end = new Date(2030, 11, 31, 23, 59, 59, 999);
    }

    const formatDateStr = (d: Date) =>
      d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

    return {
      dateRangeLabel: selectedFilter === "All Time" ? "All Time" : `${formatDateStr(start)} - ${formatDateStr(end)}`,
      startDate: start,
      endDate: end
    };
  }, [selectedFilter]);

  // Filter Transaction Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Date filter check
      if (selectedFilter !== "All Time" && t.rawDate && (t.rawDate < startDate || t.rawDate > endDate)) {
        return false;
      }

      // Status tab check
      let matchesTab = true;
      if (selectedStatusTab === "Received") matchesTab = t.status === "Received";
      else if (selectedStatusTab === "Pending") matchesTab = t.status === "Pending";
      else if (selectedStatusTab === "Overdue") matchesTab = t.status === "Overdue";
      else if (selectedStatusTab === "Refunds") matchesTab = t.status === "Refunded";

      // Search query check
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.studentName.toLowerCase().includes(q) ||
        t.receiptNo.toLowerCase().includes(q) ||
        t.invoiceNo.toLowerCase().includes(q) ||
        t.paymentMode.toLowerCase().includes(q) ||
        t.courseBatch.toLowerCase().includes(q);

      // Controls checks
      const matchesBranch = selectedBranch === "All" || t.branch === selectedBranch;
      const matchesCourse = selectedCourse === "All" || t.course === selectedCourse;
      const matchesBatch = selectedBatch === "All" || t.batch === selectedBatch;
      const matchesMode = selectedPaymentMode === "All" || t.paymentMode === selectedPaymentMode;

      return matchesTab && matchesSearch && matchesBranch && matchesCourse && matchesBatch && matchesMode;
    });
  }, [transactions, startDate, endDate, selectedFilter, selectedStatusTab, searchQuery, selectedBranch, selectedCourse, selectedBatch, selectedPaymentMode]);

  // KPI Calculations from real records
  const totalCollections = useMemo(() => {
    return filteredTransactions.reduce((sum, item) => sum + item.amount, 0);
  }, [filteredTransactions]);

  const collectedAmount = useMemo(() => {
    return filteredTransactions
      .filter((t) => {
        const s = (t.status || "").toLowerCase();
        return s === "received" || s === "paid" || s === "collected";
      })
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredTransactions]);

  const pendingAmount = useMemo(() => {
    return filteredTransactions
      .filter((t) => {
        const s = (t.status || "").toLowerCase();
        return s === "pending" || s === "due";
      })
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredTransactions]);

  const overdueAmount = useMemo(() => {
    return filteredTransactions
      .filter((t) => (t.status || "").toLowerCase() === "overdue")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredTransactions]);

  const transactionCount = filteredTransactions.length;

  // Collection by Mode Donut Chart Data
  const collectionByModeData = useMemo(() => {
    const modeSums: Record<string, number> = {};
    const targetList = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    targetList.forEach((t) => {
      const s = (t.status || "").toLowerCase();
      if ((s === "received" || s === "paid" || s === "collected") && t.amount > 0 && t.paymentMode && t.paymentMode !== "-") {
        modeSums[t.paymentMode] = (modeSums[t.paymentMode] || 0) + t.amount;
      }
    });

    const colorsMap: Record<string, string> = {
      UPI: "#4F46E5",
      "Net Banking": "#10B981",
      "Credit Card": "#F59E0B",
      "Debit Card": "#8B5CF6",
      "Bank Transfer": "#3B82F6",
      Cash: "#613AF5",
      Cheque: "#EC4899"
    };

    const entries = Object.entries(modeSums);
    const totalVal = entries.reduce((acc, [, val]) => acc + val, 0);

    if (entries.length === 0) {
      return [{ name: "No Data", value: 1, percentage: "0%", color: "#E2E8F0" }];
    }

    return entries.map(([name, value], idx) => {
      const pct = totalVal > 0 ? ((value / totalVal) * 100).toFixed(1) : "0";
      return {
        name,
        value,
        percentage: `${pct}%`,
        color: colorsMap[name] || ["#4F46E5", "#10B981", "#F59E0B", "#8B5CF6", "#3B82F6"][idx % 5]
      };
    });
  }, [filteredTransactions, transactions]);

  // Collection Trend Chart Data (Last 6 Months)
  const collectionTrendData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    const monthsList: string[] = [];

    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      monthsList.push(label);
      monthsMap[label] = 0;
    }

    transactions.forEach((t) => {
      const s = (t.status || "").toLowerCase();
      if ((s === "received" || s === "paid" || s === "collected") && t.rawDate) {
        const label = t.rawDate.toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthsMap[label] !== undefined) {
          monthsMap[label] += t.amount;
        }
      }
    });

    return monthsList.map((month) => ({
      month,
      Collected: monthsMap[month]
    }));
  }, [transactions]);

  const trendMaxVal = useMemo(() => {
    const maxVal = Math.max(...collectionTrendData.map((d) => d.Collected), 100000);
    return Math.ceil(maxVal * 1.2);
  }, [collectionTrendData]);

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredTransactions.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "UPI":
        return <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><ArrowUpRight className="w-3 h-3 text-[#4F46E5] stroke-[2.5]" /></span>;
      case "Credit Card":
        return <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><CreditCard className="w-3 h-3 text-[#F59E0B] stroke-[2.5]" /></span>;
      case "Net Banking":
        return <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Building className="w-3 h-3 text-[#10B981] stroke-[2.5]" /></span>;
      case "Cash":
        return <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"><DollarSign className="w-3 h-3 text-slate-500 stroke-[2.5]" /></span>;
      default:
        return <span className="w-5 h-5 rounded-full bg-violet-50 text-[#8B5CF6] flex items-center justify-center shrink-0"><Wallet className="w-3 h-3 stroke-[2.5]" /></span>;
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left w-full shrink-0">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Fee Collection</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Fee Collection
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track and manage all fee collections and payments.
            </p>
          </div>

          {/* Date range select controls */}
          <div className="flex items-center gap-2 select-none shrink-0 text-[12px] font-bold">
            {/* Date select */}
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors font-sans shadow-sm"
            >
              <span>{dateRangeLabel}</span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </button>

            {/* Filters Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen(o => !o)}
                className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors font-sans shadow-sm"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedFilter}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              {filterOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setFilterOpen(false)} />
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 bg-white border border-slate-200 rounded-xl shadow-lg py-1 min-w-[150px] animate-in fade-in slide-in-from-top-2 duration-150">
                    {filterOptions.map(opt => (
                      <button
                        key={opt}
                        onClick={() => { setSelectedFilter(opt); setFilterOpen(false); }}
                        className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-50 transition-colors ${
                          selectedFilter === opt ? "text-indigo-600 font-bold bg-indigo-50/10" : "text-slate-700"
                        }`}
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

        {/* Error notification banner if Supabase error occurred */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-[13px] p-3.5 rounded-xl font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Database Connection Error: {errorMessage}</span>
          </div>
        )}

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 w-full text-left">
          <KPICard
            label="Total Collections"
            value={`₹${totalCollections.toLocaleString()}`}
            icon={Wallet}
            variant="purple"
          />
          <KPICard
            label="Collected Amount"
            value={`₹${collectedAmount.toLocaleString()}`}
            icon={FileCheck}
            variant="emerald"
          />
          <KPICard
            label="Pending Amount"
            value={`₹${pendingAmount.toLocaleString()}`}
            icon={Info}
            variant="amber"
          />
          <KPICard
            label="Overdue Amount"
            value={`₹${overdueAmount.toLocaleString()}`}
            icon={Clock}
            variant="rose"
          />
          <KPICard
            label="Transactions"
            value={transactionCount}
            icon={Users}
            variant="blue"
          />
        </div>

        {/* Analytics Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full min-w-0 select-none">
          {/* Panel 1: Collection by Mode */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Collection by Mode</span>
              <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
            </div>

            <div className="flex-grow flex items-center justify-start gap-4 mt-3 pl-3 h-[150px]">
              {/* Donut Chart */}
              <div className="w-[125px] h-[125px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={collectionByModeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={56}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {collectionByModeData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Centered label */}
                <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none leading-none">
                  <span className="text-[14.5px] font-black text-slate-800">
                    {collectedAmount >= 100000 ? `₹${(collectedAmount / 100000).toFixed(2)}L` : `₹${collectedAmount.toLocaleString()}`}
                  </span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider">Collected</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 flex flex-col gap-1.5 min-w-0 pr-0.5 text-[11px] font-bold leading-tight max-h-[140px] overflow-y-auto">
                {collectionByModeData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-600">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                    </div>
                    <span className="text-slate-800 font-extrabold ml-1">{item.percentage}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Panel 2: Collection Trend */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Collection Trend</span>
              <span className="h-6.5 px-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[10.5px] font-bold text-[#4F46E5] flex items-center">Monthly</span>
            </div>

            <div className="flex-grow mt-3 h-[150px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={collectionTrendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey="month"
                    stroke="#94A3B8"
                    fontSize={8.5}
                    fontWeight="bold"
                    axisLine={false}
                    tickLine={false}
                    dy={5}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={8.5}
                    fontWeight="bold"
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => v === 0 ? "₹0" : `₹${v >= 100000 ? (v / 100000).toFixed(1) + "L" : v}`}
                    domain={[0, trendMaxVal]}
                  />
                  <Tooltip formatter={(value: any) => [`₹${Number(value || 0).toLocaleString()}`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                  <Area type="monotone" dataKey="Collected" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#trendGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 shadow-sm flex-shrink-0 relative w-full">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>{selectedStatusTab}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {filterDropdownOpen && (
              <>
                <div className="fixed inset-0 z-20 cursor-default" onClick={() => setFilterDropdownOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  {["All Transactions", "Received", "Pending", "Overdue"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        setSelectedStatusTab(tab);
                        setFilterDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2 text-xs hover:bg-slate-50 transition-colors font-medium cursor-pointer",
                        selectedStatusTab === tab ? "text-[#613AF5] font-bold bg-violet-50/30" : "text-slate-600"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Collect Fee Button */}
          <Link
            href="/institution-owner/fee-collection/collect"
            className="h-9 px-3.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Collect Fee</span>
          </Link>

          {/* Transaction Count Badge */}
          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredTransactions.length} Transactions
          </div>
        </div>

        {/* Table data structure */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col w-full min-w-0">
          <div className="w-full overflow-x-auto select-text">
            <table className="w-full text-left border-collapse table-fixed min-w-[950px]">
              <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200/80 select-none">
                <tr className="h-9 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="w-[120px] pl-3 py-1">Receipt No</th>
                  <th className="w-[160px] py-1">Student Name</th>
                  <th className="w-[140px] py-1">Course / Batch</th>
                  <th className="w-[120px] py-1">Invoice No</th>
                  <th className="w-[120px] py-1">Payment Mode</th>
                  <th className="w-[100px] py-1 text-right">Amount</th>
                  <th className="w-[110px] py-1 text-center">Payment Date</th>
                  <th className="w-[95px] py-1 text-center">Status</th>
                  <th className="w-[75px] pr-3 py-1 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedTransactions.length > 0 ? (
                  paginatedTransactions.map((t, idx) => (
                    <tr key={t.id || idx} className="h-12 hover:bg-slate-50/50 transition-colors text-[12px] font-semibold text-slate-700 align-middle">
                      <td className="pl-3 font-mono font-bold text-[#613AF5] truncate">{t.receiptNo}</td>
                      <td>
                        <div className="flex flex-col text-left truncate">
                          <span className="font-bold text-slate-800 leading-tight truncate">{t.studentName}</span>
                          <span className="text-[10.5px] text-slate-400 font-mono mt-0.5 truncate">{t.stuCode}</span>
                        </div>
                      </td>
                      <td className="truncate text-slate-600">{t.courseBatch}</td>
                      <td className="font-mono text-slate-500 truncate">{t.invoiceNo}</td>
                      <td>
                        <div className="flex items-center gap-1.5 truncate">
                          {getModeIcon(t.paymentMode)}
                          <span className="truncate">{t.paymentMode}</span>
                        </div>
                      </td>
                      <td className="text-right font-mono font-bold text-slate-900">₹{t.amount.toLocaleString()}</td>
                      <td className="text-center font-mono text-slate-500 text-[11px]">{t.paymentDate}</td>
                      <td className="text-center">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                            t.status === "Received" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                            t.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-200",
                            t.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-200"
                          )}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="pr-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="relative flex items-center justify-center">
                          <button
                            onClick={() => setActiveDropdownId(activeDropdownId === String(t.id) ? null : String(t.id))}
                            className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 transition-colors"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                          {activeDropdownId === String(t.id) && (
                            <>
                              <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                              <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-left text-xs font-semibold animate-in fade-in zoom-in-95 duration-150">
                               <button
                                  onClick={() => {
                                    setSelectedViewTransaction(t);
                                    setIsViewModalOpen(true);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleRefund(t.receiptNo, t.studentName);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold"
                                >
                                  <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Refund</span>
                                </button>
                                <button
                                  onClick={() => {
                                    if (t.id) handleDelete(t.id, t.receiptNo, t.studentName);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-1.5 font-semibold"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : loading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold text-[13px]">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                        <span>Loading fee collections...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold text-[13px]">
                      No transactions found matching the filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-[#F8FAFC] rounded-b-xl flex-shrink-0 text-[11.5px] font-semibold text-slate-500">
            <span>
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} transactions
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-slate-700 font-bold">{currentPage} / {totalPages}</span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ================= VIEW FEE COLLECTION DETAILS MODAL ================= */}
      {isViewModalOpen && selectedViewTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/60 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0 shadow-xs">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-bold text-slate-800">Fee Transaction Details</h3>
                    <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full font-mono">
                      {selectedViewTransaction.receiptNo}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Read-only transaction receipt overview</p>
                </div>
              </div>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-4 text-left">
              {/* Profile Card */}
              <div className="bg-slate-50/60 rounded-xl border border-slate-100 p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Student Name</span>
                    <span className="text-[15px] font-bold text-slate-800 mt-0.5 block">{selectedViewTransaction.studentName}</span>
                    <span className="text-[11px] font-mono text-slate-500 block mt-0.5">{selectedViewTransaction.stuCode}</span>
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide",
                      ((selectedViewTransaction.status || "").toLowerCase() === "received" || (selectedViewTransaction.status || "").toLowerCase() === "paid") && "bg-emerald-50 text-emerald-700 border-emerald-200",
                      (selectedViewTransaction.status || "").toLowerCase() === "pending" && "bg-amber-50 text-amber-700 border-amber-200",
                      (selectedViewTransaction.status || "").toLowerCase() === "overdue" && "bg-rose-50 text-rose-700 border-rose-200"
                    )}
                  >
                    {selectedViewTransaction.status}
                  </span>
                </div>
              </div>

              {/* Transaction Fields Grid */}
              <div className="bg-slate-50/40 rounded-xl border border-slate-100 p-4 space-y-3">
                <h4 className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wider">Payment Breakdown</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 text-[13px]">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Receipt No</span>
                    <span className="font-mono font-bold text-indigo-600 mt-0.5 block">{selectedViewTransaction.receiptNo}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Invoice No</span>
                    <span className="font-mono font-bold text-slate-700 mt-0.5 block">{selectedViewTransaction.invoiceNo}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Course / Batch</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">{selectedViewTransaction.courseBatch}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Payment Mode</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block flex items-center gap-1.5">
                      {getModeIcon(selectedViewTransaction.paymentMode)}
                      {selectedViewTransaction.paymentMode}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Amount Paid</span>
                    <span className="font-mono font-black text-[#10B981] text-[16px] mt-0.5 block">₹{selectedViewTransaction.amount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Payment Date</span>
                    <span className="font-mono font-bold text-slate-700 mt-0.5 block">{selectedViewTransaction.paymentDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="px-5 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[12px] font-bold text-slate-700 transition-all cursor-pointer shadow-2xs"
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
