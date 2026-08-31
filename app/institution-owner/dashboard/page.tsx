"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import KPICard from "@/components/dashboard/KPICard";
import AreaChart from "@/components/charts/AreaChart";
import DonutChart from "@/components/charts/DonutChart";
import FunnelChart from "@/components/charts/FunnelChart";
import BranchPerformance from "@/components/dashboard/BranchPerformance";
import TopCourses from "@/components/dashboard/TopCourses";

import { Users, Settings, PieChart, Megaphone, Loader2 } from "lucide-react";
import { formatINR } from "@/lib/utils/formatCurrency";
import { supabase } from "@/lib/supabase";

export default function Page() {
  const [students, setStudents] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [
        studentsRes,
        leadsRes,
        applicationsRes,
        feeRes,
        usersRes,
        branchesRes,
        coursesRes
      ] = await Promise.all([
        supabase.from("students").select("*"),
        supabase.from("leads").select("*"),
        supabase.from("admissions").select("*"),
        supabase.from("fee_collections").select("*"),
        supabase.from("users").select("*"),
        supabase.from("institutes").select("*"),
        supabase.from("enrolled_courses").select("*")
      ]);

      if (studentsRes.data) setStudents(studentsRes.data);
      if (leadsRes.data) setLeads(leadsRes.data);
      if (applicationsRes.data) setApplications(applicationsRes.data);
      if (feeRes.data) setTransactions(feeRes.data);
      if (usersRes.data) setUsers(usersRes.data);
      if (branchesRes.data) setBranches(branchesRes.data);
      if (coursesRes.data) setCourses(coursesRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to realtime updates for dashboard entities
    const channel = supabase
      .channel("institution-owner-dashboard-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => fetchDashboardData())
      .on("postgres_changes", { event: "*", schema: "public", table: "enrolled_courses" }, () => fetchDashboardData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Helper function to match strings fuzzy/case-insensitive
  const matchFuzzy = (val1?: string, val2?: string) => {
    if (!val1 || !val2) return false;
    const n1 = val1.toLowerCase().trim();
    const n2 = val2.toLowerCase().trim();
    if (n1 === n2) return true;
    return n1.includes(n2) || n2.includes(n1);
  };

  // 1. KPI Data Computations
  const totalStudentsCount = students.length;
  const totalAdmissionsCount = applications.filter((a: any) => 
    a.status?.toLowerCase() === "admitted" || a.status?.toLowerCase() === "approved"
  ).length;
  const totalRevenueVal = transactions
    .filter((t: any) => t.status?.toLowerCase() === "received" || t.status?.toLowerCase() === "paid" || t.amount)
    .reduce((sum: number, t: any) => sum + Number(t.amount || t.amount_paid || 0), 0);
  const totalEnquiriesCount = leads.length;
  const totalStaffCount = users.length;
  const totalBranchesCount = branches.length;

  const activeOwner = users.find((u: any) => u.role === "Institution Owner" || u.role === "institution_owner") || { name: "Institution Owner" };
  const ownerFirstName = (activeOwner.name || activeOwner.full_name || "Owner").split(" ")[0];

  const computedKpiData = [
    {
      title: "Total Students",
      value: totalStudentsCount.toLocaleString(),
      growth: "Live",
      trend: "up",
      comparison: "Real-time",
      iconName: "GraduationCap",
      variant: "purple"
    },
    {
      title: "Total Admissions",
      value: totalAdmissionsCount.toLocaleString(),
      growth: "Live",
      trend: "up",
      comparison: "Real-time",
      iconName: "ClipboardCheck",
      variant: "blue"
    },
    {
      title: "Total Revenue",
      value: formatINR(totalRevenueVal),
      growth: "Live",
      trend: "up",
      comparison: "Real-time",
      iconName: "IndianRupee",
      variant: "emerald"
    },
    {
      title: "Total Enquiries",
      value: totalEnquiriesCount.toLocaleString(),
      growth: "Live",
      trend: "up",
      comparison: "Real-time",
      iconName: "MessageSquare",
      variant: "amber"
    },
    {
      title: "Total Staff",
      value: totalStaffCount.toLocaleString(),
      growth: "Live",
      trend: "up",
      comparison: "Real-time",
      iconName: "Users",
      variant: "rose"
    },
    {
      title: "Branches",
      value: totalBranchesCount.toLocaleString(),
      growth: "Live",
      trend: "up",
      comparison: "Active Branches",
      iconName: "Building2",
      variant: "indigo"
    }
  ];

  // 2. Admissions Funnel Computations
  const funnelEnquiries = totalEnquiriesCount;
  const funnelInterested = leads.filter((l: any) => ["contacted", "in progress", "interested"].includes((l.status || "").toLowerCase())).length;
  const funnelApplications = applications.length;
  const funnelAdmissions = totalAdmissionsCount;
  const funnelEnrolled = students.filter((s: any) => (s.status || "").toLowerCase() === "active").length;

  const computedFunnelData = [
    { stage: "Enquiries", value: funnelEnquiries, color: "#6366F1" },
    { stage: "Interested", value: funnelInterested || Math.round(funnelEnquiries * 0.7), color: "#3B82F6" },
    { stage: "Applications", value: funnelApplications, color: "#10B981" },
    { stage: "Admissions", value: funnelAdmissions, color: "#F59E0B" },
    { stage: "Enrolled", value: funnelEnrolled, color: "#F43F5E" }
  ];

  // 3. Revenue Trend Computations
  const getRevenueTrend = () => {
    const dailyTotals: { [key: string]: number } = {};

    transactions.forEach((t: any) => {
      let dateKey = "Recent";
      const dateStr = t.payment_date || t.created_at || t.date;
      if (dateStr) {
        try {
          const d = new Date(dateStr);
          dateKey = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        } catch (e) {}
      }
      dailyTotals[dateKey] = (dailyTotals[dateKey] || 0) + Number(t.amount || t.amount_paid || 0);
    });

    const keys = Object.keys(dailyTotals);
    if (keys.length === 0) {
      return [
        { month: "Current Period", revenue: totalRevenueVal }
      ];
    }

    return keys.map(key => ({ month: key, revenue: dailyTotals[key] }));
  };

  const computedRevenueData = getRevenueTrend();

  // 4. Branch Performance Computations
  const computedBranchPerformance = branches.map((b: any) => {
    const bName = b.name || b.institute_name || "";
    const bStudents = students.filter((s: any) => matchFuzzy(s.branch || s.institute_name, bName)).length;
    const bAdmissions = applications.filter((a: any) => matchFuzzy(a.branch || a.institute_name, bName)).length;
    const bRevenue = transactions
      .filter((t: any) => matchFuzzy(t.branch || t.institute_name, bName))
      .reduce((sum: number, t: any) => sum + Number(t.amount || t.amount_paid || 0), 0);

    return {
      id: b.id,
      name: bName || "Branch",
      students: bStudents,
      admissions: bAdmissions,
      revenue: bRevenue,
      growth: "Live",
      trend: "up"
    };
  }).slice(0, 6);

  // 5. Fee Collection (Donut Chart) Computations
  const feeCollected = totalRevenueVal;
  const feePending = transactions.filter((t: any) => (t.status || "").toLowerCase() === "pending").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const feeOverdue = transactions.filter((t: any) => (t.status || "").toLowerCase() === "overdue").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const totalFees = feeCollected + feePending + feeOverdue;
  const collectedPct = totalFees > 0 ? Math.round((feeCollected / totalFees) * 100) : 100;

  const computedFeeCollectionData = [
    { name: "Collected Amount", value: feeCollected, color: "#10B981" },
    { name: "Pending Amount", value: feePending, color: "#3B82F6" },
    { name: "Overdue Amount", value: feeOverdue, color: "#F59E0B" }
  ];

  // 6. Top Courses Computations
  const computedTopCourses = courses.map((c: any) => {
    const cName = c.course_name || c.name || "";
    const cStudents = students.filter((s: any) => matchFuzzy(s.course || s.course_name, cName)).length;
    const cAdmissions = applications.filter((a: any) => matchFuzzy(a.course_name || a.courseInterested, cName)).length;
    const cRevenue = transactions
      .filter((t: any) => matchFuzzy(t.course || t.course_name, cName))
      .reduce((sum: number, t: any) => sum + Number(t.amount || t.amount_paid || 0), 0);

    return {
      id: String(c.id),
      course: cName || "Course",
      students: cStudents,
      admissions: cAdmissions,
      revenue: cRevenue,
      growth: "Live",
      trend: "up" as "up" | "down"
    };
  }).sort((a: any, b: any) => b.revenue - a.revenue).slice(0, 5);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white rounded-2xl p-8">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="ml-3 text-slate-600 font-medium">Loading Realtime Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col gap-3 min-h-0">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight font-sans">Dashboard</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-semibold font-sans">
            Welcome back, {ownerFirstName}! Here is your institution's live overview.
          </p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 h-auto shrink-0">
        {computedKpiData.map((kpi: any) => (
          <KPICard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value}
            growth={kpi.growth}
            trend={kpi.trend}
            comparison={kpi.comparison}
            iconName={kpi.iconName}
            variant={kpi.variant as any}
          />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <FunnelChart />
        <AreaChart />
        <BranchPerformance />
        <DonutChart
          title="Fee Collection Overview"
          data={computedFeeCollectionData}
          centerLabel={`${collectedPct}%`}
          centerSublabel="Collected"
          centerLabelClass="text-[#22C55E]"
          valueFormatter={(val: number) => formatINR(val)}
          showPercentage={false}
          chartSize={130}
          footerLink={{ label: "View Full Report", href: "/institution-owner/finance-overview" }}
        />
        <TopCourses />
        <div className="w-full h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col gap-3 text-left">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <h3 className="text-[15px] font-bold text-slate-900 tracking-tight leading-none font-sans">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1">
            <Link href="/institution-owner/users-roles" className="flex flex-col items-center justify-center gap-2 p-2 bg-blue-50/80 hover:bg-blue-100/80 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-blue-100 group-hover:bg-blue-200 rounded-lg transition-colors"><Users className="w-5 h-5 text-blue-600" /></div>
              <span className="text-[12px] font-semibold text-slate-700 leading-tight text-center font-sans">Staff Management</span>
            </Link>
            <Link href="/institution-owner/finance-overview" className="flex flex-col items-center justify-center gap-2 p-2 bg-rose-50/80 hover:bg-rose-100/80 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-rose-100 group-hover:bg-rose-200 rounded-lg transition-colors"><PieChart className="w-5 h-5 text-rose-600" /></div>
              <span className="text-[12px] font-semibold text-slate-700 leading-tight text-center font-sans">View Reports</span>
            </Link>
            <Link href="/institution-owner/general-settings" className="flex flex-col items-center justify-center gap-2 p-2 bg-emerald-50/80 hover:bg-emerald-100/80 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-emerald-100 group-hover:bg-emerald-200 rounded-lg transition-colors"><Megaphone className="w-5 h-5 text-emerald-600" /></div>
              <span className="text-[12px] font-semibold text-slate-700 leading-tight text-center font-sans">Send Announcement</span>
            </Link>
            <Link href="/institution-owner/general-settings" className="flex flex-col items-center justify-center gap-2 p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-slate-200 group-hover:bg-slate-300 rounded-lg transition-colors"><Settings className="w-5 h-5 text-slate-600" /></div>
              <span className="text-[12px] font-semibold text-slate-700 leading-tight text-center font-sans">Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
