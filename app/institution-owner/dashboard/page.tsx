"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import KPICard from "@/components/dashboard/KPICard";
import AreaChart, { RevenuePoint } from "@/components/charts/AreaChart";
import DonutChart from "@/components/charts/DonutChart";
import FunnelChart, { FunnelStage } from "@/components/charts/FunnelChart";
import BranchPerformance, { BranchPerfItem } from "@/components/dashboard/BranchPerformance";
import TopCourses, { CoursePerfItem } from "@/components/dashboard/TopCourses";

import { Users, Settings, PieChart, Megaphone, Loader2 } from "lucide-react";
import { formatINR } from "@/lib/utils/formatCurrency";
import { supabase } from "@/lib/supabase";

export default function Page() {
  const [students, setStudents] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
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
        admissionsRes,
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
      if (admissionsRes.data) setAdmissions(admissionsRes.data);
      if (feeRes.data) setTransactions(feeRes.data);
      if (usersRes.data) setUsers(usersRes.data);
      if (branchesRes.data) setBranches(branchesRes.data);
      if (coursesRes.data) setCourses(coursesRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data from Supabase:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Realtime subscriptions for live updates
    const channel = supabase
      .channel("institution-owner-dashboard-realtime")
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

  // Helper string matcher
  const matchFuzzy = (val1?: string, val2?: string) => {
    if (!val1 || !val2) return false;
    const n1 = val1.toLowerCase().trim();
    const n2 = val2.toLowerCase().trim();
    return n1 === n2 || n1.includes(n2) || n2.includes(n1);
  };

  // 1. KPI Data Computations from live database
  const totalStudentsCount = students.length;
  const totalAdmissionsCount = admissions.length;
  const totalRevenueVal = transactions
    .filter((t: any) => {
      const s = (t.status || "").toLowerCase();
      return s === "collected" || s === "paid" || s === "completed" || s === "received" || (!s && t.amount);
    })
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

  // 2. Admission Funnel Computations from live database
  const totalLeads = leads.length;
  const contactedLeads = leads.filter((l: any) => ["contacted", "in progress"].includes((l.status || "").toLowerCase())).length;
  const interestedLeads = leads.filter((l: any) => (l.status || "").toLowerCase() === "interested").length;
  const totalApps = admissions.length;
  const totalAdm = admissions.filter((a: any) => ["confirmed", "admitted", "approved"].includes((a.status || "").toLowerCase())).length;

  const computedFunnelData: FunnelStage[] = [
    { stage: "Total Leads", count: totalLeads, percent: totalLeads > 0 ? 100 : 0, color: "bg-indigo-600" },
    { stage: "Contacted Leads", count: contactedLeads, percent: totalLeads > 0 ? Math.round((contactedLeads / totalLeads) * 100) : 0, color: "bg-indigo-500" },
    { stage: "Interested Leads", count: interestedLeads, percent: totalLeads > 0 ? Math.round((interestedLeads / totalLeads) * 100) : 0, color: "bg-blue-500" },
    { stage: "Applications", count: totalApps, percent: totalLeads > 0 ? Math.round((totalApps / totalLeads) * 100) : 0, color: "bg-amber-500" },
    { stage: "Admissions", count: totalAdm, percent: totalLeads > 0 ? Math.round((totalAdm / totalLeads) * 100) : 0, color: "bg-emerald-500" }
  ];

  // 3. Revenue Trend Computations from live database
  const getRevenueTrend = (): RevenuePoint[] => {
    if (transactions.length === 0) return [];

    const monthlyTotals: { [key: string]: number } = {};

    transactions.forEach((t: any) => {
      const dateStr = t.payment_date || t.created_at || t.date;
      if (dateStr) {
        try {
          const d = new Date(dateStr);
          const monthKey = d.toLocaleDateString("en-US", { month: "short" });
          monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + Number(t.amount || t.amount_paid || 0);
        } catch (e) {}
      }
    });

    const keys = Object.keys(monthlyTotals);
    if (keys.length === 0) return [];

    return keys.map(key => ({ month: key, revenue: monthlyTotals[key] }));
  };

  const computedRevenueData = getRevenueTrend();

  // 4. Branch Performance Computations from live database
  const computedBranchPerformance: BranchPerfItem[] = branches.map((b: any) => {
    const bName = b.name || b.institute_name || `Branch #${b.id}`;
    const bAdmissions = admissions.filter((a: any) => matchFuzzy(a.branch || a.institute_name, bName)).length;
    const bRevenue = transactions
      .filter((t: any) => matchFuzzy(t.branch || t.institute_name, bName))
      .reduce((sum: number, t: any) => sum + Number(t.amount || t.amount_paid || 0), 0);

    const maxAdmissions = Math.max(1, ...branches.map((br: any) => admissions.filter((a: any) => matchFuzzy(a.branch || a.institute_name, br.name || br.institute_name)).length));
    const progressPct = maxAdmissions > 0 ? Math.round((bAdmissions / maxAdmissions) * 100) : 0;

    return {
      id: b.id,
      name: bName,
      admissions: bAdmissions,
      revenue: bRevenue,
      progress: progressPct
    };
  });

  // 5. Fee Collection (Donut Chart) Computations from live database
  const feeCollected = totalRevenueVal;
  const feePending = transactions.filter((t: any) => (t.status || "").toLowerCase() === "pending").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const feeOverdue = transactions.filter((t: any) => (t.status || "").toLowerCase() === "overdue").reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
  const totalFees = feeCollected + feePending + feeOverdue;
  const collectedPct = totalFees > 0 ? Math.round((feeCollected / totalFees) * 100) : 0;

  const computedFeeCollectionData = [
    { name: "Collected Amount", value: feeCollected, color: "#10B981" },
    { name: "Pending Amount", value: feePending, color: "#3B82F6" },
    { name: "Overdue Amount", value: feeOverdue, color: "#F59E0B" }
  ];

  // 6. Top Performing Courses Computations from live database
  const computedTopCourses: CoursePerfItem[] = courses.map((c: any) => {
    const cName = c.course_name || c.name || `Course #${c.id}`;
    const cStudents = students.filter((s: any) => matchFuzzy(s.course || s.course_name, cName)).length;

    return {
      id: String(c.id),
      name: cName,
      enrollments: cStudents
    };
  }).sort((a: any, b: any) => b.enrollments - a.enrollments).slice(0, 5);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white rounded-2xl p-8 min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="ml-3 text-slate-600 font-semibold font-sans">Loading Realtime Dashboard...</span>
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
        <FunnelChart data={computedFunnelData} />
        <AreaChart data={computedRevenueData} />
        <BranchPerformance data={computedBranchPerformance} />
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
        <TopCourses data={computedTopCourses} />
        
        {/* Quick Actions Panel */}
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
