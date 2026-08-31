"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Download,
  Search,
  Users,
  Phone,
  CheckCircle,
  ThumbsUp,
  XCircle,
  Clock,
  MessageSquare,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { getMyLeads, updateLeadStatus, scheduleFollowUp } from "@/app/telecaller/actions";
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

export default function MyLeadsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Leads");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ownershipNotice, setOwnershipNotice] = useState<string | null>(null);

  const [telecallerName, setTelecallerName] = useState("Telecaller");

  // Call Modal States
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const fetchLeads = async () => {
    try {
      setError(null);
      const res = await getMyLeads();
      if (res.success && res.leads) {
        setLeads(res.leads);
        if (res.telecallerName) {
          setTelecallerName(res.telecallerName);
        }
        if (res.ownershipLimitationNotice) {
          setOwnershipNotice(res.ownershipLimitationNotice);
        } else {
          setOwnershipNotice(null);
        }
      } else {
        setError(res.error || "Failed to load leads.");
      }
    } catch (err: any) {
      console.error("Error fetching leads:", err);
      setError(err.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();

    // Subscribe to leads table changes in realtime
    const leadsChannel = supabase
      .channel('my-leads-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
        fetchLeads();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleWhatsAppOpen = (lead: any) => {
    const cleanPhone = lead.phone.replace(/[\s\+\-()]/g, "");
    const textTemplate = `Hi ${lead.name}, this is ${telecallerName} from Marzelet Institute of Technology. We received your enquiry regarding ${lead.course || ""}. How can I help you?`;
    const encodedText = encodeURIComponent(textTemplate);
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    window.open(waUrl, "_blank");
  };

  const handleMoveToFollowUp = async (leadId: string, leadName: string, phone: string, course: string, source: string, email?: string) => {
    try {
      triggerToast(`Moving ${leadName} to follow-ups...`);
      
      const res = await scheduleFollowUp({
        leadId,
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        type: 'Call',
        remarks: `Moved to Follow-up status from ${source || "Leads"}.`
      });

      if (!res.success) throw new Error(res.error || "Failed to schedule follow-up.");

      triggerToast(`Moved ${leadName} to Follow up status successfully!`);
      
      const params = new URLSearchParams({
        name: leadName,
        phone: phone,
        course: course || "",
        source: source || "My Leads",
        email: email || ""
      });
      router.push(`/telecaller/follow-ups?${params.toString()}`);
    } catch (err: any) {
      console.error("Error moving to follow-up:", err);
      triggerToast(`Failed: ${err.message || "Unknown error"}`);
    }
  };

  const filtered = leads.filter((lead) => {
    // Tab filter
    if (activeTab !== "All Leads") {
      if (activeTab === "Interested leads" && lead.status !== "Interested") return false;
      if (activeTab === "Not interested" && lead.status !== "Not interested") return false;
      if (activeTab === "Follow up" && lead.status !== "Follow up" && lead.status !== "Contacted") return false;
    }

    // Search query filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchName = lead.name?.toLowerCase().includes(query);
      const matchPhone = lead.phone?.includes(query);
      const matchEmail = lead.email?.toLowerCase().includes(query);
      const matchCourse = lead.course?.toLowerCase().includes(query);
      const matchSource = lead.source?.toLowerCase().includes(query);
      return matchName || matchPhone || matchEmail || matchCourse || matchSource;
    }

    return true;
  });

  const handleExport = () => {
    const columns = [
      { header: "Lead Name", accessor: "name" },
      { header: "Phone", accessor: "phone" },
      { header: "Email", accessor: "email" },
      { header: "Source", accessor: "source" },
      { header: "Status", accessor: "status" },
      { header: "Course", accessor: "course" },
    ];
    exportToCSV("My Leads", columns, filtered);
    triggerToast("Leads list exported successfully as CSV!");
  };

  // KPI Calculations
  const totalLeadsCount = leads.length;
  const interestedLeadsCount = leads.filter(l => l.status === "Interested").length;
  const notInterestedLeadsCount = leads.filter(l => l.status === "Not interested").length;
  const followUpLeadsCount = leads.filter(l => l.status === "Follow up" || l.status === "Contacted").length;

  return (
    <div className="flex flex-col h-auto select-none p-3 sm:p-6 text-left gap-3 sm:gap-4 max-w-full relative">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Call Modal */}
      <CallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        onSuccess={(msg) => {
          triggerToast(msg);
          fetchLeads();
        }}
        lead={selectedLead}
      />

      {/* Sub-header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
            <Link href="/telecaller/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
            <span>&gt;</span>
            <span className="text-slate-500">My Leads</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Leads</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Manage and track all your leads in one place.</p>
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

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shrink-0">
        {[
          { title: "Total Leads", val: totalLeadsCount, color: "text-indigo-600 bg-indigo-50", icon: Users, hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
          { title: "Interested leads", val: interestedLeadsCount, color: "text-emerald-600 bg-emerald-50", icon: ThumbsUp, hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
          { title: "Not interested", val: notInterestedLeadsCount, color: "text-rose-600 bg-rose-50", icon: XCircle, hoverBorder: "hover:border-rose-500 hover:bg-rose-50/40 hover:shadow-rose-500/10 hover:shadow-lg" },
          { title: "Follow up", val: followUpLeadsCount, color: "text-amber-600 bg-amber-50", icon: Clock, hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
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

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1 min-h-0">
        {/* Table Card */}
        <div className="lg:col-span-12 flex flex-col min-h-0">
          <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 overflow-hidden flex flex-col h-full">
            {ownershipNotice && (
              <div className="p-3 bg-amber-50 border-b border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
                <span>⚠️ {ownershipNotice}</span>
              </div>
            )}
            {/* Search Bar Row (Before Tab) */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white flex-shrink-0">
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>
            </div>

            {/* Tabs Selector */}
            <div className="flex border-b border-slate-100 px-4 flex-shrink-0 overflow-x-auto whitespace-nowrap scrollbar-none">
              {["All Leads", "Interested leads", "Not interested", "Follow up"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-3.5 py-2.5 text-[11px] font-bold transition-all relative border-b-2 cursor-pointer shrink-0 whitespace-nowrap",
                    activeTab === tab
                      ? "text-indigo-600 border-indigo-600 font-bold"
                      : "text-slate-500 border-transparent hover:text-slate-800 font-semibold"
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
                    <th className="py-2.5 px-3">Lead Name</th>
                    <th className="py-2.5 px-3">Course</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-medium">
                  {filtered.length > 0 ? (
                    filtered.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-2.5 px-3">
                          <div>
                            <p className="font-bold text-slate-850">{lead.name}</p>
                            <p className="text-[10px] text-slate-400">{lead.phone}</p>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-indigo-650">{lead.course}</td>
                        <td className="py-2.5 px-3 text-slate-500">{lead.source}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                              lead.status === "Interested"
                                ? "bg-emerald-50 text-emerald-600"
                                : (lead.status === "Follow up" || lead.status === "Contacted")
                                ? "bg-amber-50 text-amber-600"
                                : "bg-rose-50 text-rose-600"
                            )}
                          >
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1">
                            {/* Call Button */}
                            <button
                              onClick={() => {
                                setSelectedLead({
                                  id: lead.id,
                                  name: lead.name,
                                  phone: lead.phone,
                                  email: lead.email || "",
                                  course: lead.course || "",
                                  status: lead.status || "",
                                });
                                setIsCallModalOpen(true);
                              }}
                              title="Call Lead"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <Phone className="w-3.5 h-3.5 fill-emerald-600/10" />
                            </button>

                            {/* WhatsApp Action Button */}
                            <button
                              onClick={() => handleWhatsAppOpen(lead)}
                              title="Open WhatsApp Template"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <FaWhatsapp className="w-3.5 h-3.5" />
                            </button>

                            {/* Internal Messages Action Button */}
                            <button
                              onClick={() => router.push(`/telecaller/messages?leadId=${lead.id}`)}
                              title="Lead Communication Notes"
                              className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>

                            {/* Follow-up callback Button */}
                            {(lead.status !== "Follow up" && lead.status !== "Contacted") && (
                              <button
                                onClick={() => handleMoveToFollowUp(lead.id, lead.name, lead.phone, lead.course, lead.source, lead.email)}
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
                      <td colSpan={5} className="py-8 text-center text-slate-450 font-bold">
                        No leads found matching selected filters.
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