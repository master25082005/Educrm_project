"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  Info,
  ArrowUp,
  ArrowDown,
  Wallet,
  Building,
  Users,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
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
    fetchFinanceData();

    const channel = supabase
      .channel("realtime-finance-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFinanceData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchFinanceData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex-1 min-w-0 w-full bg-slate-50/40 p-3 sm:p-4 lg:p-5 space-y-4 text-slate-800 font-sans select-none antialiased">
      {/* Title panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-200/60 shadow-sm">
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
              className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-55 hover:bg-slate-50 transition-colors select-none font-sans"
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
                      className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-55 hover:bg-slate-50 transition-colors ${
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
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 w-full text-left">
        {/* Card 1: Total Revenue */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-[16px] shrink-0">
            ₹
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Total Revenue</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹24,85,600</span>
            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
              18.6% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>

        {/* Card 2: Total Collections */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Wallet className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Total Collections</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹21,45,300</span>
            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
              16.2% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>

        {/* Card 3: Total Expenses */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-650 flex items-center justify-center shrink-0">
            <TrendingDown className="w-4.5 h-4.5 text-red-500 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Total Expenses</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹6,35,200</span>
            <span className="text-[10px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
              6.8% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>

        {/* Card 4: Net Income */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Net Income</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹15,10,100</span>
            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
              28.7% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>

        {/* Card 5: Outstanding Amount */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Users className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Outstanding Amount</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹19,75,450</span>
            <span className="text-[10px] text-emerald-650 text-emerald-650 flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowDown className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
              4.3% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>

        {/* Card 6: Collection Rate */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-650 flex items-center justify-center shrink-0">
            <Building className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Collection Rate</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">86.22%</span>
            <span className="text-[10px] text-emerald-650 text-emerald-650 flex items-center gap-0.5 mt-0.5 leading-none">
              <ArrowUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
              3.6% <span className="text-slate-400 font-medium">vs Apr 2025</span>
            </span>
          </div>
        </div>
      </div>

      {/* First Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 w-full min-w-0">
        {/* Panel 1: Revenue vs Expenses */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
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

          <div className="h-[240px] sm:h-[280px] w-full min-w-0 mt-3">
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

        {/* Panel 2: Outstanding Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-2 shrink-0">Outstanding Summary</h3>

          <div className="flex-grow flex flex-col justify-between mt-3 font-sans text-[12.5px] min-h-[220px]">
            {/* Row 1 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Total Outstanding</span>
              <span className="text-slate-850 font-black">₹19,75,450</span>
            </div>

            {/* Row 2 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Students With Dues</span>
              <span className="text-slate-850 font-black">512</span>
            </div>

            {/* Row 3 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Overdue Amount</span>
              <span className="text-red-500 font-black">₹8,45,760</span>
            </div>

            {/* Row 4 */}
            <div className="flex justify-between items-center h-[42px] select-text">
              <span className="text-slate-500 font-bold">Due in Next 30 Days</span>
              <span className="text-amber-600 font-black">₹11,29,690</span>
            </div>
          </div>
        </div>
      </div>

      {/* Second Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4 w-full min-w-0">
        {/* Panel 1: Expense Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <div className="flex items-center gap-1 border-b border-slate-50 pb-2 shrink-0 select-none">
            <span className="text-[13.5px] font-bold text-slate-800">Expense Summary</span>
            <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
          </div>

          <div className="flex-grow mt-2 text-[12px] w-full overflow-x-auto">
            <table className="w-full text-left border-collapse table-fixed select-text min-w-[400px]">
              <thead className="bg-slate-50 select-none sticky top-0 border-b border-slate-100">
                <tr className="h-8.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="w-[160px] pl-2 py-1">Expense Category</th>
                  <th className="w-[110px] py-1 text-right">Amount</th>
                  <th className="w-[110px] py-1 text-right pr-2">% of Total</th>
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

        {/* Panel 2: Recent Transactions */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0">
            <span className="text-[13.5px] font-bold text-slate-800">Recent Transactions</span>
          </div>

          <div className="flex-grow flex flex-col justify-between mt-2 select-text text-[12.5px] font-bold min-h-[220px]">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="flex justify-between items-center h-[42px] border-b border-slate-50 last:border-none min-w-0">
                {/* Left info with indicators */}
                <div className="flex items-center gap-2.5 min-w-0 pr-1.5">
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center shrink-0 border",
                    tx.type === "income" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-500 border-red-100"
                  )}>
                    {tx.type === "income" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex flex-col text-left leading-none min-w-0">
                    <span className="text-[12.5px] font-bold text-slate-800 truncate">{tx.title}</span>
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
          </div>
        </div>
      </div>

      {/* Footer rights copy */}
      <div className="text-center py-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
        © 2025 EduCRM AI. All rights reserved. Version 2.5.1
      </div>
    </div>
  );
}
