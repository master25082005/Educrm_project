"use client";

import React, { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatINR } from "@/lib/utils/formatCurrency";
import { formatDate } from "@/lib/utils/formatDate";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabaseClient";

type StatCard = {
  id: string;
  title: string;
  value: number;
  change?: string;
  isUp?: boolean;
  icon: string;
  colorClass: string;
  hoverBorderClass: string;
  isCurrency?: boolean;
};

type RevenueExpensePoint = {
  name: string;
  revenue: number;
  expenses: number;
};

type PieDatum = {
  name: string;
  value: number;
};

type ReportRow = {
  reportName: string;
  description: string;
  frequency: string;
  lastGenerated: string;
  status: "Ready" | "Scheduled" | "Draft";
};

const COLORS_REVENUE = ["#4F46E5", "#3B82F6", "#10B981", "#F59E0B", "#EC4899"];
const COLORS_EXPENSES = ["#EF4444", "#F97316", "#F59E0B", "#8B5CF6", "#14B8A6"];

const reportRows: ReportRow[] = [
  {
    reportName: "Revenue Report",
    description: "Tracks total revenue by source, branch, and course.",
    frequency: "Monthly",
    lastGenerated: "2026-06-24",
    status: "Ready",
  },
  {
    reportName: "Expense Report",
    description: "Summarizes operating expenses and category allocation.",
    frequency: "Monthly",
    lastGenerated: "2026-06-23",
    status: "Ready",
  },
  {
    reportName: "Profit & Loss Statement",
    description: "Shows revenue, costs, and profitability trends.",
    frequency: "Monthly",
    lastGenerated: "2026-06-22",
    status: "Ready",
  },
  {
    reportName: "Fee Collection Report",
    description: "Covers collection, settlement, and pending amounts.",
    frequency: "Weekly",
    lastGenerated: "2026-06-24",
    status: "Ready",
  },
  {
    reportName: "Outstanding Fees Report",
    description: "Highlights pending dues by branch and batch.",
    frequency: "Weekly",
    lastGenerated: "2026-06-21",
    status: "Scheduled",
  },
  {
    reportName: "Refund Report",
    description: "Details approved and processed refund transactions.",
    frequency: "Monthly",
    lastGenerated: "2026-06-20",
    status: "Draft",
  },
  {
    reportName: "Bank Reconciliation Report",
    description: "Matches bank entries against internal transactions.",
    frequency: "Daily",
    lastGenerated: "2026-06-25",
    status: "Ready",
  },
  {
    reportName: "Cash Flow Statement",
    description: "Summarizes inflows, outflows, and net cash movement.",
    frequency: "Monthly",
    lastGenerated: "2026-06-22",
    status: "Ready",
  },
];

const recentReports = [
  { name: "Revenue Report", updated: "Today" },
  { name: "Expense Report", updated: "Today" },
  { name: "P&L Statement", updated: "Yesterday" },
  { name: "Cash Flow Report", updated: "Yesterday" },
];

const scheduledReports = [
  { name: "Daily Collection Report", cadence: "Daily", status: "Active" },
  { name: "Weekly Revenue Report", cadence: "Weekly", status: "Active" },
  { name: "Monthly Financial Statement", cadence: "Monthly", status: "Active" },
];

