"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  Download,
  GraduationCap,
  ClipboardCheck,
  FileText,
  DollarSign,
  Award,
  Users,
  Lock,
  ChevronRight,
  Building,
  IndianRupee,
  BarChart3,
  Target,
  BookOpen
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
  LineChart,
  Line,
  BarChart,
  Bar,
  Legend,
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";

// Mini Sparkline Component for KPI Cards
const MiniSparkline = ({ data, strokeColor, fillColor }: { data: number[]; strokeColor: string; fillColor: string }) => {
  const chartData = data.map((val, idx) => ({ idx, val }));
  return (
    <div className="w-[70px] h-[24px] shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <Area type="monotone" dataKey="val" stroke={strokeColor} fill={fillColor} strokeWidth={1.5} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Recharts point value label component
const CustomizedLabel = (props: any) => {
  const { x, y, value } = props;
  return (
    <text x={x} y={y - 8} fill="#64748B" fontSize={8.5} fontWeight="bold" textAnchor="middle">
      {value}L
    </text>
  );
};

// Mock Data for Sparklines
const studentsSparkline = [1120, 1150, 1180, 1170, 1210, 1230, 1248];
const admissionsSparkline = [210, 240, 230, 270, 280, 295, 312];
const feeCollectedSparkline = [12.6, 16.8, 15.4, 20.1, 21.0, 24.9];
const expensesSparkline = [3.2, 4.1, 3.8, 5.2, 5.9, 6.4];
const netIncomeSparkline = [9.4, 12.7, 11.6, 14.9, 15.1, 18.5];
const conversionSparkline = [58.5, 60.2, 59.8, 62.4, 63.8, 64.5, 65.3];

// Mock Data for Application Trends
const applicationsTrendData = [
  { month: "Dec 2024", Applications: 300 },
  { month: "Jan 2025", Applications: 350 },
  { month: "Feb 2025", Applications: 310 },
  { month: "Mar 2025", Applications: 420 },
  { month: "Apr 2025", Applications: 450 },
  { month: "May 2025", Applications: 478 }
];

// Mock Data for Fee Collection Trend
const feeCollectionTrendData = [
  { month: "Dec 2024", Collected: 12.6 },
  { month: "Jan 2025", Collected: 16.8 },
  { month: "Feb 2025", Collected: 15.4 },
  { month: "Mar 2025", Collected: 20.1 },
  { month: "Apr 2025", Collected: 21.0 },
  { month: "May 2025", Collected: 24.9 }
];

// Mock Data for Conversion Rate Trend
const conversionRateTrendData = [
  { month: "Dec 2024", Rate: 54.2 },
  { month: "Jan 2025", Rate: 57.6 },
  { month: "Feb 2025", Rate: 59.1 },
  { month: "Mar 2025", Rate: 61.8 },
  { month: "Apr 2025", Rate: 62.3 },
  { month: "May 2025", Rate: 65.3 }
];

// Mock Data for Expenses Trend
const expensesTrendData = [
  { month: "Dec 2024", Expenses: 3.2 },
  { month: "Jan 2025", Expenses: 4.1 },
  { month: "Feb 2025", Expenses: 3.8 },
  { month: "Mar 2025", Expenses: 5.2 },
  { month: "Apr 2025", Expenses: 5.9 },
  { month: "May 2025", Expenses: 6.4 }
];

// Mock Data for Donut Charts
const topCoursesData = [
  { name: "B.Tech", value: 96, percentage: 30.8, color: "#6D4CFF" },
  { name: "MBA", value: 64, percentage: 20.5, color: "#4F83FF" },
  { name: "BBA", value: 48, percentage: 15.4, color: "#2DD4BF" },
  { name: "B.Com", value: 36, percentage: 11.5, color: "#FFA94D" },
  { name: "Others", value: 68, percentage: 21.8, color: "#FF6B9D" }
];

const leadsSourceData = [
  { name: "Website", value: 410, percentage: 40.0, color: "#6D4CFF" },
  { name: "Walk-in", value: 225, percentage: 22.0, color: "#4F83FF" },
  { name: "Social", value: 185, percentage: 18.0, color: "#2DD4BF" },
  { name: "Referrals", value: 123, percentage: 12.0, color: "#FFA94D" },
  { name: "Other", value: 82, percentage: 8.0, color: "#94A3B8" }
];

// Mock Data for Fee vs Target Comparison
const feeVsTargetData = [
  { month: "Dec", Collected: 12.2, Target: 10.0 },
  { month: "Jan", Collected: 14.6, Target: 12.0 },
  { month: "Feb", Collected: 13.8, Target: 12.0 },
  { month: "Mar", Collected: 18.5, Target: 15.0 },
  { month: "Apr", Collected: 21.0, Target: 18.0 },
  { month: "May", Collected: 24.9, Target: 20.0 }
];

// Mock Data for Branch Performance Chart
const branchPerformanceChartData = [
  { name: "Delhi Main", Admissions: 128, Students: 524 },
  { name: "Noida", Admissions: 72, Students: 283 },
  { name: "Pune", Admissions: 58, Students: 245 },
  { name: "Bangalore", Admissions: 42, Students: 168 },
  { name: "Kolkata", Admissions: 12, Students: 28 }
];

export default function AnalyticsDashboardPage() {
  const [mounted, setMounted] = useState(false);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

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

    const channel = supabase
      .channel("realtime-analytics-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => {})
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => {})
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => {})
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
                  className="flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl bg-white border border-slate-200 hover:border-indigo-150 hover:bg-indigo-50/10 text-indigo-600 font-bold transition-all duration-200 font-sans cursor-pointer shadow-3xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report</span>
                </button>
              </div>
            </div>

            {/* Row 1: KPI Metrics Cards (6 Columns) */}
            <div className="grid grid-cols-6 gap-2.5 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Students */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <Building className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Total Students">Total Students</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">1,248</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  12.5% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>

              {/* Card 2: Total Expenses */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Total Expenses">Total Expenses</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹6,35,200</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  8.2% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>

              {/* Card 3: Admissions */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Admissions">Admissions</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">312</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  15.8% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>

              {/* Card 4: Fee Collections */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <BarChart3 className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Fee Collections">Fee Collections</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹24,85,600</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  18.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>

              {/* Card 5: Net Income */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <Target className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Net Income">Net Income</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">₹18,50,400</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  22.4% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>

              {/* Card 6: Conversion Rate */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex flex-col justify-between h-[80px]">
                <div className="flex justify-between items-start gap-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <div className="flex flex-col min-w-0 text-left">
                      <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title="Conversion Rate">Conversion Rate</span>
                      <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5">65.3%</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5 leading-none mt-1">
                  <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                  6.8% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                </span>
              </div>
            </div>

            {/* Row 2: Shuffled Charts (4 Columns - Equal Height and Width) */}
            <div className="grid grid-cols-4 gap-3 shrink-0 h-[340px] w-full text-left select-none">
              {/* Chart 1: Top Courses (Donut Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Top Courses by Admissions</span>
                  <span className="h-5 px-2 bg-slate-50 border border-slate-250 rounded-lg text-[9px] font-bold text-slate-600 flex items-center">This Month</span>
                </div>
                <div className="flex-grow mt-2 flex items-center justify-center gap-4 h-[255px] min-w-0">
                  {/* Pie Donut shape (left) */}
                  <div className="w-[170px] h-[170px] shrink-0 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={topCoursesData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {topCoursesData.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none leading-none">
                      <span className="text-[17px] font-black text-slate-850">312</span>
                      <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5">Admissions</span>
                    </div>
                  </div>
                  {/* Legend Grid Right */}
                  <div className="flex flex-col justify-center gap-1.5 min-w-0 pr-1 text-[10.5px] font-bold leading-tight w-[90px]">
                    {topCoursesData.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-slate-650 min-w-0">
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

              {/* Chart 2: Application Trends (Area Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Application Trends</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Monthly</span>
                </div>
                <div className="flex-grow mt-2 h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={applicationsTrendData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                      <defs>
                        <linearGradient id="appsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#818CF8" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} domain={[0, 600]} ticks={[0, 150, 300, 450, 600]} />
                      <Tooltip formatter={(value: any) => [`${value} Apps`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Area type="monotone" dataKey="Applications" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#appsGrad)" dot={{ r: 3, stroke: "#6366F1", strokeWidth: 1, fill: "#fff" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 3: Leads by Source (Donut Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Leads by Source</span>
                  <span className="h-5 px-2 bg-slate-50 border border-slate-250 rounded-lg text-[9px] font-bold text-slate-600 flex items-center">This Month</span>
                </div>
                <div className="flex-grow mt-2 flex items-center justify-center gap-4 h-[255px] min-w-0">
                  {/* Pie Donut shape (left) */}
                  <div className="w-[170px] h-[170px] shrink-0 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={leadsSourceData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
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
                      <span className="text-[17px] font-black text-slate-850">1,025</span>
                      <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5">Leads</span>
                    </div>
                  </div>
                  {/* Legend Grid Right */}
                  <div className="flex flex-col justify-center gap-1.5 min-w-0 pr-1 text-[10.5px] font-bold leading-tight w-[90px]">
                    {leadsSourceData.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-slate-650 min-w-0">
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

              {/* Chart 4: Fee Collection Trends (Area Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Fee Collection Trends</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Monthly</span>
                </div>
                <div className="flex-grow mt-2 h-[240px]">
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
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} domain={[0, 30]} ticks={[0, 10, 20, 30]} />
                      <Tooltip formatter={(value: any) => [`₹${value} Lakhs`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Area type="monotone" dataKey="Collected" stroke="#4F83FF" strokeWidth={2} fillOpacity={1} fill="url(#feeGrad)" dot={{ r: 3, stroke: "#4F83FF", strokeWidth: 1, fill: "#fff" }} label={<CustomizedLabel />} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Row 3: Shuffled Charts (4 Columns - Equal Height and Width) */}
            <div className="grid grid-cols-4 gap-3 shrink-0 h-[340px] w-full text-left select-none">
              {/* Chart 5: Conversion Rate Over Time (Line Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Conversion Rate Over Time</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Monthly</span>
                </div>
                <div className="flex-grow mt-2 h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={conversionRateTrendData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[40, 80]} ticks={[40, 50, 60, 70, 80]} />
                      <Tooltip formatter={(value: any) => [`${value}%`, "Rate"]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Line type="monotone" dataKey="Rate" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, stroke: "#10B981", strokeWidth: 1, fill: "#fff" }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 6: Fee Collection vs Target (Bar Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Fee Collection vs Target</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Monthly</span>
                </div>
                <div className="flex-grow mt-2 h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={feeVsTargetData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} domain={[0, 30]} ticks={[0, 10, 20, 30]} />
                      <Tooltip formatter={(value: any) => [`₹${value}L`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Legend verticalAlign="top" height={24} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: "9px", fontWeight: "bold" }} />
                      <Bar dataKey="Collected" fill="#4F83FF" radius={[3, 3, 0, 0]} maxBarSize={15} name="Collected" />
                      <Bar dataKey="Target" fill="#94A3B8" fillOpacity={0.3} radius={[3, 3, 0, 0]} maxBarSize={15} name="Target" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 7: Expense Trend (Area Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Expense Trend</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Monthly</span>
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
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} />
                      <Tooltip formatter={(value: any) => [`₹${value} Lakhs`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Area type="monotone" dataKey="Expenses" stroke="#EC4899" strokeWidth={2} fillOpacity={1} fill="url(#expGrad)" dot={{ r: 3, stroke: "#EC4899", strokeWidth: 1, fill: "#fff" }} label={<CustomizedLabel />} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 8: Branch Performance (Bar Chart) */}
              <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-3xs flex flex-col justify-between overflow-hidden h-full">
                <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0 select-none">
                  <span className="text-[12.5px] font-bold text-slate-800">Branch Performance</span>
                  <span className="h-5 px-2 bg-indigo-50 border border-indigo-100 rounded-lg text-[9px] font-bold text-indigo-650 flex items-center">Admissions</span>
                </div>
                <div className="flex-grow mt-2 h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={branchPerformanceChartData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={8.5} fontWeight="bold" axisLine={false} tickLine={false} domain={[0, 150]} ticks={[0, 50, 100, 150]} />
                      <Tooltip formatter={(value: any) => [`${value} Admissions`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                      <Bar dataKey="Admissions" fill="#6D4CFF" radius={[3, 3, 0, 0]} maxBarSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Footer rights copy */}
            <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none font-sans w-full">
              © 2025 EduCRM AI. All rights reserved. Version 2.5.1
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
