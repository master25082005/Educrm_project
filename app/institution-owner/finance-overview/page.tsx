"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  ArrowUpRight,
  Info,
  ChevronRight,
  ChevronDown,
  Users,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Wallet,
  Building
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
import { cn } from "@/lib/utils/cn";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";

// Revenue vs Expenses mock data
const revenueExpenseData = [
  { month: "Dec 2024", Revenue: 1250000, Expenses: 320000 },
  { month: "Jan 2025", Revenue: 1450000, Expenses: 480000 },
  { month: "Feb 2025", Revenue: 1380000, Expenses: 510000 },
  { month: "Mar 2025", Revenue: 1620000, Expenses: 600000 },
  { month: "Apr 2025", Revenue: 1600000, Expenses: 550000 },
  { month: "May 2025", Revenue: 2200000, Expenses: 620000 }
];

// Income by Source mock donut data
const incomeSourceData = [
  { name: "Tuition Fees", value: 1818200, percentage: "73.2%", color: "#4F46E5" },
  { name: "Admission Fees", value: 313200, percentage: "12.6%", color: "#10B981" },
  { name: "Other Fees", value: 216600, percentage: "8.7%", color: "#F59E0B" },
  { name: "Miscellaneous", value: 137600, percentage: "5.5%", color: "#8B5CF6" }
];

// Fee Collection Table mock data
const feeCollectionSummary = [
  { type: "Tuition Fees", total: 1818200, collected: 1589600, pending: 228600, rate: 87.42, color: "bg-[#10B981]" },
  { type: "Admission Fees", total: 313200, collected: 295000, pending: 18200, rate: 94.18, color: "bg-[#10B981]" },
  { type: "Exam Fees", total: 156300, collected: 125400, pending: 30900, rate: 80.22, color: "bg-[#10B981]" },
  { type: "Transport Fees", total: 98600, collected: 78300, pending: 20300, rate: 79.41, color: "bg-[#10B981]" },
  { type: "Other Fees", total: 99300, collected: 57000, pending: 42300, rate: 57.37, color: "bg-[#F59E0B]" }
];

// Expense Summary Table mock data
const expenseSummary = [
  { category: "Salaries", amount: 285400, percentage: 44.9, color: "bg-[#3B82F6]" },
  { category: "Infrastructure", amount: 132600, percentage: 20.9, color: "bg-[#3B82F6]" },
  { category: "Marketing", amount: 86350, percentage: 13.6, color: "bg-[#3B82F6]" },
  { category: "Utilities", amount: 64800, percentage: 10.2, color: "bg-[#3B82F6]" },
  { category: "Others", amount: 66050, percentage: 10.4, color: "bg-[#3B82F6]" }
];

// Recent Transactions mock list
const recentTransactions = [
  { id: 1, title: "Fee Collection", sub: "May 31, 2026 - Rohan Mehta", amount: "₹25,000", type: "income" },
  { id: 2, title: "Fee Collection", sub: "May 30, 2026 - Ananya Gupta", amount: "₹18,500", type: "income" },
  { id: 3, title: "Expense", sub: "May 30, 2026 - Salary Payment", amount: "₹1,25,000", type: "expense" },
  { id: 4, title: "Fee Collection", sub: "May 29, 2026 - Priya Patel", amount: "₹32,000", type: "income" },
  { id: 5, title: "Expense", sub: "May 29, 2026 - Internet Bill", amount: "₹3,200", type: "expense" }
];

