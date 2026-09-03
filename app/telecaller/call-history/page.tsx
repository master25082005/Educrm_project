"use client";

import React, { useState, useEffect } from "react";
import {
  Download,
  Phone,
  Clock,
  CheckCircle,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { getCallHistory } from "@/app/telecaller/actions";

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

const getSingleValue = (val: any) => {
  if (Array.isArray(val)) return val[0];
  return val;
};

export default function CallLogPage() {
  const [activeTab, setActiveTab] = useState("All Calls");
  const [page, setPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [kpis, setKpis] = useState({
    totalCallsCount: 0,
    interestedCount: 0,
    notInterestedCount: 0,
    totalDurationStr: "0m 0s",
  });

  const fetchCalls = async () => {
    try {
      setError(null);
      const res = await getCallHistory();
      if (!res.success) throw new Error(res.error || "Failed to load call history.");

      const callsData = res.calls || [];
      if (res.kpis) {
        setKpis(res.kpis);
      }

      setCalls(callsData.map((c: any) => {
        const leadObj = getSingleValue(c.leads);
        return {
          id: c.id,
          time: new Date(c.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          }),
          name: leadObj?.name || "Unknown",
          phone: leadObj?.phone || "-",
          callType: c.type,
          duration: c.duration,
          disposition: c.outcome,
          callStatus: c.outcome === 'Answered' ? 'Answered' : 'Missed'
        };
      }));
    } catch (err: any) {
      console.error("Error loading call history:", err);
      setError(err.message || "Failed to load call history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();

    const callsChannel = supabase
      .channel('call-history-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calls' }, () => {
        fetchCalls();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(callsChannel);
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filtered = calls.filter(log => {
    if (activeTab === "Interested") {
      return log.disposition === "Interested" || log.disposition === "Answered";
    }
    if (activeTab === "Not interested") {
      return log.disposition === "Not interested" || log.disposition === "Not Interested" || log.disposition === "Missed" || log.disposition === "No Answer" || log.disposition === "Busy";
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / recordsPerPage) || 1;
  const paginated = filtered.slice((page - 1) * recordsPerPage, page * recordsPerPage);

  const handleExport = () => {
    const columns = [
      { header: "Date & Time", accessor: "time" },
      { header: "Lead / Contact", accessor: "name" },
      { header: "Phone Number", accessor: "phone" },
      { header: "Call Type", accessor: "callType" },
      { header: "Duration", accessor: "duration" },
      { header: "Disposition", accessor: "disposition" },
      { header: "Call Status", accessor: "callStatus" },
    ];
    exportToCSV("Call Log", columns, filtered);
    triggerToast("Call logs exported successfully as CSV");
  };

  return (
    <div className="flex flex-col h-auto overflow-y-auto select-none gap-3 sm:gap-4 p-3 sm:p-6 text-left max-w-full relative">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toastMessage}</span>
        </div>
      )}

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
            <span className="text-[10px] font-bold text-[#64748B]">Call History</span>
          </nav>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
            Call Log
          </h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
            View and analyze all your call activities in one place.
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
            <span>Export Call Log</span>
          </button>
        </div>
      </div>

      {/* KPIs stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shrink-0">
        {[
          { title: "Total Calls", val: kpis.totalCallsCount, color: "text-indigo-600 bg-indigo-50", icon: Phone, hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
          { title: "Interested", val: kpis.interestedCount, color: "text-emerald-600 bg-emerald-50", icon: ThumbsUp, hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
          { title: "Not interested", val: kpis.notInterestedCount, color: "text-rose-600 bg-rose-50", icon: XCircle, hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
          { title: "Total Duration", val: kpis.totalDurationStr, color: "text-amber-600 bg-amber-50", icon: Clock, hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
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

      {/* Table + Filter Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1">
        <div className="lg:col-span-12 bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 overflow-hidden flex flex-col justify-between">
          <div>
            {/* Filter Bar */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="w-48">
                <EduSelect
                  value={activeTab}
                  onChange={(val) => {
                    setActiveTab(val);
                    setPage(1);
                  }}
                  options={[
                    { value: "All Calls", label: "All Calls" },
                    { value: "Interested", label: "Interested" },
                    { value: "Not interested", label: "Not interested" }
                  ]}
                  size="sm"
                />
              </div>
              <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
                {filtered.length} Logs
              </div>
            </div>

            {/* Table wrapper */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase">
                    <th className="py-2.5 px-3">Date & Time</th>
                    <th className="py-2.5 px-3">Lead / Contact</th>
                    <th className="py-2.5 px-3">Call Type</th>
                    <th className="py-2.5 px-3">Duration</th>
                    <th className="py-2.5 px-3">Disposition</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-medium">
                  {paginated.length > 0 ? (
                    paginated.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-slate-455 whitespace-nowrap">{log.time}</td>
                        <td className="py-2.5 px-3">
                          <div>
                            <p className="font-bold text-slate-855">{log.name}</p>
                            <p className="text-[10px] text-slate-400">{log.phone}</p>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide uppercase",
                              log.callType === "Incoming"
                                ? "bg-sky-50 text-sky-600"
                                : "bg-indigo-50 text-indigo-600"
                            )}
                          >
                            {log.callType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-500">{log.duration}</td>
                        <td className="py-2.5 px-3 text-slate-500">{log.disposition}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                              log.callStatus === "Answered"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-rose-50 text-rose-600"
                            )}
                          >
                            {log.callStatus}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-bold">
                        No call logs found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination controls */}
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[11px] text-slate-400 font-bold">
            <span>Showing {paginated.length} of {filtered.length} entries</span>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, pIdx) => {
                  const pNum = pIdx + 1;
                  return (
                    <button
                      key={pNum}
                      onClick={() => setPage(pNum)}
                      className={cn(
                        "w-6 h-6 rounded-lg text-[10px] flex items-center justify-center transition-colors border",
                        page === pNum
                          ? "bg-[#613AF5] text-white border-[#613AF5]"
                          : "text-slate-500 hover:bg-slate-50 bg-white border-slate-200"
                      )}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>

              <select
                value={recordsPerPage}
                onChange={(e) => {
                  setRecordsPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="border border-slate-200 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-555 focus:outline-none bg-white"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}