export default function FinancialReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);

  // Dynamic States for Database & Period Selection
  const [trendPeriod, setTrendPeriod] = useState<"Monthly" | "Quarterly" | "Yearly">("Monthly");
  const [rawCollections, setRawCollections] = useState<any[]>([]);
  const [rawExpenses, setRawExpenses] = useState<any[]>([]);

  const [statCards, setStatCards] = useState<StatCard[]>([]);
  const [revenueExpense, setRevenueExpense] = useState<RevenueExpensePoint[]>([]);
  const [revenueSources, setRevenueSources] = useState<PieDatum[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<PieDatum[]>([]);
  const [profitability, setProfitability] = useState<any[]>([]);

  const formatCr = (val: number) => {
    if (val >= 10000000) {
      return `₹ ${(val / 10000000).toFixed(2)} Cr`;
    }
    return `₹ ${(val / 100000).toFixed(2)} L`;
  };

  const updateTrendChart = (
    collections: any[],
    expenses: any[],
    selectedPeriod: "Monthly" | "Quarterly" | "Yearly"
  ) => {
    if (selectedPeriod === "Monthly") {
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthlyData = monthNames.map(m => ({ name: m, revenue: 0, expenses: 0 }));

      collections.forEach(c => {
        if (c.status !== "Received") return;
        const d = new Date(c.date);
        if (!isNaN(d.getTime())) {
          const mIdx = d.getMonth();
          monthlyData[mIdx].revenue += Number(c.amount) / 100000;
        }
      });

      expenses.forEach(e => {
        if (e.status === "Rejected" || e.status === "Cancelled") return;
        const d = new Date(e.date);
        if (!isNaN(d.getTime())) {
          const mIdx = d.getMonth();
          monthlyData[mIdx].expenses += Number(e.amount) / 100000;
        }
      });
      setRevenueExpense(monthlyData);
    } else if (selectedPeriod === "Quarterly") {
      const quarters = ["Q1 (Jan-Mar)", "Q2 (Apr-Jun)", "Q3 (Jul-Sep)", "Q4 (Oct-Dec)"];
      const quarterlyData = quarters.map(q => ({ name: q, revenue: 0, expenses: 0 }));

      collections.forEach(c => {
        if (c.status !== "Received") return;
        const d = new Date(c.date);
        if (!isNaN(d.getTime())) {
          const qIdx = Math.floor(d.getMonth() / 3);
          quarterlyData[qIdx].revenue += Number(c.amount) / 100000;
        }
      });

      expenses.forEach(e => {
        if (e.status === "Rejected" || e.status === "Cancelled") return;
        const d = new Date(e.date);
        if (!isNaN(d.getTime())) {
          const qIdx = Math.floor(d.getMonth() / 3);
          quarterlyData[qIdx].expenses += Number(e.amount) / 100000;
        }
      });
      setRevenueExpense(quarterlyData);
    } else if (selectedPeriod === "Yearly") {
      const currentYear = new Date().getFullYear();
      const years = [currentYear - 2, currentYear - 1, currentYear].map(String);
      const yearlyMap = new Map<string, { revenue: number; expenses: number }>();
      years.forEach(y => yearlyMap.set(y, { revenue: 0, expenses: 0 }));

      collections.forEach(c => {
        if (c.status !== "Received") return;
        const d = new Date(c.date);
        if (!isNaN(d.getTime())) {
          const y = String(d.getFullYear());
          if (!yearlyMap.has(y)) yearlyMap.set(y, { revenue: 0, expenses: 0 });
          yearlyMap.get(y)!.revenue += Number(c.amount) / 100000;
        }
      });

      expenses.forEach(e => {
        if (e.status === "Rejected" || e.status === "Cancelled") return;
        const d = new Date(e.date);
        if (!isNaN(d.getTime())) {
          const y = String(d.getFullYear());
          if (!yearlyMap.has(y)) yearlyMap.set(y, { revenue: 0, expenses: 0 });
          yearlyMap.get(y)!.expenses += Number(e.amount) / 100000;
        }
      });

      const yearlyData = Array.from(yearlyMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, val]) => ({ name, revenue: val.revenue, expenses: val.expenses }));
      setRevenueExpense(yearlyData);
    }
  };

  const fetchFinancialData = async () => {
    try {
      // 0. Tenant isolation: Resolve logged-in accountant institute_id
      const { data: { user: authUser } } = await supabase.auth.getUser();
      let activeInstituteId: number | null = null;
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", authUser.id)
          .maybeSingle();
        if (profile?.institute_id) {
          activeInstituteId = Number(profile.institute_id);
        }
      }

      // 1. Fetch collections
      let collectionsQuery = supabase.from("fee_collections").select("amount, date, course, batch, status, institute_id");
      let expensesQuery = supabase.from("expenses").select("amount, category, date, status, institute_id");
      let refundsQuery = supabase.from("refunds").select("amount, status, date, institute_id");
      let invoicesQuery = supabase.from("invoices").select("amount, paid, status, institute_id");
      let bankAccountsQuery = supabase.from("bank_accounts").select("balance, institute_id");

      if (activeInstituteId) {
        collectionsQuery = collectionsQuery.eq("institute_id", activeInstituteId);
        expensesQuery = expensesQuery.eq("institute_id", activeInstituteId);
        refundsQuery = refundsQuery.eq("institute_id", activeInstituteId);
        invoicesQuery = invoicesQuery.eq("institute_id", activeInstituteId);
        bankAccountsQuery = bankAccountsQuery.eq("institute_id", activeInstituteId);
      }

      const { data: collections } = await collectionsQuery;
      const { data: expenses } = await expensesQuery;
      const { data: refunds } = await refundsQuery;
      const { data: invoices } = await invoicesQuery;
      const { data: bankAccounts } = await bankAccountsQuery;

      const loadedCollections = collections || [];
      const loadedExpenses = expenses || [];
      const loadedRefunds = refunds || [];
      const loadedInvoices = invoices || [];
      const loadedBankAccounts = bankAccounts || [];

      setRawCollections(loadedCollections);
      setRawExpenses(loadedExpenses);

      // A. Calculate stats
      const totalRevenueVal = loadedCollections
        .filter(c => c.status === "Received")
        .reduce((sum, c) => sum + Number(c.amount), 0);

      const totalExpensesVal = loadedExpenses
        .filter(e => e.status !== "Rejected" && e.status !== "Cancelled")
        .reduce((sum, e) => sum + Number(e.amount), 0);

      const netProfitVal = totalRevenueVal - totalExpensesVal;

      const outstandingFeesVal = loadedInvoices
        .reduce((sum, inv) => sum + (Number(inv.amount) - Number(inv.paid)), 0);

      const totalRefundsVal = loadedRefunds
        .filter(r => r.status === "Approved" || r.status === "Processed" || r.status === "Refunded")
        .reduce((sum, r) => sum + Number(r.amount), 0);

      const bankBalanceVal = loadedBankAccounts
        .reduce((sum, acc) => sum + Number(acc.balance || 0), 0);

      // B. Update statCards
      setStatCards([
        { id: "total-revenue", title: "Total Revenue", value: totalRevenueVal, change: "", isUp: true, icon: "Landmark", colorClass: "bg-emerald-50 text-emerald-600 border-emerald-100", hoverBorderClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5" },
        { id: "total-expenses", title: "Total Expenses", value: totalExpensesVal, change: "", isUp: false, icon: "ReceiptText", colorClass: "bg-rose-50 text-rose-600 border-rose-100", hoverBorderClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5" },
        { id: "net-profit", title: "Net Profit", value: netProfitVal, change: "", isUp: netProfitVal >= 0, icon: "TrendingUp", colorClass: "bg-blue-50 text-blue-600 border-blue-100", hoverBorderClass: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5" },
        { id: "outstanding-fees", title: "Outstanding Fees", value: outstandingFeesVal, change: "", isUp: false, icon: "AlertCircle", colorClass: "bg-amber-50 text-amber-600 border-amber-100", hoverBorderClass: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5" },
        { id: "refund-amount", title: "Refund Amount", value: totalRefundsVal, change: "", isUp: true, icon: "RotateCcw", colorClass: "bg-violet-50 text-violet-600 border-violet-100", hoverBorderClass: "hover:border-violet-300 hover:shadow-md hover:shadow-violet-500/5" },
        { id: "bank-balance", title: "Bank Balance", value: bankBalanceVal, icon: "Building2", colorClass: "bg-cyan-50 text-cyan-600 border-cyan-100", hoverBorderClass: "hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5" },
      ]);

      // C. Profitability Analysis metrics
      const profitMarginVal = totalRevenueVal > 0 ? (netProfitVal / totalRevenueVal) * 100 : 0;
      setProfitability([
        { label: "Gross Revenue", value: totalRevenueVal, isCurrency: true },
        { label: "Operating Expenses", value: totalExpensesVal, isCurrency: true },
        { label: "Net Profit", value: netProfitVal, isCurrency: true },
        { label: "Profit Margin", value: Number(profitMarginVal.toFixed(1)), isCurrency: false, suffix: "%" },
        { label: "Growth (vs Last Month)", value: 0, isCurrency: false, suffix: "%" },
      ]);

      // D. Trend Chart Data based on trendPeriod
      updateTrendChart(loadedCollections, loadedExpenses, trendPeriod);

      // E. Group revenue by course/source
      const sourceMap = new Map<string, number>();
      loadedCollections.forEach(c => {
        if (c.status !== "Received") return;
        const source = c.course || "Other Income";
        sourceMap.set(source, (sourceMap.get(source) || 0) + Number(c.amount));
      });
      const totalRevenueSum = Array.from(sourceMap.values()).reduce((sum, v) => sum + v, 0) || 1;
      const parsedSources = Array.from(sourceMap.entries()).map(([name, val]) => ({
        name,
        value: Number(((val / totalRevenueSum) * 100).toFixed(1))
      }));
      setRevenueSources(parsedSources.length > 0 ? parsedSources : [
        { name: "Tuition Fees", value: 100 }
      ]);

      // F. Group expenses by category
      const categoryMap = new Map<string, number>();
      loadedExpenses.forEach(e => {
        if (e.status === "Rejected" || e.status === "Cancelled") return;
        const cat = e.category || "Others";
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + Number(e.amount));
      });
      const totalExpensesSum = Array.from(categoryMap.values()).reduce((sum, v) => sum + v, 0) || 1;
      const parsedExpenses = Array.from(categoryMap.entries()).map(([name, val]) => ({
        name,
        value: Number(((val / totalExpensesSum) * 100).toFixed(1))
      }));
      setExpenseCategories(parsedExpenses.length > 0 ? parsedExpenses : [
        { name: "Salaries", value: 100 }
      ]);

    } catch (err) {
      console.warn("Failed to load financial data:", err);
    }
  };

  const handlePeriodChange = (newPeriod: "Monthly" | "Quarterly" | "Yearly") => {
    setTrendPeriod(newPeriod);
    updateTrendChart(rawCollections, rawExpenses, newPeriod);
  };

  useEffect(() => {
    setMounted(true);
    fetchFinancialData();

    // Set up Realtime subscriptions to keep the page completely synced in real-time!
    const channel = supabase
      .channel("financial_reports_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFinancialData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchFinancialData())
      .on("postgres_changes", { event: "*", schema: "public", table: "refunds" }, () => fetchFinancialData())
      .on("postgres_changes", { event: "*", schema: "public", table: "invoices" }, () => fetchFinancialData())
      .on("postgres_changes", { event: "*", schema: "public", table: "bank_accounts" }, () => fetchFinancialData())
      .subscribe();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".dropdown-menu-container")) {
        setActiveRowMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      supabase.removeChannel(channel);
    };
  }, []);

  const renderLucideIcon = (iconName: string, className = "w-5 h-5") => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className={className} /> : <Icons.HelpCircle className={className} />;
  };

  const formatYAxisK = (tick: number) => {
    if (tick === 0) return "0";
    return `${tick / 100000}L`;
  };

  const chartTooltipFormatter = (value: number) => [formatINR(value), ""];

  const handleExcelDownload = () => {
    const link = document.createElement("a");
    link.href = "/api/financial-reports/sample-excel";
    link.download = "sample-financial-report.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const donutCenterLabel = (label: string) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
      <span className="text-[11px] sm:text-[12px] lg:text-[11px] xl:text-[16px] font-black text-slate-800 leading-none whitespace-nowrap">
        {label}
      </span>
      <span className="text-[8px] sm:text-[9px] lg:text-[8px] xl:text-[9px] font-bold text-slate-400 uppercase mt-0.5">
        Total
      </span>
    </div>
  );

  if (!mounted || statCards.length === 0) {
    return <div className="h-[80vh] flex items-center justify-center text-slate-400 font-medium">Loading Financial Reports...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">
            <Icons.ReceiptText className="w-4 h-4 text-indigo-500" />
            Accountant / Financial Reports
          </div>
          <h1 className="mt-2 text-2xl md:text-3xl font-black tracking-tight text-slate-800">
            Financial Reports
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500 max-w-2xl">
            Generate, analyze, and export financial reports across all financial activities.
          </p>
        </div>
      </div>

      {/* 1. KPI Cards Row */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={cn(
              "bg-white rounded-2xl border border-slate-100 p-3.5 sm:p-4 shadow-sm transition-all duration-200 flex items-center gap-2.5 sm:gap-3 group cursor-pointer hover:-translate-y-0.5 min-h-[84px] sm:min-h-[96px] h-auto",
              card.hoverBorderClass
            )}
          >
            {/* Icon on the left, vertically centered */}
            <div className={cn("p-2 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-110", card.colorClass)}>
              {renderLucideIcon(card.icon, "w-4 h-4")}
            </div>

            {/* Content on the right, title and value starting at same alignment */}
            <div className="flex-1 min-w-0 flex flex-col justify-center text-left">
              <span className="text-[12px] sm:text-[13px] font-bold text-slate-500 block leading-tight truncate">
                {card.title}
              </span>
              <h3 className="text-[12px] sm:text-[13px] font-bold text-slate-800 tracking-tight leading-none mt-1 truncate">
                {card.isCurrency === false ? card.value.toLocaleString() : formatINR(card.value)}
              </h3>
              {card.change && (
                <div className="flex items-center gap-1 mt-1">
                  <span className={cn(
                    "flex items-center gap-0.5 text-[10px] sm:text-[11px] font-medium leading-none truncate",
                    card.isUp ? "text-emerald-600" : "text-rose-600"
                  )}>
                    {card.isUp ? (
                      <Icons.ArrowUpRight className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <Icons.ArrowDownRight className="w-3 h-3 text-rose-600 flex-shrink-0" />
                    )}
                    <span className="truncate">{card.change}</span>
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Top Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:items-stretch">
        <div className="xl:col-span-8 flex flex-col gap-6 h-full">

          {/* 4. Revenue vs Expenses Chart */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm h-full"
          >
            {/* Chart Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-sm font-bold text-slate-800 tracking-tight">Revenue vs Expenses</h4>
                <p className="text-[11px] font-medium text-slate-400 mt-1">Monthly trend across all financial activities.</p>
              </div>
              <select
                value={trendPeriod}
                onChange={(e) => handlePeriodChange(e.target.value as "Monthly" | "Quarterly" | "Yearly")}
                className="text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-1.5 outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-sm"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 mb-5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-[3px] rounded-full bg-[#4F46E5] inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5] -ml-1 flex-shrink-0" />
                <span className="text-[11px] font-semibold text-slate-500 ml-1">Revenue (₹)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 h-[3px] rounded-full bg-[#EF4444] inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] -ml-1 flex-shrink-0" />
                <span className="text-[11px] font-semibold text-slate-500 ml-1">Expenses (₹)</span>
              </div>
            </div>

            {/* Chart */}
            <div className="w-full" style={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueExpense}
                  margin={{ left: 0, right: 16, top: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.20} />
                      <stop offset="50%" stopColor="#4F46E5" stopOpacity={0.10} />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray=""
                    vertical={false}
                    stroke="#F1F5F9"
                    strokeOpacity={0.8}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="transparent"
                    tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />

                  <YAxis
                    stroke="transparent"
                    tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => v === 0 ? "0" : `${v.toFixed(1)}L`}
                    domain={[0, "auto"]}
                    width={36}
                  />

                  <Tooltip
                    cursor={{ stroke: "#E2E8F0", strokeWidth: 1.5, strokeDasharray: "4 3" }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const rev = payload.find((p: any) => p.dataKey === "revenue");
                      const exp = payload.find((p: any) => p.dataKey === "expenses");
                      return (
                        <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-4 py-3 min-w-[140px]">
                          <p className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wider">{label}</p>
                          {rev && (
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5] flex-shrink-0" />
                              <span className="text-[11px] font-semibold text-slate-600">Revenue:</span>
                              <span className="text-[11px] font-black text-slate-800 ml-auto pl-2">₹ {Number(rev.value).toFixed(1)} L</span>
                            </div>
                          )}
                          {exp && (
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] flex-shrink-0" />
                              <span className="text-[11px] font-semibold text-slate-600">Expenses:</span>
                              <span className="text-[11px] font-black text-slate-800 ml-auto pl-2">₹ {Number(exp.value).toFixed(1)} L</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    fill="url(#revGradient)"
                    dot={{ r: 4, fill: "#4F46E5", stroke: "#fff", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#4F46E5", stroke: "#fff", strokeWidth: 2 }}
                  />

                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    fill="url(#expGradient)"
                    dot={{ r: 4, fill: "#EF4444", stroke: "#fff", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#EF4444", stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 5. Revenue Sources + 6. Expense Categories */}
          <div className="hidden grid grid-cols-1 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="hidden bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col"
            >
              <h4 className="text-sm font-bold text-slate-800 tracking-tight pb-4">Revenue Sources</h4>
              <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-[180px] h-[180px] flex-shrink-0 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueSources}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {revenueSources.map((entry, index) => (
                          <Cell key={`revenue-source-${entry.name}`} fill={COLORS_REVENUE[index % COLORS_REVENUE.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {donutCenterLabel(formatCr(statCards.find(c => c.id === "total-revenue")?.value || 0))}
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  {revenueSources.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS_REVENUE[idx % COLORS_REVENUE.length] }} />
                        <span className="text-slate-500 font-medium">{item.name}</span>
                      </div>
                      <span className="text-slate-800 font-bold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col"
            >
              <h4 className="text-sm font-bold text-slate-800 tracking-tight pb-4">Expense Categories</h4>
              <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-[180px] h-[180px] flex-shrink-0 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseCategories}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {expenseCategories.map((entry, index) => (
                          <Cell key={`expense-category-${entry.name}`} fill={COLORS_EXPENSES[index % COLORS_EXPENSES.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {donutCenterLabel(formatCr(statCards.find(c => c.id === "total-expenses")?.value || 0))}
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  {expenseCategories.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS_EXPENSES[idx % COLORS_EXPENSES.length] }} />
                        <span className="text-slate-500 font-medium">{item.name}</span>
                      </div>
                      <span className="text-slate-800 font-bold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="xl:col-span-4 flex flex-col gap-4 h-full">
          {/* Financial Summary */}
          <div className="hidden bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col flex-1">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800 tracking-tight">Financial Summary</h4>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">Snapshot of core financial indicators.</p>
              </div>
              <Icons.PieChart className="w-4 h-4 text-slate-300" />
            </div>
            <div className="flex flex-col gap-2 flex-1 justify-between">
              {statCards.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/20 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={cn("p-1.5 rounded-lg border flex-shrink-0", card.colorClass)}>
                      {renderLucideIcon(card.icon, "w-3.5 h-3.5")}
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800 leading-tight">{card.title}</h5>
                      {card.change ? (
                        <p className="text-[10px] text-slate-400 font-semibold">vs last month</p>
                      ) : (
                        <p className="text-[10px] text-slate-400 font-semibold">Bank position</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-black text-slate-800 flex-shrink-0 ml-1">
                    {card.isCurrency === false ? card.value.toLocaleString() : formatINR(card.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Profitability Analysis */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col flex-1">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800 tracking-tight">Profitability Analysis</h4>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">Performance summary for decision making.</p>
              </div>
              <Icons.TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="flex flex-col gap-2 flex-1 justify-between">
              {profitability.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/20"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 leading-tight">{metric.label}</p>
                    <p className="text-[10px] font-semibold text-slate-400">Live computation</p>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-black flex-shrink-0 ml-1",
                      metric.label === "Net Profit" ? "text-emerald-600" : "text-slate-800"
                    )}
                  >
                    {metric.isCurrency
                      ? formatINR(metric.value)
                      : `${metric.value.toLocaleString()}${metric.suffix ?? ""}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Scheduled Reports | Recent Reports — full-width 2-column row */}
      <div className="hidden grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scheduled Reports */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Scheduled Reports</h4>
              <p className="text-[11px] font-medium text-slate-400 mt-1">Automated report generation schedule.</p>
            </div>
            <Icons.CalendarRange className="w-4 h-4 text-slate-300" />
          </div>
          <div className="space-y-3">
            {scheduledReports.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/20">
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.name}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{item.cadence}</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reports — right */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Recent Reports</h4>
              <p className="text-[11px] font-medium text-slate-400 mt-1">Quick access to newly generated files.</p>
            </div>
            <Icons.Clock3 className="w-4 h-4 text-slate-300" />
          </div>
          <div className="space-y-3">
            {recentReports.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/20">
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.name}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{item.updated}</p>
                </div>
                <button
                  type="button"
                  onClick={handleExcelDownload}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 shadow-sm transition-all duration-200 hover:bg-slate-50"
                >
                  <Icons.Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-4 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white border border-slate-100 rounded-2xl p-5 lg:p-4 shadow-sm flex flex-col h-full"
        >
          <h4 className="text-sm font-bold text-slate-800 tracking-tight pb-4">Expense Categories</h4>
          <div className="flex-1 flex flex-col lg:flex-col xl:flex-row items-center justify-between gap-3 lg:gap-3">
            <div className="relative w-[128px] h-[128px] lg:w-[128px] lg:h-[128px] xl:w-[180px] xl:h-[180px] flex-shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="78%"
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expenseCategories.map((entry, index) => (
                      <Cell key={`expense-category-${entry.name}`} fill={COLORS_EXPENSES[index % COLORS_EXPENSES.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {donutCenterLabel(formatCr(statCards.find(c => c.id === "total-expenses")?.value || 0))}
            </div>

            <div className="flex-1 space-y-1.5 w-full min-w-0">
              {expenseCategories.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between gap-2 text-[11px] lg:text-[10px] xl:text-xs font-semibold">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS_EXPENSES[idx % COLORS_EXPENSES.length] }} />
                    <span className="text-slate-500 font-medium truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-800 font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 lg:p-4 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Scheduled Reports</h4>
              <p className="text-[11px] font-medium text-slate-400 mt-1">Automated report generation schedule.</p>
            </div>
            <Icons.CalendarRange className="w-4 h-4 text-slate-300" />
          </div>
          <div className="space-y-3">
            {scheduledReports.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/20">
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.name}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{item.cadence}</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full bg-white border border-slate-100 rounded-2xl p-5 lg:p-4 shadow-sm flex flex-col h-full md:col-span-2 md:w-full lg:col-span-1 lg:w-auto">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Recent Reports</h4>
              <p className="text-[11px] font-medium text-slate-400 mt-1">Quick access to newly generated files.</p>
            </div>
            <Icons.Clock3 className="w-4 h-4 text-slate-300" />
          </div>
          <div className="space-y-3 flex-1">
            {recentReports.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/20">
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.name}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{item.updated}</p>
                </div>
                <button
                  type="button"
                  onClick={handleExcelDownload}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 shadow-sm transition-all duration-200 hover:bg-slate-50"
                >
                  <Icons.Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            ))}
        </div>
        </div>
      </div>

      {/* 7. Financial Reports Table */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center justify-between pb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">Financial Reports</h4>
            <p className="text-[11px] font-medium text-slate-400 mt-1">Generated reports and export actions.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5">Report Name</th>
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5">Description</th>
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5">Frequency</th>
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5">Last Generated</th>
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5 text-center">Status</th>
                <th className="py-2.5 px-3 lg:px-2.5 xl:px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reportRows.map((row) => (
                <tr key={row.reportName} className="text-xs font-medium hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5 font-semibold text-slate-800">{row.reportName}</td>
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5 text-slate-600 max-w-[320px]">{row.description}</td>
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5 text-slate-500 font-semibold">{row.frequency}</td>
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5 text-slate-500 font-semibold">{formatDate(row.lastGenerated)}</td>
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5 text-center">
                    <span
                      className={cn(
                        "inline-block text-[9px] font-bold px-2 py-0.5 rounded-md border",
                        row.status === "Ready"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : row.status === "Scheduled"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : "bg-amber-50 text-amber-700 border-amber-100"
                      )}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 lg:px-2.5 xl:px-3.5">
                    <div className="flex items-center justify-end">
                      <div className="relative inline-block text-left dropdown-menu-container">
                        <button
                          onClick={() => setActiveRowMenu(activeRowMenu === row.reportName ? null : row.reportName)}
                          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          <Icons.MoreVertical className="w-4 h-4" />
                        </button>
                        {activeRowMenu === row.reportName && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 mt-1 w-32 rounded-xl border border-slate-100 bg-white py-1 shadow-lg z-50 text-left"
                          >
                            <button
                              onClick={() => {
                                setActiveRowMenu(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                            >
                              <Icons.Eye className="w-3.5 h-3.5 text-slate-400" />
                              View
                            </button>
                            <button
                              onClick={() => {
                                setActiveRowMenu(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                            >
                              <Icons.Edit className="w-3.5 h-3.5 text-slate-400" />
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                setActiveRowMenu(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Icons.Trash2 className="w-3.5 h-3.5 text-rose-400" />
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveRowMenu(null);
                                handleExcelDownload();
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                            >
                              <Icons.Download className="w-3.5 h-3.5 text-slate-400" />
                              Download
                            </button>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