export default function FinanceOverviewPage() {
  const [mounted, setMounted] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

  const [liveRevenue, setLiveRevenue] = useState(2200000);
  const [liveExpenses, setLiveExpenses] = useState(620000);

  const fetchFinanceData = async () => {
    try {
      const [feeRes, expRes] = await Promise.all([
        supabase.from("fee_collections").select("amount"),
        supabase.from("expenses").select("amount")
      ]);
      if (feeRes.data) {
        const totalFee = feeRes.data.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        if (totalFee > 0) setLiveRevenue(totalFee);
      }
      if (expRes.data) {
        const totalExp = expRes.data.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        if (totalExp > 0) setLiveExpenses(totalExp);
      }
    } catch (err) {
      console.error("Error fetching finance overview data:", err);
    }
  };

  useEffect(() => {
    setMounted(true);

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    fetchFinanceData();

    const channel = supabase
      .channel("realtime-finance-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFinanceData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchFinanceData())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={{
          width: `${containerWidth}px`,
          height: "1024px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Workspace Container */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* Header Panel */}
          <TopNav />

          {/* Page main content */}
          <main className="flex-grow overflow-hidden p-4 flex flex-col min-w-0 bg-[#FAFBFF] gap-3">
            {/* Title panel */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
              <div className="text-left">
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Finance Overview</h2>
                <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
                  Get a complete view of your institute's financial health.
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 select-none shrink-0 text-[12px] font-bold">
                {/* Date select */}
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors select-none font-sans"
                >
                  <span>01 May 2025 - 31 May 2025</span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </button>

                {/* Filters Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(o => !o)}
                    className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 transition-colors select-none font-sans"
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
                            className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-50 transition-colors ${
                              selectedFilter === opt ? "text-indigo-600 font-bold" : "text-slate-700"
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

            {/* Metrics cards row (6 cards) */}
            <div className="grid grid-cols-6 gap-2 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Revenue */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-[16px] shrink-0">
                  ₹
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Revenue</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹24,85,600</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    18.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Total Collections */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Wallet className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Collections</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹21,45,300</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    16.2% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 3: Total Expenses */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-650 flex items-center justify-center shrink-0">
                  <TrendingDown className="w-4.5 h-4.5 text-red-500 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Expenses</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹6,35,200</span>
                  <span className="text-[12px] text-red-550 text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    6.8% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 4: Net Income */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Net Income</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹15,10,100</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    28.7% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 5: Outstanding Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Users className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Outstanding Amount</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹19,75,450</span>
                  <span className="text-[12px] text-emerald-650 text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowDown className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    4.3% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 6: Collection Rate */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Building className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Collection Rate</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">86.22%</span>
                  <span className="text-[12px] text-emerald-650 text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    3.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Middle charts row (Grid of 3 panels) */}
            <div className="grid grid-cols-[1.55fr_1.35fr_1.1fr] gap-3 shrink-0 h-[330px] w-full text-left select-none">
              {/* Panel 1: Revenue vs Expenses */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <span className="text-[13.5px] font-bold text-slate-800">Revenue vs Expenses</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-650">
                      <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                      <span>Revenue</span>
                      <span className="w-2 h-2 rounded-full bg-[#EF4444] ml-1.5" />
                      <span>Expenses</span>
                    </div>
                    <span className="h-6.5 px-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[10.5px] font-bold text-[#4F46E5] flex items-center">Monthly</span>
                  </div>
                </div>

                <div className="flex-grow mt-3 h-[215px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueExpenseData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis
                        dataKey="month"
                        stroke="#94A3B8"
                        fontSize={9.5}
                        fontWeight="bold"
                        dy={10}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#94A3B8"
                        fontSize={9.5}
                        fontWeight="bold"
                        dx={-10}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => v === 0 ? "₹0" : `₹${v / 100000}L`}
                        domain={[0, 3000000]}
                        ticks={[0, 600000, 1200000, 1800000, 2400000, 3000000]}
                      />
                      <Tooltip formatter={(value: any) => [`₹${value.toLocaleString()}`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "11px" }} contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0" }} />
                      <Area type="monotone" dataKey="Revenue" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                      <Area type="monotone" dataKey="Expenses" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Panel 2: Income by Source */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <span className="text-[13.5px] font-bold text-slate-800">Income by Source</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  </div>
                  <button type="button" className="flex items-center gap-1.5 h-6.5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-600 hover:bg-slate-100">
                    <span>This Month</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>
                </div>

                <div className="flex-grow flex items-center justify-start gap-4 mt-2 pl-3">
                  {/* Donut Left */}
                  <div className="w-[130px] h-[130px] shrink-0 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={incomeSourceData}
                          cx="50%"
                          cy="50%"
                          innerRadius={46}
                          outerRadius={58}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {incomeSourceData.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>

                    {/* Overlap-free centered text */}
                    <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                      <span className="text-[15px] font-black text-slate-800 leading-none">₹24.85L</span>
                      <span className="text-[8.5px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider leading-none">Total Income</span>
                    </div>
                  </div>

                  {/* Legend Right */}
                  <div className="w-[160px] shrink-0 flex flex-col gap-1.5 min-w-0 pr-0.5 leading-tight">
                    {incomeSourceData.map((item, idx) => (
                      <div key={idx} className="flex flex-col text-[11px] font-bold">
                        <div className="flex justify-between items-center text-slate-650">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                          </div>
                          <span className="text-slate-800 font-extrabold ml-1">{item.percentage}</span>
                        </div>
                        <span className="text-[9.5px] font-bold text-slate-400 pl-3.5 mt-0.5">₹{item.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Panel 3: Outstanding Summary */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden select-none">
                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 shrink-0">Outstanding Summary</h3>

                <div className="flex-grow flex flex-col justify-between mt-3 font-sans text-[12.5px]">
                  {/* Row 1 */}
                  <div className="flex justify-between items-center h-[34px] border-b border-slate-50 select-text">
                    <span className="text-slate-500 font-bold">Total Outstanding</span>
                    <span className="text-slate-850 font-black">₹19,75,450</span>
                  </div>

                  {/* Row 2 */}
                  <div className="flex justify-between items-center h-[34px] border-b border-slate-50 select-text">
                    <span className="text-slate-500 font-bold">Students With Dues</span>
                    <span className="text-slate-850 font-black">512</span>
                  </div>

                  {/* Row 3 */}
                  <div className="flex justify-between items-center h-[34px] border-b border-slate-50 select-text">
                    <span className="text-slate-500 font-bold">Overdue Amount</span>
                    <span className="text-red-500 font-black">₹8,45,760</span>
                  </div>

                  {/* Row 4 */}
                  <div className="flex justify-between items-center h-[34px] select-text">
                    <span className="text-slate-500 font-bold">Due in Next 30 Days</span>
                    <span className="text-amber-600 font-black">₹11,29,690</span>
                  </div>

                  {/* Button bottom */}
                  <button
                    type="button"
                    onClick={() => alert("Loading Outstanding report...")}
                    className="mt-2.5 flex items-center justify-center gap-1.5 w-full h-[36px] rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-650 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 transition-all cursor-pointer"
                  >
                    <span>View Outstanding Report</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom summary tables row (Grid of 3 panels) */}
            <div className="grid grid-cols-[1.55fr_1.35fr_1.1fr] gap-3 shrink-0 h-[350px] w-full text-left overflow-hidden select-text">
              {/* Panel 1: Fee Collection Summary */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden">
                <div className="flex items-center gap-1 border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[13.5px] font-bold text-slate-800">Fee Collection Summary</span>
                  <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                </div>

                <div className="flex-grow overflow-y-auto mt-2 text-[12px]">
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-50 select-none sticky top-0 border-b border-slate-100">
                      <tr className="h-8.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                        <th className="w-[110px] pl-2 py-1">Fee Type</th>
                        <th className="w-[85px] py-1 text-right">Total Amount</th>
                        <th className="w-[85px] py-1 text-right">Collected</th>
                        <th className="w-[85px] py-1 text-right">Pending</th>
                        <th className="w-[95px] py-1 text-right pr-2">Collection Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white leading-tight">
                      {feeCollectionSummary.map((item, idx) => (
                        <tr key={idx} className="h-10 hover:bg-slate-50/40 transition-colors align-middle font-bold text-slate-700">
                          <td className="pl-2 font-semibold text-slate-800">{item.type}</td>
                          <td className="text-right text-slate-600 font-mono">₹{item.total.toLocaleString()}</td>
                          <td className="text-right text-slate-600 font-mono">₹{item.collected.toLocaleString()}</td>
                          <td className="text-right text-slate-600 font-mono">₹{item.pending.toLocaleString()}</td>
                          <td className="text-right pr-2">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-mono">{item.rate}%</span>
                              <div className="w-[35px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                                <div className={cn("h-full rounded-full", item.color)} style={{ width: `${item.rate}%` }} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {/* Total row */}
                      <tr className="h-10 align-middle font-black text-slate-800 bg-slate-50/50 border-t border-slate-100">
                        <td className="pl-2">Total</td>
                        <td className="text-right font-mono text-slate-900">₹24,85,600</td>
                        <td className="text-right font-mono text-slate-900">₹21,45,300</td>
                        <td className="text-right font-mono text-slate-900">₹3,40,300</td>
                        <td className="text-right pr-2">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-mono">86.22%</span>
                            <div className="w-[35px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                              <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: `86.22%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Panel 2: Expense Summary */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden">
                <div className="flex items-center gap-1 border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[13.5px] font-bold text-slate-800">Expense Summary</span>
                  <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                </div>

                <div className="flex-grow overflow-y-auto mt-2 text-[12px]">
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-50 select-none sticky top-0 border-b border-slate-100">
                      <tr className="h-8.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                        <th className="w-[120px] pl-2 py-1">Expense Category</th>
                        <th className="w-[90px] py-1 text-right">Amount</th>
                        <th className="w-[90px] py-1 text-right pr-2">% of Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white leading-tight">
                      {expenseSummary.map((item, idx) => (
                        <tr key={idx} className="h-10 hover:bg-slate-50/40 transition-colors align-middle font-bold text-slate-700">
                          <td className="pl-2 font-semibold text-slate-800">{item.category}</td>
                          <td className="text-right text-slate-600 font-mono">₹{item.amount.toLocaleString()}</td>
                          <td className="text-right pr-2">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-mono">{item.percentage}%</span>
                              <div className="w-[35px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                                <div className={cn("h-full rounded-full", item.color)} style={{ width: `${item.percentage}%` }} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {/* Total row */}
                      <tr className="h-10 align-middle font-black text-slate-800 bg-slate-50/50 border-t border-slate-100">
                        <td className="pl-2">Total</td>
                        <td className="text-right font-mono text-slate-900">₹6,35,200</td>
                        <td className="text-right pr-2">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-mono">100%</span>
                            <div className="w-[35px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                              <div className="h-full rounded-full bg-[#4F46E5]" style={{ width: `100%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Panel 3: Recent Transactions */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden select-none">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                  <span className="text-[13.5px] font-bold text-slate-800">Recent Transactions</span>
                  <button type="button" onClick={() => alert("Redirecting to transactions...")} className="text-[11px] font-bold text-[#4F46E5] hover:text-indigo-755 hover:underline">View All</button>
                </div>

                <div className="flex-grow flex flex-col justify-between mt-2 select-text text-[12.5px] font-bold">
                  {recentTransactions.map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center h-[38px] border-b border-slate-50 last:border-none min-w-0">
                      {/* Left info with indicators */}
                      <div className="flex items-center gap-2.5 min-w-0 pr-1.5">
                        <div className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center shrink-0 border",
                          tx.type === "income" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-500 border-red-100"
                        )}>
                          {tx.type === "income" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex flex-col text-left leading-none">
                          <span className="text-[12.5px] font-bold text-slate-850 truncate">{tx.title}</span>
                          <span className="text-[10px] text-slate-400 font-semibold mt-1 truncate">{tx.sub}</span>
                        </div>
                      </div>

                      {/* Right amount */}
                      <span className={cn(
                        "font-black font-mono shrink-0 text-right",
                        tx.type === "income" ? "text-emerald-600" : "text-red-500"
                      )}>
                        {tx.type === "income" ? `+${tx.amount}` : `-${tx.amount}`}
                      </span>
                    </div>
                  ))}

                  {/* View All Transactions button */}
                  <button
                    type="button"
                    onClick={() => alert("Loading all transactions report...")}
                    className="mt-1 flex items-center justify-center gap-1.5 w-full h-[36px] rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-650 hover:bg-slate-55 hover:bg-slate-50 transition-colors cursor-pointer select-none"
                  >
                    <span>View All Transactions</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Footer rights copy */}
            <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
              © 2025 EduCRM AI. All rights reserved. Version 2.5.1
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
