"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  BarChart,
  Bar,
} from "recharts";
import { formatINR } from "@/lib/utils/formatCurrency";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabaseClient";

// Colors based on the dashboard mockup
const COLORS_PAYMENT_MODE = ["#3B82F6", "#10B981", "#F59E0B", "#818CF8", "#EF4444"];

const quickActions = [
  { label: "Invoice", icon: "FileText", href: "/accountant/invoices", bg: "bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border-indigo-100" },
  { label: "Add Expense", icon: "TrendingDown", href: "/accountant/expenses", bg: "bg-rose-50 hover:bg-rose-100/80 text-rose-700 border-rose-100" },
  { label: "Bank", icon: "Activity", href: "/accountant/bank-accounts", bg: "bg-amber-50 hover:bg-amber-100/80 text-amber-700 border-amber-100" },
  { label: "Journal Entry", icon: "BookOpen", href: "/accountant/journal-entries", bg: "bg-teal-50 hover:bg-teal-100/80 text-teal-700 border-teal-100" },
  { label: "Cash Book", icon: "Book", href: "/accountant/cash-book", bg: "bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border-indigo-100" },
  { label: "Financial Report", icon: "Receipt", href: "/accountant/financial-reports", bg: "bg-pink-50 hover:bg-pink-100/80 text-pink-700 border-pink-100" },
];

