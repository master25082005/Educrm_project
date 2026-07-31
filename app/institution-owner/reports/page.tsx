"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Eye,
  MoreHorizontal,
  Wallet,
  Building,
  Users,
  Info,
  Clock,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  RefreshCw,
  Bell,
  CheckCircle,
  FileCheck,
  Edit,
  Trash2,
  Download,
  FolderOpen,
  BarChart2,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
  Sliders,
  Settings,
  HelpCircle,
  PlayCircle,
  BookOpenText,
  FileText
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
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";

// Mock Data for Fee Collection Trend
const feeCollectionTrendData = [
  { month: "Dec 2024", Collected: 1260000 },
  { month: "Jan 2025", Collected: 1680000 },
  { month: "Feb 2025", Collected: 1540000 },
  { month: "Mar 2025", Collected: 2010000 },
  { month: "Apr 2025", Collected: 2100000 },
  { month: "May 2025", Collected: 2490000 }
];

// Mock Data for Expenses by Category Donut
const expensesCategoryData = [
  { name: "Salaries", value: 38.2, amount: "₹2,42,500", color: "#4F46E5" },
  { name: "Rent", value: 22.1, amount: "₹1,40,300", color: "#10B981" },
  { name: "Marketing", value: 12.3, amount: "₹78,200", color: "#F59E0B" },
  { name: "Utilities", value: 10.6, amount: "₹67,300", color: "#8B5CF6" },
  { name: "Others", value: 16.8, amount: "₹1,06,900", color: "#EC4899" }
];

// Mock Data for Admissions Trend
const admissionsTrendData = [
  { month: "Dec 2024", Admissions: 180 },
  { month: "Jan 2025", Admissions: 210 },
  { month: "Feb 2025", Admissions: 190 },
  { month: "Mar 2025", Admissions: 260 },
  { month: "Apr 2025", Admissions: 278 },
  { month: "May 2025", Admissions: 312 }
];

// Mock Data for Branchwise Profit & Loss
const branchProfitLossData = [
  { branch: "Delhi Main", revenue: 680000, expenses: 152500, netProfit: 527500, margin: 77.6, status: "Highly Profitable" },
  { branch: "Mumbai", revenue: 450000, expenses: 112000, netProfit: 338000, margin: 75.1, status: "Highly Profitable" },
  { branch: "Noida", revenue: 320000, expenses: 82300, netProfit: 237700, margin: 74.3, status: "Highly Profitable" },
  { branch: "Pune", revenue: 280000, expenses: 74500, netProfit: 205500, margin: 73.4, status: "Profitable" },
  { branch: "Bangalore", revenue: 240000, expenses: 68400, netProfit: 171600, margin: 71.5, status: "Profitable" },
  { branch: "Hyderabad", revenue: 180000, expenses: 49200, netProfit: 130800, margin: 72.7, status: "Profitable" },
  { branch: "Chennai", revenue: 140000, expenses: 38600, netProfit: 101400, margin: 72.4, status: "Profitable" },
  { branch: "Ahmedabad", revenue: 95000, expenses: 24500, netProfit: 70500, margin: 74.2, status: "Profitable" },
  { branch: "Jaipur", revenue: 65000, expenses: 18200, netProfit: 46800, margin: 72.0, status: "Profitable" },
  { branch: "Kolkata", revenue: 35600, expenses: 15000, netProfit: 20600, margin: 57.9, status: "Profitable" }
];

interface RecentReportItem {
  id: string;
  name: string;
  category: string;
  generatedBy: string;
  generatedOn: string;
  format: "PDF" | "Excel";
}

