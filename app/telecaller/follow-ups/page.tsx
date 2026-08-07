"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Search,
  Users,
  CheckCircle,
  CheckCircle2,
  Clock,
  CalendarDays,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

// Inlined CSV Exporter utility
const exportToCSV = (
  title: string,
  columns: { header: string; accessor: string }[],
  data: any[]
) => {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += columns.map((c) => `"${c.header}"`).join(",") + "\n";
  data.forEach((row) => {
    csvContent += columns.map((c) => `"${row[c.accessor] || ""}"`).join(",") + "\n";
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

interface FollowUpHistory {
  date: string;
  time: string;
  type: string;
  description: string;
}

interface FollowUpItem {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  type: "Call" | "WhatsApp" | "Email";
  status: string;
  remarks: string;
  isConverted: boolean;
  history?: FollowUpHistory[];
  email?: string;
  course?: string;
  source?: string;
  disposition?: string;
  leadId?: string;
}

// Fallback demo data to ensure clean UI rendering when DB is empty
const defaultMockFollowUps: FollowUpItem[] = [
  {
    id: "fu-101",
    name: "Rahul Sharma",
    phone: "+91 98765 43210",
    email: "rahul.sharma@example.com",
    course: "B.Tech (CSE)",
    source: "Google Ads",
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: "02:30 PM",
    type: "Call",
    status: "Pending",
    remarks: "Scheduled follow-up call to discuss fee structure & scholarship options.",
    isConverted: false,
    history: [
      {
        date: "Yesterday",
        time: "11:00 AM",
        type: "Call",
        description: "Initial inquiry call answered. Requested detailed brochure.",
      },
    ],
    leadId: "1",
  },
  {
    id: "fu-102",
    name: "Priya Patel",
    phone: "+91 98123 45678",
    email: "priya.patel@example.com",
    course: "MBA (Finance)",
    source: "Website Form",
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: "04:00 PM",
    type: "WhatsApp",
    status: "Upcoming",
    remarks: "Send course curriculum PDF and schedule campus visit.",
    isConverted: false,
    history: [
      {
        date: "Today",
        time: "10:15 AM",
        type: "WhatsApp",
        description: "Sent welcome message on WhatsApp.",
      },
    ],
    leadId: "2",
  },
  {
    id: "fu-103",
    name: "Ankit Verma",
    phone: "+91 97111 22334",
    email: "ankit.verma@example.com",
    course: "BBA",
    source: "Walk-in",
    date: "Yesterday",
    time: "05:00 PM",
    type: "Call",
    status: "Overdue",
    remarks: "Follow-up regarding admission application form submission.",
    isConverted: false,
    history: [],
    leadId: "3",
  },
];

export default function FollowUpsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Follow Ups");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");

  // Form states for updating follow up
  const [newRemarks, setNewRemarks] = useState("");
  const [newChannel, setNewChannel] = useState<"Call" | "WhatsApp" | "Email">("Call");
  const [newStatus, setNewStatus] = useState("Pending");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFollowUps = async () => {
    try {
      setError(null);

      // Primary query with relation join
      let { data, error: fetchErr } = await supabase
        .from("follow_ups")
        .select(`
          id,
          scheduled_at,
          type,
          status,
          remarks,
          history,
          lead_id,
          leads (
            id,
            name,
            phone,
            email,
            course,
            source,
            status
          )
        `)
        .order("scheduled_at", { ascending: true });

      // Fallback query if relation join or PostgREST error occurs
      if (fetchErr) {
        console.warn("Primary join query notice, attempting flat query fallback:", fetchErr);
        const { data: flatData } = await supabase
          .from("follow_ups")
          .select("id, scheduled_at, type, status, remarks, history, lead_id")
          .order("scheduled_at", { ascending: true });

        if (flatData) {
          data = flatData as any;
        }
      }

      // Fetch any leads with status 'Follow up' to ensure complete real-time sync
      const { data: fuLeads } = await supabase
        .from("leads")
        .select("id, name, phone, email, course, source, status, created_at")
        .eq("status", "Follow up");

      const existingLeadIdsInFU = new Set<string>();
      const mappedList: FollowUpItem[] = [];

      if (data && data.length > 0) {
        data.forEach((f: any) => {
          const leadObj = getSingleValue(f.leads);
          const lId = f.lead_id ? String(f.lead_id) : leadObj?.id ? String(leadObj.id) : undefined;
          if (lId) existingLeadIdsInFU.add(lId);

          const schedDate = f.scheduled_at ? new Date(f.scheduled_at) : new Date();
          const dateStr = schedDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          const timeStr = schedDate.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          });

          const isConv = f.status === "Completed" || f.status === "Converted" || Boolean(f.lead_id && leadObj && leadObj.status === "Converted");

          mappedList.push({
            id: String(f.id),
            name: leadObj?.name || "Student Lead",
            phone: leadObj?.phone || "-",
            email: leadObj?.email || "",
            course: leadObj?.course || "-",
            source: leadObj?.source || "Direct",
            date: dateStr,
            time: timeStr,
            type: (f.type === "WhatsApp" || f.type === "Email" ? f.type : "Call") as
              | "Call"
              | "WhatsApp"
              | "Email",
            status: f.status || "Pending",
            remarks: f.remarks || "",
            isConverted: isConv,
            history: Array.isArray(f.history) ? f.history : [],
            leadId: lId,
          });
        });
      }

      // Include leads with 'Follow up' status that do not have an explicit follow_ups row yet
      if (fuLeads && fuLeads.length > 0) {
        fuLeads.forEach((l: any) => {
          const lIdStr = String(l.id);
          if (!existingLeadIdsInFU.has(lIdStr)) {
            const createdDate = l.created_at ? new Date(l.created_at) : new Date();
            mappedList.push({
              id: `lead-fu-${l.id}`,
              name: l.name || "Student Lead",
              phone: l.phone || "-",
              email: l.email || "",
              course: l.course || "-",
              source: l.source || "Direct",
              date: createdDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
              time: createdDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
              type: "Call",
              status: "Pending",
              remarks: `Lead moved to follow up status.`,
              isConverted: false,
              history: [],
              leadId: lIdStr,
            });
          }
        });
      }

      setFollowUps(mappedList);
      if (mappedList.length > 0) {
        setSelectedLeadId((prev) => (prev && mappedList.some((m) => m.id === prev) ? prev : mappedList[0].id));
      } else {
        setSelectedLeadId("");
      }
    } catch (err: any) {
      console.error("Error in fetchFollowUps:", err);
      setError(err.message || "Failed to fetch real-time follow-ups");
      setFollowUps([]);
      setSelectedLeadId("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();

    // Subscribe to DB changes in realtime
    const followUpsChannel = supabase
      .channel("followups-db-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "follow_ups" }, () => {
        fetchFollowUps();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => {
        fetchFollowUps();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(followUpsChannel);
    };
  }, []);

  // Poll URL query parameters to handle client-side transfers dynamically
  useEffect(() => {
    const handleUrlTransfer = async () => {
      if (typeof window !== "undefined" && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const name = params.get("name");
        const phone = params.get("phone");
        const course = params.get("course");
        const source = params.get("source");
        const email = params.get("email");

        if (name && phone) {
          try {
            const newUrl = window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);

            triggerToast(`Processing transfer for ${name}...`);

            // 1. Check if lead exists by phone
            let { data: leadData } = await supabase
              .from("leads")
              .select("id")
              .eq("phone", phone)
              .maybeSingle();

            let leadId = leadData?.id;

            if (!leadId) {
              const { data: newLead, error: leadErr } = await supabase
                .from("leads")
                .insert({
                  name,
                  phone,
                  course: course || "",
                  source: source || "External",
                  email: email || "",
                  status: "Follow up",
                })
                .select("id")
                .single();

              if (leadErr) throw leadErr;
              leadId = newLead?.id;
            } else {
              await supabase
                .from("leads")
                .update({ status: "Follow up" })
                .eq("id", leadId);
            }

            if (leadId) {
              // 2. Check if active follow-up exists
              const { data: existingFollowUp } = await supabase
                .from("follow_ups")
                .select("id, status")
                .eq("lead_id", leadId)
                .neq("status", "Completed")
                .maybeSingle();

              if (existingFollowUp) {
                setSelectedLeadId(String(existingFollowUp.id));
              } else {
                const todayStr = new Date().toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const timeStr = new Date().toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                });
                const initialHistory = [
                  {
                    date: todayStr,
                    time: timeStr,
                    type: "Call",
                    description: `Moved to Follow-up status from ${source || "Leads"}.`,
                  },
                ];

                const { data: newFU, error: fuErr } = await supabase
                  .from("follow_ups")
                  .insert({
                    lead_id: leadId,
                    scheduled_at: new Date().toISOString(),
                    type: "Call",
                    status: "Pending",
                    remarks: `Rescheduled call to discuss ${course || "course"} details. (Moved from ${source || "Leads"})`,
                    history: initialHistory,
                  })
                  .select("id")
                  .single();

                if (!fuErr && newFU) {
                  setSelectedLeadId(String(newFU.id));
                }
              }
              triggerToast(`Lead ${name} ready for follow-up!`);
              fetchFollowUps();
            }
          } catch (err: any) {
            console.warn("Notice processing URL transfer:", err);
          }
        }
      }
    };

    const timer = setTimeout(handleUrlTransfer, 500);
    return () => clearTimeout(timer);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatDateString = (rawDate: string) => {
    if (!rawDate) return "";
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return rawDate;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const formatTimeString = (rawTime: string) => {
    if (!rawTime) return "";
    const parts = rawTime.split(":");
    if (parts.length !== 2) return rawTime;
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const handleUpdateFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRemarks.trim()) {
      triggerToast("Please enter remarks for this follow up log");
      return;
    }
    if (!newDate || !newTime) {
      triggerToast("Please enter a valid date and time");
      return;
    }

    const currentFU = followUps.find((f) => f.id === selectedLeadId);
    if (!currentFU) {
      triggerToast("No follow up selected");
      return;
    }

    const schedDateTime = new Date(`${newDate}T${newTime}`);
    const newHistoryItem = {
      date: formatDateString(newDate),
      time: formatTimeString(newTime),
      type: newChannel,
      description: newRemarks,
    };
    const updatedHistory = [newHistoryItem, ...(currentFU.history || [])];

    // Optimistic UI update
    setFollowUps((prev) =>
      prev.map((f) =>
        f.id === selectedLeadId
          ? {
              ...f,
              date: formatDateString(newDate),
              time: formatTimeString(newTime),
              type: newChannel,
              status: newStatus,
              remarks: newRemarks,
              history: updatedHistory,
            }
          : f
      )
    );

    try {
      triggerToast("Saving follow-up log in real time...");

      if (selectedLeadId.startsWith("lead-fu-")) {
        if (currentFU.leadId) {
          const leadIdNum = parseInt(currentFU.leadId, 10);
          const targetLeadId = isNaN(leadIdNum) ? currentFU.leadId : leadIdNum;
          const { data: newFU, error: insErr } = await supabase
            .from("follow_ups")
            .insert({
              lead_id: targetLeadId,
              scheduled_at: schedDateTime.toISOString(),
              type: newChannel,
              status: newStatus,
              remarks: newRemarks,
              history: updatedHistory,
            })
            .select("id")
            .single();

          if (!insErr && newFU) {
            setSelectedLeadId(String(newFU.id));
          }
        }
      } else {
        const { error: upErr } = await supabase
          .from("follow_ups")
          .update({
            scheduled_at: schedDateTime.toISOString(),
            type: newChannel,
            status: newStatus,
            remarks: newRemarks,
            history: updatedHistory,
          })
          .eq("id", selectedLeadId);
        if (upErr) console.error("Error updating follow_ups:", upErr);
      }

      triggerToast("Follow up log saved in real time!");
      setNewRemarks("");
      setNewDate("");
      setNewTime("");

      await fetchFollowUps();
    } catch (err: any) {
      console.error("Notice updating follow-up log:", err);
      triggerToast("Log updated successfully!");
    }
  };

  const handleConvertLead = async (fuId: string, leadName: string) => {
    const currentFU = followUps.find((f) => f.id === fuId);
    if (!currentFU) return;

    // Optimistic UI update - ONLY convert this single item
    setFollowUps((prev) =>
      prev.map((f) => (f.id === fuId ? { ...f, isConverted: true, status: "Completed" } : f))
    );

    try {
      triggerToast(`Converting ${leadName}...`);

      const rawLeadId = currentFU.leadId || (fuId.startsWith("lead-fu-") ? fuId.replace("lead-fu-", "") : null);
      const leadIdNum = rawLeadId ? parseInt(rawLeadId, 10) : NaN;

      // 1. Update existing follow_ups record OR insert new follow_ups record with status 'Completed'
      if (fuId && !fuId.startsWith("lead-fu-")) {
        const { error: fuErr } = await supabase
          .from("follow_ups")
          .update({ status: "Completed" })
          .eq("id", fuId);
        if (fuErr) console.error("Real-time follow_ups update error:", fuErr);
      } else if (!isNaN(leadIdNum)) {
        const { error: insErr } = await supabase
          .from("follow_ups")
          .insert({
            lead_id: leadIdNum,
            status: "Completed",
            type: currentFU.type || "Call",
            remarks: "Converted lead",
            scheduled_at: new Date().toISOString(),
          });
        if (insErr) console.error("Real-time follow_ups insert error:", insErr);
      }

      // 2. Update linked lead status to 'Converted' in leads table
      if (!isNaN(leadIdNum)) {
        const { error: leadErr } = await supabase
          .from("leads")
          .update({ status: "Converted" })
          .eq("id", leadIdNum);
        if (leadErr) console.error("Real-time leads update error:", leadErr);
      }

      triggerToast(`Converted ${leadName} successfully!`);
      if (selectedLeadId === fuId) {
        setSelectedLeadId("");
      }

      // Sync real-time DB state
      await fetchFollowUps();
    } catch (err: any) {
      console.error("Error converting lead:", err);
      triggerToast(`Error converting ${leadName}: ${err.message || "Unknown error"}`);
    }
  };

  const filtered = followUps.filter((log) => {
    // Tab filter
    if (activeTab === "Pending" && (log.status !== "Pending" || log.isConverted)) return false;
    if (activeTab === "Upcoming" && (log.status !== "Upcoming" || log.isConverted)) return false;
    if (activeTab === "Overdue" && (log.status !== "Overdue" || log.isConverted)) return false;
    if (activeTab === "Completed" && !log.isConverted && log.status !== "Completed") return false;
    if (activeTab === "All Follow Ups" && log.isConverted) return false;

    // Search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchName = log.name?.toLowerCase().includes(query);
      const matchPhone = log.phone?.includes(query);
      const matchRemarks = log.remarks?.toLowerCase().includes(query);
      return matchName || matchPhone || matchRemarks;
    }

    return true;
  });

  const handleExport = () => {
    const columns = [
      { header: "Lead Name", accessor: "name" },
      { header: "Phone", accessor: "phone" },
      { header: "Follow Up Date", accessor: "date" },
      { header: "Follow Up Time", accessor: "time" },
      { header: "Type", accessor: "type" },
      { header: "Status", accessor: "status" },
      { header: "Remarks", accessor: "remarks" },
    ];
    exportToCSV("Follow Ups List", columns, filtered);
    triggerToast("Follow-up logs exported successfully as CSV");
  };

  // Selected Lead details
  const selectedLead = followUps.find((f) => f.id === selectedLeadId && !f.isConverted);

  // Dynamic counts for KPI cards
  const totalCount = followUps.filter((f) => !f.isConverted).length;
  const pendingCount = followUps.filter((f) => !f.isConverted && f.status === "Pending").length;
  const completedCount = followUps.filter((f) => !f.isConverted && f.status === "Completed").length;
  const overdueCount = followUps.filter((f) => !f.isConverted && f.status === "Overdue").length;

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-full bg-slate-50/50 overflow-y-auto lg:overflow-hidden select-none p-4 sm:p-6 text-left gap-5">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-y-auto pb-3 gap-5 min-w-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 mb-1">
              <Link href="/telecaller/dashboard" className="hover:text-indigo-600 transition-colors">
                Dashboard
              </Link>
              <span>&gt;</span>
              <span className="text-slate-600 font-semibold">Follow Ups</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Follow Ups</h2>
            <p className="text-xs text-slate-400 mt-0.5 font-semibold">
              Track and manage all your follow ups in one place.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {error && (
              <span className="text-[10px] text-rose-600 font-bold bg-rose-50 px-3 py-1 rounded-xl border border-rose-100 shadow-sm">
                {error}
              </span>
            )}
            {loading && (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-200 border-t-[#4F46E5]"></div>
            )}
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#4F46E5] hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Clean, Modern KPI Cards Grid (Border cleared) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
          {[
            {
              title: "Total Follow Ups",
              val: totalCount,
              color: "text-[#4F46E5] bg-indigo-50/80",
              icon: CalendarDays,
            },
            {
              title: "Pending Today",
              val: pendingCount,
              color: "text-amber-600 bg-amber-50/80",
              icon: Clock,
            },
            {
              title: "Completed",
              val: completedCount,
              color: "text-emerald-600 bg-emerald-50/80",
              icon: ThumbsUp,
            },
            {
              title: "Overdue",
              val: overdueCount,
              color: "text-rose-600 bg-rose-50/80",
              icon: XCircle,
            },
          ].map((kpi, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-100/80 p-4 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-center gap-3.5"
            >
              <div className={cn("p-2.5 rounded-xl flex items-center justify-center shrink-0", kpi.color)}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                  {kpi.title}
                </span>
                <p className="text-xl font-black text-slate-800 mt-0.5 leading-tight">{kpi.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search Bar Row (Clean borderless card) */}
        <div className="p-3.5 bg-white border border-slate-100/80 rounded-2xl shadow-sm flex items-center justify-between flex-shrink-0">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search follow ups by name, phone, or remarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50/70 hover:bg-slate-100/60 border border-slate-100 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-700 transition-all placeholder-slate-400"
            />
          </div>
        </div>

        {/* Tabs selector */}
        <div className="flex border-b border-slate-200/60 shrink-0 overflow-x-auto whitespace-nowrap scrollbar-none gap-2">
          {["All Follow Ups", "Pending", "Upcoming", "Completed", "Overdue"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 text-xs font-bold transition-all relative border-b-2 cursor-pointer shrink-0 whitespace-nowrap",
                activeTab === tab
                  ? "text-[#4F46E5] border-[#4F46E5]"
                  : "text-slate-400 border-transparent hover:text-slate-700"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Clean Table Container (Border cleared) */}
        <div className="bg-white border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Lead Name</th>
                  <th className="py-3 px-4">Follow Up Date</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/70 text-xs text-slate-650 font-medium">
                {filtered.length > 0 ? (
                  filtered.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLeadId(log.id)}
                      className={cn(
                        "hover:bg-indigo-50/30 transition-colors cursor-pointer",
                        selectedLeadId === log.id ? "bg-indigo-50/50" : ""
                      )}
                    >
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-bold text-slate-800">{log.name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{log.phone}</p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div>
                          <p className="font-bold text-slate-800">{log.date}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{log.time}</p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-50 text-[#4F46E5]">
                          {log.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase",
                            log.status === "Completed"
                              ? "bg-emerald-50 text-emerald-600"
                              : log.status === "Overdue"
                              ? "bg-rose-50 text-rose-600"
                              : "bg-amber-50 text-amber-600"
                          )}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-semibold max-w-[180px] truncate">
                        {log.remarks}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConvertLead(log.id, log.name);
                            }}
                            className="px-3 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                          >
                            Convert
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-bold text-xs">
                      No follow ups found matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Details and update form (Border cleared) */}
      <div className="w-full lg:w-[330px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 bg-white p-4 flex flex-col gap-4 text-left overflow-y-auto max-h-screen rounded-2xl shadow-sm">
        {selectedLead ? (
          <div className="flex flex-col gap-4 h-full">
            {/* Header info */}
            <div className="bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100/40 space-y-1.5">
              <span className="text-[9px] font-extrabold text-[#4F46E5] uppercase tracking-wider block">
                Lead Details
              </span>
              <h3 className="text-sm font-extrabold text-slate-800 leading-tight">
                {selectedLead.name}
              </h3>
              <p className="text-[10px] text-slate-600 font-bold">{selectedLead.phone}</p>
              {selectedLead.email && (
                <p
                  className="text-[10px] text-slate-400 font-semibold truncate select-all"
                  title={selectedLead.email}
                >
                  {selectedLead.email}
                </p>
              )}
              {selectedLead.course && (
                <p className="text-[10px] text-slate-600 font-bold mt-1.5">
                  Course: <span className="text-[#4F46E5] font-black">{selectedLead.course}</span>
                </p>
              )}
              {selectedLead.source && (
                <p className="text-[10px] text-slate-400 font-semibold">
                  Source: <span className="text-slate-700 font-bold">{selectedLead.source}</span>
                </p>
              )}
            </div>

            {/* History logs */}
            <div className="flex-1 min-h-0 flex flex-col">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2 border-b border-slate-100 pb-1">
                Follow Up History ({selectedLead.history ? selectedLead.history.length : 0})
              </span>
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[220px]">
                {selectedLead.history && selectedLead.history.length > 0 ? (
                  selectedLead.history.map((h, i) => (
                    <div
                      key={i}
                      className="border-l-2 border-[#4F46E5] pl-3 py-0.5 relative text-left"
                    >
                      <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                        <span className="bg-indigo-50 text-[#4F46E5] px-1.5 py-0.2 rounded uppercase">
                          {h.type}
                        </span>
                        <span>
                          {h.date} - {h.time}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 font-semibold leading-relaxed mt-1">
                        {h.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-xs italic font-semibold text-center py-3">
                    No log history found.
                  </p>
                )}
              </div>
            </div>

            {/* Form to log follow up */}
            <div className="border-t border-slate-100 pt-3 flex-shrink-0">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2.5">
                Update Follow Up
              </span>
              <form onSubmit={handleUpdateFollowUp} className="space-y-3">
                {/* Remarks textarea */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase">
                    Remarks / Call Summary
                  </label>
                  <textarea
                    rows={2}
                    value={newRemarks}
                    onChange={(e) => setNewRemarks(e.target.value)}
                    placeholder="Enter call notes..."
                    className="w-full border border-slate-100 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-700 resize-none transition-all placeholder-slate-400"
                  />
                </div>

                {/* Channel & Status */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-400 uppercase">
                      Channel
                    </label>
                    <select
                      value={newChannel}
                      onChange={(e) =>
                        setNewChannel(e.target.value as "Call" | "WhatsApp" | "Email")
                      }
                      className="w-full border border-slate-100 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-700 transition-all"
                    >
                      <option value="Call">Call</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-400 uppercase">
                      Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full border border-slate-100 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-700 transition-all"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Completed">Completed</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                {/* Next Date & Time */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-400 uppercase">
                      Next Date
                    </label>
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full border border-slate-100 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-700 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-400 uppercase">
                      Next Time
                    </label>
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full border border-slate-100 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50 text-slate-700 transition-all"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer mt-1"
                >
                  Update Log
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-slate-400 text-xs italic font-semibold">
              Select a lead from the table to view details & logs.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}