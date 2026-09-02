"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Phone,
  CheckCircle,
  Clock,
  Search,
  MoreVertical,
  PhoneCall,
} from "lucide-react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { getCallQueue, scheduleFollowUp } from "@/app/telecaller/actions";
import CallModal from "@/components/telecaller/CallModal";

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

export default function MyCallsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Calls");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [callSettings, setCallSettings] = useState<any>({ dnd: false, mode: "Auto Dialer" });

  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Call modal state
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  // Database-driven KPIs
  const [kpis, setKpis] = useState({
    queueLeadsCount: 0,
    contactedCount: 0,
    callbackScheduledCount: 0,
    ringingNoAnsCount: 0,
  });

  const fetchCalls = async () => {
    try {
      setError(null);
      const res = await getCallQueue();
      if (!res.success) throw new Error(res.error || "Failed to load call queue.");
      
      setCalls(res.calls || []);
      if (res.kpis) {
        setKpis(res.kpis);
      }
    } catch (err: any) {
      console.error("Error fetching calls queue:", err);
      setError(err.message || "Failed to load calls queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("settings_calls");
    if (saved) {
      try {
        setCallSettings(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }

    fetchCalls();

    // Subscribe to calls & leads in realtime
    const callsChannel = supabase
      .channel('calls-queue-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calls' }, () => {
        fetchCalls();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
        fetchCalls();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(callsChannel);
    };
  }, []);

  // Click outside to close row action menu
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCallLogged = (msg: string) => {
    triggerToast(msg);
    fetchCalls();
  };

  const handleMoveToFollowUp = async (leadId: number, leadName: string, phone: string, course: string, email?: string) => {
    try {
      triggerToast(`Moving ${leadName} to follow-ups...`);
      
      const res = await scheduleFollowUp({
        leadId: leadId,
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        type: 'Call',
        remarks: 'Moved to Follow-up status from Call Queue.'
      });

      if (!res.success) throw new Error(res.error || "Failed to schedule follow-up.");

      triggerToast(`Moved ${leadName} to Follow up status successfully!`);
      fetchCalls();
      
      const params = new URLSearchParams({
        name: leadName,
        phone: phone,
        course: course || "",
        source: "Call Queue",
        email: email || ""
      });
      router.push(`/telecaller/follow-ups?${params.toString()}`);
    } catch (err: any) {
      console.error("Error moving from call queue to follow ups:", err);
      triggerToast(`Failed: ${err.message || "Unknown error"}`);
    }
  };

  const filtered = calls.filter(log => {
    // Filter dropdown selection
    if (activeTab === "Answered" && log.status !== "Answered") return false;
    if (activeTab === "Missed" && log.status !== "Missed" && log.status !== "Ringing") return false;
    if (activeTab === "Incoming" && log.type !== "Incoming") return false;
    if (activeTab === "Outgoing" && log.type !== "Outgoing") return false;

    // Search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchName = log.name?.toLowerCase().includes(query);
      const matchPhone = log.phone?.includes(query);
      const matchEmail = log.email?.toLowerCase().includes(query);
      const matchCourse = log.course?.toLowerCase().includes(query);
      const matchDisposition = log.disposition?.toLowerCase().includes(query);
      return matchName || matchPhone || matchEmail || matchCourse || matchDisposition;
    }

    return true;
  });

  const handleExport = () => {
    const columns = [
      { header: "Lead / Contact", accessor: "name" },
      { header: "Phone Number", accessor: "phone" },
      { header: "Email Address", accessor: "email" },
      { header: "Course", accessor: "course" },
      { header: "Call Type", accessor: "type" },
      { header: "Call Time", accessor: "time" },
      { header: "Duration", accessor: "duration" },
      { header: "Disposition", accessor: "disposition" },
      { header: "Call Status", accessor: "status" },
    ];
    exportToCSV("My Calls Queue", columns, filtered);
    triggerToast("Calls queue exported successfully as CSV");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span className="text-[11px] font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Call Modal */}
      <CallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        onSuccess={handleCallLogged}
        lead={selectedLead}
      />

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">

        {/* ── 1. Page Header with Upward-Arrow Export Button ────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/telecaller/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mx-0.5">&gt;</span>
              <span className="text-[10px] font-bold text-[#64748B]">Call Queue</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              My Calls
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all your lead queues in one place.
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
              <Upload className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* ── 2. KPIs Row ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 flex-shrink-0">
          {[
            { title: "Queue Leads", val: kpis.queueLeadsCount, color: "text-indigo-600 bg-indigo-50", icon: Phone, hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
            { title: "Contacted", val: kpis.contactedCount, color: "text-emerald-600 bg-emerald-50", icon: CheckCircle, hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
            { title: "Callback Scheduled", val: kpis.callbackScheduledCount, color: "text-amber-600 bg-amber-50", icon: Clock, hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
            { title: "Ringing / No Ans", val: kpis.ringingNoAnsCount, color: "text-rose-600 bg-rose-50", icon: PhoneCall, hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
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

        {/* ── 3. Admission Manager Style Filter Card ───────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search calls by lead info..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={activeTab}
                onChange={(val) => setActiveTab(val)}
                options={[
                  { value: "All Calls", label: "All Calls" },
                  { value: "Answered", label: "Answered" },
                  { value: "Missed", label: "Missed" },
                  { value: "Incoming", label: "Incoming" },
                  { value: "Outgoing", label: "Outgoing" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Calls
            </div>
          </div>
        </div>

        {/* ── 4. Admission Manager Style Table Card (No filter tabs) ───── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-tl-2xl">Lead / Contact</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Call Type</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Disposition</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center rounded-tr-2xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.length > 0 ? (
                  filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div>
                          <strong className="font-bold text-slate-800 leading-tight block">{log.name}</strong>
                          <span className="text-[10px] text-slate-400 font-medium block">{log.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#613AF5]">{log.course}</td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            log.type === "Incoming"
                              ? "bg-sky-50 text-sky-700 border-sky-200"
                              : log.type === "Outgoing"
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          )}
                        >
                          {log.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-bold">{log.duration}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{log.disposition}</td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            log.status === "Answered"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : log.status === "Missed"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : log.status === "New"
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          )}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {/* 3-Dots Action Popover Menu */}
                        <div className="relative flex justify-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === log.id ? null : log.id);
                            }}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#613AF5] hover:bg-violet-50 transition-colors cursor-pointer"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openMenuId === log.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-2 top-9 z-40 w-44 bg-white border border-slate-200/90 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-xs font-semibold animate-in fade-in zoom-in-95 duration-150"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  if (callSettings?.dnd) {
                                    triggerToast("Cannot call: Do Not Disturb (DND) is active in Settings.");
                                  } else {
                                    setSelectedLead({
                                      id: log.leadId,
                                      name: log.name,
                                      phone: log.phone,
                                      email: log.email,
                                      course: log.course,
                                      status: log.leadStatus,
                                    });
                                    setIsCallModalOpen(true);
                                  }
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors text-left cursor-pointer"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Call</span>
                              </button>

                              {log.disposition !== "Callback Scheduled" && log.disposition !== "Call Back" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    handleMoveToFollowUp(log.leadId, log.name, log.phone, log.course, log.email);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors text-left cursor-pointer"
                                >
                                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Follow Up</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-slate-400 font-medium">
                      No calls found matching selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}