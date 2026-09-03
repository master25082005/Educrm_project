"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Eye,
  UserCheck,
  Users,
  Megaphone,
  MessageSquare,
  Target,
  Briefcase,
  DollarSign,
  IndianRupee,
  Receipt,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface KPIData {
  label: string;
  value: string;
  icon: any;
  bgIcon: string;
  colorIcon: string;
  borderIcon: string;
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
  const [selectedAdmission, setSelectedAdmission] = useState<Lead | null>(null);

  // Real data state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [stats, setStats] = useState({
    totalLeads: 0,
    newEnquiries: 0,
    admissions: 0,
    totalStudents: 0,
    staffCount: 0,
    feeCollected: 0,
    feePending: 0,
    feeOverdue: 0,
    expensesAmount: 0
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
      // Parallel Data Fetching
      const [
        { data: leadsData },
        { count: admissionsCount },
        { count: studentsCount },
        { count: staffCount },
        { data: feeData },
        { data: expensesData },
        { data: telecallersData }
      ] = await Promise.all([
        supabase.from("leads").select("*").order("created_at", { ascending: false }),
        supabase.from("admissions").select("*", { count: "exact", head: true }),
        supabase.from("students").select("*", { count: "exact", head: true }),
        supabase.from("users").select("*", { count: "exact", head: true }),
        supabase.from("fee_collections").select("*"),
        supabase.from("expenses").select("*"),
        supabase.from("telecallers").select("*")
      ]);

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
        const colors = ["#613AF5", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6"];
        const slices = Object.entries(sourceCounts).map(([label, count], idx) => ({
          label,
          count,
          percentage: parseFloat(((count / totalL) * 100).toFixed(1)),
          color: colors[idx % colors.length]
        }));
        setSourceSlices(slices);
      }

      // Process Fee Collection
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

      // Process Expenses
      let totalExp = 0;
      if (expensesData) {
        expensesData.forEach((e: any) => {
          totalExp += Number(e.amount || 0);
        });
      }

      // Process Telecallers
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
        staffCount: staffCount || 0,
        feeCollected: collected,
        feePending: pending,
        feeOverdue: overdue,
        expensesAmount: totalExp
      });
    } catch (err) {
      console.warn("Supabase fetch notice:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to realtime updates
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

  // Modal keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedAdmission(null);
    };
    if (selectedAdmission) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedAdmission]);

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

  const kpis: KPIData[] = [
    { 
      label: "Admissions", 
      value: stats.admissions.toLocaleString(), 
      icon: UserCheck, 
      bgIcon: "bg-indigo-50", 
      colorIcon: "text-indigo-600",
      borderIcon: "border-indigo-100/60",
      hoverBorderCard: "hover:border-indigo-300",
      path: "/branch-manager/admissions"
    },
    { 
      label: "Total Students", 
      value: totalStudentsCount.toLocaleString(), 
      icon: Users, 
      bgIcon: "bg-violet-50", 
      colorIcon: "text-violet-600",
      borderIcon: "border-violet-100/60",
      hoverBorderCard: "hover:border-violet-300",
      path: "/branch-manager/students"
    },
    { 
      label: "Staff Members", 
      value: stats.staffCount.toLocaleString(), 
      icon: UserCheck, 
      bgIcon: "bg-emerald-50", 
      colorIcon: "text-emerald-600",
      borderIcon: "border-emerald-100/60",
      hoverBorderCard: "hover:border-emerald-300",
      path: "/branch-manager/staff"
    },
    { 
      label: "Fee Collection", 
      value: `₹${stats.feeCollected.toLocaleString()}`, 
      icon: IndianRupee, 
      bgIcon: "bg-rose-50", 
      colorIcon: "text-rose-600",
      borderIcon: "border-rose-100/60",
      hoverBorderCard: "hover:border-rose-300",
      path: "/branch-manager/fee-collection"
    },
    { 
      label: "Expenses", 
      value: `₹${stats.expensesAmount.toLocaleString()}`, 
      icon: Receipt, 
      bgIcon: "bg-amber-50", 
      colorIcon: "text-amber-600",
      borderIcon: "border-amber-100/60",
      hoverBorderCard: "hover:border-amber-300",
      path: "/branch-manager/expenses"
    }
  ];

  const getStatusBadge = (status: Lead["status"]) => {
    switch (status) {
      case "New":
      case "Converted":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "In Progress":
      case "Follow Up":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Interested":
      case "Contacted":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="flex-grow flex-1 min-h-0 overflow-y-auto p-5 space-y-6 bg-slate-50/40 select-none font-sans">
      
      {/* 1. Redesigned KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 flex-shrink-0">
        {kpis.map((kpi) => {
          const IconComponent = kpi.icon;
          return (
            <Link
              href={kpi.path || "/branch-manager"}
              key={kpi.label}
              className={`bg-white border border-slate-200/60 rounded-2xl py-3.5 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 ${kpi.hoverBorderCard} hover:shadow-md cursor-pointer block`}
            >
              <div className={`w-10 h-10 rounded-xl ${kpi.bgIcon} ${kpi.colorIcon} flex items-center justify-center border ${kpi.borderIcon} flex-shrink-0`}>
                <IconComponent className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[22px] font-bold text-slate-800 block leading-tight truncate">
                  {kpi.value}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block truncate">
                  {kpi.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="space-y-6 flex-1 min-h-0">
        {/* Top Row: Lead Trend, Leads by Source, and Fee Collection Overview */}
        <div className="grid grid-cols-12 gap-6">
          
          {/* Lead Trend Line Chart (6 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm col-span-12 lg:col-span-6 flex flex-col justify-between overflow-hidden min-h-[300px]">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Lead Trend
              </h3>
              <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 leading-none">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#613AF5]"></span>Total</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#10b981]"></span>New</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#0ea5e9]"></span>Conv</span>
              </div>
            </div>

            <div className="relative flex-1 min-h-0 w-full mt-3 flex items-center justify-center">
              {stats.totalLeads === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-semibold">
                  No lead trend data recorded in Supabase.
                </div>
              ) : (
                <svg viewBox="0 0 500 100" className="w-full h-full overflow-visible">
                  <line x1="30" y1="10" x2="480" y2="10" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="40" x2="480" y2="40" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="70" x2="480" y2="70" stroke="#f8fafc" strokeWidth="1" />
                  <line x1="30" y1="90" x2="480" y2="90" stroke="#e2e8f0" strokeWidth="1" />

                  <path d={generatePath("total")} fill="none" stroke="#613AF5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={generatePath("newLeads")} fill="none" stroke="#10b981" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={generatePath("converted")} fill="none" stroke="#0ea5e9" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />

                  {trendData.map((d, index) => {
                    const x = 40 + index * 73.3;
                    const maxVal = Math.max(...trendData.map((item) => item.total), 10);
                    const totalY = 90 - (d.total / maxVal) * 80;
                    return (
                      <g key={index} onMouseEnter={() => setHoveredTrendPoint(index)} onMouseLeave={() => setHoveredTrendPoint(null)}>
                        <circle cx={x} cy={totalY} r={hoveredTrendPoint === index ? 3.5 : 2} fill="#613AF5" stroke="#ffffff" strokeWidth="0.8" />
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
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm col-span-12 md:col-span-6 lg:col-span-3 flex flex-col overflow-hidden min-h-[300px]">
            <div className="pb-3 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Leads by Source
              </h3>
            </div>

            <div className="flex-1 flex flex-col items-center justify-between pt-3">
              {sourceSlices.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-semibold my-auto">
                  No source data recorded in Supabase.
                </div>
              ) : (
                <>
                  <div className="relative flex justify-center items-center my-1 flex-shrink-0">
                    <svg width="115" height="115" viewBox="0 0 100 100">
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
                            className="transition-all duration-300"
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none leading-none">
                      <span className="text-[14px] font-extrabold text-slate-800">
                        {totalLeadsCount.toLocaleString()}
                      </span>
                      <span className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 text-center">
                        Leads
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-1.5 text-[12px] font-semibold text-slate-600 border-t border-slate-100/60 pt-3">
                    {sourceSlices.map((slice) => (
                      <div
                        key={slice.label}
                        className="flex items-center justify-between py-0.5 border-b border-slate-50 last:border-0"
                      >
                        <span className="flex items-center gap-2 text-slate-600 font-medium">
                          <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: slice.color }}></span>
                          <span>{slice.label}</span>
                        </span>
                        <span className="text-slate-800 font-bold">
                          {slice.percentage}% <span className="text-slate-400 font-medium text-[11px]">({slice.count})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Fee Collection Overview Gauge (3 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm col-span-12 md:col-span-6 lg:col-span-3 flex flex-col overflow-hidden min-h-[300px]">
            <div className="pb-3 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Fee Collection Overview
              </h3>
            </div>

            <div className="flex-1 flex flex-col items-center justify-between pt-3">
              <div className="relative w-44 h-22 flex items-center justify-center flex-shrink-0 my-1">
                <svg viewBox="0 0 100 55" className="w-full h-full overflow-visible">
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#f1f5f9" strokeWidth="8" strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#ef4444" strokeWidth="8" strokeDasharray={`${overdueDash.toFixed(2)} 125.6`} strokeDashoffset={overdueOffset.toFixed(2)} strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#f97316" strokeWidth="8" strokeDasharray={`${pendingDash.toFixed(2)} 125.6`} strokeDashoffset={pendingOffset.toFixed(2)} strokeLinecap="round" />
                  <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray={`${collectedDash.toFixed(2)} 125.6`} strokeDashoffset={collectedOffset.toFixed(2)} strokeLinecap="round" />
                </svg>
                <div className="flex flex-col items-center leading-none text-center mt-7 z-10 pointer-events-none select-none">
                  <span className="text-[13px] font-black text-slate-800">₹{stats.feeCollected.toLocaleString()}</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Collected</span>
                </div>
              </div>

              <div className="w-full space-y-1.5 text-[12px] font-semibold text-slate-600 border-t border-slate-100/60 pt-3">
                <div className="flex items-center justify-between py-0.5 border-b border-slate-50">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-slate-600 font-medium">Collected</span>
                  </span>
                  <span className="text-slate-800 font-bold">₹{stats.feeCollected.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-0.5 border-b border-slate-50">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                    <span className="text-slate-600 font-medium">Pending</span>
                  </span>
                  <span className="text-slate-850 font-bold">₹{stats.feePending.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-0.5">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500"></span>
                    <span className="text-slate-600 font-medium">Overdue</span>
                  </span>
                  <span className="text-slate-800 font-bold">₹{stats.feeOverdue.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Recent Admissions Table & Top Performing Telecallers Table (Rebalanced 7:5 Grid) */}
        <div className="grid grid-cols-12 gap-6">
          
          {/* Recent Admissions Table (Rebalanced col-span-7, Clickable rows without Action column) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden col-span-12 lg:col-span-7">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight">
                Recent Admissions
              </h3>
            </div>

            <div className="overflow-x-auto w-full flex-1">
              <table className="w-full text-left border-collapse min-w-[420px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4">Student Name</th>
                    <th className="py-2.5 px-3">Course</th>
                    <th className="py-2.5 px-3">Counsellor</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No recent admissions recorded in Supabase.
                      </td>
                    </tr>
                  ) : (
                    leads.slice(0, 5).map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedAdmission(lead)}
                        className="hover:bg-violet-50/40 cursor-pointer transition-colors duration-150 text-[12px] group"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-800 group-hover:text-[#613AF5] transition-colors">{lead.name}</td>
                        <td className="py-3 px-3 font-semibold text-slate-700">{lead.course}</td>
                        <td className="py-3 px-3 font-medium text-slate-500">{lead.counsellor}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(lead.status)}`}>
                            {lead.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Performing Telecallers Table (Rebalanced col-span-5) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden col-span-12 lg:col-span-5">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight">
                Top Performing Telecallers
              </h3>
            </div>

            <div className="overflow-x-auto w-full flex-1">
              <table className="w-full text-left border-collapse min-w-[380px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4">Telecaller</th>
                    <th className="py-2.5 px-3 text-center">Enq</th>
                    <th className="py-2.5 px-3 text-center">App</th>
                    <th className="py-2.5 px-3 text-center">Adm</th>
                    <th className="py-2.5 px-4 text-right">Conv. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {telecallers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No telecaller data recorded in Supabase.
                      </td>
                    </tr>
                  ) : (
                    telecallers.map((t) => (
                      <tr key={t.name} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        <td className="py-3 px-4 font-semibold text-slate-800">{t.name}</td>
                        <td className="py-3 px-3 text-center text-slate-600 font-medium">{t.enquiries}</td>
                        <td className="py-3 px-3 text-center text-slate-600 font-medium">{t.applications}</td>
                        <td className="py-3 px-3 text-center text-slate-800 font-semibold">{t.admissions}</td>
                        <td className="py-3 px-4 text-right font-bold text-violet-600">
                          <span className="inline-flex items-center px-2 py-0.5 bg-violet-50 text-[#613AF5] rounded-lg text-[11px] font-bold border border-violet-100/60">
                            {t.rate}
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
      </div>

      {/* Admission Details Popup Modal */}
      {selectedAdmission && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedAdmission(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-100 text-[#613AF5] flex items-center justify-center font-bold text-sm shadow-xs">
                  {selectedAdmission.avatar || "S"}
                </div>
                <div>
                  <h3 className="font-extrabold text-[15px] text-slate-800 leading-tight">
                    Admission Details
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                    Record ID: #{selectedAdmission.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAdmission(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Details */}
            <div className="p-5 space-y-4 text-[13px]">
              <div>
                <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Student Name
                </label>
                <p className="font-bold text-slate-800 text-[14px]">
                  {selectedAdmission.name || "N/A"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                    Course
                  </label>
                  <p className="font-semibold text-slate-700">
                    {selectedAdmission.course || "N/A"}
                  </p>
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                    Counsellor
                  </label>
                  <p className="font-semibold text-slate-700">
                    {selectedAdmission.counsellor || "Unassigned"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                    Status
                  </label>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(selectedAdmission.status)}`}>
                    {selectedAdmission.status}
                  </span>
                </div>

                <div>
                  <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                    Lead Source
                  </label>
                  <p className="font-semibold text-slate-700">
                    {selectedAdmission.source || "Direct"}
                  </p>
                </div>
              </div>

              {selectedAdmission.time && (
                <div className="pt-1">
                  <label className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                    Time / Date Created
                  </label>
                  <p className="font-medium text-slate-600">
                    {selectedAdmission.time}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedAdmission(null)}
                className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
