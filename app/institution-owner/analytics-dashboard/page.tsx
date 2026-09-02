"use client";

import { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  Calendar,
  Download,
  Building,
  IndianRupee,
  BarChart3,
  Target,
  BookOpen,
  Users,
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  Legend,
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";

// Recharts point value label component
const CustomizedLabel = (props: any) => {
  const { x, y, value } = props;
  return (
    <text x={x} y={y - 8} fill="#64748B" fontSize={8.5} fontWeight="bold" textAnchor="middle">
      {value > 0 ? `${value}L` : ""}
    </text>
  );
};

export default function AnalyticsDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [feeCollections, setFeeCollections] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [stuRes, admRes, feeRes, expRes, leadRes, brRes] = await Promise.all([
        supabase.from("students").select("*"),
        supabase.from("admissions").select("*"),
        supabase.from("fee_collections").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("leads").select("*"),
        supabase.from("branches").select("*")
      ]);

      setStudents(stuRes.data || []);
      setAdmissions(admRes.data || []);
      setFeeCollections(feeRes.data || []);
      setExpenses(expRes.data || []);
      setLeads(leadRes.data || []);
      setBranches(brRes.data || []);
    } catch (err) {
      console.error("Error fetching analytics dashboard data:", err);
      setStudents([]);
      setAdmissions([]);
      setFeeCollections([]);
      setExpenses([]);
      setLeads([]);
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchAnalyticsData();

    const channel = supabase
      .channel("realtime-analytics-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchAnalyticsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchAnalyticsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchAnalyticsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchAnalyticsData())
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchAnalyticsData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Computed KPI Metrics
  const totalStudentsCount = students.length;
  const totalAdmissionsCount = admissions.length;

  const totalFeeCollections = useMemo(() => {
    return feeCollections.reduce((sum, item) => sum + Number(item.amount || item.amount_paid || 0), 0);
  }, [feeCollections]);

  const totalExpensesAmount = useMemo(() => {
    return expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenses]);

  const netIncome = totalFeeCollections - totalExpensesAmount;

  const conversionRate = useMemo(() => {
    if (leads.length === 0) return "0.0%";
    return `${((admissions.length / leads.length) * 100).toFixed(1)}%`;
  }, [leads, admissions]);

  // Last 6 Months Labels Helper
  const last6Months = useMemo(() => {
    const monthsList: { label: string; fullLabel: string; monthIndex: number; year: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthsList.push({
        label: d.toLocaleDateString("en-US", { month: "short" }),
        fullLabel: d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        monthIndex: d.getMonth(),
        year: d.getFullYear()
      });
    }
    return monthsList;
  }, []);

  // Chart 1: Leads by Source (Donut Chart)
  const leadsSourceData = useMemo(() => {
    const sourceTotals: Record<string, number> = {};
    leads.forEach((item) => {
      const src = item.source || item.lead_source || item.source_name || "Other";
      sourceTotals[src] = (sourceTotals[src] || 0) + 1;
    });

    const colors = ["#6D4CFF", "#4F83FF", "#2DD4BF", "#FFA94D", "#94A3B8", "#EC4899"];
    const entries = Object.entries(sourceTotals);
    const totalLeads = entries.reduce((acc, [, val]) => acc + val, 0);

    if (entries.length === 0) {
      return [{ name: "No Leads", value: 1, percentage: 0, color: "#E2E8F0" }];
    }

    return entries.map(([name, value], idx) => ({
      name,
      value,
      percentage: totalLeads > 0 ? Number(((value / totalLeads) * 100).toFixed(1)) : 0,
      color: colors[idx % colors.length]
    }));
  }, [leads]);

  // Chart 2: Fee Collection Trends (Area Chart)
  const feeCollectionTrendData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    last6Months.forEach((m) => { monthsMap[m.fullLabel] = 0; });

    feeCollections.forEach((item) => {
      const dStr = item.payment_date || item.created_at;
      if (dStr) {
        const fullLabel = new Date(dStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthsMap[fullLabel] !== undefined) {
          monthsMap[fullLabel] += Number(item.amount || item.amount_paid || 0);
        }
      }
    });

    return last6Months.map((m) => {
      const amtInLakhs = Number((monthsMap[m.fullLabel] / 100000).toFixed(2));
      return {
        month: m.fullLabel,
        Collected: amtInLakhs
      };
    });
  }, [feeCollections, last6Months]);

  // Chart 3: Conversion Rate Over Time (Line Chart)
  const conversionRateTrendData = useMemo(() => {
    const monthlyLeadsMap: Record<string, number> = {};
    const monthlyAdmissionsMap: Record<string, number> = {};
    last6Months.forEach((m) => {
      monthlyLeadsMap[m.fullLabel] = 0;
      monthlyAdmissionsMap[m.fullLabel] = 0;
    });

    leads.forEach((l) => {
      if (l.created_at) {
        const fullLabel = new Date(l.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthlyLeadsMap[fullLabel] !== undefined) monthlyLeadsMap[fullLabel] += 1;
      }
    });

    admissions.forEach((a) => {
      const dStr = a.created_at || a.admission_date;
      if (dStr) {
        const fullLabel = new Date(dStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthlyAdmissionsMap[fullLabel] !== undefined) monthlyAdmissionsMap[fullLabel] += 1;
      }
    });

    return last6Months.map((m) => {
      const lCount = monthlyLeadsMap[m.fullLabel] || 0;
      const aCount = monthlyAdmissionsMap[m.fullLabel] || 0;
      const rate = lCount > 0 ? Number(((aCount / lCount) * 100).toFixed(1)) : 0;
      return {
        month: m.fullLabel,
        Rate: rate
      };
    });
  }, [leads, admissions, last6Months]);

  // Chart 4: Fee Collection vs Target (Bar Chart)
  const feeVsTargetData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    last6Months.forEach((m) => { monthsMap[m.label] = 0; });

    feeCollections.forEach((item) => {
      const dStr = item.payment_date || item.created_at;
      if (dStr) {
        const label = new Date(dStr).toLocaleDateString("en-US", { month: "short" });
        if (monthsMap[label] !== undefined) {
          monthsMap[label] += Number(item.amount || item.amount_paid || 0);
        }
      }
    });

    return last6Months.map((m) => {
      const collectedLakhs = Number((monthsMap[m.label] / 100000).toFixed(2));
      return {
        month: m.label,
        Collected: collectedLakhs,
        Target: 0 // Target set to 0 when no target budget exists in database
      };
    });
  }, [feeCollections, last6Months]);

  // Chart 5: Expense Trend (Area Chart)
  const expensesTrendData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    last6Months.forEach((m) => { monthsMap[m.fullLabel] = 0; });

    expenses.forEach((item) => {
      const dStr = item.date || item.created_at;
      if (dStr) {
        const fullLabel = new Date(dStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        if (monthsMap[fullLabel] !== undefined) {
          monthsMap[fullLabel] += Number(item.amount || 0);
        }
      }
    });

    return last6Months.map((m) => {
      const expLakhs = Number((monthsMap[m.fullLabel] / 100000).toFixed(2));
      return {
        month: m.fullLabel,
        Expenses: expLakhs
      };
    });
  }, [expenses, last6Months]);

  // Chart 6: Branch Performance (Bar Chart)
  const branchPerformanceChartData = useMemo(() => {
    const branchMap: Record<string, { Admissions: number; Students: number }> = {};

    branches.forEach((b) => {
      const name = b.name || b.branch_name;
      if (name) branchMap[name] = { Admissions: 0, Students: 0 };
    });

    admissions.forEach((a) => {
      const name = a.branch || a.branch_name;
      if (name) {
        if (!branchMap[name]) branchMap[name] = { Admissions: 0, Students: 0 };
        branchMap[name].Admissions += 1;
      }
    });

    students.forEach((s) => {
      const name = s.branch || s.branch_name;
      if (name) {
        if (!branchMap[name]) branchMap[name] = { Admissions: 0, Students: 0 };
        branchMap[name].Students += 1;
      }
    });

    const entries = Object.entries(branchMap);
    if (entries.length === 0) return [];

    return entries.map(([name, data]) => ({
      name,
      Admissions: data.Admissions,
      Students: data.Students
    }));
  }, [branches, admissions, students]);

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Title panel */}
        <div className="flex items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
          <div className="text-left">
            <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Analytics Dashboard</h2>
            <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
              Consolidated financial and admission performance trends.
            </p>
          </div>

          {/* Filters & Actions */}
          <div className="flex items-center gap-2 select-none relative shrink-0">
            {/* Download Report Link */}
            <button
              onClick={() => alert("Downloading consolidated analytics report...")}
              className="flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl bg-white border border-slate-200 hover:border-indigo-150 hover:bg-indigo-50/10 text-indigo-600 font-bold transition-all duration-200 font-sans cursor-pointer shadow-3xs text-[12.5px]"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
          </div>
        </div>

        {/* Row 1: KPI Metrics Cards (6 Columns) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 shrink-0 w-full select-none text-left">
          {/* Card 1: Total Students */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-[#613AF5]/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-[#613AF5] flex items-center justify-center shrink-0">
                  <Building className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Total Students">Total Students</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">{totalStudentsCount.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Real-time count</span>
          </div>

          {/* Card 2: Total Expenses */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-rose-500/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <IndianRupee className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Total Expenses">Total Expenses</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5 font-mono">
                    {totalExpensesAmount >= 100000 ? `₹${(totalExpensesAmount / 100000).toFixed(2)}L` : `₹${totalExpensesAmount.toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Total recorded</span>
          </div>

          {/* Card 3: Admissions */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-blue-500/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Admissions">Admissions</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">{totalAdmissionsCount.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Total admissions</span>
          </div>

          {/* Card 4: Fee Collections */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-[#4F83FF]/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-[#4F83FF] flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Fee Collections">Fee Collections</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5 font-mono">
                    {totalFeeCollections >= 100000 ? `₹${(totalFeeCollections / 100000).toFixed(2)}L` : `₹${totalFeeCollections.toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Total collected</span>
          </div>

          {/* Card 5: Net Income */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-emerald-500/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Net Income">Net Income</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5 font-mono">
                    {Math.abs(netIncome) >= 100000 ? `₹${(netIncome / 100000).toFixed(2)}L` : `₹${netIncome.toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Revenue - Expenses</span>
          </div>

          {/* Card 6: Conversion Rate */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 hover:border-teal-500/60 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
            <div className="flex justify-between items-start gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div className="flex flex-col min-w-0 text-left">
                  <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Conversion Rate">Conversion Rate</span>
                  <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">{conversionRate}</span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none">Admissions / Leads</span>
          </div>
        </div>

        {/* Shuffled Charts Grid (Unified 3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full text-left select-none">
          
          {/* Chart 1: Leads by Source (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Leads by Source</span>
              <span className="h-5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[9px] font-bold text-slate-600 flex items-center">Overall</span>
            </div>
            <div className="flex-grow mt-2 flex items-center justify-center gap-4 h-[240px] min-w-0">
              {/* Pie Donut shape (left) */}
              <div className="w-[150px] h-[150px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadsSourceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {leadsSourceData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none leading-none">
                  <span className="text-[16px] font-black text-slate-800">{leads.length.toLocaleString()}</span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5">Leads</span>
                </div>
              </div>
              {/* Legend Grid Right */}
              <div className="flex flex-col justify-center gap-1.5 min-w-0 pr-1 text-[10px] font-bold leading-tight w-[90px] max-h-[220px] overflow-y-auto">
                {leadsSourceData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-600 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                    </div>
                    <span className="text-slate-800 font-black ml-1 shrink-0">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 2: Fee Collection Trends (Area Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Fee Collection Trends</span>
              <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-600 flex items-center">Monthly</span>
            </div>
            <div className="flex-grow mt-2 h-[240px]">
              {loading ? (
                <div className="h-full flex items-center justify-center text-slate-400 gap-2 text-xs font-semibold">
                  <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                  <span>Loading trends...</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={feeCollectionTrendData} margin={{ top: 10, right: 5, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F83FF" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#4F83FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} />
                    <Tooltip formatter={(value: any) => [`₹${value} Lakhs`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                    <Area type="monotone" dataKey="Collected" stroke="#4F83FF" strokeWidth={2} fillOpacity={1} fill="url(#feeGrad)" dot={{ r: 3, stroke: "#4F83FF", strokeWidth: 1, fill: "#fff" }} label={<CustomizedLabel />} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Chart 3: Conversion Rate Over Time (Line Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Conversion Rate Over Time</span>
              <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-600 flex items-center">Monthly</span>
            </div>
            <div className="flex-grow mt-2 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={conversionRateTrendData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                  <Tooltip formatter={(value: any) => [`${value}%`, "Rate"]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                  <Line type="monotone" dataKey="Rate" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, stroke: "#10B981", strokeWidth: 1, fill: "#fff" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Fee Collection vs Target (Bar Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Fee Collection vs Target</span>
              <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-600 flex items-center">Monthly</span>
            </div>
            <div className="flex-grow mt-2 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feeVsTargetData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} />
                  <Tooltip formatter={(value: any) => [`₹${value}L`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                  <Legend verticalAlign="top" height={24} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "9px", fontWeight: "bold" }} />
                  <Bar dataKey="Collected" fill="#4F83FF" radius={[3, 3, 0, 0]} maxBarSize={15} name="Collected" />
                  <Bar dataKey="Target" fill="#94A3B8" fillOpacity={0.3} radius={[3, 3, 0, 0]} maxBarSize={15} name="Target" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Expense Trend (Area Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Expense Trend</span>
              <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-600 flex items-center">Monthly</span>
            </div>
            <div className="flex-grow mt-2 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={expensesTrendData} margin={{ top: 10, right: 5, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} />
                  <Tooltip formatter={(value: any) => [`₹${value} Lakhs`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                  <Area type="monotone" dataKey="Expenses" stroke="#EC4899" strokeWidth={2} fillOpacity={1} fill="url(#expGrad)" dot={{ r: 3, stroke: "#EC4899", strokeWidth: 1, fill: "#fff" }} label={<CustomizedLabel />} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 6: Branch Performance (Bar Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col justify-between overflow-hidden h-[330px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2 shrink-0 select-none">
              <span className="text-[13px] font-bold text-slate-800">Branch Performance</span>
              <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-600 flex items-center">Admissions</span>
            </div>
            <div className="flex-grow mt-2 h-[240px]">
              {branchPerformanceChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={branchPerformanceChartData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value: any) => [`${value} Admissions`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                    <Bar dataKey="Admissions" fill="#6D4CFF" radius={[3, 3, 0, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 font-semibold text-xs">
                  No branch performance data found.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer rights copy */}
        <div className="text-center py-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none font-sans w-full">
          © 2025 EduCRM AI. All rights reserved. Version 2.5.1
        </div>
      </div>
    </div>
  );
}
