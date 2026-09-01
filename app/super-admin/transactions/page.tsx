"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  IndianRupee,
  Database,
  CheckCircle2,
  XCircle,
  CornerDownLeft,
  Download,
  Search,
  Eye,
  RefreshCw,
  Building2,
  GraduationCap,
  BookOpen,
  Award,
  Laptop,
  Target,
  Leaf,
  TrendingUp,
  Compass,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Filter,
  Check,
  X,
  CreditCard,
} from "lucide-react";

// ─── Initial Stats Structure ──────────────────────────────────────────────────
const initialStats = [
  {
    title: "Total Transactions",
    value: "0",
    icon: Database,
    iconBgClass: "bg-violet-50 text-violet-600 border-violet-100/60",
    hoverBorder: "hover:border-violet-300",
  },
  {
    title: "Successful",
    value: "0",
    icon: CheckCircle2,
    iconBgClass: "bg-emerald-50 text-emerald-600 border-emerald-100/60",
    hoverBorder: "hover:border-emerald-300",
  },
  {
    title: "Failed",
    value: "0",
    icon: XCircle,
    iconBgClass: "bg-rose-50 text-rose-600 border-rose-100/60",
    hoverBorder: "hover:border-rose-300",
  },
  {
    title: "Total Amount (MRR)",
    value: "₹ 0",
    icon: IndianRupee,
    iconBgClass: "bg-amber-50 text-amber-500 border-amber-100/60",
    hoverBorder: "hover:border-amber-300",
  },
  {
    title: "Refunded Amount",
    value: "₹ 0",
    icon: CornerDownLeft,
    iconBgClass: "bg-blue-50 text-blue-600 border-blue-100/60",
    hoverBorder: "hover:border-blue-300",
  },
];

// ─── Status & Type Badge Styles ───────────────────────────────────────────────
const statusClassMap: Record<string, string> = {
  Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Failed: "bg-rose-50 text-rose-700 border-rose-200",
  Refunded: "bg-blue-50 text-blue-700 border-blue-200",
};

