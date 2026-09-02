"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LuCalendarDays,
  LuChevronDown,
  LuPhone,
  LuClock,
  LuPhoneCall,
  LuRefreshCw,
  LuTarget,
  LuX,
  LuLightbulb,
  LuChevronRight,
  LuTrendingUp,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import {
  getTelecallerDashboardStats,
  getCallQueue,
  getFollowUps,
} from "@/app/telecaller/actions";
import CallModal from "@/components/telecaller/CallModal";

const getSingleValue = (val: any) => {
  if (Array.isArray(val)) return val[0];
  return val;
};

export default function Dashboard() {
  const router = useRouter();
  const [dateRange, setDateRange] = useState(() => {
    const d = new Date();
    const end = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    d.setDate(d.getDate() - 6);
    const start = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${start} – ${end}`;
  });
  const [fromDateInput, setFromDateInput] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split("T")[0];
  });
  const [toDateInput, setToDateInput] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Statistics state
  const [stats, setStats] = useState({
    totalCalls: 0,
    totalCallsTrend: 0,
    connectedCalls: 0,
    connectedCallsTrend: 0,
    newLeads: 0,
    newLeadsTrend: 0,
    followUps: 0,
    followUpsTrend: 0,
    conversions: 0,
    conversionsTrend: 0,
    conversionRate: 0,
    conversionRateTrend: 0,
  });

  // Chart data state
  const [weeklyActivity, setWeeklyActivity] = useState([
    { day: "Mon", calls: 0 },
    { day: "Tue", calls: 0 },
    { day: "Wed", calls: 0 },
    { day: "Thu", calls: 0 },
    { day: "Fri", calls: 0 },
    { day: "Sat", calls: 0 },
    { day: "Sun", calls: 0 },
  ]);
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);

  // Conversion funnel state
  const [funnelData, setFunnelData] = useState([
    { label: "New Leads", val: 0, pct: "0%", color: "bg-[#38BDF8]" },
    { label: "Contacted", val: 0, pct: "0%", color: "bg-[#4F46E5]" },
    { label: "Interested", val: 0, pct: "0%", color: "bg-amber-500" },
    { label: "Converted", val: 0, pct: "0%", color: "bg-emerald-500" },
  ]);

  // Call queue state
  const [callQueue, setCallQueue] = useState<any[]>([]);

  // Call outcomes state
  const [outcomes, setOutcomes] = useState({
    answeredPct: 0,
    missedPct: 0,
    ringingPct: 0,
    totalCalls: 0,
  });

  // Upcoming follow ups state
  const [upcomingFollowUps, setUpcomingFollowUps] = useState<any[]>([]);

  // Call Modal States
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const [statsResult, queueResult, followUpsResult] = await Promise.all([
        getTelecallerDashboardStats({ from: fromDateInput, to: toDateInput }),
        getCallQueue(),
        getFollowUps(),
      ]);

      if (statsResult.success && statsResult.stats) {
        setStats(prev => ({
          ...prev,
          ...statsResult.stats,
        }));
        if (statsResult.weeklyActivity) setWeeklyActivity(statsResult.weeklyActivity);
        if (statsResult.funnelData) setFunnelData(statsResult.funnelData);
        if (statsResult.outcomes) setOutcomes(statsResult.outcomes);
      } else if (!statsResult.success) {
        setError(statsResult.error || "Failed to load telecaller dashboard stats.");
      }

      if (queueResult.success && queueResult.calls) {
        setCallQueue(
          queueResult.calls.slice(0, 5).map((q: any) => {
            return {
              id: q.id,
              leadId: q.leadId,
              name: q.name,
              phone: q.phone,
              email: q.email,
              course: q.course,
              leadStatus: q.leadStatus,
              time: q.time,
              status: q.disposition,
            };
          })
        );
      }

      if (followUpsResult.success && followUpsResult.followUps) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        setUpcomingFollowUps(
          followUpsResult.followUps
            .filter((f: any) => f.status === "Pending" || f.status === "Upcoming")
            .slice(0, 5)
            .map((f: any) => {
              const leadObj = getSingleValue(f.leads);
              const schedDate = new Date(f.scheduled_at);

              let timeStr = "";
              if (schedDate.toDateString() === today.toDateString()) {
                timeStr = `Today, ${schedDate.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}`;
              } else if (schedDate.toDateString() === tomorrow.toDateString()) {
                timeStr = `Tomorrow, ${schedDate.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}`;
              } else {
                timeStr = schedDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                });
              }

              return {
                id: f.id,
                name: leadObj?.name || "Unknown",
                course: leadObj?.course || "-",
                time: timeStr,
                notes: f.remarks || "No notes",
              };
            })
        );
      }
    } catch (err: any) {
      console.error("Error loading dashboard data:", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  // 1. Sync global topbar date filter from sessionStorage (polls every 500ms for changes)
  useEffect(() => {
    const checkSessionStorage = () => {
      if (typeof window !== "undefined") {
        const startStr = sessionStorage.getItem("role_layout_start_date");
        const endStr = sessionStorage.getItem("role_layout_end_date");
        if (startStr) {
          const fromDate = startStr.split("T")[0];
          if (fromDate !== fromDateInput) {
            setFromDateInput(fromDate);
          }
        }
        if (endStr) {
          const toDate = endStr.split("T")[0];
          if (toDate !== toDateInput) {
            setToDateInput(toDate);
          }
        }
      }
    };

    checkSessionStorage();
    const interval = setInterval(checkSessionStorage, 500);
    return () => clearInterval(interval);
  }, [fromDateInput, toDateInput]);

  // 2. Fetch dashboard stats and set up realtime listeners
  useEffect(() => {
    fetchDashboardData();

    // Subscribe to changes on leads, calls, and follow_ups for realtime updates
    const leadsChannel = supabase
      .channel('dashboard-leads-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    const callsChannel = supabase
      .channel('dashboard-calls-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calls' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    const followUpsChannel = supabase
      .channel('dashboard-followups-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'follow_ups' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
      supabase.removeChannel(callsChannel);
      supabase.removeChannel(followUpsChannel);
    };
  }, [fromDateInput, toDateInput]);

  const kpiData = useMemo(
    () => [
      { id: "calls", title: "Total Calls", value: stats.totalCalls, color: "text-[#4F46E5] bg-indigo-50", icon: LuPhone, href: "/telecaller/call-queue", hoverBorder: "hover:border-[#4F46E5] hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
      { id: "answered", title: "Connected Calls", value: stats.connectedCalls, color: "text-sky-600 bg-sky-50", icon: LuPhoneCall, href: "/telecaller/call-history", hoverBorder: "hover:border-sky-500 hover:bg-sky-50/40 hover:shadow-sky-500/10 hover:shadow-lg" },
      { id: "leads", title: "New Leads", value: stats.newLeads, color: "text-amber-600 bg-amber-50", icon: LuTarget, href: "/telecaller/my-leads", hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
      { id: "followups", title: "Follow Ups", value: stats.followUps, color: "text-rose-600 bg-rose-50", icon: LuClock, href: "/telecaller/follow-ups", hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
      { id: "converted", title: "Conversions", value: stats.conversions, color: "text-emerald-600 bg-emerald-50", icon: LuRefreshCw, href: "/telecaller/lead-reports", hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
      { id: "rate", title: "Conversion Rate", value: `${stats.conversionRate}%`, color: "text-[#4F46E5] bg-indigo-50", icon: LuTrendingUp, href: "/telecaller/lead-reports", hoverBorder: "hover:border-[#4F46E5] hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
    ],
    [stats]
  );

  // SVGCircle metrics based on outcomes percentages
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.3
  const answeredStroke = (outcomes.answeredPct / 100) * circumference;
  const missedStroke = (outcomes.missedPct / 100) * circumference;
  const ringingStroke = (outcomes.ringingPct / 100) * circumference;

  const answeredOffset = 0;
  const missedOffset = -answeredStroke;
  const ringingOffset = -(answeredStroke + missedStroke);

  // Render Premium Initial Loader / Skeleton
  if (loading && stats.totalCalls === 0 && callQueue.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-2.5 p-6 text-center font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-[#4F46E5]"></div>
        <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading dashboard analytics...</p>
      </div>
    );
  }

  return (
    <div className="edu-dashboard max-w-[1400px] mx-auto p-3 sm:p-6 flex flex-col gap-3 sm:gap-4 text-left font-sans">
      
      {/* Call Modal Overlay */}
      <CallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        onSuccess={(msg) => {
          fetchDashboardData();
        }}
        lead={selectedLead}
      />

      {/* Header (Filters button removed) */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Telecaller Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Analyze calling trends and lead conversions.</p>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded-lg">
              {error}
            </span>
          )}
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-350 border-t-[#4F46E5]"></div>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-4 shrink-0">
        {kpiData.map((kpi) => (
          <div
            key={kpi.id}
            onClick={() => router.push(kpi.href)}
            className={cn(
              "bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 select-none group",
              kpi.hoverBorder
            )}
          >
            <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
              <kpi.icon size={18} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
              <span className="text-xl font-black text-slate-900 mt-0.5 block leading-tight">{kpi.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6">
        
        {/* Left main area (xl:col-span-8) */}
        <div className="xl:col-span-8 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* Interactive Call Activity (Weekly) Chart */}
            <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-bold text-slate-900 block">Call Activity (Weekly)</span>
                {activeBarIdx !== null && (
                  <span className="text-[10px] font-bold text-[#4F46E5] bg-indigo-50 px-2 py-0.5 rounded-md transition-all">
                    {weeklyActivity[activeBarIdx].day}: {weeklyActivity[activeBarIdx].calls} Calls
                  </span>
                )}
              </div>
              <div className="h-32 flex items-end justify-between gap-2.5 px-1 relative">
                {weeklyActivity.map((bar, idx) => {
                  const maxCalls = Math.max(...weeklyActivity.map(w => w.calls), 1);
                  const barHeight = Math.max((bar.calls / maxCalls) * 100, 8);
                  const isSelected = activeBarIdx === idx;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center flex-1 cursor-pointer group relative"
                      onMouseEnter={() => setActiveBarIdx(idx)}
                      onMouseLeave={() => setActiveBarIdx(null)}
                      onClick={() => setActiveBarIdx(activeBarIdx === idx ? null : idx)}
                    >
                      {/* Tooltip on hover/touch */}
                      <div
                        className={cn(
                          "absolute -top-7 z-10 px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px] font-bold shadow-md pointer-events-none transition-all duration-200 whitespace-nowrap opacity-0 scale-95",
                          isSelected && "opacity-100 scale-100 -top-8"
                        )}
                      >
                        {bar.calls} calls
                      </div>

                      <div className="w-full bg-slate-100 rounded-t-lg h-24 flex items-end overflow-hidden p-0.5">
                        <div
                          className={cn(
                            "w-full rounded-t-md transition-all duration-300",
                            isSelected
                              ? "bg-[#4F46E5] shadow-md shadow-indigo-500/20"
                              : "bg-[#613AF5]/75 group-hover:bg-[#613AF5]"
                          )}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-[9px] font-bold mt-2 transition-colors",
                          isSelected ? "text-[#4F46E5]" : "text-slate-400 group-hover:text-slate-700"
                        )}
                      >
                        {bar.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lead Status Funnel */}
            <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">Lead Conversion Funnel</span>
              <div className="space-y-3">
                {funnelData.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="text-slate-450">{item.label}</span>
                      <span className="text-slate-800">{item.val} ({item.pct})</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all duration-500", item.color)} style={{ width: item.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Today's Call Queue list (Admission Manager Table Style) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <span className="text-[12px] font-bold text-slate-900">Today's Call Queue</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-[#613AF5] border border-violet-100">
                {callQueue.length} Pending
              </span>
            </div>
            
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Contact</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Last Dial Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {callQueue.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold italic">
                        No pending calls in queue.
                      </td>
                    </tr>
                  ) : (
                    callQueue.map((lead, idx) => (
                      <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                        <td className="py-3 px-4">
                          <div>
                            <strong className="font-bold text-slate-800 leading-tight block">{lead.name}</strong>
                            <span className="text-[10px] text-slate-400 font-medium block">{lead.phone}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#613AF5]">{lead.course}</td>
                        <td className="py-3 px-4 text-slate-600 font-medium">{lead.time}</td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLead({
                                  id: lead.leadId,
                                  name: lead.name,
                                  phone: lead.phone,
                                  course: lead.course,
                                  status: lead.leadStatus,
                                });
                                setIsCallModalOpen(true);
                              }}
                              className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] font-bold transition-all cursor-pointer shadow-xs"
                            >
                              <LuPhone size={11} className="fill-emerald-700/20" />
                              <span>Call</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right sidebar area (xl:col-span-4) */}
        <div className="xl:col-span-4 space-y-4 sm:space-y-6">
          {/* Call Outcome Breakdown */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Call Outcomes</span>
            <div className="relative flex items-center justify-center h-28 my-1">
              {outcomes.totalCalls > 0 ? (
                <>
                  <svg viewBox="0 0 100 100" className="w-24 h-24 transform -rotate-90">
                    {/* Background grey circle */}
                    <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#E2E8F0" strokeWidth="12" />
                    {/* Answered */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="transparent"
                      stroke="#10B981"
                      strokeWidth="12"
                      strokeDasharray={`${answeredStroke} ${circumference}`}
                      strokeDashoffset={answeredOffset}
                      className="transition-all duration-500"
                    />
                    {/* Missed */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="transparent"
                      stroke="#EF4444"
                      strokeWidth="12"
                      strokeDasharray={`${missedStroke} ${circumference}`}
                      strokeDashoffset={missedOffset}
                      className="transition-all duration-500"
                    />
                    {/* Ringing/No Answer */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="transparent"
                      stroke="#FBBF24"
                      strokeWidth="12"
                      strokeDasharray={`${ringingStroke} ${circumference}`}
                      strokeDashoffset={ringingOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute text-center flex flex-col items-center justify-center leading-none">
                    <span className="text-[10px] font-black text-slate-900">{outcomes.totalCalls} Calls</span>
                    <span className="text-[8px] text-slate-400 font-bold mt-0.5">Total</span>
                  </div>
                </>
              ) : (
                <div className="text-[11px] text-slate-400 font-bold italic py-8 text-center">
                  No calls recorded in this range.
                </div>
              )}
            </div>
            {outcomes.totalCalls > 0 && (
              <div className="flex flex-col gap-1.5 text-[9px] font-bold text-slate-500 mt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <span>Answered</span>
                  </div>
                  <span className="text-slate-800">{outcomes.answeredPct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                    <span>Missed</span>
                  </div>
                  <span className="text-slate-800">{outcomes.missedPct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                    <span>Ringing / No Ans</span>
                  </div>
                  <span className="text-slate-800">{outcomes.ringingPct}%</span>
                </div>
              </div>
            )}
          </div>

          {/* Follow Ups schedule (View All button removed) */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 text-left">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Upcoming Follow Ups</span>
            <div className="space-y-3">
              {upcomingFollowUps.length === 0 ? (
                <p className="text-xs text-slate-400 font-semibold italic py-2 text-center">
                  No upcoming follow ups.
                </p>
              ) : (
                upcomingFollowUps.map((item, idx) => (
                  <div key={idx} className="border-l-2 border-indigo-500 pl-3 py-0.5">
                    <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                      <span>{item.name} ({item.course})</span>
                      <span>{item.time}</span>
                    </div>
                    <p className="text-[10px] text-slate-655 leading-relaxed font-semibold mt-1">
                      {item.notes}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}