"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  TrendingUp,
  CheckCircle,
  Lightbulb,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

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

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const MOCK_PERFORMANCE_DATA = [
    { name: "Neha Verma", calls: 150, connected: 110, conversion: 20, rate: "13.3%", avgDuration: "2m 15s", followUps: 85, leadsCreated: 42, score: "92%" },
    { name: "Suresh Kumar", calls: 120, connected: 85, conversion: 15, rate: "12.5%", avgDuration: "2m 45s", followUps: 70, leadsCreated: 30, score: "88%" },
    { name: "Priya Patel", calls: 180, connected: 135, conversion: 25, rate: "13.9%", avgDuration: "1m 55s", followUps: 110, leadsCreated: 55, score: "95%" },
  ];

  const handleExport = () => {
    const columns = [
      { header: "Telecaller", accessor: "name" },
      { header: "Total Calls", accessor: "calls" },
      { header: "Connected", accessor: "connected" },
      { header: "Conversion", accessor: "conversion" },
      { header: "Conversion Rate", accessor: "rate" },
      { header: "Avg Duration", accessor: "avgDuration" },
      { header: "Follow Ups", accessor: "followUps" },
      { header: "Leads Created", accessor: "leadsCreated" },
      { header: "Score", accessor: "score" },
    ];
    exportToCSV("Telecaller Performance Summary", columns, MOCK_PERFORMANCE_DATA);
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
            { title: "Connected Rate", val: "72%", color: "text-indigo-600 bg-indigo-50", hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
            { title: "Avg Conversion", val: "13.3%", color: "text-emerald-600 bg-emerald-50", hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
            { title: "Avg Call Duration", val: "2m 14s", color: "text-amber-600 bg-amber-50", hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
            { title: "Active Telecallers", val: "3", color: "text-sky-600 bg-sky-50", hoverBorder: "hover:border-sky-500 hover:bg-sky-50/40 hover:shadow-sky-500/10 hover:shadow-lg" },
          ].map((kpi, idx) => (
            <div key={idx} className={cn("bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group", kpi.hoverBorder)}>
              <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
                <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">{kpi.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── 3. Main Grid Layout ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">

          {/* Left Column: Charts & Agent Table (lg:col-span-9) */}
          <div className="lg:col-span-9 space-y-4 sm:space-y-6">
            
            {/* Charts Grid Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">

              {/* Call Activity Progress */}
              <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
                <span className="text-[12px] font-bold text-slate-900 block mb-3">Call Activity Progress</span>
                <div className="h-32 flex items-end justify-between gap-3 px-1">
                  {[
                    { label: "Mon", val: 120 },
                    { label: "Tue", val: 150 },
                    { label: "Wed", val: 140 },
                    { label: "Thu", val: 180 },
                    { label: "Fri", val: 110 },
                  ].map((bar, idx) => {
                    const barHeight = (bar.val / 200) * 100;
                    return (
                      <div key={idx} className="flex flex-col items-center flex-1">
                        <div className="w-full bg-slate-100 rounded-t-lg h-24 flex items-end overflow-hidden">
                          <div className="bg-[#613AF5] w-full rounded-t-lg transition-all duration-300" style={{ height: `${barHeight}%` }} />
                        </div>
                        <span className="text-[9px] font-bold text-slate-400 mt-2">{bar.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pipeline Conversion Funnel */}
              <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
                <span className="text-[12px] font-bold text-slate-900 block mb-3">Pipeline Conversion Funnel</span>
                <div className="space-y-2.5 text-[10px] font-bold text-slate-500">
                  {[
                    { stage: "Leads Contacted", val: "100%" },
                    { stage: "Qualified Checked", val: "65%" },
                    { stage: "Final Enrollment", val: "13%" },
                  ].map((fn, idx) => (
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

              {/* Conversion Rate Trend */}
              <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
                <span className="text-[12px] font-bold text-slate-900 block mb-3">Conversion Rate Trend</span>
                <div className="h-32 flex items-end justify-between gap-3 px-1">
                  {[
                    { label: "W1", val: 10 },
                    { label: "W2", val: 12 },
                    { label: "W3", val: 13 },
                    { label: "W4", val: 11 },
                    { label: "W5", val: 14 },
                  ].map((bar, idx) => {
                    const barHeight = (bar.val / 16) * 100;
                    return (
                      <div key={idx} className="flex flex-col items-center flex-1">
                        <div className="w-full bg-slate-100 rounded-t-lg h-24 flex items-end overflow-hidden">
                          <div className="bg-emerald-500 w-full rounded-t-lg transition-all duration-300" style={{ height: `${barHeight}%` }} />
                        </div>
                        <span className="text-[9px] font-bold text-slate-400 mt-2">{bar.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Agent Performance Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-auto">
              <div className="p-4 border-b border-slate-100 bg-white">
                <span className="text-[12px] font-bold text-slate-900">Agent Performance Table</span>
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
                    {MOCK_PERFORMANCE_DATA.map((row, idx) => (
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
                    ))}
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
                {[
                  { name: "Priya Patel", score: "95%", rank: "Rank #1" },
                  { name: "Neha Verma", score: "92%", rank: "Rank #2" },
                  { name: "Suresh Kumar", score: "88%", rank: "Rank #3" },
                ].map((performer, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 py-1 text-left">
                    <div className="w-8 h-8 rounded-full bg-violet-50 text-[#613AF5] border border-violet-100 flex items-center justify-center flex-shrink-0 font-black text-xs">
                      {performer.name.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{performer.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{performer.rank} • {performer.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm text-left">
              <span className="text-[12px] font-bold text-slate-900 block mb-3">AI Insights</span>
              <div className="space-y-3">
                {[
                  { title: "Active Conversion Peak", text: "Team conversion rate improved by 1.2% in the afternoon shifts (2 PM - 5 PM)." },
                  { title: "WhatsApp follow ups value", text: "Coupling calling with WhatsApp brochures yields a 4x higher enrollment conversion." },
                ].map((ins, idx) => (
                  <div key={idx} className="border-l-2 border-[#613AF5] pl-3 py-0.5">
                    <span className="text-[10px] font-bold text-slate-900 block">{ins.title}</span>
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
