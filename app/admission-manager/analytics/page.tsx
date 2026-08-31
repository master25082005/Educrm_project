"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Users,
  Target,
  FileText,
  Clock,
  ArrowUpRight,
  Download
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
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
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pld.color || pld.fill }}></span>
            <span>{pld.name}: {pld.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | undefined>(undefined);

  // Filters State
  const [selectedTelecaller, setSelectedTelecaller] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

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
    convertedPct: 0
  };

  const trends = reportData?.trends || [];
  const sourcePerformance = reportData?.sourcePerformance || [];
  const coursePerformance = reportData?.coursePerformance || [];
  const telecallerPerformance = reportData?.telecallerPerformance || [];
  
  const filterOptions = reportData?.filterOptions || {
    telecallers: [],
    courses: [],
    sources: []
  };

  const COLORS = ["#613AF5", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6"];

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[200] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg bg-slate-900 text-white font-semibold text-[13px] transition-all duration-300">
          <AlertCircle className="w-4 h-4 text-violet-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex-grow p-4 flex flex-col min-h-0 overflow-y-auto space-y-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 border-b border-slate-200/50 flex-shrink-0 text-left">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1 flex-wrap">
              <Link href="/admission-manager/dashboard" className="text-[10px] font-medium text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-medium text-[#64748B]">Analytics Dashboard</span>
            </nav>
            <h1 className="text-[20px] font-bold text-slate-800 tracking-tight leading-[24px]">
              Pipeline Analytics
            </h1>
            <p className="text-[12px] font-medium text-[#64748B] mt-1.5">
              Visual insights on funnel conversion, acquisition channels, and performance ranking.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0 self-stretch sm:self-auto md:self-center">
            <div className="flex items-center justify-center gap-2 h-10 px-4 w-full sm:w-auto bg-white border border-slate-200 text-slate-750 text-[13px] font-bold rounded-xl shadow-xs">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{formattedDateRange}</span>
            </div>
          </div>
        </div>

        {/* Filters */}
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
            <span className="ml-2.5 text-[14px] font-semibold text-slate-500">Compiling pipeline insights...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Visual KPI Summaries */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Leads Funnel Volume", value: kpis.totalLeads, desc: "Active in selected pipeline", icon: <Users className="w-5 h-5" />, color: "border-l-blue-500" },
                { label: "Pipeline Conversion", value: `${kpis.conversionRate}%`, desc: "Total converted prospects", icon: <Target className="w-5 h-5" />, color: "border-l-[#613AF5]" },
                { label: "Total Call Activity", value: reportData?.callPerformance?.total || 0, desc: "Connected + Ringing attempts", icon: <FileText className="w-5 h-5" />, color: "border-l-amber-500" },
                { label: "Overdue Follow-ups", value: reportData?.followUpPerformance?.overdue || 0, desc: "Action required immediately", icon: <Clock className="w-5 h-5" />, color: "border-l-rose-500" }
              ].map((card, idx) => (
                <div key={idx} className={`bg-white border border-slate-200 border-l-4 rounded-xl p-4 shadow-xs flex items-center justify-between ${card.color}`}>
                  <div className="text-left">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{card.label}</span>
                    <span className="text-[22px] font-black text-slate-800 block mt-1 leading-tight">{card.value}</span>
                    <span className="text-[10px] text-slate-500 block mt-1">{card.desc}</span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center flex-shrink-0">
                    {card.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Row 1: Funnel Visualization & Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Visual Funnel Chart */}
              <div className="lg:col-span-5 bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[380px]">
                <h3 className="font-bold text-[13px] text-slate-850 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 text-left">Pipeline Conversion Funnel</h3>
                <div className="flex-grow flex flex-col justify-center space-y-4">
                  {[
                    { stage: "New Leads", count: funnel.new, color: "#3b82f6", pct: 100 },
                    { stage: "Contacted", count: funnel.contacted, color: "#f59e0b", pct: funnel.contactedPct },
                    { stage: "Interested", count: funnel.interested, color: "#10b981", pct: funnel.interestedPct },
                    { stage: "Converted", count: funnel.converted, color: "#613AF5", pct: funnel.convertedPct }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-24 text-[11px] font-bold text-slate-600 text-left truncate">{item.stage}</div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 h-6 rounded-lg overflow-hidden relative border border-slate-200/30">
                          <div className="h-full rounded-lg opacity-85 transition-all duration-300" style={{ width: `${item.pct}%`, backgroundColor: item.color }} />
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-800">{item.count}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 w-10 text-right">{item.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-left font-medium">
                  Percentage values calculated sequentially down the sales pipeline stages.
                </div>
              </div>

              {/* Trends Chart */}
              <div className="lg:col-span-7 bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[380px]">
                <h3 className="font-bold text-[13px] text-slate-850 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 text-left">Leads & Conversions Timeline</h3>
                <div className="flex-1 min-h-[220px]">
                  {trends.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 font-semibold text-[13px]">
                      No trend logging data found.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 1 }} name="Leads Volume" />
                        <Line type="monotone" dataKey="conversions" stroke="#10b981" strokeWidth={2.5} dot={{ r: 1 }} name="Converted" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-[9px] text-[#64748B] font-bold text-left">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span>Conversion trend is based on the available lead activity timestamp because the leads table currently has no dedicated converted_at field.</span>
                </div>
              </div>
            </div>

            {/* Row 2: Source Performance, Course Performance, Telecaller Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Traffic Source Donut */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[350px]">
                <h3 className="font-bold text-[13px] text-slate-850 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2 text-left">Acquisition Sources</h3>
                <div className="flex-1 flex flex-col justify-center items-center gap-3">
                  <div className="relative w-36 h-36">
                    {sourcePerformance.length === 0 ? (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-[12px]">No data</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={sourcePerformance}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={60}
                            dataKey="leads"
                            nameKey="source"
                          >
                            {sourcePerformance.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[18px] font-black text-slate-800 leading-tight">{kpis.totalLeads}</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Leads</span>
                    </div>
                  </div>
                  <div className="w-full space-y-1 max-h-[100px] overflow-y-auto pr-1">
                    {sourcePerformance.map((src: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          <span className="truncate">{src.source}</span>
                        </div>
                        <span className="text-slate-800 font-bold">{src.leads} ({src.leads > 0 && kpis.totalLeads > 0 ? ((src.leads/kpis.totalLeads)*100).toFixed(0) : 0}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Course Performance Chart */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[350px]">
                <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2 text-left">Course Popularity</h3>
                <div className="flex-1 flex flex-col justify-center items-center gap-3">
                  <div className="relative w-36 h-36">
                    {coursePerformance.length === 0 ? (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-[12px]">No data</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={coursePerformance}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={60}
                            dataKey="leads"
                            nameKey="course"
                          >
                            {coursePerformance.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[18px] font-black text-slate-800 leading-tight">{kpis.convertedLeads}</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Converted</span>
                    </div>
                  </div>
                  <div className="w-full space-y-1 max-h-[100px] overflow-y-auto pr-1">
                    {coursePerformance.map((crs: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          <span className="truncate">{crs.course}</span>
                        </div>
                        <span className="text-slate-800 font-bold">{crs.leads} leads</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Telecaller Comparison Bar Chart */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col justify-between min-h-[350px]">
                <h3 className="font-bold text-[13px] text-slate-855 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2 text-left">Telecaller Conversion comparison</h3>
                <div className="flex-1 min-h-[200px] mt-2">
                  {telecallerPerformance.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-[12px]">No telecaller data</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={telecallerPerformance.slice(0, 5)} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="conversions" fill="#613AF5" name="Conversions" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="conversionRate" fill="#10b981" name="Conv. Rate (%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-left font-medium">
                  Compares conversions and conversion rate for top 5 telecallers.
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
