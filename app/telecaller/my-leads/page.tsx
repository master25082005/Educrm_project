"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Download,
  Upload,
  Search,
  Users,
  Phone,
  CheckCircle,
  ThumbsUp,
  XCircle,
  Clock,
  MessageSquare,
  MoreVertical,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import { getMyLeads, updateLeadStatus, scheduleFollowUp, importLeadsAction } from "@/app/telecaller/actions";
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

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

  const handleImport = () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".csv";
    fileInput.onchange = async (e: any) => {
      const file = e.target?.files?.[0];
      if (file) {
        try {
          triggerToast(`Processing ${file.name}...`);
          const reader = new FileReader();
          reader.onload = async (event: any) => {
            const csvText = event.target.result;
            const lines = csvText.split("\n").map((line: string) => line.trim()).filter((line: string) => line.length > 0);
            if (lines.length <= 1) {
              triggerToast("CSV file is empty or has no header row.");
              return;
            }

            const header = lines[0].split(",").map((h: string) => h.replace(/^"(.*)"$/, "$1").toLowerCase().trim());
            const parsedLeads = [];

            for (let i = 1; i < lines.length; i++) {
              const row = lines[i].split(",").map((cell: string) => cell.replace(/^"(.*)"$/, "$1").trim());
              if (row.length === 0 || !row[0]) continue;

              const nameIdx = header.findIndex((h: string) => h.includes("name"));
              const phoneIdx = header.findIndex((h: string) => h.includes("phone") || h.includes("mobile") || h.includes("contact"));
              const emailIdx = header.findIndex((h: string) => h.includes("email"));
              const courseIdx = header.findIndex((h: string) => h.includes("course"));
              const sourceIdx = header.findIndex((h: string) => h.includes("source"));

              const leadObj = {
                name: nameIdx !== -1 ? row[nameIdx] : row[0],
                phone: phoneIdx !== -1 ? row[phoneIdx] : row[1] || "",
                email: emailIdx !== -1 ? row[emailIdx] : "",
                course: courseIdx !== -1 ? row[courseIdx] : "General Inquiry",
                source: sourceIdx !== -1 ? row[sourceIdx] : "CSV Import",
              };
              parsedLeads.push(leadObj);
            }

            if (parsedLeads.length === 0) {
              triggerToast("No valid lead records found in CSV.");
              return;
            }

            const res = await importLeadsAction(parsedLeads);
            if (res.success) {
              triggerToast(`Successfully imported ${res.count} leads into database!`);
              fetchLeads();
            } else {
              triggerToast(`Import failed: ${res.error}`);
            }
          };
          reader.readAsText(file);
        } catch (err: any) {
          triggerToast(`Failed to parse CSV: ${err.message}`);
        }
      }
    };
    fileInput.click();
  };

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
    // Filter dropdown selection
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

  // KPI Calculations
  const totalLeadsCount = leads.length;
  const interestedLeadsCount = leads.filter(l => l.status === "Interested").length;
  const notInterestedLeadsCount = leads.filter(l => l.status === "Not interested").length;
  const followUpLeadsCount = leads.filter(l => l.status === "Follow up" || l.status === "Contacted").length;

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      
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

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">
        
        {/* ── 1. Page Header with Import & Export Buttons ────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/telecaller/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mx-0.5">&gt;</span>
              <span className="text-[10px] font-bold text-[#64748B]">My Leads</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Leads
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all your leads in one place.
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

            {/* Import Button (Downward Arrow) */}
            <button
              type="button"
              onClick={handleImport}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-xs font-semibold transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>

            {/* Export Button (Upward Arrow) */}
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

        {/* ── 2. KPI Cards Row ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 flex-shrink-0">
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

        {/* ── 3. Filter Card (Includes Filter Dropdown on Right Side) ──── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search leads by name, phone, course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-48 shrink-0">
              <EduSelect
                value={activeTab}
                onChange={(val) => setActiveTab(val)}
                options={[
                  { value: "All Leads", label: "All Leads" },
                  { value: "Interested leads", label: "Interested Leads" },
                  { value: "Not interested", label: "Not Interested" },
                  { value: "Follow up", label: "Follow Up" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Leads
            </div>
          </div>
        </div>

        {/* ── 4. Table Card (Tabs Bar Removed & 3-Dots Action Menu) ───── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {ownershipNotice && (
            <div className="p-3 bg-amber-50 border-b border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
              <span>⚠️ {ownershipNotice}</span>
            </div>
          )}

          {/* Table Container */}
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-tl-2xl">Lead Name</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center rounded-tr-2xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.length > 0 ? (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div>
                          <strong className="font-bold text-slate-800 leading-tight block">{lead.name}</strong>
                          <span className="text-[10px] text-slate-400 font-medium block">{lead.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#613AF5]">{lead.course}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{lead.source}</td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            lead.status === "Interested"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : (lead.status === "Follow up" || lead.status === "Contacted")
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          )}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {/* 3-Dots Action Popover Menu */}
                        <div className="relative flex justify-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === lead.id ? null : lead.id);
                            }}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#613AF5] hover:bg-violet-50 transition-colors cursor-pointer"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openMenuId === lead.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-2 top-9 z-40 w-44 bg-white border border-slate-200/90 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-xs font-semibold animate-in fade-in zoom-in-95 duration-150"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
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
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors text-left cursor-pointer"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Call</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleWhatsAppOpen(lead);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors text-left cursor-pointer"
                              >
                                <FaWhatsapp className="w-3.5 h-3.5 text-emerald-600" />
                                <span>WhatsApp</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  router.push(`/telecaller/messages?leadId=${lead.id}`);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-left cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Message</span>
                              </button>

                              {(lead.status !== "Follow up" && lead.status !== "Contacted") && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    handleMoveToFollowUp(lead.id, lead.name, lead.phone, lead.course, lead.source, lead.email);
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
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-400 font-medium">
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
  );
}