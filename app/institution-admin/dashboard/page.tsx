"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Download,
  ChevronDown,
  ChevronRight,
  MessageSquarePlus,
  UserPlus,
  Layers,
  Wallet,
  Send,
  FileDown,
  UserCheck,
  CreditCard,
  MessageSquare,
  Clock,
  PhoneCall,
  PhoneOff,
  FileSpreadsheet,
  Mail,
  FolderLock,
  Users,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ClipboardCheck,
  FileText,
  RefreshCw
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEnquiries: 0,
    totalApplications: 0,
    totalAdmissions: 0,
    totalRevenue: 0,
    outstandingFees: 0,
  });

  const [courseData, setCourseData] = useState<any[]>([]);
  const [feeOverview, setFeeOverview] = useState({
    collected: 0,
    pending: 0,
    overdue: 0,
    percentage: 0
  });

  const [recentEnquiries, setRecentEnquiries] = useState<any[]>([]);
  const [recentAdmissions, setRecentAdmissions] = useState<any[]>([]);
  const [weeklyTrend, setWeeklyTrend] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // 1. Fetch Students count
      const { count: studentCount } = await supabase
        .from("students")
        .select("*", { count: "exact", head: true });

      // 2. Fetch Leads (Enquiries & Applications)
      const { data: leadsData } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      // 3. Fetch Admissions
      const { data: admissionsData } = await supabase
        .from("admissions")
        .select("*")
        .order("created_at", { ascending: false });

      // 4. Fetch Fee Collections
      const { data: feeData } = await supabase
        .from("fee_collections")
        .select("*");

      let collectedSum = 0;
      let pendingSum = 0;
      let overdueSum = 0;

      if (feeData) {
        feeData.forEach((f: any) => {
          const amt = Number(f.amount || 0);
          if (f.status === "Collected" || f.status === "Paid" || f.status === "Completed") {
            collectedSum += amt;
          } else if (f.status === "Overdue") {
            overdueSum += amt;
          } else {
            pendingSum += amt;
          }
        });
      }

      const totalFees = collectedSum + pendingSum + overdueSum;
      const feePct = totalFees > 0 ? Math.round((collectedSum / totalFees) * 100) : 0;

      setFeeOverview({
        collected: collectedSum,
        pending: pendingSum,
        overdue: overdueSum,
        percentage: feePct
      });

      const totalEnquiriesCount = leadsData ? leadsData.length : 0;
      const totalApplicationsCount = leadsData
        ? leadsData.filter((l: any) => l.status === "Applied" || l.status === "In Progress" || l.status === "Converted").length
        : 0;
      const totalAdmissionsCount = admissionsData ? admissionsData.length : 0;

      setStats({
        totalStudents: studentCount || 0,
        totalEnquiries: totalEnquiriesCount,
        totalApplications: totalApplicationsCount,
        totalAdmissions: totalAdmissionsCount,
        totalRevenue: collectedSum,
        outstandingFees: pendingSum + overdueSum
      });

      // Course Distribution calculation
      if (admissionsData && admissionsData.length > 0) {
        const courseCounts: Record<string, number> = {};
        admissionsData.forEach((adm: any) => {
          const c = adm.course_name || adm.course || "General";
          courseCounts[c] = (courseCounts[c] || 0) + 1;
        });

        const colors = ["#6366F1", "#D946EF", "#3B82F6", "#F59E0B", "#06B6D4", "#64748B"];
        const totalAdm = admissionsData.length;
        const slices = Object.entries(courseCounts).map(([name, count], idx) => ({
          name,
          value: count,
          percentage: `${((count / totalAdm) * 100).toFixed(1)}%`,
          color: colors[idx % colors.length]
        }));
        setCourseData(slices);
      } else {
        setCourseData([
          { name: "Full Stack Dev", value: 0, percentage: "0%", color: "#6366F1" },
          { name: "Data Science", value: 0, percentage: "0%", color: "#D946EF" }
        ]);
      }

      // Format Recent Enquiries (from leads table)
      if (leadsData) {
        const formattedEnquiries = leadsData.slice(0, 5).map((item: any) => ({
          name: item.name || item.full_name || "Applicant",
          avatar: (item.name || "A").charAt(0).toUpperCase(),
          course: item.course || item.program || "Course N/A",
          source: item.source || "Direct",
          date: item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "Today",
          status: item.status || "New"
        }));
        setRecentEnquiries(formattedEnquiries);
      }

      // Format Recent Admissions
      if (admissionsData) {
        setRecentAdmissions(admissionsData.slice(0, 5));
      }

      // Construct dynamic 7-day trend chart
      const days = 7;
      const chartArr = [];
      const now = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dateStr = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
        const dayLeads = leadsData ? leadsData.filter((l: any) => {
          if (!l.created_at) return false;
          return new Date(l.created_at).toDateString() === d.toDateString();
        }).length : 0;

        const dayAdmissions = admissionsData ? admissionsData.filter((a: any) => {
          if (!a.created_at) return false;
          return new Date(a.created_at).toDateString() === d.toDateString();
        }).length : 0;

        chartArr.push({
          date: dateStr,
          Enquiries: dayLeads,
          Applications: Math.round(dayLeads * 0.5),
          Admissions: dayAdmissions
        });
      }
      setWeeklyTrend(chartArr);

    } catch (error) {
      console.warn("Failed to fetch dashboard data from Supabase:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to realtime database changes for leads, admissions, fee_collections, students
    const channel = supabase
      .channel("inst-admin-dashboard-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public" },
        () => {
          fetchDashboardData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const statsRibbon = [
    {
      label: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      trend: "Real-time",
      isUp: true,
      trendSub: "active cohort",
      icon: Users,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      hoverClass: "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/40"
    },
    {
      label: "Total Enquiries",
      value: stats.totalEnquiries.toLocaleString(),
      trend: "Real-time",
      isUp: true,
      trendSub: "all leads",
      icon: MessageSquare,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      hoverClass: "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-100/40"
    },
    {
      label: "Applications",
      value: stats.totalApplications.toLocaleString(),
      trend: "Real-time",
      isUp: true,
      trendSub: "in funnel",
      icon: FileText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      hoverClass: "hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/40"
    },
    {
      label: "Admissions",
      value: stats.totalAdmissions.toLocaleString(),
      trend: "Real-time",
      isUp: true,
      trendSub: "enrolled",
      icon: ClipboardCheck,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      hoverClass: "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-100/40"
    },
    {
      label: "Total Revenue",
      value: `₹ ${stats.totalRevenue.toLocaleString()}`,
      trend: "Real-time",
      isUp: true,
      trendSub: "fee collected",
      icon: DollarSign,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      hoverClass: "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-100/40"
    },
    {
      label: "Outstanding Fees",
      value: `₹ ${stats.outstandingFees.toLocaleString()}`,
      trend: "Real-time",
      isUp: false,
      trendSub: "pending balance",
      icon: Wallet,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      hoverClass: "hover:border-rose-300 hover:shadow-lg hover:shadow-rose-100/40"
    }
  ];

  return (
    <div className="space-y-4 text-slate-800 font-inter text-xs">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-3.5 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="font-sora font-extrabold text-xl text-slate-900 tracking-tight">
            Institution Control Center
          </h1>
          <p className="text-slate-500 font-medium text-xs mt-0.5">
            Real-time analytics and overview across all departments & branches.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchDashboardData()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors border border-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync Data</span>
          </button>
          <Link
            href="/institution-admin/reports-analytics"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Analytics</span>
          </Link>
        </div>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {statsRibbon.map((stat, index) => {
          const IconComp = stat.icon;
          return (
            <div
              key={index}
              className={`bg-white border border-slate-200/80 rounded-xl p-3 transition-all duration-300 shadow-sm flex flex-col gap-1.5 ${stat.hoverClass}`}
            >
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block truncate">
                {stat.label}
              </span>

              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${stat.iconBg} ${stat.iconColor} shadow-sm flex-shrink-0`}>
                  <IconComp className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-base md:text-lg font-extrabold text-slate-800 tracking-tight leading-none truncate">
                  {stat.value}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                <span className={`flex items-center gap-0.5 text-[9px] font-bold px-1 py-0.5 rounded-md ${stat.isUp ? "text-emerald-700 bg-emerald-50 border border-emerald-100" : "text-rose-700 bg-rose-50 border border-rose-100"}`}>
                  <TrendingUp className="w-2.5 h-2.5" />
                  {stat.trend}
                </span>
                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block truncate">
                  {stat.trendSub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Highlights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Course Distribution */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-sm flex flex-col gap-2 h-[270px]">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Admissions by Course</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Program distribution</p>
          </div>

          <div className="flex items-center justify-center gap-4 flex-1">
            <div className="relative w-28 h-28 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={courseData} cx="50%" cy="50%" innerRadius={34} outerRadius={48} paddingAngle={2} dataKey="value">
                    {courseData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none pointer-events-none">
                <span className="text-base font-black text-slate-800">{stats.totalAdmissions}</span>
                <span className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Total</span>
              </div>
            </div>

            <div className="flex-1 space-y-1 max-w-[190px]">
              {courseData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-[10px] font-semibold">
                  <div className="flex items-center gap-1 truncate">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span className="text-slate-600 truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-500 font-bold ml-1">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fee Collection Overview */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-sm flex flex-col gap-2 h-[270px]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Fee Collection Overview</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Financial recovery status</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 flex-1">
            <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 84 84">
                <circle cx="42" cy="42" r={34} className="stroke-slate-100 fill-none" strokeWidth={7} />
                <circle cx="42" cy="42" r={34} className="stroke-indigo-600 fill-none transition-all duration-1000 ease-out" strokeWidth={7} strokeDasharray={213} strokeDashoffset={213 - (feeOverview.percentage / 100) * 213} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-base font-extrabold text-slate-800">{feeOverview.percentage}%</span>
                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Collected</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 max-w-[190px]">
              <div>
                <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span className="text-[9px] font-bold text-slate-400 uppercase">Collected</span></div>
                <p className="text-xs font-extrabold text-slate-800 pl-2.5">₹ {feeOverview.collected.toLocaleString()}</p>
              </div>
              <div>
                <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span><span className="text-[9px] font-bold text-slate-400 uppercase">Pending</span></div>
                <p className="text-xs font-extrabold text-slate-800 pl-2.5">₹ {feeOverview.pending.toLocaleString()}</p>
              </div>
              <div>
                <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span><span className="text-[9px] font-bold text-slate-400 uppercase">Overdue</span></div>
                <p className="text-xs font-extrabold text-slate-800 pl-2.5">₹ {feeOverview.overdue.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enquiries & Admissions Chart */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-sm flex flex-col gap-2 h-[270px]">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Weekly Funnel Trend</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Enquiries vs Applications vs Admissions</p>
          </div>

          <div className="flex-1 w-full text-xs font-medium text-slate-500 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontWeight: 600, fontSize: 9 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontWeight: 600, fontSize: 9 }} />
                <Tooltip />
                <Legend verticalAlign="top" height={20} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: "10px", fontWeight: 700 }} />
                <Line type="monotone" dataKey="Enquiries" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Applications" stroke="#3B82F6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Admissions" stroke="#10B981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Enquiries & Recent Admissions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Enquiries */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Enquiries (Realtime)</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Latest leads registered</p>
            </div>
            <Link href="/institution-admin/leads" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[9px]">
                  <th className="py-1.5">Name</th>
                  <th className="py-1.5">Course</th>
                  <th className="py-1.5">Source</th>
                  <th className="py-1.5">Date</th>
                  <th className="py-1.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-400">No recent enquiries found in database.</td>
                  </tr>
                ) : (
                  recentEnquiries.map((enq, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2 font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px]">
                          {enq.avatar}
                        </div>
                        <span>{enq.name}</span>
                      </td>
                      <td className="py-2 text-slate-600">{enq.course}</td>
                      <td className="py-2 text-slate-400">{enq.source}</td>
                      <td className="py-2 text-slate-400">{enq.date}</td>
                      <td className="py-2 text-right">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[9px]">
                          {enq.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Admissions */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Admissions</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Newly enrolled students</p>
            </div>
            <Link href="/institution-admin/admissions" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[9px]">
                  <th className="py-1.5">Student</th>
                  <th className="py-1.5">Admission No</th>
                  <th className="py-1.5">Course</th>
                  <th className="py-1.5 text-right">Batch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAdmissions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-400">No admissions registered yet.</td>
                  </tr>
                ) : (
                  recentAdmissions.map((adm, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2 font-bold text-slate-800">{adm.student_name || adm.name || "Student"}</td>
                      <td className="py-2 text-slate-500 font-mono">{adm.adm_no || adm.id}</td>
                      <td className="py-2 text-slate-600">{adm.course_name || adm.course || "General"}</td>
                      <td className="py-2 text-right text-emerald-600 font-bold">{adm.batch || "Morning"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}