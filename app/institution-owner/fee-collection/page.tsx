"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  SlidersHorizontal,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Eye,
  MoreVertical,
  Wallet,
  Building,
  Users,
  Info,
  Clock,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  Edit,
  Trash2,
  Download,
  FileCheck,
  RefreshCw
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

export interface TransactionItem {
  receiptNo: string;
  studentName: string;
  stuCode: string;
  courseBatch: string;
  invoiceNo: string;
  paymentMode: string;
  amount: number;
  paymentDate: string;
  status: "Received" | "Pending" | "Overdue";
  branch: string;
  course: string;
  batch: string;
}

// Restored mock data for Collection Mode
const collectionByModeData = [
  { name: "UPI", value: 782450, percentage: "38.4%", color: "#4F46E5" },
  { name: "Net Banking", value: 462000, percentage: "22.7%", color: "#10B981" },
  { name: "Credit Card", value: 378000, percentage: "18.6%", color: "#F59E0B" },
  { name: "Debit Card", value: 228000, percentage: "11.2%", color: "#8B5CF6" },
  { name: "Cash", value: 188000, percentage: "9.1%", color: "#3B82F6" }
];

// Restored mock data for Collection Trend LineChart
const collectionTrendData = [
  { month: "Dec 2024", Collected: 850000 },
  { month: "Jan 2025", Collected: 1200000 },
  { month: "Feb 2025", Collected: 1550000 },
  { month: "Mar 2025", Collected: 2100000 },
  { month: "Apr 2025", Collected: 2250000 },
  { month: "May 2025", Collected: 3500000 }
];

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

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab, searchQuery, selectedBranch, selectedCourse, selectedBatch, selectedPaymentMode]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("fee_collections").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          receiptNo: item.receipt_no || `RCPT-${item.id}`,
          studentName: item.student_name || "Student",
          stuCode: item.student_code || item.student_id || `STU-${item.id}`,
          courseBatch: `${item.course || "B.Tech"} / ${item.batch || "2025"}`,
          invoiceNo: item.invoice_no || `INV-${item.id}`,
          paymentMode: item.payment_mode || "UPI",
          amount: Number(item.amount || item.amount_paid || 0),
          paymentDate: item.payment_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today"),
          status: (item.status || "Received") as any,
          branch: item.branch || "Head Office",
          course: item.course || "General",
          batch: item.batch || "2025"
        }));
        setTransactions(mapped);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      console.error("Error fetching fee collections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchTransactions();

    const channel = supabase
      .channel("realtime-fee-collections-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchTransactions())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: TransactionItem[]) => {
    localStorage.setItem("educrm_transactions", JSON.stringify(list));
    setTransactions(list);
  };

  const handleRefund = (receiptNo: string, studentName: string) => {
    if (confirm(`Do you want to process a refund for ${studentName}'s receipt ${receiptNo}?`)) {
      alert("Refund request submitted successfully!");
    }
  };

  const handleDelete = (receiptNo: string, studentName: string) => {
    if (confirm(`Are you sure you want to delete the transaction for ${studentName} (${receiptNo})?`)) {
      const updated = transactions.filter(item => item.receiptNo !== receiptNo);
      saveToLocalStorage(updated);
      alert("Transaction deleted successfully!");
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "UPI":
        return <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0"><ArrowUpRight className="w-3 h-3 text-[#4F46E5] stroke-[2.5]" /></span>;
      case "Credit Card":
        return <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><CreditCard className="w-3 h-3 text-[#F59E0B] stroke-[2.5]" /></span>;
      case "Net Banking":
        return <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Building className="w-3 h-3 text-[#10B981] stroke-[2.5]" /></span>;
      case "Cash":
        return <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-655 flex items-center justify-center shrink-0"><DollarSign className="w-3 h-3 text-slate-500 stroke-[2.5]" /></span>;
      default:
        return <span className="w-5 h-5 rounded-full bg-violet-50 text-[#8B5CF6] flex items-center justify-center shrink-0"><Wallet className="w-3 h-3 stroke-[2.5]" /></span>;
    }
  };

  // Filter Transaction Logic
  const filteredTransactions = transactions.filter(t => {
    // Status tab check
    let matchesTab = true;
    if (selectedStatusTab === "Received") matchesTab = t.status === "Received";
    else if (selectedStatusTab === "Pending") matchesTab = t.status === "Pending";
    else if (selectedStatusTab === "Overdue") matchesTab = t.status === "Overdue";
    else if (selectedStatusTab === "Refunds") matchesTab = false; // Mock refunds tab as empty or custom

    // Search query check
    const matchesSearch =
      t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.receiptNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase());

    // Controls checks
    const matchesBranch = selectedBranch === "All" || t.branch === selectedBranch;
    const matchesCourse = selectedCourse === "All" || t.course === selectedCourse;
    const matchesBatch = selectedBatch === "All" || t.batch === selectedBatch;
    const matchesMode = selectedPaymentMode === "All" || t.paymentMode === selectedPaymentMode;

    return matchesTab && matchesSearch && matchesBranch && matchesCourse && matchesBatch && matchesMode;
  });

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredTransactions.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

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
              className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 transition-colors font-sans shadow-sm"
            >
              <span>01 May 2025 - 31 May 2025</span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </button>

            {/* Filters Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen(o => !o)}
                className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-655 hover:bg-slate-50 transition-colors font-sans shadow-sm"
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
                          selectedFilter === opt ? "text-indigo-650 font-bold bg-indigo-50/10" : "text-slate-700"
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

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 w-full text-left">
          {/* Card 1: Total Collections */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹21,45,300</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Total Collections</span>
            </div>
          </div>

          {/* Card 2: Collected Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <FileCheck className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹20,38,450</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Collected Amount</span>
            </div>
          </div>

          {/* Card 3: Pending Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Info className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹1,06,850</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Pending Amount</span>
            </div>
          </div>

          {/* Card 4: Overdue Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹78,350</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Overdue Amount</span>
            </div>
          </div>

          {/* Card 5: Transactions */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">512</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Transactions</span>
            </div>
          </div>
        </div>

        {/* Analytics Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full min-w-0 select-none">
          {/* Panel 1: Collection by Mode */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans">
            <div className="flex items-center justify-between border-b border-slate-55 pb-2 shrink-0">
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
                  <span className="text-[14.5px] font-black text-slate-800">₹20.38L</span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider text-slate-500">Collected</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 flex flex-col gap-1.5 min-w-0 pr-0.5 text-[11px] font-bold leading-tight">
                {collectionByModeData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-655">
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
            <div className="flex items-center justify-between border-b border-slate-55 pb-2 shrink-0">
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
                    tickFormatter={(v) => v === 0 ? "₹0" : `₹${v / 1000000}L`}
                    domain={[0, 4000000]}
                    ticks={[0, 1000000, 2000000, 3000000, 4000000]}
                  />
                  <Tooltip formatter={(value: any) => [`₹${value.toLocaleString()}`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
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
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>{selectedStatusTab}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {filterDropdownOpen && (
              <>
                <div className="fixed inset-0 z-20 cursor-default" onClick={() => setFilterDropdownOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  {["All Transactions", "Received", "Pending", "Overdue", "Refunds"].map((tab) => (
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
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[50px] pl-4 py-2">#</th>
                  <th className="w-[125px] py-2">Receipt No.</th>
                  <th className="w-[160px] py-2">Student Name</th>
                  <th className="w-[170px] py-2">Course / Batch</th>
                  <th className="w-[110px] py-2">Invoice No.</th>
                  <th className="w-[120px] py-2">Payment Mode</th>
                  <th className="w-[95px] py-2 text-right pr-2">Amount</th>
                  <th className="w-[155px] py-2">Payment Date</th>
                  <th className="w-[90px] py-2 text-center">Status</th>
                  <th className="w-[70px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr className="h-40">
                    <td colSpan={10} className="text-center text-slate-400 font-bold py-10">
                      Loading fee collections...
                    </td>
                  </tr>
                ) : paginatedTransactions.length > 0 ? (
                  paginatedTransactions.map((tx, idx) => {
                    const rowIdx = (currentPage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={tx.receiptNo} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px] text-slate-700">
                        <td className="pl-4 py-1 font-semibold text-slate-400">{rowIdx}</td>
                        <td className="py-1 font-bold text-[#613AF5] truncate">{tx.receiptNo}</td>
                        <td className="py-1">
                          <div className="flex flex-col leading-tight text-left min-w-0">
                            <span className="font-bold text-slate-800 truncate" title={tx.studentName}>{tx.studentName}</span>
                            <span className="text-[9.5px] text-slate-400 font-semibold">{tx.stuCode}</span>
                          </div>
                        </td>
                        <td className="py-1 text-slate-650 font-bold truncate pr-1" title={tx.courseBatch}>
                          {tx.courseBatch}
                        </td>
                        <td className="py-1 font-bold text-slate-700 truncate">{tx.invoiceNo}</td>
                        <td className="py-1 text-slate-655 font-semibold">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {getModeIcon(tx.paymentMode)}
                            <span className="truncate">{tx.paymentMode}</span>
                          </div>
                        </td>
                        <td className="py-1 text-right text-slate-800 font-black font-mono pr-2">
                          ₹{tx.amount.toLocaleString()}
                        </td>
                        <td className="py-1 text-slate-500 font-bold whitespace-nowrap">
                          {tx.paymentDate}
                        </td>
                        <td className="py-1 text-center">
                          <span className={cn(
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none border gap-1",
                            tx.status === "Received" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                            tx.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-100",
                            tx.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-100"
                          )}>
                            <span className={cn(
                              "w-1.5 h-1.5 rounded-full shrink-0",
                              tx.status === "Received" && "bg-emerald-500",
                              tx.status === "Pending" && "bg-amber-500",
                              tx.status === "Overdue" && "bg-rose-500"
                            )} />
                            <span>{tx.status}</span>
                          </span>
                        </td>
                        <td className="py-1 text-center relative select-none">
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => setActiveDropdownId(activeDropdownId === tx.receiptNo ? null : tx.receiptNo)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-[#613AF5] hover:border-violet-200 transition-all cursor-pointer shadow-xs"
                            >
                              <MoreVertical className="w-4 h-4 text-slate-500" />
                            </button>
                          </div>
                          {activeDropdownId === tx.receiptNo && (
                            <>
                              <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                              <div className="absolute right-2 mt-1.5 w-32 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-left font-sans animate-in fade-in slide-in-from-top-1 duration-100">
                                <button
                                  onClick={() => {
                                    alert(`Viewing receipt details for ${tx.receiptNo}`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View</span>
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Editing receipt details for ${tx.receiptNo}`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Edit className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleRefund(tx.receiptNo, tx.studentName);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Refund</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleDelete(tx.receiptNo, tx.studentName);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                  <span>Delete</span>
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Downloading receipt ${tx.receiptNo}...`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Download className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Download</span>
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="h-40">
                    <td colSpan={10} className="text-center text-slate-400 font-bold py-10">
                      No transactions found matching the filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Row */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none text-[12px] shrink-0 font-sans mt-3">
            <span className="text-slate-400 font-semibold">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} transactions
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-450 border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              </button>
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold transition-colors cursor-pointer",
                    currentPage === index + 1
                      ? "bg-[#613AF5] text-white shadow-md shadow-violet-100"
                      : "text-slate-500 hover:bg-slate-100"
                  )}
                >
                  {index + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-455 border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer rights copy */}
        <div className="text-center py-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
          © 2025 EduCRM AI. All rights reserved. Version 2.5.1
        </div>
      </div>
    </div>
  );
}
