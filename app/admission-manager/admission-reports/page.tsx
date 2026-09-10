"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Calendar,
  ChevronDown,
  Download,
  Users,
  FileText,
  Send,
  UserCheck,
  Target,
  Info,
  ChevronRight,
  Upload,
  Clock,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Phone,
  MessageSquare
} from "lucide-react";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import EduSelect from "@/components/ui/EduSelect";
import { getAdmissionManagerReports } from "@/app/admission-manager/actions";
import { exportToCSV } from "@/app/components/csvUtils";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-100 p-2 rounded-lg shadow-md text-[10px] font-bold text-slate-700">
        {payload.map((pld: any, index: number) => (
          <div key={index} className="flex items-center gap-2 py-0.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pld.color }}></span>
            <span>{pld.name}: {pld.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | undefined>(undefined);

  // Filters State
  const [selectedTelecaller, setSelectedTelecaller] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Main reports loader
  const loadReports = useCallback(async (dr?: { from: string; to: string }) => {
    setLoading(true);
    try {
      const res = await getAdmissionManagerReports({
        dateRange: dr,
        telecallerId: selectedTelecaller,
        course: selectedCourse,
        source: selectedSource,
        status: selectedStatus
      });
      if (res.success) {
        setReportData(res);
      } else {
        showToast(res.error || "Failed to load reports");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [selectedTelecaller, selectedCourse, selectedSource, selectedStatus]);

  // Session storage date range polling (2s interval)
  useEffect(() => {
    setMounted(true);
    
    const readDateRange = () => {
      try {
        const f = sessionStorage.getItem("role_layout_start_date");
        const t = sessionStorage.getItem("role_layout_end_date");
        if (f && t && f !== "" && t !== "") return { from: f, to: t };
      } catch {}
      return undefined;
    };

    const initialRange = readDateRange();
    setDateRange(initialRange);
    loadReports(initialRange);

    const interval = setInterval(() => {
      const currentRange = readDateRange();
      setDateRange(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(currentRange)) {
          loadReports(currentRange);
          return currentRange;
        }
        return prev;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [loadReports]);

  // Client-side search filters for detailed lists
  const filteredTelecallers = useMemo(() => {
    if (!reportData?.telecallerPerformance) return [];
    return reportData.telecallerPerformance.filter((tc: any) => {
      const q = searchQuery.toLowerCase();
      return (
        tc.name.toLowerCase().includes(q) ||
        tc.email.toLowerCase().includes(q)
      );
    });
  }, [reportData, searchQuery]);

  // Export handlers
  const handleExportSource = () => {
    if (!reportData?.sourcePerformance?.length) {
      showToast("No source data available for export");
      return;
    }
    const headers = [
      { key: "source", label: "Source" },
      { key: "leads", label: "Leads" },
      { key: "contacted", label: "Contacted" },
      { key: "interested", label: "Interested" },
      { key: "converted", label: "Converted" },
      { key: "conversionRate", label: "Conversion Rate (%)" }
    ];
    exportToCSV(reportData.sourcePerformance, headers, "Lead_Source_Performance.csv");
    showToast("Source report exported successfully!");
  };

  const handleExportCourse = () => {
    if (!reportData?.coursePerformance?.length) {
      showToast("No course data available for export");
      return;
    }
    const headers = [
      { key: "course", label: "Course" },
      { key: "leads", label: "Leads" },
      { key: "interested", label: "Interested" },
      { key: "followUps", label: "Follow Ups" },
      { key: "converted", label: "Converted" },
      { key: "conversionRate", label: "Conversion Rate (%)" }
    ];
    exportToCSV(reportData.coursePerformance, headers, "Course_Performance.csv");
    showToast("Course report exported successfully!");
  };

  const handleExportTelecaller = () => {
    if (!filteredTelecallers?.length) {
      showToast("No telecaller data available for export");
      return;
    }
    const headers = [
      { key: "name", label: "Telecaller" },
      { key: "email", label: "Email" },
      { key: "assignedLeads", label: "Assigned Leads" },
      { key: "calls", label: "Calls" },
      { key: "connectedCalls", label: "Connected Calls" },
      { key: "followUps", label: "Follow Ups" },
      { key: "interested", label: "Interested Call outcomes" },
      { key: "notInterested", label: "Not Interested outcomes" },
      { key: "conversions", label: "Conversions" },
      { key: "conversionRate", label: "Conversion Rate (%)" }
    ];
    exportToCSV(filteredTelecallers, headers, "Telecaller_Performance.csv");
    showToast("Telecaller report exported successfully!");
  };

  const handleExportSummary = () => {
    if (!reportData?.kpis) {
      showToast("No summary data available for export");
      return;
    }
    const summaryData = [
      { Metric: "Total Leads", Value: reportData.kpis.totalLeads },
      { Metric: "New Leads", Value: reportData.kpis.newLeads },
      { Metric: "Contacted Leads", Value: reportData.kpis.contactedLeads },
      { Metric: "Interested Leads", Value: reportData.kpis.interestedLeads },
      { Metric: "Follow Up Leads", Value: reportData.kpis.followUpLeads },
      { Metric: "Converted Leads", Value: reportData.kpis.convertedLeads },
      { Metric: "Not Interested Leads", Value: reportData.kpis.notInterestedLeads },
      { Metric: "Conversion Rate", Value: `${reportData.kpis.conversionRate}%` }
    ];
    exportToCSV(summaryData, [
      { key: "Metric", label: "Metric" },
      { key: "Value", label: "Value" }
    ], "Admission_Reports_Summary.csv");
    showToast("Summary report exported successfully!");
  };

  const formattedDateRange = useMemo(() => {
    if (!dateRange) return "All Time";
    const start = new Date(dateRange.from).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const end = new Date(dateRange.to).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${start} - ${end}`;
  }, [dateRange]);

  const kpis = reportData?.kpis || {
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    interestedLeads: 0,
    followUpLeads: 0,
    convertedLeads: 0,
    notInterestedLeads: 0,
    conversionRate: 0
  };

  const funnel = reportData?.funnel || {
    new: 0,
    contacted: 0,
    interested: 0,
    converted: 0,
    notInterested: 0,
    contactedPct: 0,
    interestedPct: 0,
    convertedPct: 0,
    newToContactedDrop: 0,
    contactedToInterestedDrop: 0,
    interestedToConvertedDrop: 0
  };

  const calls = reportData?.callPerformance || {
    total: 0,
    answered: 0,
    missed: 0,
    noAnswer: 0,
    busy: 0,
    callBack: 0,
    interested: 0,
    notInterested: 0
  };

  const followUpPerf = reportData?.followUpPerformance || {
    total: 0,
    pending: 0,
    upcoming: 0,
    completed: 0,
    overdue: 0,
    completionRate: 0,
    channels: []
  };

  const trends = reportData?.trends || [];
  const attention = reportData?.attention || {
    overdueFollowUps: [],
    leadsWithoutActivity: [],
    repeatedNoAnswer: [],
    uncontactedLeads: []
  };

  const filterOptions = reportData?.filterOptions || {
    telecallers: [],
    courses: [],
    sources: []
  };

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[200] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg bg-slate-900 text-white font-semibold text-[13px] transition-all duration-300">
          <Info className="w-4 h-4 text-violet-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex-grow p-4 flex flex-col min-h-0 overflow-y-auto space-y-4">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 border-b border-slate-200/50 flex-shrink-0 text-left">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1 flex-wrap">
              <Link href="/admission-manager/dashboard" className="text-[10px] font-medium text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-medium text-[#64748B]">Reports & Analytics</span>
            </nav>
            <h1 className="text-[20px] font-bold text-slate-800 tracking-tight leading-[24px]">
              Admission Reports
            </h1>
            <p className="text-[12px] font-medium text-[#64748B] mt-1.5">
              Analyze database-driven lead acquisition metrics, historical calls, and conversion performance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0 self-stretch sm:self-auto md:self-center">
            <div className="flex items-center justify-center gap-2 h-10 px-4 w-full sm:w-auto bg-white border border-slate-200 text-slate-750 text-[13px] font-bold rounded-xl shadow-xs">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{formattedDateRange}</span>
            </div>
            
            <button 
              onClick={handleExportSummary}
              className="flex items-center justify-center gap-2 h-10 px-4 bg-[#613AF5] text-white text-[13px] font-bold rounded-xl shadow-xs hover:bg-[#4f2de8] transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export Summary</span>
            </button>
          </div>
        </div>

        {/* Database-driven Dropdown Filters */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <EduSelect
            label="Telecaller"
            value={selectedTelecaller}
            onChange={(val) => { setSelectedTelecaller(val); }}
            options={[
              { value: "All", label: "All Telecallers" },
              ...filterOptions.telecallers.map((tc: any) => ({ value: tc.id, label: tc.name }))
            ]}
          />
          <EduSelect
            label="Course"
            value={selectedCourse}
            onChange={(val) => { setSelectedCourse(val); }}
            options={[
              { value: "All", label: "All Courses" },
              ...filterOptions.courses.map((crs: string) => ({ value: crs, label: crs }))
            ]}
          />
          <EduSelect
            label="Source"
            value={selectedSource}
            onChange={(val) => { setSelectedSource(val); }}
            options={[
              { value: "All", label: "All Sources" },
              ...filterOptions.sources.map((src: string) => ({ value: src, label: src }))
            ]}
          />
          <EduSelect
            label="Lead Status"
            value={selectedStatus}
            onChange={(val) => { setSelectedStatus(val); }}
            options={[
              { value: "All", label: "All Statuses" },
              { value: "New Leads", label: "New Leads" },
              { value: "Contacted", label: "Contacted" },
              { value: "Follow up", label: "Follow up" },
              { value: "Converted", label: "Converted" },
              { value: "Not interested", label: "Not interested" }
            ]}
          />
        </div>

        {loading ? (
          <div className="flex-grow flex items-center justify-center min-h-[400px]">
            <RefreshCw className="w-8 h-8 text-[#613AF5] animate-spin" />
            <span className="ml-2.5 text-[14px] font-semibold text-slate-500">Calculating database metrics...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* KPI Cards Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 flex-shrink-0">
              <AdmissionManagerKPICard
                title="Total Leads"
                value={kpis.totalLeads}
                icon={Users}
                color="blue"
              />
              <AdmissionManagerKPICard
                title="New Leads"
                value={kpis.newLeads}
                icon={Users}
                color="cyan"
              />
              <AdmissionManagerKPICard
                title="Contacted"
                value={kpis.contactedLeads}
                icon={Phone}
                color="amber"
              />
              <AdmissionManagerKPICard
                title="Interested"
                value={kpis.interestedLeads}
                icon={UserCheck}
                color="emerald"
              />
              <AdmissionManagerKPICard
                title="Follow Ups"
                value={kpis.followUpLeads}
                icon={Clock}
                color="indigo"
              />
              <AdmissionManagerKPICard
                title="Converted"
                value={kpis.convertedLeads}
                icon={Target}
                color="purple"
              />
              <AdmissionManagerKPICard
                title="Not Interested"
                value={kpis.notInterestedLeads}
                icon={AlertCircle}
                color="rose"
              />
              <AdmissionManagerKPICard
                title="Conversion Rate"
                value={`${kpis.conversionRate}%`}
                icon={TrendingUp}
                color="violet"
              />
            </div>

            {/* Funnel & Conversion Chart Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Lead Funnel */}
              <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[380px]">
                <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3">Admissions Funnel</h3>
                <div className="flex-1 flex flex-col justify-center space-y-3">
                  {[
                    { label: "New Leads", val: funnel.new, pct: 100, color: "bg-blue-500", drop: funnel.newToContactedDrop },
                    { label: "Contacted", val: funnel.contacted, pct: funnel.contactedPct, color: "bg-amber-500", drop: funnel.contactedToInterestedDrop },
                    { label: "Interested", val: funnel.interested, pct: funnel.interestedPct, color: "bg-emerald-500", drop: funnel.interestedToConvertedDrop },
                    { label: "Converted", val: funnel.converted, pct: funnel.convertedPct, color: "bg-[#613AF5]", drop: 0 }
                  ].map((stage, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                        <span>{stage.label}</span>
                        <span>{stage.val} ({stage.pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden relative">
                        <div className={`h-full rounded-full ${stage.color}`} style={{ width: `${stage.pct}%` }} />
                      </div>
                      {stage.drop > 0 && (
                        <div className="text-[9px] font-bold text-rose-500 text-right">
                          ↓ Drop-off: {stage.drop}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[12px] font-semibold text-slate-500">
                  <span>Overall Conversion Rate</span>
                  <span className="text-[#613AF5] font-black text-[13px]">{kpis.conversionRate}%</span>
                </div>
              </div>

              {/* Trends Chart */}
              <div className="lg:col-span-8 bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[380px]">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                  <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider">Acquisition & Activity Trends</h3>
                  <span className="text-[10px] text-slate-400 font-medium">Daily Timeline</span>
                </div>
                <div className="flex-1 min-h-[220px]">
                  {trends.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 font-semibold text-[13px]">
                      No activity logs in this range.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} dot={{ r: 1.5 }} name="Leads Created" />
                        <Line type="monotone" dataKey="calls" stroke="#f59e0b" strokeWidth={2} dot={{ r: 1.5 }} name="Calls Logged" />
                        <Line type="monotone" dataKey="followUps" stroke="#6366f1" strokeWidth={2} dot={{ r: 1.5 }} name="Follow-ups" />
                        <Line type="monotone" dataKey="conversions" stroke="#10b981" strokeWidth={2} dot={{ r: 1.5 }} name="Conversions" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-[#64748B] font-bold">
                  <span className="flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Conversion trend is based on the available lead activity timestamp because the leads table currently has no dedicated converted_at field.</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Performance breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Call Analytics breakdown */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
                <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3">Call Outcomes</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Total Calls", val: calls.total, color: "text-slate-800" },
                    { label: "Answered", val: calls.answered, color: "text-blue-600" },
                    { label: "Missed", val: calls.missed, color: "text-red-500" },
                    { label: "No Answer", val: calls.noAnswer, color: "text-amber-600" },
                    { label: "Busy", val: calls.busy, color: "text-orange-500" },
                    { label: "Call Back", val: calls.callBack, color: "text-indigo-600" },
                    { label: "Interested", val: calls.interested, color: "text-emerald-600 font-extrabold" },
                    { label: "Not Interested", val: calls.notInterested, color: "text-rose-600" }
                  ].map((c, idx) => (
                    <div key={idx} className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 text-center">
                      <span className={`text-[16px] font-bold block ${c.color}`}>{c.val}</span>
                      <span className="text-[10px] font-semibold text-slate-400 block mt-1">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Follow-Up Analytics breakdown */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
                <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3">Follow-Up Health</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { label: "Total F/Ups", val: followUpPerf.total, color: "text-slate-800" },
                    { label: "Pending", val: followUpPerf.pending, color: "text-amber-600" },
                    { label: "Upcoming", val: followUpPerf.upcoming, color: "text-blue-600" },
                    { label: "Completed", val: followUpPerf.completed, color: "text-emerald-600" },
                    { label: "Overdue", val: followUpPerf.overdue, color: "text-rose-600 font-extrabold" }
                  ].map((f, idx) => (
                    <div key={idx} className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 text-center">
                      <span className={`text-[16px] font-bold block ${f.color}`}>{f.val}</span>
                      <span className="text-[10px] font-semibold text-slate-400 block mt-1">{f.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-[12px] font-bold text-slate-700 flex justify-between items-center bg-emerald-50/40 p-2 rounded-xl border border-emerald-100/50">
                  <span>Follow-Up Completion Rate</span>
                  <span className="text-emerald-700">{followUpPerf.completionRate}%</span>
                </div>
              </div>
            </div>

            {/* Performance Tables */}
            <div className="space-y-4">
              {/* Telecaller Performance Table */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider">Telecaller Performance</h3>
                    <div className="relative w-48">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text"
                        placeholder="Search telecallers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-8 pl-8 pr-3 text-[12px] border border-slate-200 rounded-lg focus:outline-none focus:border-[#613AF5]"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleExportTelecaller}
                    className="h-8 px-3 border border-slate-200 hover:bg-slate-50 text-slate-655 rounded-lg text-[12px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Table
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[12px] min-w-[800px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/50">
                        <th className="py-2.5 px-3">Telecaller</th>
                        <th className="py-2.5 px-3 text-center">Assigned Leads</th>
                        <th className="py-2.5 px-3 text-center">Calls Logged</th>
                        <th className="py-2.5 px-3 text-center">Connected Calls</th>
                        <th className="py-2.5 px-3 text-center">Active F/Ups</th>
                        <th className="py-2.5 px-3 text-center">Interested</th>
                        <th className="py-2.5 px-3 text-center">Not Interested</th>
                        <th className="py-2.5 px-3 text-center">Conversions</th>
                        <th className="py-2.5 px-3 text-right">Conversion Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTelecallers.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-8 text-center text-slate-400 font-bold">No telecaller records found.</td>
                        </tr>
                      ) : (
                        filteredTelecallers.map((tc: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50/50 font-semibold text-slate-700">
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-800">{tc.name}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{tc.email}</div>
                            </td>
                            <td className="py-2.5 px-3 text-center">{tc.assignedLeads}</td>
                            <td className="py-2.5 px-3 text-center">{tc.calls}</td>
                            <td className="py-2.5 px-3 text-center">{tc.connectedCalls}</td>
                            <td className="py-2.5 px-3 text-center">{tc.followUps}</td>
                            <td className="py-2.5 px-3 text-center text-emerald-600">{tc.interested}</td>
                            <td className="py-2.5 px-3 text-center text-rose-500">{tc.notInterested}</td>
                            <td className="py-2.5 px-3 text-center text-[#613AF5] font-bold">{tc.conversions}</td>
                            <td className="py-2.5 px-3 text-right text-emerald-650 font-bold">{tc.conversionRate}%</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Source & Course Performance Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Lead Source performance table */}
                <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider">Lead Source Performance</h3>
                    <button 
                      onClick={handleExportSource}
                      className="h-8 px-2.5 border border-slate-200 hover:bg-slate-50 text-slate-655 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Download className="w-3 h-3" /> Export
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12px]">
                      <thead>
                        <tr className="border-b border-slate-150 text-slate-400 font-bold uppercase bg-slate-50/40">
                          <th className="py-2 px-2">Source</th>
                          <th className="py-2 px-2 text-center">Leads</th>
                          <th className="py-2 px-2 text-center">Contacted</th>
                          <th className="py-2 px-2 text-center">Interested</th>
                          <th className="py-2 px-2 text-center">Converted</th>
                          <th className="py-2 px-2 text-right">Conv. Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {reportData?.sourcePerformance?.map((src: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-2 font-bold text-slate-800">{src.source}</td>
                            <td className="py-2.5 px-2 text-center">{src.leads}</td>
                            <td className="py-2.5 px-2 text-center">{src.contacted}</td>
                            <td className="py-2.5 px-2 text-center">{src.interested}</td>
                            <td className="py-2.5 px-2 text-center font-bold text-[#613AF5]">{src.converted}</td>
                            <td className="py-2.5 px-2 text-right text-emerald-650 font-bold">{src.conversionRate}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Course Performance table */}
                <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider">Course Performance</h3>
                    <button 
                      onClick={handleExportCourse}
                      className="h-8 px-2.5 border border-slate-200 hover:bg-slate-50 text-slate-655 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Download className="w-3 h-3" /> Export
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12px]">
                      <thead>
                        <tr className="border-b border-slate-150 text-slate-400 font-bold uppercase bg-slate-50/40">
                          <th className="py-2 px-2">Course</th>
                          <th className="py-2 px-2 text-center">Leads</th>
                          <th className="py-2 px-2 text-center">Interested</th>
                          <th className="py-2 px-2 text-center">Follow Ups</th>
                          <th className="py-2 px-2 text-center">Converted</th>
                          <th className="py-2 px-2 text-right">Conv. Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                        {reportData?.coursePerformance?.map((crs: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-2 font-bold text-slate-800">{crs.course}</td>
                            <td className="py-2.5 px-2 text-center">{crs.leads}</td>
                            <td className="py-2.5 px-2 text-center">{crs.interested}</td>
                            <td className="py-2.5 px-2 text-center">{crs.followUps}</td>
                            <td className="py-2.5 px-2 text-center font-bold text-[#613AF5]">{crs.converted}</td>
                            <td className="py-2.5 px-2 text-right text-emerald-650 font-bold">{crs.conversionRate}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* At-Risk / Attention Management Section */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm">
              <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3">Management Attention List</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Overdue Follow-ups */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-rose-600 uppercase tracking-wide flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Overdue Follow-ups ({attention.overdueFollowUps.length})</span>
                  </h4>
                  <div className="max-h-[160px] overflow-y-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase">
                          <th className="py-1.5 px-2">Lead</th>
                          <th className="py-1.5 px-2">Counsellor</th>
                          <th className="py-1.5 px-2">Scheduled</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 font-semibold text-slate-655">
                        {attention.overdueFollowUps.length === 0 ? (
                          <tr><td colSpan={3} className="py-4 text-center text-slate-400">All follow-ups on track.</td></tr>
                        ) : (
                          attention.overdueFollowUps.map((f: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-1.5 px-2 text-slate-800">{f.leadName}</td>
                              <td className="py-1.5 px-2">{f.telecallerName}</td>
                              <td className="py-1.5 px-2 text-rose-500 font-bold">{new Date(f.scheduledAt).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Leads Without Activity */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-amber-600 uppercase tracking-wide flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Leads Without Activity ({attention.leadsWithoutActivity.length})</span>
                  </h4>
                  <div className="max-h-[160px] overflow-y-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase">
                          <th className="py-1.5 px-2">Lead</th>
                          <th className="py-1.5 px-2">Counsellor</th>
                          <th className="py-1.5 px-2">Assigned Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 font-semibold text-slate-655">
                        {attention.leadsWithoutActivity.length === 0 ? (
                          <tr><td colSpan={3} className="py-4 text-center text-slate-400">All leads have log history.</td></tr>
                        ) : (
                          attention.leadsWithoutActivity.map((l: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-1.5 px-2 text-slate-800">{l.leadName}</td>
                              <td className="py-1.5 px-2">{l.telecallerName}</td>
                              <td className="py-1.5 px-2">{new Date(l.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Leads with Repeated No Answer */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-indigo-600 uppercase tracking-wide flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>Repeated Unsuccessful Calls ({attention.repeatedNoAnswer.length})</span>
                  </h4>
                  <div className="max-h-[160px] overflow-y-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase">
                          <th className="py-1.5 px-2">Lead</th>
                          <th className="py-1.5 px-2">Counsellor</th>
                          <th className="py-1.5 px-2 text-center">Failed Attempts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 font-semibold text-slate-655">
                        {attention.repeatedNoAnswer.length === 0 ? (
                          <tr><td colSpan={3} className="py-4 text-center text-slate-400">No leads with repeated no-answers.</td></tr>
                        ) : (
                          attention.repeatedNoAnswer.map((l: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-1.5 px-2 text-slate-800">{l.leadName}</td>
                              <td className="py-1.5 px-2">{l.telecallerName}</td>
                              <td className="py-1.5 px-2 text-center text-rose-500 font-bold">{l.count} times</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Uncontacted Leads */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-blue-600 uppercase tracking-wide flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Uncontacted Leads ({attention.uncontactedLeads.length})</span>
                  </h4>
                  <div className="max-h-[160px] overflow-y-auto border border-slate-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead className="bg-slate-50 sticky top-0">
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase">
                          <th className="py-1.5 px-2">Lead</th>
                          <th className="py-1.5 px-2">Counsellor</th>
                          <th className="py-1.5 px-2">Created Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 font-semibold text-slate-655">
                        {attention.uncontactedLeads.length === 0 ? (
                          <tr><td colSpan={3} className="py-4 text-center text-slate-400">All leads have been called.</td></tr>
                        ) : (
                          attention.uncontactedLeads.map((l: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-1.5 px-2 text-slate-800">{l.leadName}</td>
                              <td className="py-1.5 px-2">{l.telecallerName}</td>
                              <td className="py-1.5 px-2">{new Date(l.createdAt).toLocaleDateString()}</td>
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
        )}
      </div>

      <div className="flex justify-between items-center text-[9px] font-extrabold text-[#94A3B8] border-t border-slate-100 pt-2 px-4 pb-3">
        <span>© 2026 EduCRM AI. All rights reserved.</span>
        <span>Version 2.5.1</span>
      </div>
    </div>
  );
}