const initialRecentReports: RecentReportItem[] = [
  {
    id: "REP-01",
    name: "Fee Collection Summary (May 2025)",
    category: "Finance",
    generatedBy: "Rajesh Sharma",
    generatedOn: "31 May 2025, 11:20 AM",
    format: "PDF"
  },
  {
    id: "REP-02",
    name: "Student Enrollment Report",
    category: "Student",
    generatedBy: "Rajesh Sharma",
    generatedOn: "31 May 2025, 09:45 AM",
    format: "Excel"
  },
  {
    id: "REP-03",
    name: "Expense Summary (May 2025)",
    category: "Finance",
    generatedBy: "Rajesh Sharma",
    generatedOn: "30 May 2025, 06:15 PM",
    format: "PDF"
  },
  {
    id: "REP-04",
    name: "Admission Conversion Report",
    category: "Admissions",
    generatedBy: "Rajesh Sharma",
    generatedOn: "30 May 2025, 03:30 PM",
    format: "Excel"
  },
  {
    id: "REP-05",
    name: "Course Performance Report",
    category: "Academics",
    generatedBy: "Rajesh Sharma",
    generatedOn: "29 May 2025, 04:10 PM",
    format: "PDF"
  },
  {
    id: "REP-06",
    name: "Lead Generation Statistics",
    category: "Admissions",
    generatedBy: "Rajesh Sharma",
    generatedOn: "29 May 2025, 11:30 AM",
    format: "Excel"
  },
  {
    id: "REP-07",
    name: "Outstanding Fees Aging Analysis",
    category: "Finance",
    generatedBy: "Rajesh Sharma",
    generatedOn: "28 May 2025, 05:20 PM",
    format: "PDF"
  },
  {
    id: "REP-08",
    name: "Staff Performance & Attendance",
    category: "Academics",
    generatedBy: "Rajesh Sharma",
    generatedOn: "28 May 2025, 02:15 PM",
    format: "PDF"
  },
  {
    id: "REP-09",
    name: "Batch Wise Progress Summary",
    category: "Academics",
    generatedBy: "Rajesh Sharma",
    generatedOn: "27 May 2025, 10:40 AM",
    format: "Excel"
  },
  {
    id: "REP-10",
    name: "Scholarship Disbursement Log",
    category: "Finance",
    generatedBy: "Rajesh Sharma",
    generatedOn: "26 May 2025, 04:50 PM",
    format: "PDF"
  },
  {
    id: "REP-11",
    name: "Library Books Inventory Report",
    category: "Academics",
    generatedBy: "Rajesh Sharma",
    generatedOn: "25 May 2025, 01:10 PM",
    format: "Excel"
  },
  {
    id: "REP-12",
    name: "Campaign ROI Assessment",
    category: "Admissions",
    generatedBy: "Rajesh Sharma",
    generatedOn: "24 May 2025, 09:30 AM",
    format: "PDF"
  }
];

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");
  const [recentReports, setRecentReports] = useState<RecentReportItem[]>(initialRecentReports);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Scheduled Reports Toggles State
  const [scheduleDaily, setScheduleDaily] = useState(true);
  const [scheduleWeekly, setScheduleWeekly] = useState(true);
  const [scheduleMonthly, setScheduleMonthly] = useState(true);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];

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
      .channel("realtime-reports-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => {})
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => {})
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  // Pagination Logic
  const pageSize = 10;
  const totalItems = recentReports.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedReports = recentReports.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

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
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Reports</h2>
                <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
                  Generate and analyze reports to make informed decisions.
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 select-none shrink-0 text-[12px] font-bold">
                {/* Date select */}
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-55 transition-colors font-sans"
                >
                  <span>01 May 2025 - 31 May 2025</span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </button>

                {/* Filters Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(o => !o)}
                    className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 transition-colors font-sans"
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
                            className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-50 transition-colors ${selectedFilter === opt ? "text-indigo-600 font-bold" : "text-slate-700"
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

            {/* Metrics cards row */}
            <div className="grid grid-cols-6 gap-2 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Students */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Students</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">1,248</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    8.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Total Admissions */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Admissions</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">312</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    12.4% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 3: Total Fee Collected */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Wallet className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Fee Collected</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹24,85,600</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    18.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 4: Total Expenses */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <BarChart2 className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Expenses</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹6,35,200</span>
                  <span className="text-[12px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    8.6% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 5: Net Income */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Net Income</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹18,50,400</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    25.3% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 6: Outstanding Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Info className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Outstanding Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹19,75,450</span>
                  <span className="text-[9.5px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    4.3% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden select-text text-left">
              {/* Left Column: Recent Reports */}
              <div className="flex-[1.2] flex flex-col bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
                <div className="flex justify-between items-center border-b border-slate-50 pb-2 mb-2 select-none">
                  <span className="text-[13.5px] font-bold text-slate-800">Recent Reports</span>
                  <button onClick={() => alert("Viewing all generated reports...")} className="text-[11px] font-bold text-[#4F46E5] hover:underline">View All Reports &rarr;</button>
                </div>

                <div className="h-[650px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 mt-1 relative select-text">
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-55 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-8.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[185px] pl-3 py-1.5">Report Name</th>
                        <th className="w-[100px] py-1.5">Category</th>
                        <th className="w-[120px] py-1.5">Generated By</th>
                        <th className="w-[145px] py-1.5">Generated On</th>
                        <th className="w-[80px] py-1.5 text-center">Format</th>
                        <th className="w-[70px] py-1.5 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {paginatedReports.map((report) => (
                        <tr key={report.id} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                          <td className="pl-3 py-1 font-bold text-slate-800 truncate pr-1" title={report.name}>{report.name}</td>
                          <td className="py-1">
                            <span className={cn(
                              "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9.5px] font-extrabold border leading-none",
                              report.category === "Finance" && "bg-indigo-50 text-indigo-700 border-indigo-100",
                              report.category === "Student" && "bg-blue-50 text-blue-700 border-blue-100",
                              report.category === "Admissions" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                              report.category === "Academics" && "bg-violet-50 text-violet-750 border-violet-100"
                            )}>
                              {report.category}
                            </span>
                          </td>
                          <td className="py-1 text-slate-655 font-semibold truncate pr-1" title={report.generatedBy}>{report.generatedBy}</td>
                          <td className="py-1 text-slate-500 font-semibold">{report.generatedOn}</td>
                          <td className="py-1 text-center font-bold text-[10px]">
                            <span className={cn(
                              "px-1.5 py-0.5 rounded-sm uppercase shrink-0 font-sans tracking-wide leading-none text-white",
                              report.format === "PDF" ? "bg-rose-500" : "bg-emerald-500"
                            )}>
                              {report.format}
                            </span>
                          </td>
                          <td className="py-1 text-center relative select-none">
                            <div className="flex items-center justify-center">
                              <button
                                type="button"
                                onClick={() => setActiveDropdownId(activeDropdownId === report.id ? null : report.id)}
                                className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-indigo-650 hover:border-indigo-100 transition-all cursor-pointer shadow-3xs"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {activeDropdownId === report.id && (
                              <>
                                <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                                <div className="absolute right-2 mt-1 w-28 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans animate-in fade-in slide-in-from-top-1 duration-100">
                                  <button
                                    onClick={() => {
                                      alert(`Viewing ${report.name}`);
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>View</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      alert(`Downloading ${report.name}...`);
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
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Row */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none text-[12px] shrink-0 font-sans mt-3">
                  <span className="text-slate-400 font-bold">
                    Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} reports
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-55 transition-colors font-bold disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      {Array.from({ length: totalPages }).map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentPage(index + 1)}
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all border border-slate-100",
                            currentPage === index + 1
                              ? "bg-[#4F46E5] text-white font-extrabold shadow-sm shadow-indigo-600/10"
                              : "text-slate-500 bg-white hover:bg-slate-50"
                          )}
                        >
                          {index + 1}
                        </button>
                      ))}
                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-55 transition-colors font-bold disabled:opacity-40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Branchwise Profit & Loss */}
              <div className="flex-[1.1] flex flex-col bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
                <div className="flex justify-between items-center border-b border-slate-50 pb-2 mb-2 select-none">
                  <span className="text-[13.5px] font-bold text-slate-800">Branchwise Profit & Loss</span>
                  <span className="text-[11px] font-semibold text-slate-400">Active Branches: 5</span>
                </div>

                <div className="h-[650px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 mt-1 relative select-text">
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-55 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-8.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[120px] pl-3 py-1.5">Branch</th>
                        <th className="w-[100px] py-1.5 text-right">Revenue</th>
                        <th className="w-[100px] py-1.5 text-right">Expenses</th>
                        <th className="w-[100px] py-1.5 text-right">Net Profit</th>
                        <th className="w-[80px] py-1.5 text-center">Margin</th>
                        <th className="w-[110px] pr-3 py-1.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {branchProfitLossData.map((item, index) => (
                        <tr key={index} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                          <td className="pl-3 py-1 font-bold text-slate-800 truncate pr-1" title={item.branch}>
                            {item.branch}
                          </td>
                          <td className="py-1 text-right font-semibold text-slate-655 font-sans">
                            ₹{item.revenue.toLocaleString()}
                          </td>
                          <td className="py-1 text-right font-semibold text-slate-500 font-sans">
                            ₹{item.expenses.toLocaleString()}
                          </td>
                          <td className={cn(
                            "py-1 text-right font-extrabold font-sans",
                            item.netProfit >= 0 ? "text-emerald-600" : "text-red-500"
                          )}>
                            ₹{item.netProfit.toLocaleString()}
                          </td>
                          <td className={cn(
                            "py-1 text-center font-bold font-sans",
                            item.margin >= 0 ? "text-emerald-600" : "text-red-500"
                          )}>
                            {item.margin}%
                          </td>
                          <td className="py-1 pr-3 text-center">
                            <span className={cn(
                              "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9.5px] font-extrabold border leading-none",
                              item.status === "Highly Profitable" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                              item.status === "Profitable" && "bg-green-50 text-green-700 border-green-100",
                              item.status === "Loss-making" && "bg-rose-50 text-rose-700 border-rose-100"
                            )}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {/* Total Summary Row */}
                      <tr className="h-[55px] bg-slate-50/60 font-bold border-t-2 border-slate-200 align-middle text-[12px]">
                        <td className="pl-3 py-1 font-black text-slate-900">Total</td>
                        <td className="py-1 text-right font-black text-slate-900 font-sans">₹24,85,600</td>
                        <td className="py-1 text-right font-black text-slate-900 font-sans">₹6,35,200</td>
                        <td className="py-1 text-right font-black text-emerald-600 font-sans">₹18,50,400</td>
                        <td className="py-1 text-center font-black text-emerald-600 font-sans">74.4%</td>
                        <td className="py-1 pr-3 text-center">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[9.5px] font-black border leading-none bg-indigo-50 text-indigo-700 border-indigo-100">
                            Profitable
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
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
