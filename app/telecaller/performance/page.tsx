"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Download,
  TrendingUp,
  CheckCircle,
  Lightbulb,
  Phone,
  PhoneCall,
  UserCheck,
  Award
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

export default function PerformancePage() {
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [kpis, setKpis] = useState({
    connectedRate: "0%",
    avgConversion: "0%",
    avgCallDuration: "0m 0s",
    activeTelecallers: 0
  });

  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const parseDurationSeconds = (durStr: any): number => {
    if (!durStr) return 0;
    if (typeof durStr === "number") return durStr;
    const str = String(durStr).trim();
    // Check format like "2m 15s" or "45s" or "1h 10m"
    let totalSec = 0;
    const minMatch = str.match(/(\d+)\s*m/);
    const secMatch = str.match(/(\d+)\s*s/);
    const hrMatch = str.match(/(\d+)\s*h/);
    if (hrMatch) totalSec += parseInt(hrMatch[1], 10) * 3600;
    if (minMatch) totalSec += parseInt(minMatch[1], 10) * 60;
    if (secMatch) totalSec += parseInt(secMatch[1], 10);
    if (!hrMatch && !minMatch && !secMatch) {
      const parsedNum = parseInt(str, 10);
      if (!isNaN(parsedNum)) return parsedNum;
    }
    return totalSec;
  };

  const formatDurationStr = (totalSec: number): string => {
    if (totalSec <= 0) return "0s";
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = Math.floor(totalSec % 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const [
        { data: telecallersData },
        { data: callsData },
        { data: leadsData }
      ] = await Promise.all([
        supabase.from("telecallers").select("*"),
        supabase.from("calls").select("*"),
        supabase.from("leads").select("*")
      ]);

      const calls = callsData || [];
      const leads = leadsData || [];
      const telecallers = telecallersData || [];

      let totalCalls = calls.length;
      let connectedCalls = calls.filter((c: any) => c.outcome === "Answered" || c.disposition === "Answered").length;
      let totalConversions = leads.filter((l: any) => l.status === "Converted").length;

      // Calculate total duration across all calls
      let totalDurationSec = 0;
      calls.forEach((c: any) => {
        totalDurationSec += parseDurationSeconds(c.duration);
      });
      const avgCallSec = totalCalls > 0 ? totalDurationSec / totalCalls : 0;

      const overallConnRate = totalCalls > 0 ? `${((connectedCalls / totalCalls) * 100).toFixed(1)}%` : "0%";
      const overallConvRate = leads.length > 0 ? `${((totalConversions / leads.length) * 100).toFixed(1)}%` : "0%";

      if (telecallers.length > 0) {
        const rows = telecallers.map((t: any) => {
          const tName = t.name || t.full_name || "Telecaller";
          const tId = String(t.id);

          // Real calls for this telecaller
          const agentCalls = calls.filter((c: any) => String(c.telecaller_id) === tId || c.telecaller === tName);
          const agentCallsCount = agentCalls.length;
          const agentConnected = agentCalls.filter((c: any) => c.outcome === "Answered" || c.disposition === "Answered").length;

          // Real conversions for this telecaller
          const agentLeads = leads.filter((l: any) => String(l.assigned_telecaller_id) === tId || l.counsellor === tName);
          const agentLeadsCount = agentLeads.length;
          const agentConversions = agentLeads.filter((l: any) => l.status === "Converted").length;

          const ratePct = agentLeadsCount > 0 ? ((agentConversions / agentLeadsCount) * 100).toFixed(1) + "%" : "0.0%";
          const rateNum = agentLeadsCount > 0 ? (agentConversions / agentLeadsCount) * 100 : 0;

          // Agent duration
          let agentDurSec = 0;
          agentCalls.forEach((c: any) => {
            agentDurSec += parseDurationSeconds(c.duration);
          });
          const avgAgentSec = agentCallsCount > 0 ? agentDurSec / agentCallsCount : 0;

          // Score: calculate from conversion rate and connected rate if calls exist, else N/A
          const scoreVal = agentCallsCount > 0 || agentLeadsCount > 0 
            ? `${Math.round(rateNum * 0.6 + (agentCallsCount > 0 ? (agentConnected / agentCallsCount) * 40 : 0))}%`
            : "N/A";

          return {
            id: tId,
            name: tName,
            calls: agentCallsCount,
            connected: agentConnected,
            conversion: agentConversions,
            rate: ratePct,
            rateNum,
            avgDuration: formatDurationStr(avgAgentSec),
            score: scoreVal
          };
        });

        setPerformanceData(rows);

        // Derive Top Performers
        const sortedAgents = [...rows].sort((a, b) => b.rateNum - a.rateNum || b.conversion - a.conversion);
        const top3 = sortedAgents.slice(0, 3).map((ag, i) => ({
          name: ag.name,
          score: ag.rate,
          rank: `Rank #${i + 1}`
        }));
        setTopPerformers(top3);

        // Derive Insights
        const dynamicInsights: any[] = [];
        if (sortedAgents.length > 0 && sortedAgents[0].conversion > 0) {
          dynamicInsights.push({
            title: `Top Performer: ${sortedAgents[0].name}`,
            text: `${sortedAgents[0].name} leads the team with ${sortedAgents[0].conversion} conversions (${sortedAgents[0].rate} rate).`
          });
        }
        dynamicInsights.push({
          title: "Team Call Volume",
          text: `The team has logged ${totalCalls} total calls with a ${overallConnRate} connected rate.`
        });
        setInsights(dynamicInsights);

        setKpis({
          connectedRate: overallConnRate,
          avgConversion: overallConvRate,
          avgCallDuration: formatDurationStr(avgCallSec),
          activeTelecallers: telecallers.length
        });
      } else {
        setPerformanceData([]);
        setTopPerformers([]);
        setInsights([
          { title: "No Team Data", text: "No telecaller profiles found in system to compute performance metrics." }
        ]);
        setKpis({
          connectedRate: overallConnRate,
          avgConversion: overallConvRate,
          avgCallDuration: formatDurationStr(avgCallSec),
          activeTelecallers: 0
        });
      }
    } catch (err: any) {
      console.error("Fetch performance exception:", err?.message || err);
      setPerformanceData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, []);

  const handleExport = () => {
    const columns = [
      { header: "Telecaller", accessor: "name" },
      { header: "Total Calls", accessor: "calls" },
      { header: "Connected", accessor: "connected" },
      { header: "Conversion", accessor: "conversion" },
      { header: "Conversion Rate", accessor: "rate" },
      { header: "Avg Duration", accessor: "avgDuration" },
      { header: "Score", accessor: "score" },
    ];
    exportToCSV("Telecaller Performance Summary", columns, performanceData);
    showToast("Exported performance summary successfully!");
  };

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
              <span className="text-[10px] font-bold text-[#64748B]">Performance</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Performance
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track and analyze team and individual performance.
            </p>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center">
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

        {/* ── 2. KPI Cards Grid (Transitions directly from Page Header) ─── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 flex-shrink-0">
          {[
            { title: "Connected Rate", val: kpis.connectedRate, color: "text-indigo-600 bg-indigo-50", hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
            { title: "Avg Conversion", val: kpis.avgConversion, color: "text-emerald-600 bg-emerald-50", hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
            { title: "Avg Call Duration", val: kpis.avgCallDuration, color: "text-amber-600 bg-amber-50", hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
            { title: "Active Telecallers", val: kpis.activeTelecallers, color: "text-sky-600 bg-sky-50", hoverBorder: "hover:border-sky-500 hover:bg-sky-50/40 hover:shadow-sky-500/10 hover:shadow-lg" },
          ].map((kpi, idx) => (
            <div key={idx} className={cn("bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group", kpi.hoverBorder)}>
              <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
                <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">{loading ? "..." : kpi.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── 3. Main Grid Layout ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">

          {/* Left Column: Agent Table (lg:col-span-12) */}
          <div className="lg:col-span-12 space-y-4 sm:space-y-6">
            
            {/* Agent Performance Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-auto">
              <div className="p-4 border-b border-slate-100 bg-white flex items-center justify-between">
                <span className="text-[12px] font-bold text-slate-900">Agent Performance Summary</span>
              </div>
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[650px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4 rounded-tl-2xl">Telecaller</th>
                      <th className="py-3 px-4">Total Calls</th>
                      <th className="py-3 px-4">Connected</th>
                      <th className="py-3 px-4">Conversion</th>
                      <th className="py-3 px-4">Rate</th>
                      <th className="py-3 px-4">Avg Duration</th>
                      <th className="py-3 px-4 text-center rounded-tr-2xl">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {performanceData.length > 0 ? (
                      performanceData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                          <td className="py-3 px-4 font-bold text-slate-800">{row.name}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-700">{row.calls}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium">{row.connected}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium">{row.conversion}</td>
                          <td className="py-3 px-4">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                              {row.rate}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-mono">{row.avgDuration}</td>
                          <td className="py-3 px-4 text-center font-mono font-black text-[#613AF5]">{row.score}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-xs text-slate-400 font-medium">
                          No telecaller performance records found in Supabase.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Top Performers & AI Insights (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            
            {/* Top Performers */}
            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">Top Performers</span>
              <div className="space-y-3">
                {topPerformers.length > 0 ? (
                  topPerformers.map((performer, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 py-1 text-left">
                      <div className="w-8 h-8 rounded-full bg-violet-50 text-[#613AF5] border border-violet-100 flex items-center justify-center flex-shrink-0 font-black text-xs">
                        {performer.name.charAt(0)}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{performer.name}</span>
                        <span className="text-[10px] text-slate-400 font-semibold">{performer.rank} • {performer.score}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-xs italic font-semibold py-2">
                    No top performer records available.
                  </p>
                )}
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm text-left">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">AI Insights</span>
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
                    No performance insights available.
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Tip Banner */}
        <div className="bg-violet-50/70 border border-violet-100 p-3 rounded-2xl flex items-center gap-2 text-[10px] font-bold text-[#613AF5] w-fit">
          <Lightbulb className="w-4 h-4 text-[#613AF5] flex-shrink-0" />
          <p className="text-slate-600">
            Tip: Monitor key metrics regularly and provide feedback to improve overall performance.
          </p>
        </div>

      </div>
    </div>
  );
}