const typeClassMap: Record<string, string> = {
  Subscription: "bg-violet-50 text-violet-700 border-violet-200",
  "Setup Fee": "bg-blue-50 text-blue-700 border-blue-200",
  Refund: "bg-amber-50 text-amber-700 border-amber-200",
  "Add-on": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

// ─── Logo / Theme Map ─────────────────────────────────────────────────────────
const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute": { icon: Building2, bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy": { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute": { icon: BookOpen, bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center": { icon: Award, bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub": { icon: Laptop, bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute": { icon: Target, bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy": { icon: Leaf, bg: "#65a30d", color: "#ffffff" },
  "Learn & Grow Institute": { icon: TrendingUp, bg: "#0d9488", color: "#ffffff" },
  "Knowledge Point": { icon: Compass, bg: "#0284c7", color: "#ffffff" },
  "Bright Future Institute": { icon: Sparkles, bg: "#db2777", color: "#ffffff" },
};

// ─── Payment Method Renderer ──────────────────────────────────────────────────
const renderPaymentMethod = (method: string) => {
  const cleanMethod = (method || "").replace("••••", "").trim();
  const parts = cleanMethod.split(/\s+/);
  const brand = parts[0] || "Card";
  const mask = parts[1] || "";

  let iconColor = "text-slate-700 font-semibold";
  let brandName = brand;

  if (brand.toLowerCase() === "visa") {
    iconColor = "text-blue-800 font-extrabold italic text-[11px]";
    brandName = "VISA";
  } else if (brand.toLowerCase() === "mastercard") {
    iconColor = "text-amber-600 font-bold italic text-[11px]";
    brandName = "Mastercard";
  } else if (brand.toLowerCase() === "gpay") {
    iconColor = "text-rose-500 font-semibold text-[11px]";
    brandName = "G Pay";
  } else if (brand.toLowerCase() === "razorpay") {
    iconColor = "text-blue-600 font-bold text-[11px]";
    brandName = "Razorpay";
  } else if (brand.toLowerCase() === "upi") {
    iconColor = "text-teal-600 font-bold text-[11px]";
    brandName = "UPI";
  }

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
      <span className={iconColor}>{brandName}</span>
      {mask && <span className="text-[10px] text-slate-400 shrink-0 font-medium">•••• {mask}</span>}
    </div>
  );
};

// ─── View Detail Modal Component ──────────────────────────────────────────────
function TransactionDetailModal({ transaction, onClose }: { transaction: any; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!transaction) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150 text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-800">Transaction Details</h3>
              <p className="text-[11px] text-slate-400 font-semibold">{transaction.transactionId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-[13px] font-semibold">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Institute Name</span>
            <span className="text-slate-800 font-bold">{transaction.institute}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Transaction ID</span>
            <span className="text-slate-800 font-mono font-bold">{transaction.transactionId}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Type</span>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${typeClassMap[transaction.type] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
              {transaction.type}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Description</span>
            <span className="text-slate-800">{transaction.description}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Amount</span>
            <span className={`font-bold ${transaction.status === "Refunded" ? "text-rose-600" : "text-slate-800"}`}>
              {transaction.amount}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Payment Method</span>
            <span>{renderPaymentMethod(transaction.paymentMethod)}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Status</span>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusClassMap[transaction.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
              {transaction.status}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Date & Time</span>
            <span className="text-slate-800 font-medium">{transaction.date}</span>
          </div>
        </div>

        <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE COMPONENT ──────────────────────────────────────────────────────
export default function SuperAdminTransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>(initialStats);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 10;

  // Filter States
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [tempTypeFilter, setTempTypeFilter] = useState("All");
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Selected detail modal
  const [selectedTransaction, setSelectedTransaction] = useState<any | null>(null);

  // Load Transactions Data
  useEffect(() => {
    async function loadTransactions() {
      try {
        const { data, error } = await supabase
          .from("transactions")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          console.warn("Error loading transactions:", error);
          setTransactions([]);
          setStats(initialStats);
        } else if (data) {
          if (data.length === 0) {
            setTransactions([]);
            setStats(initialStats);
            return;
          }

          const formatted = data.map((item: any) => {
            const d = new Date(item.created_at);
            const dateStr =
              d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
              " " +
              d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

            let statusVal = item.status;
            if (statusVal === "Paid") statusVal = "Success";

            return {
              id: item.id,
              transactionId: item.invoice_id || `TXN-${item.id.substring(0, 8)}`,
              institute: item.institute_name || "N/A",
              code: item.institute_code || "INST-1000",
              invoice: item.invoice_id || `INV-2026-${item.id.substring(0, 4)}`,
              type: item.plan_name === "Setup Fee" ? "Setup Fee" : "Subscription",
              description: `${item.plan_name || "Standard"} Plan Subscription`,
              amount: (statusVal === "Refunded" ? "- " : "") + "₹ " + Number(item.amount || 0).toLocaleString("en-IN"),
              paymentMethod: item.payment_method || "UPI",
              status: statusVal || "Success",
              date: dateStr,
            };
          });
          setTransactions(formatted);

          const total = data.length;
          const successful = data.filter((item: any) => item.status === "Paid" || item.status === "Success").length;
          const failed = data.filter((item: any) => item.status === "Failed").length;
          const totalRevenue = data
            .filter((item: any) => item.status === "Paid" || item.status === "Success")
            .reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
          const refunded = data
            .filter((item: any) => item.status === "Refunded")
            .reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);

          setStats([
            { ...initialStats[0], value: total.toString() },
            { ...initialStats[1], value: successful.toString() },
            { ...initialStats[2], value: failed.toString() },
            { ...initialStats[3], value: `₹ ${totalRevenue.toLocaleString("en-IN")}` },
            { ...initialStats[4], value: `₹ ${refunded.toLocaleString("en-IN")}` },
          ]);
        }
      } catch (err) {
        console.error("Unexpected error:", err);
        setTransactions([]);
        setStats(initialStats);
      }
    }

    loadTransactions();

    const channel = supabase
      .channel("transactions-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => {
        loadTransactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filtered dataset
  const filteredTransactions = useMemo(() => {
    const searchStr = query.toLowerCase();
    return transactions.filter((transaction) => {
      // 1. Search Query
      if (searchStr) {
        const matchesSearch = [
          transaction.transactionId,
          transaction.institute,
          transaction.description,
          transaction.amount,
          transaction.type,
          transaction.paymentMethod,
          transaction.invoice,
        ].some((val) => val && val.toLowerCase().includes(searchStr));
        if (!matchesSearch) return false;
      }

      // 2. Status Filter
      if (statusFilter !== "All" && transaction.status !== statusFilter) return false;

      // 3. Type Filter
      if (typeFilter !== "All" && transaction.type !== typeFilter) return false;

      return true;
    });
  }, [transactions, query, statusFilter, typeFilter]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;
  const visibleTransactions = filteredTransactions.slice(indexOfFirstItem, currentPage * itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          {totalPages}
        </button>
      );
    }
    return links;
  };

  // Export report action
  const handleExport = () => {
    window.alert("Transaction report export prepared");
  };

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans min-h-screen">
      {/* Transaction detail popup modal */}
      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}

      <div className="flex-grow p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/super-admin/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Transactions</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Transactions
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track and monitor all transactions, billing statements, and subscription receipts.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={handleExport}
              className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              Export
            </button>
          </div>
        </div>

        {/* ── KPI Cards ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className={`bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 ${stat.hoverBorder} hover:shadow-md`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${stat.iconBgClass}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[20px] font-extrabold text-slate-800 block leading-tight truncate">
                    {stat.value}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 block truncate">
                    {stat.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Search & Filter Toolbar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by transaction ID, institute name, plan or description..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempStatusFilter(statusFilter);
                    setTempTypeFilter(typeFilter);
                  }
                  setShowFilterPanel(!showFilterPanel);
                }}
                className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                  showFilterPanel
                    ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20"
                    : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
                }`}
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
              </button>

              {/* Filter Popover Dropdown */}
              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">
                    Filter Transactions
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Status
                    </label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "All", label: "All Statuses" },
                        { value: "Success", label: "Success" },
                        { value: "Failed", label: "Failed" },
                        { value: "Refunded", label: "Refunded" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Transaction Type
                    </label>
                    <EduSelect
                      value={tempTypeFilter}
                      onChange={(val) => setTempTypeFilter(val)}
                      placeholder="All Types"
                      options={[
                        { value: "All", label: "All Types" },
                        { value: "Subscription", label: "Subscription" },
                        { value: "Setup Fee", label: "Setup Fee" },
                        { value: "Refund", label: "Refund" },
                        { value: "Add-on", label: "Add-on" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempStatusFilter("All");
                        setTempTypeFilter("All");
                        setStatusFilter("All");
                        setTypeFilter("All");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter(tempStatusFilter);
                        setTypeFilter(tempTypeFilter);
                        setShowFilterPanel(false);
                      }}
                      className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {filteredTransactions.length} Transactions
            </div>
          </div>
        </div>

        {/* ── Transaction Table Card ───────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 rounded-tl-2xl min-w-[130px]">Transaction ID</th>
                  <th className="py-2.5 px-4 min-w-[180px]">Institute</th>
                  <th className="py-2.5 px-4 min-w-[100px]">Type</th>
                  <th className="py-2.5 px-4 min-w-[180px]">Description</th>
                  <th className="py-2.5 px-4 min-w-[110px]">Amount</th>
                  <th className="py-2.5 px-4 min-w-[130px]">Payment Method</th>
                  <th className="py-2.5 px-4 min-w-[90px]">Status</th>
                  <th className="py-2.5 px-4 min-w-[130px]">Date &amp; Time</th>
                  <th className="py-2.5 px-4 text-center w-[80px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No transactions found. Adjust filters or search terms.
                    </td>
                  </tr>
                ) : (
                  visibleTransactions.map((row) => {
                    const theme = logoMap[row.institute] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                    const LogoIcon = theme.icon;
                    const isRefund = row.amount.startsWith("-") || row.type === "Refund";
                    const cleanAmount = isRefund && !row.amount.startsWith("-") ? `-${row.amount}` : row.amount;

                    const parts = row.date.split(" ");
                    const datePart = parts.slice(0, 3).join(" ");
                    const timePart = parts.slice(3).join(" ");

                    return (
                      <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        {/* Transaction ID */}
                        <td className="py-3 px-4 text-slate-800 font-bold font-mono">
                          {row.transactionId}
                        </td>

                        {/* Institute */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg shadow-xs"
                              style={{ background: theme.bg, color: theme.color }}
                            >
                              <LogoIcon className="h-3.5 w-3.5" />
                            </span>
                            <div className="flex flex-col min-w-0">
                              <strong className="text-slate-800 text-[12px] leading-tight truncate">
                                {row.institute}
                              </strong>
                              <span className="text-[10px] text-slate-400 leading-tight font-medium">
                                {row.code}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Type */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              typeClassMap[row.type] || "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>

                        {/* Description */}
                        <td className="py-3 px-4">
                          <div className="flex flex-col min-w-0">
                            <span className="text-[12px] font-semibold text-slate-800 leading-tight truncate">
                              {row.description}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono leading-tight">
                              {row.invoice}
                            </span>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="py-3 px-4">
                          <span className={`font-extrabold text-[12.5px] ${isRefund ? "text-rose-600" : "text-slate-800"}`}>
                            {cleanAmount}
                          </span>
                        </td>

                        {/* Payment Method */}
                        <td className="py-3 px-4">
                          {renderPaymentMethod(row.paymentMethod)}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              statusClassMap[row.status] || "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>

                        {/* Date & Time */}
                        <td className="py-3 px-4">
                          <div className="flex flex-col">
                            <span className="text-[12px] font-semibold text-slate-700 leading-tight">
                              {datePart}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium leading-tight">
                              {timePart}
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`View details of ${row.transactionId}`}
                              onClick={() => setSelectedTransaction(row)}
                              className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-[#613AF5] rounded-lg transition-colors cursor-pointer shadow-xs"
                              title="View Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {row.status === "Failed" ? (
                              <button
                                type="button"
                                aria-label={`Retry ${row.transactionId}`}
                                onClick={() => window.alert(`Retrying transaction ${row.transactionId}`)}
                                className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-amber-600 rounded-lg transition-colors cursor-pointer shadow-xs"
                                title="Retry Transaction"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Download receipt for ${row.transactionId}`}
                                onClick={() => window.alert(`Downloading receipt for ${row.transactionId}`)}
                                className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer shadow-xs"
                                title="Download Receipt"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination Footer ────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredTransactions.length === 0 ? 0 : indexOfFirstItem + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length} transactions
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
