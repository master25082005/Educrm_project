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

const statCardsData: StatCard[] = [
  {
    id: "total-revenue",
    title: "Total Revenue",
    value: 38560450,
    change: "+12.5%",
    isUp: true,
    icon: "Landmark",
    colorClass: "bg-emerald-50 text-emerald-600 border-emerald-100",
    hoverBorderClass: "hover:border-emerald-200",
  },
  {
    id: "total-expenses",
    title: "Total Expenses",
    value: 29845110,
    change: "-8.3%",
    isUp: false,
    icon: "ReceiptText",
    colorClass: "bg-rose-50 text-rose-600 border-rose-100",
    hoverBorderClass: "hover:border-rose-200",
  },
  {
    id: "net-profit",
    title: "Net Profit",
    value: 8715340,
    change: "+15.7%",
    isUp: true,
    icon: "TrendingUp",
    colorClass: "bg-blue-50 text-blue-600 border-blue-100",
    hoverBorderClass: "hover:border-blue-200",
  },
  {
    id: "outstanding-fees",
    title: "Outstanding Fees",
    value: 2450600,
    change: "-9.2%",
    isUp: false,
    icon: "AlertCircle",
    colorClass: "bg-amber-50 text-amber-600 border-amber-100",
    hoverBorderClass: "hover:border-amber-200",
  },
  {
    id: "refund-amount",
    title: "Refund Amount",
    value: 215000,
    change: "+4.8%",
    isUp: true,
    icon: "RotateCcw",
    colorClass: "bg-violet-50 text-violet-600 border-violet-100",
    hoverBorderClass: "hover:border-violet-200",
  },
  {
    id: "bank-balance",
    title: "Bank Balance",
    value: 12485600,
    icon: "Building2",
    colorClass: "bg-cyan-50 text-cyan-600 border-cyan-100",
    hoverBorderClass: "hover:border-cyan-200",
  },
];

const revenueExpenseData: RevenueExpensePoint[] = [
  { name: "Jan", revenue: 2.7, expenses: 1.5 },
  { name: "Feb", revenue: 3.1, expenses: 1.9 },
  { name: "Mar", revenue: 3.8, expenses: 2.5 },
  { name: "Apr", revenue: 3.3, expenses: 2.3 },
  { name: "May", revenue: 3.9, expenses: 2.7 },
  { name: "Jun", revenue: 3.3, expenses: 2.0 },
  { name: "Jul", revenue: 4.2, expenses: 2.8 },
  { name: "Aug", revenue: 3.5, expenses: 2.3 },
  { name: "Sep", revenue: 3.8, expenses: 2.5 },
  { name: "Oct", revenue: 3.7, expenses: 2.0 },
  { name: "Nov", revenue: 3.9, expenses: 2.5 },
  { name: "Dec", revenue: 4.5, expenses: 3.0 },
];

const revenueSourcesData: PieDatum[] = [
  { name: "Tuition Fees", value: 60.2 },
  { name: "Admission Fees", value: 15.4 },
  { name: "Exam Fees", value: 10.1 },
  { name: "Hostel Fees", value: 7.6 },
  { name: "Other Income", value: 6.7 },
];

const expenseCategoriesData: PieDatum[] = [
  { name: "Salaries", value: 45.2 },
  { name: "Rent", value: 18.7 },
  { name: "Utilities", value: 10.4 },
  { name: "Marketing", value: 9.8 },
  { name: "Others", value: 15.9 },
];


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

const profitabilityMetrics = [
  { label: "Gross Revenue", value: 38560450, isCurrency: true },
  { label: "Operating Expenses", value: 29845110, isCurrency: true },
  { label: "Net Profit", value: 8715340, isCurrency: true },
  { label: "Profit Margin", value: 22.6, isCurrency: false, suffix: "%" },
  { label: "Growth (vs Last Month)", value: 12.5, isCurrency: false, suffix: "%" },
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

  useEffect(() => {
    setMounted(true);

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".dropdown-menu-container")) {
        setActiveRowMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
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

  if (!mounted) {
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

        <div className="flex flex-wrap items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-indigo-700 hover:shadow-md">
            <Icons.Download className="w-4 h-4" />
            Download Report
          </button>
        </div>
      </div>

      {/* 1. KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCardsData.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={cn(
              "bg-white rounded-2xl border border-slate-100 p-4 shadow-sm transition-all duration-200 flex flex-col justify-between group cursor-pointer",
              card.hoverBorderClass
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
                {card.title}
              </span>
              <div className={cn("p-1.5 rounded-lg border flex-shrink-0", card.colorClass)}>
                {renderLucideIcon(card.icon, "w-4 h-4")}
              </div>
            </div>

            <div className="mt-3">
              <h3 className="text-[16px] font-black text-slate-800 tracking-tight leading-none">
                {card.isCurrency === false ? card.value.toLocaleString() : formatINR(card.value)}
              </h3>
              {card.change ? (
                <div className="flex items-center gap-1.5 mt-2.5">
                  <span
                    className={cn(
                      "flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md",
                      card.isUp ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                    )}
                  >
                    {card.isUp ? (
                      <Icons.ArrowUpRight className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <Icons.ArrowDownRight className="w-3 h-3 text-rose-600 flex-shrink-0" />
                    )}
                    <span>{card.change}</span>
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 tracking-wide uppercase">vs last month</span>
                </div>
              ) : (
                <div className="mt-2.5 text-[9px] font-bold text-slate-400 tracking-wide uppercase">Current balance</div>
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
                defaultValue="Monthly"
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
                  data={revenueExpenseData}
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
                    tickFormatter={(v: number) => v === 0 ? "0" : `${v}L`}
                    domain={[0, 5]}
                    ticks={[0, 1, 2, 3, 4, 5]}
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
                        data={revenueSourcesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {revenueSourcesData.map((entry, index) => (
                          <Cell key={`revenue-source-${entry.name}`} fill={COLORS_REVENUE[index % COLORS_REVENUE.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {donutCenterLabel("₹3.85 Cr")}
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  {revenueSourcesData.map((item, idx) => (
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
                        data={expenseCategoriesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {expenseCategoriesData.map((entry, index) => (
                          <Cell key={`expense-category-${entry.name}`} fill={COLORS_EXPENSES[index % COLORS_EXPENSES.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {donutCenterLabel("₹2.98 Cr")}
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  {expenseCategoriesData.map((item, idx) => (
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
              {statCardsData.map((card) => (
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
              {profitabilityMetrics.map((metric) => (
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
                    data={expenseCategoriesData}
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="78%"
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expenseCategoriesData.map((entry, index) => (
                      <Cell key={`expense-category-${entry.name}`} fill={COLORS_EXPENSES[index % COLORS_EXPENSES.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {donutCenterLabel("INR 2.98 Cr")}
            </div>

            <div className="flex-1 space-y-1.5 w-full min-w-0">
              {expenseCategoriesData.map((item, idx) => (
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

