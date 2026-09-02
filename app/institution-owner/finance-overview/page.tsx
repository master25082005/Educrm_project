"use client";

import { useState, useEffect, useMemo } from "react";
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
  ChevronDown,
  Loader2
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

export interface FeeCollectionRecord {
  id: number | string;
  amount: number;
  student_name?: string;
  payment_date?: string;
  created_at?: string;
  status?: string;
}

export interface ExpenseRecord {
  id: number | string;
  amount: number;
  category?: string;
  title?: string;
  name?: string;
  paid_to?: string;
  date?: string;
  created_at?: string;
}

export interface AdmissionRecord {
  id: number | string;
  fee_amount?: number;
  total_fee?: number;
  amount_paid?: number;
  fee_status?: string;
  created_at?: string;
  due_date?: string;
}

export default function FinanceOverviewPage() {
  const [mounted, setMounted] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];

  const [feeCollections, setFeeCollections] = useState<FeeCollectionRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFinanceData = async () => {
    try {
      setLoading(true);
      const [feeRes, expRes, admRes] = await Promise.all([
        supabase.from("fee_collections").select("*").order("id", { ascending: false }),
        supabase.from("expenses").select("*").order("id", { ascending: false }),
        supabase.from("admissions").select("*").order("id", { ascending: false })
      ]);

      setFeeCollections(feeRes.data || []);
      setExpenses(expRes.data || []);
      setAdmissions(admRes.data || []);
    } catch (err) {
      console.error("Error fetching finance overview data:", err);
      setFeeCollections([]);
      setExpenses([]);
      setAdmissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchFinanceData();

    const channel = supabase
      .channel("realtime-finance-overview-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFinanceData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchFinanceData())
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchFinanceData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Calculate Date Boundaries based on Filter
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
      // Custom / Default (All Time or Last 30 Days)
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

  // Filter collections and expenses by date range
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

  // Computed Financial Metrics
  const totalCollections = useMemo(() => {
    return filteredCollections.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredCollections]);

  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredExpenses]);

  const totalRevenue = totalCollections; // Revenue from total collections
  const netIncome = totalRevenue - totalExpenses;

  // Outstanding metrics from admissions
  const totalOutstanding = useMemo(() => {
    return admissions.reduce((sum, item) => {
      const fee = Number(item.fee_amount || item.total_fee || 0);
      const paid = Number(item.amount_paid || 0);
      return sum + Math.max(0, fee - paid);
    }, 0);
  }, [admissions]);

  const studentsWithDues = useMemo(() => {
    return admissions.filter((item) => {
      const fee = Number(item.fee_amount || item.total_fee || 0);
      const paid = Number(item.amount_paid || 0);
      return fee - paid > 0 || item.fee_status === "Pending" || item.fee_status === "Partial";
    }).length;
  }, [admissions]);

  const overdueAmount = useMemo(() => {
    return admissions
      .filter((item) => item.fee_status === "Pending" || item.fee_status === "Overdue")
      .reduce((sum, item) => {
        const fee = Number(item.fee_amount || item.total_fee || 0);
        const paid = Number(item.amount_paid || 0);
        return sum + Math.max(0, fee - paid);
      }, 0);
  }, [admissions]);

  const dueNext30Days = useMemo(() => {
    return admissions
      .filter((item) => item.fee_status === "Partial" || item.fee_status === "Pending")
      .reduce((sum, item) => {
        const fee = Number(item.fee_amount || item.total_fee || 0);
        const paid = Number(item.amount_paid || 0);
        return sum + Math.max(0, fee - paid);
      }, 0);
  }, [admissions]);

  const collectionRate = useMemo(() => {
    const totalBilled = totalRevenue + totalOutstanding;
    if (totalBilled === 0) return "0.0";
    return ((totalCollections / totalBilled) * 100).toFixed(1);
  }, [totalRevenue, totalOutstanding, totalCollections]);

  // Dynamic Chart Data (Last 6 Months)
  const revenueExpenseChartData = useMemo(() => {
    const monthsMap: Record<string, { Revenue: number; Expenses: number }> = {};
    const monthsList: string[] = [];

    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      monthsList.push(label);
      monthsMap[label] = { Revenue: 0, Expenses: 0 };
    }

    feeCollections.forEach((item) => {
      const dStr = item.payment_date || item.created_at;
      if (dStr) {
        const label = new Date(dStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthsMap[label]) {
          monthsMap[label].Revenue += Number(item.amount || 0);
        }
      }
    });

    expenses.forEach((item) => {
      const dStr = item.date || item.created_at;
      if (dStr) {
        const label = new Date(dStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthsMap[label]) {
          monthsMap[label].Expenses += Number(item.amount || 0);
        }
      }
    });

    return monthsList.map((month) => ({
      month,
      Revenue: monthsMap[month].Revenue,
      Expenses: monthsMap[month].Expenses
    }));
  }, [feeCollections, expenses]);

  // Max value for Chart Y-Axis Domain
  const chartMaxVal = useMemo(() => {
    const maxVal = Math.max(
      ...revenueExpenseChartData.map((d) => Math.max(d.Revenue, d.Expenses)),
      100000
    );
    return Math.ceil(maxVal * 1.2);
  }, [revenueExpenseChartData]);

  // Expense Summary by Category
  const expenseSummaryList = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredExpenses.forEach((item) => {
      const cat = item.category || item.name || "General";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(item.amount || 0);
    });

    const colors = ["bg-[#3B82F6]", "bg-[#613AF5]", "bg-[#10B981]", "bg-[#F59E0B]", "bg-[#EC4899]"];
    const entries = Object.entries(categoryTotals);
    const catTotalSum = entries.reduce((acc, [, amt]) => acc + amt, 0);

    return entries.map(([category, amount], idx) => ({
      category,
      amount,
      percentage: catTotalSum > 0 ? Number(((amount / catTotalSum) * 100).toFixed(1)) : 0,
      color: colors[idx % colors.length]
    }));
  }, [filteredExpenses]);

  // Recent Combined Transactions (Collections + Expenses)
  const recentTransactionsList = useMemo(() => {
    const collectionsTx = feeCollections.map((item) => ({
      id: `coll-${item.id}`,
      title: "Fee Collection",
      sub: `${item.payment_date ? new Date(item.payment_date).toLocaleDateString() : "Recent"} - ${item.student_name || "Student"}`,
      amount: Number(item.amount || 0),
      type: "income" as const,
      timestamp: item.payment_date ? new Date(item.payment_date).getTime() : 0
    }));

    const expensesTx = expenses.map((item) => ({
      id: `exp-${item.id}`,
      title: item.title || item.name || "Expense",
      sub: `${item.date ? new Date(item.date).toLocaleDateString() : "Recent"} - ${item.paid_to || item.category || "Vendor"}`,
      amount: Number(item.amount || 0),
      type: "expense" as const,
      timestamp: item.date ? new Date(item.date).getTime() : 0
    }));

    return [...collectionsTx, ...expensesTx]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  }, [feeCollections, expenses]);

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
            <span>{dateRangeLabel}</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 w-full text-left">
        {/* Card 1: Total Revenue */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-[16px] shrink-0">
            ₹
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Total Revenue</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹{totalRevenue.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              In selected period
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
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹{totalCollections.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              In selected period
            </span>
          </div>
        </div>

        {/* Card 3: Total Expenses */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
            <TrendingDown className="w-4.5 h-4.5 text-red-500 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Total Expenses</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹{totalExpenses.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              In selected period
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
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹{netIncome.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              Revenue - Expenses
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
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹{totalOutstanding.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              Pending dues
            </span>
          </div>
        </div>

        {/* Card 6: Collection Rate */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex items-center gap-2.5 hover:shadow-md transition-all duration-200 min-w-0 min-h-[72px] h-auto">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Building className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="text-[12px] font-bold text-slate-400 truncate">Collection Rate</span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">{collectionRate}%</span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 leading-none">
              Overall rate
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
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                <span>Revenue</span>
                <span className="w-2 h-2 rounded-full bg-[#EF4444] ml-1.5" />
                <span>Expenses</span>
              </div>
              <span className="h-6.5 px-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[10.5px] font-bold text-[#4F46E5] flex items-center">Monthly</span>
            </div>
          </div>

          <div className="h-[240px] sm:h-[280px] w-full min-w-0 mt-3">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-400 gap-2 font-semibold text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                <span>Loading chart data...</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueExpenseChartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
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
                    tickFormatter={(v) => v === 0 ? "₹0" : `₹${v >= 100000 ? (v / 100000).toFixed(1) + "L" : v}`}
                    domain={[0, chartMaxVal]}
                  />
                  <Tooltip formatter={(value: any) => [`₹${Number(value || 0).toLocaleString()}`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "11px" }} contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0" }} />
                  <Area type="monotone" dataKey="Revenue" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  <Area type="monotone" dataKey="Expenses" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Panel 2: Outstanding Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-2 shrink-0">Outstanding Summary</h3>

          <div className="flex-grow flex flex-col justify-between mt-3 font-sans text-[12.5px] min-h-[220px]">
            {/* Row 1 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Total Outstanding</span>
              <span className="text-slate-850 font-black">₹{totalOutstanding.toLocaleString()}</span>
            </div>

            {/* Row 2 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Students With Dues</span>
              <span className="text-slate-850 font-black">{studentsWithDues}</span>
            </div>

            {/* Row 3 */}
            <div className="flex justify-between items-center h-[42px] border-b border-slate-50 select-text">
              <span className="text-slate-500 font-bold">Overdue Amount</span>
              <span className="text-red-500 font-black">₹{overdueAmount.toLocaleString()}</span>
            </div>

            {/* Row 4 */}
            <div className="flex justify-between items-center h-[42px] select-text">
              <span className="text-slate-500 font-bold">Due in Next 30 Days</span>
              <span className="text-amber-600 font-black">₹{dueNext30Days.toLocaleString()}</span>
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
            {expenseSummaryList.length > 0 ? (
              <table className="w-full text-left border-collapse table-fixed select-text min-w-[400px]">
                <thead className="bg-slate-50 select-none sticky top-0 border-b border-slate-100">
                  <tr className="h-8.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="w-[160px] pl-2 py-1">Expense Category</th>
                    <th className="w-[110px] py-1 text-right">Amount</th>
                    <th className="w-[110px] py-1 text-right pr-2">% of Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white leading-tight">
                  {expenseSummaryList.map((item, idx) => (
                    <tr key={idx} className="h-10 hover:bg-slate-50/40 transition-colors align-middle font-bold text-slate-700">
                      <td className="pl-2 font-semibold text-slate-800 truncate">{item.category}</td>
                      <td className="text-right text-slate-600 font-mono">₹{item.amount.toLocaleString()}</td>
                      <td className="text-right pr-2">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-mono">{item.percentage}%</span>
                          <div className="w-[35px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                            <div className={cn("h-full rounded-full", item.color)} style={{ width: `${Math.min(item.percentage, 100)}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {/* Total row */}
                  <tr className="h-10 align-middle font-black text-slate-800 bg-slate-50/50 border-t border-slate-100">
                    <td className="pl-2">Total</td>
                    <td className="text-right font-mono text-slate-900">₹{totalExpenses.toLocaleString()}</td>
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
            ) : (
              <div className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                No expense records found for selected period.
              </div>
            )}
          </div>
        </div>

        {/* Panel 2: Recent Transactions */}
        <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden min-w-0">
          <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0">
            <span className="text-[13.5px] font-bold text-slate-800">Recent Transactions</span>
          </div>

          <div className="flex-grow flex flex-col justify-between mt-2 select-text text-[12.5px] font-bold min-h-[220px]">
            {recentTransactionsList.length > 0 ? (
              recentTransactionsList.map((tx) => (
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
                    {tx.type === "income" ? `+₹${tx.amount.toLocaleString()}` : `-₹${tx.amount.toLocaleString()}`}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                No recent transactions found.
              </div>
            )}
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
