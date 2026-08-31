"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Phone,
  Mail,
  MessageSquare,
  Clock,
  Send,
  Calendar,
  FileText,
  AlertCircle,
  Plus,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";
import { FaWhatsapp, FaSms } from "react-icons/fa";
import { cn } from "@/lib/utils/cn";
import {
  getLeadsForCommunication,
  getLeadCommunicationHistory,
  logCommunicationAction,
} from "@/app/telecaller/actions";

interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string;
  course: string;
  status: string;
}

interface TimelineItem {
  id: string;
  created_at: string;
  channel: string;
  direction: string;
  outcome: string | null;
  message: string;
  actorName: string;
}

export default function LeadMessagesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryLeadId = searchParams.get("leadId");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [history, setHistory] = useState<TimelineItem[]>([]);
  const [telecallerName, setTelecallerName] = useState("Telecaller");

  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [searchQuery, setSearchQuery] = useState("");
  const [channel, setChannel] = useState<"WhatsApp" | "SMS" | "Email" | "Call" | "Message">("Call");
  const [direction, setDirection] = useState<"Outgoing" | "Incoming">("Outgoing");
  const [messageText, setMessageText] = useState("");
  const [scheduleFollowUp, setScheduleFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpType, setFollowUpType] = useState("Call");
  const [followUpRemarks, setFollowUpRemarks] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // 1. Fetch leads
  useEffect(() => {
    async function loadLeads() {
      setLoadingLeads(true);
      setError(null);
      const res = await getLeadsForCommunication();
      if (res.success && res.leads) {
        setLeads(res.leads);
        if ((res as any).telecallerName) {
          setTelecallerName((res as any).telecallerName);
        }
      } else {
        setError(res.error || "Failed to load leads list.");
      }
      setLoadingLeads(false);
    }
    loadLeads();
  }, []);

  // 2. Auto-select lead based on query parameter
  useEffect(() => {
    if (queryLeadId && leads.length > 0) {
      const targetId = parseInt(queryLeadId, 10);
      const matched = leads.find((l) => l.id === targetId);
      if (matched) {
        setSelectedLead(matched);
      }
    }
  }, [queryLeadId, leads]);

  // 3. Fetch history when selected lead changes
  useEffect(() => {
    if (!selectedLead) {
      setHistory([]);
      return;
    }

    async function loadHistory() {
      setLoadingHistory(true);
      setError(null);
      const res = await getLeadCommunicationHistory(selectedLead!.id);
      if (res.success && res.history) {
        setHistory(res.history);
      } else {
        setError(res.error || "Failed to load communication history.");
      }
      setLoadingHistory(false);
    }

    loadHistory();
  }, [selectedLead]);

  // Filtered leads
  const filteredLeads = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.course.toLowerCase().includes(q)
    );
  }, [searchQuery, leads]);

  // Normalizes phone number
  const getNormalizedPhone = (phoneStr: string) => {
    return phoneStr.replace(/[\s\+\-()]/g, "");
  };

  // WhatsApp template link generator
  const handleOpenWhatsApp = () => {
    if (!selectedLead) return;
    const cleanPhone = getNormalizedPhone(selectedLead.phone);
    const textTemplate = `Hi ${selectedLead.name}, this is ${telecallerName} from Marzelet Institute of Technology. We received your enquiry regarding ${selectedLead.course}. How can I help you?`;
    const encodedText = encodeURIComponent(textTemplate);
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    window.open(waUrl, "_blank");
  };

  // Log communication submission handler
  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    if (!messageText.trim()) {
      setError("Message / Communication notes are required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const followUpPayload = scheduleFollowUp
      ? {
          scheduledAt: followUpDate,
          type: followUpType,
          remarks: followUpRemarks || `Scheduled follow-up callback.`,
        }
      : undefined;

    const res = await logCommunicationAction({
      leadId: selectedLead.id,
      channel,
      direction,
      message: messageText,
      followUp: followUpPayload,
    });

    if (res.success) {
      setSuccessMsg("Communication logged successfully!");
      setMessageText("");
      setScheduleFollowUp(false);
      setFollowUpDate("");
      setFollowUpRemarks("");
      // Reload history
      const historyRes = await getLeadCommunicationHistory(selectedLead.id);
      if (historyRes.success) {
        setHistory(historyRes.history);
      }
      // Update selected lead status locally if follow up was scheduled
      if (scheduleFollowUp) {
        setSelectedLead((prev) => (prev ? { ...prev, status: "Follow up" } : null));
        // Refresh leads list to reflect updated status
        const leadsRes = await getLeadsForCommunication();
        if (leadsRes.success) {
          setLeads(leadsRes.leads);
        }
      }
    } else {
      setError(res.error || "Failed to log communication.");
    }
    setSubmitting(false);
  };

  // Format date helper
  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Get channel icon helper
  const getChannelIcon = (ch: string) => {
    switch (ch) {
      case "Call":
        return <Phone className="w-3.5 h-3.5 text-indigo-500" />;
      case "WhatsApp":
        return <FaWhatsapp className="w-3.5 h-3.5 text-emerald-500" />;
      case "SMS":
        return <FaSms className="w-3.5 h-3.5 text-amber-500" />;
      case "Email":
        return <Mail className="w-3.5 h-3.5 text-rose-500" />;
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-100px)] min-h-[550px] select-none text-left max-w-full font-sans">
      
      {/* LEFT SIDEBAR: Searchable Lead Directory */}
      <div className="w-full lg:w-80 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-3 shrink-0 shadow-sm overflow-hidden">
        <div>
          <h3 className="text-sm font-black text-slate-900">Lead Directory</h3>
          <p className="text-[10px] text-slate-400 font-medium">Select a lead to view history or log communication.</p>
        </div>

        {/* Search lead */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, phone, course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-9 pr-3 text-xs focus:outline-none focus:border-[#4F46E5] text-slate-800 font-medium"
          />
        </div>

        {/* Leads Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {loadingLeads ? (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-200 border-t-[#4F46E5]"></div>
              <span className="text-[10px] text-slate-400 font-bold">Loading leads...</span>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="py-8 text-center text-slate-400 font-semibold italic text-xs">
              {leads.length === 0 ? "No assigned leads available." : "No leads found."}
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => {
                  setSelectedLead(lead);
                  setSuccessMsg(null);
                  setError(null);
                  router.push(`/telecaller/messages?leadId=${lead.id}`);
                }}
                className={cn(
                  "p-2.5 rounded-xl border border-transparent transition-all cursor-pointer flex items-center justify-between",
                  selectedLead?.id === lead.id
                    ? "bg-indigo-50/70 border-indigo-150 shadow-sm"
                    : "hover:bg-slate-50 border-slate-100/30"
                )}
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800 leading-normal">{lead.name}</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{lead.course}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-slate-100 text-slate-600 uppercase">
                  {lead.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MIDDLE & RIGHT AREA: Chat History and Logging Form */}
      <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
        {!selectedLead ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-2.5">
            <FolderOpen size={36} className="text-slate-355 animate-pulse" />
            <div>
              <h3 className="text-sm font-black text-slate-900">Communication Workspace</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1 font-semibold leading-normal">
                Select an assigned lead from the directory list on the left to review communication logs or register message events.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col h-full divide-y divide-slate-100 overflow-hidden">
            
            {/* Header: Selected Lead Info & Quick Actions */}
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-slate-900">{selectedLead.name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-indigo-50 text-[#4F46E5] uppercase">
                    {selectedLead.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5 font-bold">
                  Course: {selectedLead.course} | Phone: {selectedLead.phone} | Email: {selectedLead.email || "-"}
                </p>
              </div>

              {/* Quick WhatsApp Action Launcher */}
              <button
                onClick={handleOpenWhatsApp}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[10px] font-black transition-all shadow-sm shadow-emerald-500/10 cursor-pointer self-start sm:self-center"
              >
                <FaWhatsapp size={12} />
                <span>Open WhatsApp</span>
              </button>
            </div>

            {/* Main Content Area: Split Timeline & Logger Form */}
            <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 overflow-hidden">
              
              {/* Chronological Timeline */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">
                  Communication History
                </span>
                
                {loadingHistory ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-slate-200 border-t-[#4F46E5]"></div>
                    <span className="text-[10px] text-slate-400 font-bold">Loading logs...</span>
                  </div>
                ) : history.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-400 italic text-xs font-semibold">
                    No communication history yet.
                  </div>
                ) : (
                  <div className="space-y-4 relative pl-3 border-l border-slate-200/60 ml-2">
                    {history.map((item) => (
                      <div key={item.id} className="relative group">
                        {/* Timeline Node Point */}
                        <div className="absolute -left-[18px] top-1.5 w-2 h-2 rounded-full bg-[#4F46E5] ring-4 ring-white" />
                        
                        <div className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-xl flex flex-col gap-1 shadow-sm/5">
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                            <span className="flex items-center gap-1">
                              {getChannelIcon(item.channel)}
                              <span className="uppercase text-slate-600">{item.channel}</span>
                              <span className="text-slate-350">|</span>
                              <span className="text-[#4F46E5]">{item.direction}</span>
                            </span>
                            <span>{formatDate(item.created_at)}</span>
                          </div>
                          
                          {item.outcome && (
                            <span className="text-[8.5px] font-black uppercase text-indigo-500 tracking-wider">
                              Disposition: {item.outcome}
                            </span>
                          )}
                          
                          <p className="text-[10.5px] text-slate-700 leading-relaxed font-semibold">
                            {item.message || "No remarks entered."}
                          </p>
                          
                          <span className="text-[8px] text-slate-400 font-bold text-right self-end">
                            by {item.actorName}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form to Log New Communication */}
              <form
                onSubmit={handleLogSubmit}
                className="w-full md:w-80 p-4 bg-slate-50/20 overflow-y-auto shrink-0 flex flex-col gap-3"
              >
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">
                  Log Communication
                </span>

                {/* Response Alerts */}
                {successMsg && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-150 text-emerald-755 rounded-xl text-[10px] font-bold flex items-center gap-1.5">
                    <CheckCircle2 size={12} className="shrink-0 text-emerald-600" />
                    <span>{successMsg}</span>
                  </div>
                )}
                {error && (
                  <div className="p-2.5 bg-rose-50 border border-rose-150 text-rose-755 rounded-xl text-[10px] font-bold flex items-center gap-1.5">
                    <AlertCircle size={12} className="shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Channel selection buttons */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide">Channel</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(["Call", "WhatsApp", "SMS", "Email", "Message"] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setChannel(ch)}
                        className={cn(
                          "py-1 px-2 border rounded-xl text-[9px] font-bold transition-all text-center cursor-pointer",
                          channel === ch
                            ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direction selector */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide">Direction</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["Outgoing", "Incoming"] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setDirection(dir)}
                        className={cn(
                          "py-1 px-2 border rounded-xl text-[9px] font-bold transition-all text-center cursor-pointer",
                          direction === dir
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                            : "bg-white border-slate-200 text-slate-550 hover:bg-slate-50"
                        )}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message notes text-area */}
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide">Message / Log Notes</label>
                  <textarea
                    placeholder="Enter message text details or communication notes..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-[10.5px] focus:outline-none focus:border-[#4F46E5] text-slate-800 font-semibold leading-normal resize-none"
                  />
                </div>

                {/* Callback Schedule Form Hook */}
                <div className="border-t border-slate-100 pt-2 space-y-2">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={scheduleFollowUp}
                      onChange={(e) => setScheduleFollowUp(e.target.checked)}
                      className="rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] h-3.5 w-3.5 cursor-pointer"
                    />
                    <span className="text-[10px] font-bold text-slate-600">Schedule Callback Follow Up</span>
                  </label>

                  {scheduleFollowUp && (
                    <div className="bg-slate-100/50 p-2.5 rounded-xl border border-slate-200 space-y-2 animate-in fade-in slide-in-from-top-1.5 duration-200">
                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wide">Scheduled Date & Time</span>
                        <input
                          type="datetime-local"
                          value={followUpDate}
                          onChange={(e) => setFollowUpDate(e.target.value)}
                          required
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[10px] focus:outline-none text-slate-800 font-semibold cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wide">Follow Up Type</span>
                        <select
                          value={followUpType}
                          onChange={(e) => setFollowUpType(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[10px] focus:outline-none text-slate-850 font-semibold cursor-pointer"
                        >
                          <option value="Call">Call Callback</option>
                          <option value="WhatsApp">WhatsApp Message</option>
                          <option value="Email">Email Follow Up</option>
                          <option value="SMS">SMS Callback</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wide">Callback Remarks</span>
                        <input
                          type="text"
                          placeholder="Instructions or comments..."
                          value={followUpRemarks}
                          onChange={(e) => setFollowUpRemarks(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[10px] focus:outline-none text-slate-800 font-semibold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-[#4F46E5] hover:bg-[#3b35b3] disabled:bg-[#726cdb] text-white rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 shadow-md shadow-indigo-500/10 cursor-pointer mt-1"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-white/50 border-t-white" />
                      <span>Saving Log...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={12} />
                      <span>Save Communication Log</span>
                    </>
                  )}
                </button>
              </form>

            </div>

          </div>
        )}
      </div>

    </div>
  );
}
