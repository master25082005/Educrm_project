"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Phone,
  PhoneCall,
  CheckCircle,
  Clock,
  Search,
} from "lucide-react";
import Link from "next/link";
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

const getSingleValue = (val: any) => {
  if (Array.isArray(val)) return val[0];
  return val;
};

export default function MyCallsPage() {
  const router = useRouter();
  const [dateRange] = useState("May 16 - May 22, 2025");
  const [activeTab, setActiveTab] = useState("All Calls");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [callSettings, setCallSettings] = useState<any>({ dnd: false, mode: "Auto Dialer" });

  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCalls = async () => {
    try {
      setError(null);
      let callsData: any[] = [];
      try {
        const { data, error: fetchErr } = await supabase
          .from('calls')
          .select(`
            id,
            type,
            outcome,
            duration,
            created_at,
            lead_id,
            leads (
              name,
              phone,
              course,
              status
            )
          `)
          .order('created_at', { ascending: false });

        if (fetchErr) throw fetchErr;
        callsData = data || [];
      } catch (err) {
        console.warn("Calls queue fetch failed, using fallback leads query:", err);
        // Fallback: fetch active/contacted leads and treat them as call queue items
        const { data: activeLeads } = await supabase
          .from('leads')
          .select('id, name, phone, course, status, created_at')
          .limit(10);
        
        if (activeLeads) {
          callsData = activeLeads.map(l => ({
            id: `q-${l.id}`,
            type: 'Outgoing',
            outcome: l.status === 'Converted' ? 'Answered' : 'Ringing',
            duration: l.status === 'Converted' ? '2m 15s' : '0s',
            created_at: l.created_at || new Date().toISOString(),
            lead_id: l.id,
            leads: l
          }));
        }
      }

      setCalls(callsData.map(c => {
        const leadObj = getSingleValue(c.leads);
        return {
          id: c.id,
          name: leadObj?.name || "Unknown",
          phone: leadObj?.phone || "-",
          course: leadObj?.course || "-",
          type: c.type,
          time: new Date(c.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          }),
          duration: c.duration,
          disposition: c.outcome,
          status: c.outcome === 'Answered' ? 'Answered' : (c.outcome === 'Missed' || c.outcome === 'No Answer' ? 'Missed' : 'Ringing'),
          leadId: c.lead_id
        };
      }));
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

    // Subscribe to calls in realtime
    const callsChannel = supabase
      .channel('calls-queue-db-changes')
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

  const handleMoveToFollowUp = async (callId: string, leadName: string, phone: string, course: string, status?: string, disposition?: string) => {
    const callObj = calls.find(c => c.id === callId);
    if (!callObj || !callObj.leadId) {
      triggerToast("Lead details not found for this call.");
      return;
    }

    try {
      triggerToast(`Moving ${leadName} to follow-ups...`);
      
      // Update status in leads table
      const { error: updateErr } = await supabase
        .from('leads')
        .update({ status: 'Follow up' })
        .eq('id', callObj.leadId);

      if (updateErr) throw updateErr;

      // Insert record in follow_ups
      const { error: insertErr } = await supabase
        .from('follow_ups')
        .insert({
          lead_id: callObj.leadId,
          scheduled_at: new Date(Date.now() + 86400000).toISOString(),
          type: 'Call',
          status: 'Pending',
          remarks: `Moved to Follow-up status from Call Queue. Disposition: ${disposition || "None"}.`
        });

      if (insertErr) throw insertErr;

      triggerToast(`Moved ${leadName} to Follow up status successfully!`);
      const params = new URLSearchParams({
        name: leadName,
        phone: phone,
        course: course || "",
        source: "Call Queue",
        status: status || "",
        disposition: disposition || ""
      });
      router.push(`/telecaller/follow-ups?${params.toString()}`);
    } catch (err: any) {
      console.error("Error moving from call queue to follow ups:", err);
      triggerToast(`Failed: ${err.message || "Unknown error"}`);
    }
  };

  const filtered = calls.filter(log => {
    if (activeTab === "Answered" && log.status !== "Answered") return false;
    if (activeTab === "Missed" && log.status !== "Missed" && log.status !== "Ringing") return false;
    if (activeTab === "Incoming" && log.type !== "Incoming") return false;
    if (activeTab === "Outgoing" && log.type !== "Outgoing") return false;

    // Search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchName = log.name?.toLowerCase().includes(query);
      const matchPhone = log.phone?.includes(query);
      const matchCourse = log.course?.toLowerCase().includes(query);
      const matchDisposition = log.disposition?.toLowerCase().includes(query);
      return matchName || matchPhone || matchCourse || matchDisposition;
    }

    return true;
  });

  const handleExport = () => {
    const columns = [
      { header: "Lead / Contact", accessor: "name" },
      { header: "Phone Number", accessor: "phone" },
      { header: "Call Type", accessor: "type" },
      { header: "Call Time", accessor: "time" },
      { header: "Duration", accessor: "duration" },
      { header: "Disposition", accessor: "disposition" },
      { header: "Call Status", accessor: "status" },
    ];
    exportToCSV("My Calls Queue", columns, filtered);
    triggerToast("Calls queue exported successfully as CSV");
  };

  // Dynamic counts for KPI cards
  const queueLeadsCount = calls.length;
  const contactedCount = calls.filter(c => c.status === "Answered").length;
  const callbackScheduledCount = calls.filter(c => c.disposition === "Callback Scheduled").length;
  const ringingNoAnsCount = calls.filter(c => c.status === "Ringing" || c.disposition === "Ringing / No Ans").length;

  return (
    <div className="flex flex-col h-auto overflow-y-auto select-none gap-3 sm:gap-4 p-3 sm:p-6 text-left max-w-full relative">

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span className="text-[11px] font-bold">{toastMessage}</span>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
            <Link href="/telecaller/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
            <span>&gt;</span>
            <span className="text-slate-500">Call Queue</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">My Calls</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Manage and track all your lead queues in one place.</p>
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
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-full text-[10px] font-bold transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* KPIs Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shrink-0">
        {[
          { title: "Queue Leads", val: queueLeadsCount, color: "text-indigo-600 bg-indigo-50", icon: Phone, hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
          { title: "Contacted", val: contactedCount, color: "text-emerald-600 bg-emerald-50", icon: CheckCircle, hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
          { title: "Callback Scheduled", val: callbackScheduledCount, color: "text-amber-600 bg-amber-50", icon: Clock, hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
          { title: "Ringing / No Ans", val: ringingNoAnsCount, color: "text-rose-600 bg-rose-50", icon: PhoneCall, hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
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

      {/* Table grid section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1">
        {/* Table Column */}
        <div className="lg:col-span-12 flex flex-col">
          <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 overflow-hidden flex flex-col flex-1">

            {/* Search Bar Row (Before Tab) */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white flex-shrink-0">
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search calls..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>
            </div>

            {/* Tabs Selector */}
            <div className="flex border-b border-slate-100 px-4 overflow-x-auto whitespace-nowrap scrollbar-none">
              {["All Calls", "Answered", "Missed", "Incoming", "Outgoing"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-3.5 py-2.5 text-[11px] font-bold transition-all relative border-b-2 cursor-pointer shrink-0 whitespace-nowrap",
                    activeTab === tab
                      ? "text-indigo-600 border-indigo-600"
                      : "text-slate-500 border-transparent hover:text-slate-800"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase">
                    <th className="py-2.5 px-3">Lead / Contact</th>
                    <th className="py-2.5 px-3">Course</th>
                    <th className="py-2.5 px-3">Call Type</th>
                    <th className="py-2.5 px-3">Duration</th>
                    <th className="py-2.5 px-3">Disposition</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-medium">
                  {filtered.length > 0 ? (
                    filtered.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-2.5 px-3">
                          <div>
                            <p className="font-bold text-slate-850">{log.name}</p>
                            <p className="text-[10px] text-slate-400">{log.phone}</p>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-indigo-650">{log.course}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                              log.type === "Incoming"
                                ? "bg-sky-50 text-sky-600"
                                : "bg-indigo-50 text-indigo-600"
                            )}
                          >
                            {log.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 font-bold">{log.duration}</td>
                        <td className="py-2.5 px-3 text-slate-500">{log.disposition}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                              log.status === "Answered"
                                ? "bg-emerald-50 text-emerald-600"
                                : log.status === "Missed"
                                  ? "bg-rose-50 text-rose-600"
                                  : "bg-amber-50 text-amber-600"
                            )}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                if (callSettings?.dnd) {
                                  triggerToast("Cannot call: Do Not Disturb (DND) is active in Settings.");
                                } else {
                                  triggerToast(`Dialing ${log.name}...`);
                                }
                              }}
                              title="Call Lead"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <Phone className="w-3.5 h-3.5 fill-emerald-600/10" />
                            </button>
                            {log.disposition !== "Callback Scheduled" && (
                              <button
                                onClick={() => handleMoveToFollowUp(log.id, log.name, log.phone, log.course, log.status, log.disposition)}
                                title="Move to Follow up"
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Follow up</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-455 font-bold">
                        No leads found in this queue tab.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}