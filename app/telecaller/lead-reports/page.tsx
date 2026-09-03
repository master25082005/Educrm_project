"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Download,
  TrendingUp,
  CheckCircle,
  Users,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { getMyLeads } from "@/app/telecaller/actions";

// Inlined CSV Exporter utility
const exportToCSV = (title: string, columns: { header: string; accessor: string }[], data: any[]) => {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += columns.map(c => `"${c.header}"`).join(",") + "\n";
  data.forEach(row => {
    csvContent += columns.map(c => `"${row[c.accessor] || ""}"`).join(",") + "\n";
  });
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${title.toLowerCase().replace(/\s+/g, "_")}_export.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function LeadReportsPage() {
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);

  const [stats, setStats] = useState({
    totalLeads: 0,
    activeFunnel: 0,
    conversionRate: "0%",
    lostLeads: 0
  });

  const [funnelData, setFunnelData] = useState([
    { stage: "Admissions Inquiry", val: "0%" },
    { stage: "Counselling Check", val: "0%" },
    { stage: "Course Registration", val: "0%" },
    { stage: "Enrollment Complete", val: "0%" },
  ]);

  const [registrationTrend, setRegistrationTrend] = useState([
    { label: "Mon", val: 0 },
    { label: "Tue", val: 0 },
    { label: "Wed", val: 0 },
    { label: "Thu", val: 0 },
    { label: "Fri", val: 0 },
  ]);

  const [coursePerformance, setCoursePerformance] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const fetchReportsData = async () => {
    try {
      setError(null);
      const res = await getMyLeads();
      if (!res.success) throw new Error(res.error || "Failed to load assigned leads.");

      const leads = res.leads || [];

      const totalCount = leads.length;
      let newCount = 0;
      let contactedCount = 0;
      let qualifiedCount = 0;
      let convertedCount = 0;
      let lostCount = 0;

      // Group performance by course
      const courseMap: { [key: string]: { total: number; newLeads: number; contacted: number; qualified: number; converted: number } } = {};

      // Group registration trend by day of week (Mon-Fri)
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dailyCounts: { [key: string]: number } = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0 };

      leads.forEach((lead: any) => {
        const status = lead.status;
        const course = lead.course || "General Inquiry";
        
        if (status === 'New Leads' || status === 'New') newCount++;
        else if (status === 'Contacted' || status === 'Follow up') contactedCount++;
        else if (status === 'Interested') qualifiedCount++;
        else if (status === 'Converted') convertedCount++;
        else if (status === 'Not interested' || status === 'Lost') lostCount++;

        // Course breakdown
        if (!courseMap[course]) {
          courseMap[course] = { total: 0, newLeads: 0, contacted: 0, qualified: 0, converted: 0 };
        }
        courseMap[course].total++;
        if (status === 'New Leads' || status === 'New') courseMap[course].newLeads++;
        else if (status === 'Contacted' || status === 'Follow up') courseMap[course].contacted++;
        else if (status === 'Interested') courseMap[course].qualified++;
        else if (status === 'Converted') courseMap[course].converted++;

        // Registration trends
        if (lead.created_at) {
          const d = new Date(lead.created_at);
          const dayName = daysOfWeek[d.getDay()];
          if (dayName in dailyCounts) {
            dailyCounts[dayName]++;
          }
        }
      });

      const activeFunnelCount = Math.max(0, totalCount - convertedCount - lostCount);
      const rateStr = totalCount > 0 ? `${((convertedCount / totalCount) * 100).toFixed(1)}%` : "0%";

      setStats({
        totalLeads: totalCount,
        activeFunnel: activeFunnelCount,
        conversionRate: rateStr,
        lostLeads: lostCount
      });

      // Funnel percentages
      const contactedPct = totalCount > 0 ? `${Math.round(((contactedCount + qualifiedCount + convertedCount) / totalCount) * 100)}%` : "0%";
      const qualifiedPct = totalCount > 0 ? `${Math.round(((qualifiedCount + convertedCount) / totalCount) * 100)}%` : "0%";

      setFunnelData([
        { stage: "Admissions Inquiry", val: totalCount > 0 ? "100%" : "0%" },
        { stage: "Counselling Check", val: contactedPct },
        { stage: "Course Registration", val: qualifiedPct },
        { stage: "Enrollment Complete", val: rateStr },
      ]);

      setRegistrationTrend([
        { label: "Mon", val: dailyCounts.Mon },
        { label: "Tue", val: dailyCounts.Tue },
        { label: "Wed", val: dailyCounts.Wed },
        { label: "Thu", val: dailyCounts.Thu },
        { label: "Fri", val: dailyCounts.Fri },
      ]);

      const mappedCoursePerf = Object.keys(courseMap).map(courseName => {
        const item = courseMap[courseName];
        const rateVal = item.total > 0 ? `${((item.converted / item.total) * 100).toFixed(1)}%` : "0%";
        return {
          name: courseName,
          total: item.total,
          newLeads: item.newLeads,
          contacted: item.contacted,
          qualified: item.qualified,
          converted: item.converted,
          rate: rateVal,
          rateNum: item.total > 0 ? (item.converted / item.total) * 100 : 0
        };
      });

      mappedCoursePerf.sort((a, b) => b.total - a.total);
      setCoursePerformance(mappedCoursePerf);

      // Dynamically generated lead insights from DB
      const dynamicInsights: any[] = [];
      if (mappedCoursePerf.length > 0) {
        const highestVolCourse = mappedCoursePerf[0];
        dynamicInsights.push({
          title: `Highest Volume: ${highestVolCourse.name}`,
          text: `${highestVolCourse.name} accounts for ${highestVolCourse.total} leads (${totalCount > 0 ? ((highestVolCourse.total / totalCount) * 100).toFixed(1) : 0}% of your portfolio).`
        });

        const bestConvCourse = [...mappedCoursePerf].sort((a, b) => b.rateNum - a.rateNum)[0];
        if (bestConvCourse && bestConvCourse.converted > 0) {
          dynamicInsights.push({
            title: `Top Conversion Rate: ${bestConvCourse.name}`,
            text: `${bestConvCourse.name} leads achieve your highest conversion rate at ${bestConvCourse.rate}.`
          });
        } else {
          dynamicInsights.push({
            title: "Active Portfolio Focus",
            text: `Currently tracking ${totalCount} assigned leads across ${mappedCoursePerf.length} course categories.`
          });
        }
      } else {
        dynamicInsights.push({
          title: "Insufficient Lead Data",
          text: "No lead records assigned to analyze conversion trends."
        });
      }

      setInsights(dynamicInsights);

    } catch (err: any) {
      console.error("Error loading reports data:", err);
      setError(err.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();

    // Subscribe to leads table changes in realtime
    const leadsChannel = supabase
      .channel('lead-reports-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
        fetchReportsData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
    };
  }, []);

  const handleExport = () => {
    const columns = [
      { header: "Course", accessor: "name" },
      { header: "Total Leads", accessor: "total" },
      { header: "New Leads", accessor: "newLeads" },
      { header: "Contacted", accessor: "contacted" },
      { header: "Qualified", accessor: "qualified" },
      { header: "Converted", accessor: "converted" },
      { header: "Conversion Rate", accessor: "rate" },
    ];
    exportToCSV("Lead Reports Course Summary", columns, coursePerformance);
    showToast("Report exported successfully as CSV!");
  };

  const maxVal = Math.max(...registrationTrend.map(r => r.val), 1);

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toast}</span>
        </div>
      )}

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">
        
        {/* ── 1. Page Header ────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/telecaller/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mx-0.5">&gt;</span>
              <span className="text-[10px] font-bold text-[#64748B]">Lead Reports</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Lead Reports
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track, analyze and measure lead performance and conversion.
            </p>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center">
            {error && (
              <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded-lg">
                {error}
              </span>
            )}
            {loading && (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-350 border-t-[#4F46E5]"></div>
            )}
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-xs font-semibold transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* ── 2. KPI Cards Grid ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 flex-shrink-0">
          {[
            { title: "Total Leads", val: stats.totalLeads.toString(), color: "text-indigo-600 bg-indigo-50", icon: Users, hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
            { title: "Active Funnel", val: stats.activeFunnel.toString(), color: "text-sky-600 bg-sky-50", icon: TrendingUp, hoverBorder: "hover:border-sky-500 hover:bg-sky-50/40 hover:shadow-sky-500/10 hover:shadow-lg" },
            { title: "Converted Rate", val: stats.conversionRate, color: "text-emerald-600 bg-emerald-50", icon: CheckCircle, hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
            { title: "Lost / Dropped", val: stats.lostLeads.toString(), color: "text-rose-600 bg-rose-50", icon: XCircle, hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
          ].map((kpi, idx) => (
            <div
              key={idx}
              className={cn(
                "bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group",
                kpi.hoverBorder
              )}
            >
              <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
                <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">{kpi.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── 3. Main Grid Layout (Charts & Course Table) ───────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          
          {/* Left Column (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-4 sm:space-y-6">
            
            {/* Clean Lead Registration Trend Chart */}
            <div className="bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[12px] font-bold text-slate-900 block">Leads Registration Trend</span>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  Peak: {maxVal} Leads
                </span>
              </div>

              {/* Clean Chart Container with Baseline & Axis */}
              <div className="h-40 flex items-end justify-between gap-4 px-2 pt-4 pb-1 relative border-b border-slate-200/90">
                {registrationTrend.map((bar, idx) => {
                  const barHeight = Math.max((bar.val / maxVal) * 100, 6);
                  const isSelected = activeBarIdx === idx;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center flex-1 h-full justify-end cursor-pointer group relative"
                      onMouseEnter={() => setActiveBarIdx(idx)}
                      onMouseLeave={() => setActiveBarIdx(null)}
                      onClick={() => setActiveBarIdx(activeBarIdx === idx ? null : idx)}
                    >
                      {/* Tooltip on hover */}
                      <div
                        className={cn(
                          "absolute -top-7 z-10 px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px] font-bold shadow-md pointer-events-none transition-all duration-200 whitespace-nowrap opacity-0 scale-95",
                          isSelected && "opacity-100 scale-100 -top-8"
                        )}
                      >
                        {bar.val} leads
                      </div>

                      <div className="w-full max-w-[48px] flex items-end justify-center h-full">
                        <div
                          className={cn(
                            "w-full rounded-t-lg transition-all duration-300",
                            isSelected
                              ? "bg-[#613AF5] shadow-md shadow-violet-500/20"
                              : "bg-[#613AF5]/80 group-hover:bg-[#613AF5]"
                          )}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Axis Day Labels */}
              <div className="flex items-center justify-between gap-4 px-2 pt-2 text-[10px] font-bold text-slate-400">
                {registrationTrend.map((bar, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "flex-1 text-center transition-colors",
                      activeBarIdx === idx ? "text-[#613AF5]" : "hover:text-slate-700"
                    )}
                  >
                    {bar.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Course Performance Summary Table (Admission Manager Table Style) */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-auto">
              <div className="p-4 border-b border-slate-100 bg-white">
                <span className="text-[12px] font-bold text-slate-900">Course Performance Summary</span>
              </div>
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[650px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 rounded-tl-2xl">Course</th>
                      <th className="py-3 px-4 text-right">Total Leads</th>
                      <th className="py-3 px-4 text-right">New</th>
                      <th className="py-3 px-4 text-right">Contacted</th>
                      <th className="py-3 px-4 text-right">Qualified</th>
                      <th className="py-3 px-4 text-right">Converted</th>
                      <th className="py-3 px-4 text-right rounded-tr-2xl">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {coursePerformance.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-xs text-slate-400 font-medium italic">
                          No performance data available.
                        </td>
                      </tr>
                    ) : (
                      coursePerformance.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                          <td className="py-3 px-4 font-bold text-slate-800">{row.name}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-700 text-right">{row.total}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium text-right">{row.newLeads}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium text-right">{row.contacted}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium text-right">{row.qualified}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium text-right">{row.converted}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                              {row.rate}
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

          {/* Right Column (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6">
            
            {/* Lead Conversion Funnel */}
            <div className="bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl shadow-sm">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">Lead Conversion Funnel</span>
              <div className="space-y-3 text-[10px] font-bold text-slate-500">
                {funnelData.map((fn, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">{fn.stage}</span>
                      <span className="text-slate-900 font-bold">{fn.val}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="h-full bg-[#613AF5] rounded-full transition-all duration-500" style={{ width: fn.val }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Lead Insights */}
            <div className="bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl shadow-sm text-left">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">Lead Insights</span>
              <div className="space-y-3">
                {insights.length > 0 ? (
                  insights.map((ins, idx) => (
                    <div key={idx} className="border-l-2 border-[#613AF5] pl-3 py-0.5">
                      <span className="text-[10px] font-bold text-slate-900 block">{ins.title}</span>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-semibold mt-1">
                        {ins.text}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-xs italic font-semibold py-2">
                    No lead insights available for the current scope.
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}