export default function AccountantDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [feeFilter, setFeeFilter] = useState("This Week");
  const [incomeExpenseFilter, setIncomeExpenseFilter] = useState("This Month");

  // Dashboard Dynamic States
  const [statCards, setStatCards] = useState<any[]>([
    { id: "total-collection", title: "Total Collection", value: 0, change: "", isUp: true, icon: "Wallet", colorClass: "bg-emerald-50 text-emerald-600 border-emerald-100", hoverClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5" },
    { id: "total-expenses", title: "Total Expenses", value: 0, change: "", isUp: true, icon: "TrendingDown", colorClass: "bg-rose-50 text-rose-600 border-rose-100", hoverClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5" },
    { id: "total-income", title: "Total Income", value: 0, change: "", isUp: true, icon: "Coins", colorClass: "bg-blue-50 text-blue-600 border-blue-100", hoverClass: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5" },
    { id: "outstanding-fees", title: "Outstanding Fees", value: 0, change: "", isUp: false, icon: "HelpCircle", colorClass: "bg-amber-50 text-amber-600 border-amber-100", hoverClass: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5" },
    { id: "total-invoices", title: "Total Invoices", value: 0, isCurrency: false, change: "", isUp: true, icon: "Receipt", colorClass: "bg-violet-50 text-violet-600 border-violet-100", hoverClass: "hover:border-violet-300 hover:shadow-md hover:shadow-violet-500/5" },
    { id: "cash-in-hand", title: "Cash in Hand", value: 0, change: "", isUp: true, icon: "Activity", colorClass: "bg-cyan-50 text-cyan-600 border-cyan-100", hoverClass: "hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5" },
  ]);

  const [feeCollection, setFeeCollection] = useState<any[]>([]);
  const [paymentMode, setPaymentMode] = useState<any[]>([]);
  const [incomeVsExpense, setIncomeVsExpense] = useState<any[]>([]);
  const [cashSummary, setCashSummary] = useState({ cashInHand: 0, bankBalance: 0, totalBalance: 0 });
  const [recentExpensesList, setRecentExpensesList] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const [
        { data: invoices },
        { data: expenses },
        { data: bankAccounts },
        { data: feeCollections }
      ] = await Promise.all([
        supabase.from("invoices").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("bank_accounts").select("*"),
        supabase.from("fee_collections").select("*")
      ]);

      const invList = invoices || [];
      const expList = expenses || [];
      const bankAccs = bankAccounts || [];
      const feeColls = feeCollections || [];

      // Computations
      const totalCollection = invList.reduce((sum, item) => sum + Number(item.paid || 0), 0);
      const totalExpenses = expList.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const totalIncome = totalCollection;
      const outstandingFees = invList.reduce((sum, item) => sum + (Number(item.amount || 0) - Number(item.paid || 0)), 0);
      const totalInvoices = invList.length;

      const pettyCashAcc = bankAccs.find(acc => acc.id === "ACC-03" || acc.nickname?.toLowerCase().includes("petty") || acc.bank_name?.toLowerCase().includes("petty"));
      const cashInHand = pettyCashAcc ? Number(pettyCashAcc.balance || 0) : 0;
      const nonPettyAccs = bankAccs.filter(acc => acc.id !== "ACC-03" && !acc.nickname?.toLowerCase().includes("petty") && !acc.bank_name?.toLowerCase().includes("petty"));
      const bankBalance = nonPettyAccs.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);
      const totalBalance = cashInHand + bankBalance;

      // Update Stats Cards
      setStatCards([
        { id: "total-collection", title: "Total Collection", value: totalCollection, change: "", isUp: true, icon: "Wallet", colorClass: "bg-emerald-50 text-emerald-600 border-emerald-100", hoverClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5" },
        { id: "total-expenses", title: "Total Expenses", value: totalExpenses, change: "", isUp: true, icon: "TrendingDown", colorClass: "bg-rose-50 text-rose-600 border-rose-100", hoverClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5" },
        { id: "total-income", title: "Total Income", value: totalIncome, change: "", isUp: true, icon: "Coins", colorClass: "bg-blue-50 text-blue-600 border-blue-100", hoverClass: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5" },
        { id: "outstanding-fees", title: "Outstanding Fees", value: outstandingFees, change: "", isUp: false, icon: "HelpCircle", colorClass: "bg-amber-50 text-amber-600 border-amber-100", hoverClass: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5" },
        { id: "total-invoices", title: "Total Invoices", value: totalInvoices, isCurrency: false, change: "", isUp: true, icon: "Receipt", colorClass: "bg-violet-50 text-violet-600 border-violet-100", hoverClass: "hover:border-violet-300 hover:shadow-md hover:shadow-violet-500/5" },
        { id: "cash-in-hand", title: "Cash in Hand", value: cashInHand, change: "", isUp: true, icon: "Activity", colorClass: "bg-cyan-50 text-cyan-600 border-cyan-100", hoverClass: "hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5" },
      ]);

      // Fee collections trend (grouped by date)
      const feeCollsGrouped = feeColls.map(c => ({
        name: c.date || "Date",
        amount: Number(c.amount || 0)
      })).slice(-7);
      
      setFeeCollection(feeCollsGrouped);

      // Payment Mode Distribution
      const modeMap: Record<string, number> = {};
      feeColls.forEach(c => {
        const mode = c.mode || c.payment_mode || "Others";
        modeMap[mode] = (modeMap[mode] || 0) + Number(c.amount || 0);
      });
      const totalModesAmount = Object.values(modeMap).reduce((s, a) => s + a, 0);
      const modesData = Object.keys(modeMap).map(mode => ({
        name: mode,
        value: totalModesAmount > 0 ? parseFloat(((modeMap[mode] / totalModesAmount) * 100).toFixed(1)) : 0
      }));
      setPaymentMode(modesData);

      // Income vs Expense Trend (computed from DB invoices and expenses)
      const weeklyData: Record<string, { Income: number; Expense: number }> = {};
      invList.forEach(inv => {
        const d = inv.created_at ? new Date(inv.created_at) : new Date();
        const wKey = `Week ${Math.min(4, Math.ceil(d.getDate() / 7))}`;
        if (!weeklyData[wKey]) weeklyData[wKey] = { Income: 0, Expense: 0 };
        weeklyData[wKey].Income += Number(inv.paid || 0);
      });
      expList.forEach(exp => {
        const d = exp.date ? new Date(exp.date) : new Date();
        const wKey = `Week ${Math.min(4, Math.ceil(d.getDate() / 7))}`;
        if (!weeklyData[wKey]) weeklyData[wKey] = { Income: 0, Expense: 0 };
        weeklyData[wKey].Expense += Number(exp.amount || 0);
      });
      const incomeExpenseTrend = Object.keys(weeklyData).map(k => ({
        name: k,
        Income: weeklyData[k].Income,
        Expense: weeklyData[k].Expense
      }));
      setIncomeVsExpense(incomeExpenseTrend);

      // Cash bank summary
      setCashSummary({
        cashInHand,
        bankBalance,
        totalBalance
      });

      // Recent Expenses
      const mappedExpenses = expList.slice(0, 5).map(e => ({
        expenseNo: e.id || `EXP-${e.expense_no || '001'}`,
        category: e.category || "General",
        amount: Number(e.amount || 0),
        date: e.date || "Today",
        mode: e.payment_mode || "Online",
        badgeColor: e.payment_mode === "Cash" ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-blue-50 text-blue-700 border-blue-100"
      }));
      setRecentExpensesList(mappedExpenses);

    } catch (err) {
      console.warn("Could not load real-time dashboard data:", err);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  const renderLucideIcon = (iconName: string, className: string = "w-5 h-5") => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className={className} /> : <Icons.HelpCircle className={className} />;
  };

  const formatYAxisK = (tick: number) => {
    if (tick === 0) return "0";
    return `${tick / 1000}K`;
  };

  const renderTooltipFormatter = (value: any) => {
    return [formatINR(Number(value)), "Amount"] as [string, string];
  };

  if (!mounted) {
    return <div className="h-[80vh] flex items-center justify-center text-slate-400 font-medium">Loading Dashboard...</div>;
  }

  const totalCollValue = statCards.find(c => c.id === "total-collection")?.value || 0;

  return (
    <div className="space-y-6">
      
      {/* 1. Stat Cards Row */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={cn(
              "bg-white rounded-2xl border border-slate-100 p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-2.5 sm:gap-3 group cursor-pointer hover:-translate-y-0.5 min-h-[84px] sm:min-h-[96px] h-auto",
              card.hoverClass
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
                {card.isCurrency !== false ? formatINR(card.value) : card.value.toLocaleString()}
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

      {/* 2. Dashboard Grid (3x2 on Desktop, 2x3 on Tablet, 1x6 on Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Fee Collection Overview */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[360px]">
          <div className="flex items-center justify-between pb-4">
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">Fee Collection Overview</h4>
            <div className="relative">
              <select
                value={feeFilter}
                onChange={(e) => setFeeFilter(e.target.value)}
                className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer hover:bg-slate-100 transition-colors"
              >
                <option>This Week</option>
                <option>This Month</option>
              </select>
            </div>
          </div>
          
          <div className="flex-1 w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feeCollection} margin={{ left: -20, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="feeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={9} tickFormatter={formatYAxisK} tickLine={false} axisLine={false} domain={[0, 'auto']} />
                <Tooltip formatter={renderTooltipFormatter} contentStyle={{ background: '#fff', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '10px', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="amount" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#feeGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Collection by Payment Mode */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[360px]">
          <h4 className="text-sm font-bold text-slate-800 tracking-tight pb-4">Collection by Payment Mode</h4>
          <div className="flex-1 flex flex-col xl:flex-row items-center justify-center xl:justify-between gap-4 sm:gap-6">
            {paymentMode.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-slate-400 text-xs font-medium w-full">
                <Icons.PieChart className="w-8 h-8 text-slate-300 mb-1.5" />
                <span>No payment collection data yet</span>
              </div>
            ) : (
              <>
                {/* Donut graphic */}
                <div className="relative w-[155px] h-[155px] flex-shrink-0 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentMode}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {paymentMode.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_PAYMENT_MODE[index % COLORS_PAYMENT_MODE.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-[12px] font-black text-slate-800 leading-none">{formatINR(totalCollValue)}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">Total</span>
                  </div>
                </div>
                
                {/* Legends */}
                <div className="flex-1 space-y-2.5 w-full">
                  {paymentMode.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS_PAYMENT_MODE[idx % COLORS_PAYMENT_MODE.length] }} />
                        <span className="text-slate-500 font-medium">{item.name}</span>
                      </div>
                      <span className="text-slate-800 font-bold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm min-h-[360px] flex flex-col">
          <h4 className="text-sm font-bold text-slate-800 tracking-tight pb-5 flex-shrink-0">Quick Actions</h4>
          <div className="flex-1 grid grid-cols-2 gap-2.5">
            {quickActions.map((action, idx) => (
              <Link
                key={action.label}
                href={action.href}
                className={cn(
                  "flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 h-full w-full",
                  action.bg
                )}
              >
                <div className="mb-2 transition-transform duration-200">
                  {renderLucideIcon(action.icon, "w-5 h-5")}
                </div>
                <span className="text-[10px] font-black tracking-tight leading-snug">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Income vs Expense BarChart */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm min-h-[360px] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4">
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">Income vs Expense</h4>
            <select
              value={incomeExpenseFilter}
              onChange={(e) => setIncomeExpenseFilter(e.target.value)}
              className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer hover:bg-slate-100 transition-colors"
            >
              <option>This Month</option>
              <option>This Quarter</option>
            </select>
          </div>
          
          <div className="flex-1 w-full h-[220px]">
            {incomeVsExpense.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs font-medium">
                <Icons.TrendingUp className="w-8 h-8 text-slate-300 mb-1.5" />
                <span>No income vs expense data yet</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incomeVsExpense} margin={{ left: -20, right: 10, top: 10, bottom: 0 }} barGap={5}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={9} tickFormatter={formatYAxisK} tickLine={false} axisLine={false} domain={[0, 'auto']} />
                  <Tooltip formatter={renderTooltipFormatter} contentStyle={{ background: '#fff', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '10px', fontWeight: 'bold' }} />
                  <Bar dataKey="Income" fill="#6366F1" radius={[4, 4, 0, 0]} maxBarSize={15} />
                  <Bar dataKey="Expense" fill="#EC4899" radius={[4, 4, 0, 0]} maxBarSize={15} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          
          {/* Custom Legends */}
          <div className="flex items-center gap-4 justify-center pt-2 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-[#6366F1]" />
              <span className="text-slate-500">Income</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-[#EC4899]" />
              <span className="text-slate-500">Expense</span>
            </div>
          </div>
        </div>

        {/* Cash & Bank Summary */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm min-h-[360px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-5">
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Cash & Bank Summary</h4>
            </div>
            
            <div className="space-y-4">
              {/* Cash in Hand */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/20 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    {renderLucideIcon("Wallet", "w-5 h-5")}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">Cash in Hand</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Petty Cash & Registers</p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-800">{formatINR(cashSummary.cashInHand)}</span>
              </div>

              {/* Bank Balance */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/20 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                    {renderLucideIcon("Building", "w-5 h-5")}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">Bank Balance</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">All Institutional Accounts</p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-800">{formatINR(cashSummary.bankBalance)}</span>
              </div>

              {/* Total Balance */}
              <div className="flex items-center justify-between p-4 rounded-2xl border border-indigo-100 bg-indigo-50/10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                    {renderLucideIcon("Coins", "w-5 h-5")}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">Total Balance</h5>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Cash + Bank Combined</p>
                  </div>
                </div>
                <span className="text-sm font-black text-indigo-650">{formatINR(cashSummary.totalBalance)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Expenses Table */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[360px]">
          <div>
            <div className="flex items-center justify-between pb-4">
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">Recent Expenses</h4>
              <Link
                href="/accountant/expenses"
                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition-colors uppercase tracking-wider"
              >
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    <th className="py-2.5">Expense No.</th>
                    <th className="py-2.5">Category</th>
                    <th className="py-2.5 text-right">Amount</th>
                    <th className="py-2.5 text-center hidden xl:table-cell">Payment Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentExpensesList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400 font-medium">
                        No recent expenses found.
                      </td>
                    </tr>
                  ) : (
                    recentExpensesList.map((row) => (
                      <tr key={row.expenseNo} className="text-xs font-medium hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 font-semibold text-slate-800 leading-tight">
                          <span className="block">{row.expenseNo.split("/")[0]}/</span>
                          <span className="block text-[10px] text-slate-500 font-medium">{row.expenseNo.split("/")[1] || ""}</span>
                        </td>
                        <td className="py-3 text-slate-600">{row.category}</td>
                        <td className="py-3 text-slate-800 font-bold text-right">{formatINR(row.amount)}</td>
                        <td className="py-3 text-center hidden xl:table-cell">
                          <span className={cn("inline-block text-[9px] font-bold px-2 py-0.5 rounded-md border", row.badgeColor)}>
                            {row.mode}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
