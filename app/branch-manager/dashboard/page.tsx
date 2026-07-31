"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Filter,
  Download,
  ChevronDown,
  Phone,
  Eye,
  UserCheck,
  Megaphone,
  MessageSquare,
  Target,
  Briefcase,
  DollarSign
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface KPIData {
  label: string;
  value: string;
  trend?: string;
  icon: string;
  bgIcon: string;
  colorIcon: string;
  bgCard: string;
  borderCard: string;
  hoverBorderCard: string;
  path?: string;
}

interface Telecaller {
  name: string;
  avatar: string;
  enquiries: number;
  applications: number;
  admissions: number;
  rate: string;
}

interface Lead {
  id: string;
  name: string;
  avatar: string;
  source: string;
  course: string;
  counsellor: string;
  status: "New" | "In Progress" | "Interested" | "Contacted" | "Follow Up" | "Converted";
  time: string;
}

export default function DashboardPage() {
  const [hoveredTrendPoint, setHoveredTrendPoint] = useState<number | null>(null);
  const [dateRange] = useState("Today");

  // Real data state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [stats, setStats] = useState({
    totalLeads: 0,
    newEnquiries: 0,
    admissions: 0,
    totalStudents: 0,
    feeCollected: 0,
    feePending: 0,
    feeOverdue: 0
  });

  const [sourceSlices, setSourceSlices] = useState<{ label: string; percentage: number; count: number; color: string }[]>([]);
  const [trendData, setTrendData] = useState<{ total: number; newLeads: number; converted: number }[]>([
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 },
    { total: 0, newLeads: 0, converted: 0 }
  ]);

  const fetchDashboardData = async () => {
    try {
      // Fetch Leads
      const { data: leadsData } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
      if (leadsData) {
        const formattedLeads: Lead[] = leadsData.map((item: any) => ({
          id: item.id || item.lead_id || String(Math.random()),
          name: item.name || item.full_name || "Unknown",
          avatar: (item.name || "L").charAt(0).toUpperCase(),
          source: item.source || "Direct",
          course: item.course || item.program || "General",
          counsellor: item.assigned_to || item.counsellor || "Unassigned",
          status: item.status || "New",
          time: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"
        }));
        setLeads(formattedLeads.slice(0, 5));

        // Source distribution calculation
        const sourceCounts: Record<string, number> = {};
        leadsData.forEach((l: any) => {
          const src = l.source || "Other";
          sourceCounts[src] = (sourceCounts[src] || 0) + 1;
        });
        const totalL = leadsData.length || 1;
        const colors = ["#5c24ff", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];
        const slices = Object.entries(sourceCounts).map(([label, count], idx) => ({
          label,
          count,
          percentage: parseFloat(((count / totalL) * 100).toFixed(1)),
          color: colors[idx % colors.length]
        }));
        setSourceSlices(slices);
      }

      // Fetch Admissions Count
      const { count: admissionsCount } = await supabase.from("admissions").select("*", { count: "exact", head: true });
      
      // Fetch Students Count
      const { count: studentsCount } = await supabase.from("students").select("*", { count: "exact", head: true });

      // Fetch Fee Collection
      const { data: feeData } = await supabase.from("fee_collections").select("*");
      let collected = 0;
      let pending = 0;
      let overdue = 0;
      if (feeData) {
        feeData.forEach((f: any) => {
          if (f.status === "Collected" || f.status === "Paid") collected += Number(f.amount || 0);
          else if (f.status === "Overdue") overdue += Number(f.amount || 0);
          else pending += Number(f.amount || 0);
        });
      }

      // Fetch Telecallers
      const { data: telecallersData } = await supabase.from("telecallers").select("*");
      if (telecallersData) {
        setTelecallers(telecallersData.map((t: any) => ({
          name: t.name || t.full_name,
          avatar: (t.name || "T").substring(0, 2).toUpperCase(),
          enquiries: t.enquiries || 0,
          applications: t.applications || 0,
          admissions: t.admissions || 0,
          rate: t.enquiries ? `${((t.admissions / t.enquiries) * 100).toFixed(1)}%` : "0%"
        })));
      }

      setStats({
        totalLeads: leadsData?.length || 0,
        newEnquiries: leadsData?.filter((l: any) => l.status === "New").length || 0,
        admissions: admissionsCount || 0,
        totalStudents: studentsCount || 0,
        feeCollected: collected,
        feePending: pending,
        feeOverdue: overdue
      });
    } catch (err) {
      console.warn("Supabase fetch notice:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to realtime updates for leads, admissions, fee_collections, etc.
    const channel = supabase
      .channel("realtime-dashboard")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchDashboardData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const totalLeadsCount = stats.totalLeads;
  const totalStudentsCount = stats.totalStudents;

  const sourceSlicesWithOffsets = sourceSlices.map((slice, index) => {
    const offset = sourceSlices.slice(0, index).reduce((sum, s) => sum + s.percentage, 0);
    return { ...slice, offset };
  });

  const trendDates = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const generatePath = (dataKey: "total" | "newLeads" | "converted") => {
    const maxVal = Math.max(...trendData.map((d) => d[dataKey]), 10);
    return trendData.map((d, index) => {
      const x = 40 + index * 73.3;
      const val = d[dataKey];
      const y = 90 - (val / maxVal) * 80;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
  };

  const feeTotal = stats.feeCollected + stats.feePending + stats.feeOverdue || 1;
  const overdueDash = (stats.feeOverdue / feeTotal) * 125.6;
  const pendingDash = (stats.feePending / feeTotal) * 125.6;
  const collectedDash = (stats.feeCollected / feeTotal) * 125.6;
  
  const overdueOffset = 0;
  const pendingOffset = -overdueDash;
  const collectedOffset = -(overdueDash + pendingDash);

  const downloadReport = () => {
    const rows = [
      ["--- Branch Manager Dashboard Report ---"],
      ["Generated on", new Date().toLocaleString()],
      [],
      ["--- Key Performance Indicators ---"],
      ["Metric", "Value"],
      ["Total Leads", totalLeadsCount],
      ["New Enquiries", stats.newEnquiries],
      ["Admissions", stats.admissions],
      ["Total Students", totalStudentsCount],
      ["Fee Collection (Collected)", `Rs. ${stats.feeCollected}`],
      [],
      ["--- Leads by Source ---"],
      ["Source", "Percentage (%)", "Count"],
      ...sourceSlices.map(s => [s.label, s.percentage, s.count]),
      [],
      ["--- Fee Collection ---"],
      ["Status", "Amount (INR)"],
      ["Collected", stats.feeCollected],
      ["Pending", stats.feePending],
      ["Overdue", stats.feeOverdue],
    ];

    const csvContent = rows
      .map(row => row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `branch_report_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const kpis: KPIData[] = [
    { 
      label: "Total Leads", 
      value: totalLeadsCount.toLocaleString(), 
      icon: "users", 
      bgIcon: "bg-indigo-50", 
      colorIcon: "text-indigo-600",
      bgCard: "bg-white",
      borderCard: "border-slate-200/80",
      hoverBorderCard: "hover:border-[#5c24ff]",
      path: "/branch-manager/leads"
    },
    { 
      label: "New Enquiries", 
      value: stats.newEnquiries.toLocaleString(), 
      icon: "help", 
      bgIcon: "bg-emerald-50", 
      colorIcon: "text-emerald-600",
      bgCard: "bg-white",
      borderCard: "border-slate-200/80",
      hoverBorderCard: "hover:border-emerald-500",
      path: "/branch-manager/leads"
    },
    { 
      label: "Admissions", 
      value: stats.admissions.toLocaleString(), 
      icon: "usercheck", 
      bgIcon: "bg-amber-50", 
      colorIcon: "text-amber-600",
      bgCard: "bg-white",
      borderCard: "border-slate-200/80",
      hoverBorderCard: "hover:border-amber-500",
      path: "/branch-manager/admissions"
    },
    { 
      label: "Total Students", 
      value: totalStudentsCount.toLocaleString(), 
      icon: "students", 
      bgIcon: "bg-violet-50", 
      colorIcon: "text-violet-600",
      bgCard: "bg-white",
      borderCard: "border-slate-200/80",
      hoverBorderCard: "hover:border-violet-500",
      path: "/branch-manager/students"
    },
    { 
      label: "Fee Collection", 
      value: `₹ ${stats.feeCollected.toLocaleString()}`, 
      icon: "rupee", 
      bgIcon: "bg-rose-50", 
      colorIcon: "text-rose-600",
      bgCard: "bg-white",
      borderCard: "border-slate-200/80",
      hoverBorderCard: "hover:border-rose-500",
      path: "/branch-manager/fee-collection"
    }
  ];

  const getStatusBadge = (status: Lead["status"]) => {
    switch (status) {
      case "New":
        return "bg-[#edfcf2] text-[#0ea955] border-transparent";
      case "In Progress":
        return "bg-[#fef6e7] text-[#dc6803] border-transparent";
      case "Interested":
        return "bg-[#eff8ff] text-[#175cd3] border-transparent";
      case "Contacted":
        return "bg-[#f9f5ff] text-[#6941c6] border-transparent";
      case "Converted":
        return "bg-[#edfcf2] text-[#0ea955] border-transparent";
      default:
        return "bg-slate-50 text-slate-600 border-transparent";
    }
  };

  return (
    <div className="flex-grow flex-1 min-h-0 overflow-y-auto p-5 space-y-6 pr-1 bg-slate-50/40 select-none font-sans">
      {/* Top Filter and Actions Row */}
      <div className="h-7.5 flex-shrink-0 flex justify-between items-center bg-white px-3 py-0.5 rounded-lg border border-slate-200/50 shadow-2xs">
        <div className="flex items-center gap-2">
          {/* Calendar Selector */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 border border-slate-200 rounded-md bg-slate-50 hover:bg-slate-100/70 transition-colors cursor-pointer select-none text-[9.5px] font-bold text-slate-600">
            <Calendar className="h-2.5 w-2.5 text-slate-400" />
            <span>{dateRange}</span>
            <ChevronDown className="h-2 w-2 text-slate-400" />
          </div>

          {/* Filters Button */}
          <button className="flex items-center gap-1 px-2 py-0.5 border border-slate-200 rounded-md bg-white hover:bg-slate-50 transition-colors text-[9.5px] font-bold text-slate-600">
            <Filter className="h-2.5 w-2.5 text-slate-400" />
            <span>Filters</span>
          </button>
        </div>

        {/* Download Report Button */}
        <button 
          onClick={downloadReport}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-[9.5px] font-bold shadow-2xs transition-all active:scale-[0.98]"
        >
          <Download className="h-2.5 w-2.5" />
          <span>Download Report</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 flex-shrink-0">
        {kpis.map((kpi) => (
          <Link href={kpi.path || "/branch-manager"} key={kpi.label} className={`${kpi.bgCard} ${kpi.borderCard} px-2.5 py-1.5 lg:py-1 rounded-lg border shadow-3xs flex items-center gap-2 transition-all duration-300 hover:shadow-md hover:shadow-indigo-100/30 ${kpi.hoverBorderCard} hover:-translate-y-0.5 cursor-pointer block`}>
            <div className={`${kpi.bgIcon} p-1.5 rounded-lg flex-shrink-0 flex items-center justify-center w-8 h-8`}>
              {kpi.icon === "users" && <svg className={`h-4.5 w-4.5 ${kpi.colorIcon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>}
              {kpi.icon === "help" && <svg className={`h-4.5 w-4.5 ${kpi.colorIcon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
              {kpi.icon === "usercheck" && <svg className={`h-4.5 w-4.5 ${kpi.colorIcon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
              {kpi.icon === "students" && <svg className={`h-4.5 w-4.5 ${kpi.colorIcon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"></path></svg>}
              {kpi.icon === "rupee" && <span className={`font-black text-xs leading-none ${kpi.colorIcon}`}>₹</span>}
            </div>
            <div className="leading-tight flex-1">
              <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider block">
                {kpi.label}
              </span>
              <div className="text-[14px] font-[500] text-slate-900 tracking-tight leading-none mt-0.5">
                {kpi.value}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main Grid Wrapper */}
      <div className="space-y-6 flex-1 min-h-0">
        {/* Top Row: Lead Trend, Leads by Source, and Fee Collection Overview */}
        <div className="grid grid-cols-12 gap-6">
          {/* Lead Trend Line Chart (6 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 lg:col-span-6 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="flex justify-between items-center pb-0.5 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                Lead Trend
              </h3>
              <div className="flex items-center gap-1.5 text-[8px] font-bold text-slate-400 leading-none">
                <span className="flex items-center gap-0.5"><span className="h-1 w-1 rounded-full bg-[#5c24ff]"></span>Total</span>
                <span className="flex items-center gap-0.5"><span className="h-1 w-1 rounded-full bg-[#10b981]"></span>New</span>
                <span className="flex items-center gap-0.5"><span className="h-1 w-1 rounded-full bg-[#0ea5e9]"></span>Conv</span>
              </div>
            </div>

            <div className="relative flex-1 min-h-0 w-full mt-1 flex items-center justify-center">
              {stats.totalLeads === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-medium">
                  No lead trend data recorded yet in Supabase.
                </div>
              ) : (
                <svg viewBox="0 0 500 100" className="w-full h-full overflow-visible">
                  <line x1="30" y1="10" x2="480" y2="10" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="40" x2="480" y2="40" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="70" x2="480" y2="70" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="90" x2="480" y2="90" stroke="#e2e8f0" strokeWidth="1" />

                  <path d={generatePath("total")} fill="none" stroke="#5c24ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={generatePath("newLeads")} fill="none" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={generatePath("converted")} fill="none" stroke="#0ea5e9" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />

                  {trendData.map((d, index) => {
                    const x = 40 + index * 73.3;
                    const maxVal = Math.max(...trendData.map((item) => item.total), 10);
                    const totalY = 90 - (d.total / maxVal) * 80;
                    return (
                      <g key={index} onMouseEnter={() => setHoveredTrendPoint(index)} onMouseLeave={() => setHoveredTrendPoint(null)}>
                        <circle cx={x} cy={totalY} r={hoveredTrendPoint === index ? 3.5 : 2} fill="#5c24ff" stroke="#ffffff" strokeWidth="0.8" />
                      </g>
                    );
                  })}

                  {trendDates.map((date, idx) => (
                    <text key={idx} x={40 + idx * 73.3} y="100" textAnchor="middle" className="text-[7.5px] fill-slate-400 font-bold">
                      {date}
                    </text>
                  ))}
                </svg>
              )}
            </div>
          </div>

          {/* Leads by Source Donut (3 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 md:col-span-6 lg:col-span-3 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="pb-0.5 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                Leads by Source
              </h3>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center px-1 gap-4 mt-1 overflow-hidden">
              {sourceSlices.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 font-medium">
                  No source data available
                </div>
              ) : (
                <>
                  <div className="relative flex justify-center items-center flex-shrink-0">
                    <svg width="90" height="90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="38" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                      {sourceSlicesWithOffsets.map((slice) => {
                        const r = 38;
                        const c = 2 * Math.PI * r;
                        const strokeDash = (slice.percentage / 100) * c;
                        const strokeOffset = c - (slice.offset / 100) * c;

                        return (
                          <circle
                            key={slice.label}
                            cx="50"
                            cy="50"
                            r={r}
                            fill="transparent"
                            stroke={slice.color}
                            strokeWidth={12}
                            strokeDasharray={`${strokeDash} ${c}`}
                            strokeDashoffset={strokeOffset}
                            transform="rotate(-90 50 50)"
                            className="transition-all duration-100"
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none leading-none">
                      <span className="text-[10px] font-black text-slate-800">
                        {totalLeadsCount.toLocaleString()}
                      </span>
                      <span className="text-[6.5px] text-slate-400 font-black uppercase mt-0.5 text-center">
                        Leads
                      </span>
                    </div>
                  </div>

                  <div className="w-[140px] space-y-[1px] text-[7.5px] font-bold text-slate-500 leading-none flex-shrink-0">
                    {sourceSlices.map((slice) => (
                      <div
                        key={slice.label}
                        className="flex items-center justify-between p-0.25 rounded"
                      >
                        <span className="flex items-center gap-0.5"><span className="h-1 w-1 rounded-full flex-shrink-0" style={{ backgroundColor: slice.color }}></span>{slice.label}</span>
                        <span className="text-slate-800 font-extrabold ml-1">{slice.percentage}% <span className="text-slate-400 font-normal">({slice.count})</span></span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link href="/branch-manager/branch-reports" className="block flex-shrink-0 text-center pt-1 border-t border-slate-100 text-[8.5px] font-bold text-[#5c24ff] hover:text-[#4f1ee0] w-full">
              View Full Report
            </Link>
          </div>

          {/* Fee Collection Overview Gauge (3 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 md:col-span-6 lg:col-span-3 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="pb-0.5 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                Fee Collection Overview
              </h3>
            </div>

            <div className="flex-1 min-h-0 flex flex-col sm:flex-row items-center justify-between px-1 gap-4 mt-2 overflow-hidden">
              <div className="relative w-32 h-16 flex items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 100 55" className="absolute top-0 left-0 w-full h-full overflow-visible">
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#f1f5f9" strokeWidth="8" strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#ef4444" strokeWidth="8" strokeDasharray={`${overdueDash.toFixed(2)} 125.6`} strokeDashoffset={overdueOffset.toFixed(2)} strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#f97316" strokeWidth="8" strokeDasharray={`${pendingDash.toFixed(2)} 125.6`} strokeDashoffset={pendingOffset.toFixed(2)} strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray={`${collectedDash.toFixed(2)} 125.6`} strokeDashoffset={collectedOffset.toFixed(2)} strokeLinecap="round" />
                </svg>
                <div className="flex flex-col items-center leading-none text-center mt-6 z-10 pointer-events-none select-none">
                  <span className="text-[12px] font-black text-slate-800">₹ {stats.feeCollected.toLocaleString()}</span>
                  <span className="text-[7.5px] text-slate-400 font-extrabold uppercase mt-0.5">Collected</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-[10px] sm:text-xs font-semibold text-slate-500 pl-4 w-full">
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span>Collected</span>
                  </span>
                  <span className="text-slate-850 font-black">₹ {stats.feeCollected.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                    <span>Pending</span>
                  </span>
                  <span className="text-slate-850 font-black">₹ {stats.feePending.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500"></span>
                    <span>Overdue</span>
                  </span>
                  <span className="text-slate-850 font-black">₹ {stats.feeOverdue.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <Link href="/branch-manager/fee-collection" className="block flex-shrink-0 text-center pt-1 border-t border-slate-100 text-[8.5px] font-bold text-[#5c24ff] hover:text-[#4f1ee0] w-full">
              View Full Report
            </Link>
          </div>
        </div>

        {/* Bottom Row: Recent Leads, Top Performing Telecallers, and Quick Actions */}
        <div className="grid grid-cols-12 gap-6">
          {/* Recent Leads Table (5 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 lg:col-span-5 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="pb-0.5 flex-shrink-0">
              <h3 className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">
                Recent Leads
              </h3>
            </div>

            <div className="flex-1 min-h-0 mt-0.5 overflow-hidden">
              {leads.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-medium">
                  No recent leads in Supabase.
                </div>
              ) : (
                <table className="w-full text-left border-collapse h-full">
                  <thead>
                    <tr className="text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                      <th className="pb-0.5 text-left">LEAD NAME</th>
                      <th className="pb-0.5 text-left">SOURCE</th>
                      <th className="pb-0.5 text-left">COURSE</th>
                      <th className="pb-0.5 text-left">COUNSELLOR</th>
                      <th className="pb-0.5 text-center">STATUS</th>
                      <th className="pb-0.5 text-right pr-2">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70 text-[9.5px] leading-none">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-1 font-bold text-slate-800">{lead.name}</td>
                        <td className="py-1 text-slate-500 font-medium">{lead.source}</td>
                        <td className="py-1 text-slate-500 font-medium">{lead.course}</td>
                        <td className="py-1 text-slate-500 font-medium">{lead.counsellor}</td>
                        <td className="py-1 text-center">
                          <span className={`inline-block text-[8px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(lead.status)}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-1 text-right">
                          <div className="flex items-center justify-end gap-2 pr-2 text-slate-400">
                            <Link href={`/branch-manager/leads?search=${lead.name}`} className="hover:text-[#5c24ff] transition-colors p-0.5 rounded-sm hover:bg-slate-50 cursor-pointer" title="View Details">
                              <Eye className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <Link href="/branch-manager/leads" className="block flex-shrink-0 text-center pt-1.5 border-t border-slate-100 text-[8.5px] font-bold text-[#5c24ff] hover:text-[#4f1ee0] w-full mt-1">
              View All Leads
            </Link>
          </div>

          {/* Top Performing Telecallers (4 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 md:col-span-6 lg:col-span-4 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="pb-0.5 flex-shrink-0">
              <h3 className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">
                Top Performing Telecallers
              </h3>
            </div>

            <div className="flex-1 min-h-0 mt-0.5 overflow-hidden">
              {telecallers.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-medium">
                  No telecaller data recorded in Supabase.
                </div>
              ) : (
                <table className="w-full text-left border-collapse h-full">
                  <thead>
                    <tr className="text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                      <th className="pb-0.5">Telecaller</th>
                      <th className="pb-0.5 text-center">Enq</th>
                      <th className="pb-0.5 text-center">App</th>
                      <th className="pb-0.5 text-center">Adm</th>
                      <th className="pb-0.5 text-right font-black">Conv. Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/70 text-[9.5px] leading-none">
                    {telecallers.map((t) => (
                      <tr key={t.name} className="hover:bg-slate-50/50 transition-colors font-semibold">
                        <td className="py-1 font-bold text-slate-800"><Link href={`/branch-manager/telecallers?search=${t.name}`} className="hover:text-[#5c24ff] transition-colors">{t.name}</Link></td>
                        <td className="py-1 text-center text-slate-500 font-semibold">{t.enquiries}</td>
                        <td className="py-1 text-center text-slate-500 font-semibold">{t.applications}</td>
                        <td className="py-1 text-center text-slate-800 font-black">{t.admissions}</td>
                        <td className="py-1 text-right text-indigo-600 font-black">{t.rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <Link href="/branch-manager/telecallers" className="block flex-shrink-0 text-center pt-1.5 border-t border-slate-100 text-[8.5px] font-bold text-[#5c24ff] hover:text-[#4f1ee0] w-full">
              View All Telecallers
            </Link>
          </div>

          {/* Quick Actions Card (3 cols) */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-3xs col-span-12 md:col-span-6 lg:col-span-3 flex flex-col justify-between overflow-hidden min-h-[235px]">
            <div className="pb-1 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">
                Quick Actions
              </h3>
            </div>

            <div className="flex-1 mt-3 grid grid-cols-3 gap-2 sm:gap-2.5">
              {[
                { name: "Staff", path: "/branch-manager/staff", icon: UserCheck, color: "bg-blue-50 text-blue-600 border-blue-500/20 hover:bg-blue-50/40" },
                { name: "Announcements", path: "/branch-manager/announcements", icon: Megaphone, color: "bg-amber-50 text-amber-600 border-amber-500/20 hover:bg-amber-50/40" },
                { name: "Messages", path: "/branch-manager/messages", icon: MessageSquare, color: "bg-indigo-50 text-[#5c24ff] border-indigo-500/20 hover:bg-indigo-50/40" },
                { name: "Placements", path: "/branch-manager/placement", icon: Target, color: "bg-rose-50 text-rose-600 border-rose-500/20 hover:bg-rose-50/40" },
                { name: "Internship", path: "/branch-manager/internship", icon: Briefcase, color: "bg-emerald-50 text-emerald-600 border-emerald-500/20 hover:bg-emerald-50/40" },
                { name: "Expenses", path: "/branch-manager/expenses", icon: DollarSign, color: "bg-teal-50 text-teal-600 border-teal-500/20 hover:bg-teal-50/40" }
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.name}
                    href={act.path}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50/60 hover:bg-slate-50 border border-slate-150/40 hover:border-slate-200/80 transition-all text-center cursor-pointer select-none group shadow-4xs"
                  >
                    <div className={`${act.color.split(" ")[0]} ${act.color.split(" ")[1]} p-1.5 rounded-lg flex items-center justify-center w-8 h-8 transition-transform group-hover:scale-105`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-[8.5px] font-bold text-slate-600 group-hover:text-slate-900 mt-1.5 block tracking-tight leading-none">
                      {act.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
