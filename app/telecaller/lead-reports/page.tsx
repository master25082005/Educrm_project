"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  SlidersHorizontal,
  Download,
  ChevronDown,
  TrendingUp,
  BarChart3,
  Lightbulb,
  PlusCircle,
  Mail,
  Phone,
  CheckCircle,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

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

  const [stats, setStats] = useState({
    totalLeads: 0,
    activeFunnel: 0,
    conversionRate: "0%",
    lostLeads: 0
  });

  const [registrationTrend, setRegistrationTrend] = useState([
    { label: "Mon", val: 0 },
    { label: "Tue", val: 0 },
    { label: "Wed", val: 0 },
    { label: "Thu", val: 0 },
    { label: "Fri", val: 0 },
  ]);

  const [coursePerformance, setCoursePerformance] = useState<any[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const fetchReportsData = async () => {
    try {
      setError(null);
      const { data: leads, error: leadsErr } = await supabase
        .from('leads')
        .select('*');

      if (leadsErr) throw leadsErr;

      const totalCount = leads?.length || 0;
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

      leads?.forEach(lead => {
        const status = lead.status;
        const course = lead.course || "General";
        
        if (status === 'New Leads') newCount++;
        else if (status === 'Contacted' || status === 'Follow up') contactedCount++;
        else if (status === 'Interested') qualifiedCount++;
        else if (status === 'Converted') convertedCount++;
        else if (status === 'Not interested') lostCount++;

        // Course breakdown
        if (!courseMap[course]) {
          courseMap[course] = { total: 0, newLeads: 0, contacted: 0, qualified: 0, converted: 0 };
        }
        courseMap[course].total++;
        if (status === 'New Leads') courseMap[course].newLeads++;
        else if (status === 'Contacted' || status === 'Follow up') courseMap[course].contacted++;
        else if (status === 'Interested') courseMap[course].qualified++;
        else if (status === 'Converted') courseMap[course].converted++;

        // Registration trends
        const d = new Date(lead.created_at);
        const dayName = daysOfWeek[d.getDay()];
        if (dayName in dailyCounts) {
          dailyCounts[dayName]++;
        }
      });

      const activeFunnelCount = totalCount - convertedCount - lostCount;
      const rateStr = totalCount > 0 ? `${((convertedCount / totalCount) * 100).toFixed(1)}%` : "0%";

      setStats({
        totalLeads: totalCount,
        activeFunnel: activeFunnelCount,
        conversionRate: rateStr,
        lostLeads: lostCount
      });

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
          rate: rateVal
        };
      });

      mappedCoursePerf.sort((a, b) => b.total - a.total);
      setCoursePerformance(mappedCoursePerf);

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

  return (
    <div className="relative h-auto select-none p-3 sm:p-6 text-left gap-3 sm:gap-4 flex flex-col max-w-full">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Lead Reports</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Track, analyze and measure lead performance and conversion.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {error && (
            <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded-lg">
              {error}
            </span>
          )}
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-350 border-t-[#4F46E5]"></div>
          )}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-[11px] font-bold text-white rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shrink-0">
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

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1 min-h-0">
        
        {/* Left Column: Charts and Table */}
        <div className="lg:col-span-9 space-y-4 sm:space-y-6">
          {/* Charts Row */}
          <div className="w-full">
            
            {/* Leads Trend */}
            <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">Leads Registration Trend</span>
              <div className="h-32 flex items-end justify-between gap-3 px-1">
                {registrationTrend.map((bar, idx) => {
                  const maxVal = Math.max(...registrationTrend.map(r => r.val), 1);
                  const barHeight = (bar.val / maxVal) * 100;
                  return (
                    <div key={idx} className="flex flex-col items-center flex-1">
                      <div className="w-full bg-slate-100 rounded-t-lg h-24 flex items-end overflow-hidden">
                        <div className="bg-[#4F46E5] w-full rounded-t-lg transition-all duration-500" style={{ height: `${barHeight}%` }} />
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 mt-2">{bar.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Table */}
          <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <span className="text-[12px] font-bold text-slate-900">Course Performance Summary</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase">
                    <th className="py-2 px-3">Course</th>
                    <th className="py-2 px-3">Total Leads</th>
                    <th className="py-2 px-3">New</th>
                    <th className="py-2 px-3">Contacted</th>
                    <th className="py-2 px-3">Qualified</th>
                    <th className="py-2 px-3">Converted</th>
                    <th className="py-2 px-3">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-medium">
                  {coursePerformance.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-bold italic">
                        No performance data available.
                      </td>
                    </tr>
                  ) : (
                    coursePerformance.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-2 px-3 font-bold text-slate-850">{row.name}</td>
                        <td className="py-2 px-3 text-slate-500 font-bold">{row.total}</td>
                        <td className="py-2 px-3 text-slate-500">{row.newLeads}</td>
                        <td className="py-2 px-3 text-slate-500">{row.contacted}</td>
                        <td className="py-2 px-3 text-slate-500">{row.qualified}</td>
                        <td className="py-2 px-3 text-slate-500">{row.converted}</td>
                        <td className="py-2 px-3 font-bold text-emerald-600">{row.rate}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Funnel, Insights, Actions */}
        <div className="lg:col-span-3 space-y-4 sm:space-y-6">
          {/* Funnel chart */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Lead Conversion Funnel</span>
            <div className="space-y-2.5 text-[10px] font-bold text-slate-500">
              {[
                { stage: "Admissions Inquiry", val: "100%" },
                { stage: "Counselling Check", val: "75%" },
                { stage: "Course Registration", val: "40%" },
                { stage: "Enrollment Complete", val: stats.conversionRate },
              ].map((fn, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span>{fn.stage}</span>
                    <span className="text-slate-800">{fn.val}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-lg overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-lg transition-all duration-500" style={{ width: fn.val }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 text-left">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Lead Insights</span>
            <div className="space-y-3">
              {[
                { title: "Higher conversion in BCA batches", text: "Leads applying for BCA batches have a 13.9% conversion compared to MBA leads." },
                { title: "Fast response value", text: "Contacting leads within 24 hours of registration yields a 3x higher conversion rate." },
              ].map((ins, idx) => (
                <div key={idx} className="border-l-2 border-indigo-500 pl-3 py-0.5">
                  <span className="text-[10px] font-bold text-indigo-950 block">{ins.title}</span>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-semibold mt-1">
                    {ins.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Tip Banner */}
      <div className="bg-indigo-50/50 border border-indigo-100/40 p-3 rounded-xl sm:rounded-2xl flex items-center gap-2 text-[10px] font-bold text-[#1e1b4b]">
        <Lightbulb className="w-4 h-4 text-indigo-655 text-indigo-600 flex-shrink-0" />
        <p className="text-slate-500">
          Tip: Regularly follow up with leads to improve conversion rate and build strong relationships.
        </p>
      </div>

    </div>
  );
}