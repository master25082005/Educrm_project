"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import {
  Search,
  Plus,
  Upload,
  Download,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  ChevronDown,
  Phone,
  Mail,
  MessageSquare,
  MessageCircle,
  FileText,
  UserCheck,
  Users,
  TrendingUp,
  MoreVertical,
  CheckSquare,
  Square,
  Eye,
  Pencil,
  Trash2,
  AlertCircle,
  MoreHorizontal
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface FollowUp {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: "Phone Call" | "Email" | "WhatsApp" | "SMS";
  relatedTo: string;
  course: string;
  date: string;
  time: string;
  status: "Completed" | "Pending" | "Overdue" | "Upcoming";
  assignedTo: string;
  avatar: string;
  staffAvatar: string;
}

import { supabase } from "@/lib/supabaseClient";

interface FollowUp {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: "Phone Call" | "Email" | "WhatsApp" | "SMS";
  relatedTo: string;
  course: string;
  date: string;
  time: string;
  status: "Completed" | "Pending" | "Overdue" | "Upcoming";
  assignedTo: string;
  avatar: string;
  staffAvatar: string;
}

function FollowUpsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchQuery = searchParams?.get("search") || "";

  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "add">("list");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const followUpFields: FieldDefinition[] = [
    { key: "name", label: "Prospect Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "type", label: "Type (Phone Call/Email/WhatsApp/SMS)", defaultValue: "Phone Call" },
    { key: "relatedTo", label: "Related Admission ID", defaultValue: "ADM-2025-0001" },
    { key: "course", label: "Preferred Course", defaultValue: "B.Tech (CSE)" },
    { key: "date", label: "Scheduled Date", defaultValue: "Today" },
    { key: "time", label: "Scheduled Time", defaultValue: "10:00 AM" },
    { key: "status", label: "Status (Completed/Pending/Overdue/Upcoming)", defaultValue: "Pending" },
    { key: "assignedTo", label: "Assigned Counsellor", defaultValue: "Neha Sharma" }
  ];

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("follow_ups")
        .select(`
          *,
          leads (
            id,
            name,
            email,
            phone,
            course,
            source,
            status,
            counsellor
          )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Primary query notice, falling back to flat query:", error);
        const { data: flatData } = await supabase.from("follow_ups").select("*").order("created_at", { ascending: false });
        if (flatData) {
          const mappedFlat: FollowUp[] = flatData.map((row: any) => ({
            id: row.id,
            name: row.name || "Student Lead",
            email: row.email || "-",
            phone: row.phone || "-",
            type: row.type || "Phone Call",
            relatedTo: row.related_to || `ADM-${row.id.toString().substring(0, 8)}`,
            course: row.course || "B.Tech (CSE)",
            date: row.date || "Today",
            time: row.time || "10:00 AM",
            status: row.status || "Pending",
            assignedTo: row.assigned_to || "Neha Sharma",
            avatar: row.name ? row.name[0].toUpperCase() : "S",
            staffAvatar: row.assigned_to ? row.assigned_to.split(" ").map((n: string) => n[0]).join("").toUpperCase() : "NS"
          }));
          setFollowUps(mappedFlat);
          return;
        }
      }

      if (data) {
        const mapped: FollowUp[] = data.map((row: any) => {
          const leadObj = Array.isArray(row.leads) ? row.leads[0] : row.leads;
          const studentName = row.name || leadObj?.name || (row.lead_id ? `Lead #${row.lead_id}` : "Student Lead");
          const studentEmail = row.email || leadObj?.email || "-";
          const studentPhone = row.phone || leadObj?.phone || "-";
          const course = row.course || leadObj?.course || "B.Tech (CSE)";
          const relatedTo = row.related_to || (row.lead_id ? `ADM-2026-00${row.lead_id}` : `FU-${row.id.toString().substring(0, 8)}`);
          const assignedTo = row.assigned_to || leadObj?.counsellor || "Neha Sharma";

          const schedDate = row.scheduled_at ? new Date(row.scheduled_at) : (row.date ? new Date(row.date) : new Date(row.created_at));
          const dateStr = isNaN(schedDate.getTime()) ? (row.date || "Today") : schedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
          const timeStr = isNaN(schedDate.getTime()) ? (row.time || "10:00 AM") : schedDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

          return {
            id: row.id,
            name: studentName,
            email: studentEmail,
            phone: studentPhone,
            type: (row.type === "WhatsApp" || row.type === "Email" || row.type === "SMS") ? row.type : "Phone Call",
            relatedTo: relatedTo,
            course: course,
            date: dateStr,
            time: timeStr,
            status: row.status || "Pending",
            assignedTo: assignedTo,
            avatar: studentName ? studentName[0].toUpperCase() : "S",
            staffAvatar: assignedTo.split(" ").map((n: string) => n[0]).join("").toUpperCase()
          };
        });
        setFollowUps(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching follow-ups:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImportFollowUps = async (data: any[]) => {
    const newFollowUps = data.map((item, idx) => ({
      id: `FU-2025-${Date.now() + idx}`,
      name: item.name,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      phone: item.phone,
      type: item.type || "Phone Call",
      related_to: item.relatedTo || "ADM-2025-0001",
      course: item.course || "B.Tech (CSE)",
      date: item.date || "Today",
      time: item.time || "10:00 AM",
      status: item.status || "Pending",
      assigned_to: item.assignedTo || "Neha Sharma"
    }));

    try {
      const { error } = await supabase.from("follow_ups").insert(newFollowUps);
      if (error) throw error;
      addToast(`${newFollowUps.length} follow-ups imported successfully!`);
    } catch (err: any) {
      addToast(`Import error: ${err.message}`, "error");
    }
  };

  const handleExportFollowUps = () => {
    const exportHeaders = [
      { key: "id", label: "Follow-Up ID" },
      { key: "name", label: "Prospect Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "type", label: "Type" },
      { key: "relatedTo", label: "Related ID" },
      { key: "course", label: "Course" },
      { key: "date", label: "Date" },
      { key: "time", label: "Time" },
      { key: "status", label: "Status" },
      { key: "assignedTo", label: "Assigned To" }
    ];
    exportToCSV(followUps, exportHeaders, "FollowUps_export.csv");
    addToast("Follow-ups exported successfully!", "success");
  };
  
  // Table Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9); // Default 5 items per page - No scroll constraint
  const [isMounted, setIsMounted] = useState(false);

  // Popup States for View & Edit
  const [viewPopupItem, setViewPopupItem] = useState<FollowUp | null>(null);
  const [editPopupItem, setEditPopupItem] = useState<FollowUp | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Local Search Input sync
  const [tableSearch, setTableSearch] = useState("");

  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  const handleTableSearchChange = (val: string) => {
    setTableSearch(val);
    setCurrentPage(1);
    
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  // Toast System
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    setIsMounted(true);
    fetchFollowUps();

    const channel = supabase
      .channel("realtime-admission-followups")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "follow_ups" },
        () => {
          fetchFollowUps();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        () => {
          fetchFollowUps();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formType, setFormType] = useState<"Phone Call" | "Email" | "WhatsApp" | "SMS">("Phone Call");
  const [formRelatedTo, setFormRelatedTo] = useState("");
  const [formCourse, setFormCourse] = useState("B.Tech (CSE)");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formAssigned, setFormAssigned] = useState("Neha Sharma");
  const [formStatus, setFormStatus] = useState<"Pending" | "Completed" | "Overdue" | "Upcoming">("Pending");
  const [formNotes, setFormNotes] = useState("");

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail) {
      addToast("Please fill in Student Name and Email", "warning");
      return;
    }

    try {
      if (editPopupItem) {
        // Edit mode
        const { error } = await supabase
          .from("follow_ups")
          .update({
            name: formName,
            email: formEmail,
            phone: formPhone,
            type: formType,
            related_to: formRelatedTo,
            course: formCourse,
            date: formDate,
            time: formTime,
            status: formStatus,
            assigned_to: formAssigned
          })
          .eq("id", editPopupItem.id);

        if (error) throw error;
        addToast("Follow Up details updated successfully!", "success");
      } else {
        // Add mode
        const { error } = await supabase
          .from("follow_ups")
          .insert({
            name: formName,
            email: formEmail,
            phone: formPhone || "-",
            type: formType,
            related_to: formRelatedTo || "",
            course: formCourse,
            date: formDate || new Date().toLocaleDateString("en-GB"),
            time: formTime || "12:00 PM",
            status: formStatus,
            assigned_to: formAssigned
          });

        if (error) throw error;
        addToast("Follow Up created successfully!", "success");
      }
    } catch (err: any) {
      addToast(`Error saving follow up: ${err.message}`, "error");
    }

    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormRelatedTo("");
    setFormNotes("");
    setEditPopupItem(null);
    setViewMode("list");
  };
  // //show card
  //   const handleshowcard = (id: number) => {
  //   const lead = paginatedLeadsList.find((item) => item.id === id);
  //   if (!lead) return; 
  //   setShowCard(true);
  //     setSelectedpopupLeads(lead);
  //   console.log(lead); 
  
  // };
  // //Edit Card
  // const handleEditLead = (id: number) => {
  //   const lead = leads.find((item) => item.id === id);
  //   if (!lead) return;
  //   setEditLeadId(lead.id);
  //   setEditLeadName(lead.name);
  //   setEditLeadEmail(lead.email);
  //   setEditLeadPhone(lead.phone);
  //   setEditLeadCourse(lead.course);
  //   setEditLeadSource(lead.source);
  //   setEditLeadStatus(lead.status);
  //   setEditLeadAssigned(lead.assigned);
  //   seteditcard(true);
  // };
  
  // const handleSaveEditLead = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!editLeadName.trim() || !editLeadPhone.trim()) {
  //     addToast("Please fill in Name and Phone Number", "warning");
  //     return;
  //   }
  
  //   setLeads(prev => prev.map(lead => {
  //     if (lead.id === editLeadId) {
  //       return {
  //         ...lead,
  //         name: editLeadName,
  //         email: editLeadEmail,
  //         phone: editLeadPhone,
  //         course: editLeadCourse,
  //         source: editLeadSource,
  //         status: editLeadStatus,
  //         assigned: editLeadAssigned,
  //         avatar: editLeadName[0].toUpperCase(),
  //         staffAvatar: getStaffInitials(editLeadAssigned)
  //       };
  //     }
  //     return lead;
  //   }));
  
  //   addToast("Lead details updated successfully!");
  //   seteditcard(false);
  // };

  // KPI calculations
  const stats = useMemo(() => {
    const total = followUps.length;
    const completed = followUps.filter(f => f.status === "Completed").length;
    const pending = followUps.filter(f => f.status === "Pending").length;
    const overdue = followUps.filter(f => f.status === "Overdue").length;
    const upcoming = followUps.filter(f => f.status === "Upcoming").length;

    return { total, completed, pending, overdue, upcoming };
  }, [followUps]);

  // Dynamic Follow Ups by Type
  const typeCounts = useMemo(() => {
    const calls = followUps.filter(f => f.type === "Phone Call" || (f.type as string) === "Call").length;
    const whatsapp = followUps.filter(f => f.type === "WhatsApp").length;
    const emails = followUps.filter(f => f.type === "Email").length;
    const sms = followUps.filter(f => f.type === "SMS").length;
    const total = followUps.length || 1;
    return [
      { name: "Phone Call", val: calls, percent: ((calls / total) * 100).toFixed(1), color: "bg-blue-500" },
      { name: "WhatsApp", val: whatsapp, percent: ((whatsapp / total) * 100).toFixed(1), color: "bg-emerald-500" },
      { name: "Email", val: emails, percent: ((emails / total) * 100).toFixed(1), color: "bg-violet-500" },
      { name: "SMS", val: sms, percent: ((sms / total) * 100).toFixed(1), color: "bg-indigo-500" }
    ];
  }, [followUps]);

  // Dynamic Upcoming List
  const upcomingList = useMemo(() => {
    const list = followUps.filter(f => f.status === "Upcoming" || f.status === "Pending");
    return list.slice(0, 3);
  }, [followUps]);

  // Filter application
  const filteredFollowUps = useMemo(() => {
    return followUps.filter((item) => {
      // Status
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      // Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.course.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [followUps, searchQuery, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredFollowUps.length / pageSize));
  const paginatedFollowUps = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredFollowUps.slice(start, start + pageSize);
  }, [filteredFollowUps, currentPage, pageSize]);

  const getPaginatorRange = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 2) {
        pages.push("...");
      }
      if (currentPage !== 1 && currentPage !== totalPages) {
        pages.push(currentPage);
      } else if (currentPage === 1) {
        pages.push(2);
      } else if (currentPage === totalPages) {
        pages.push(totalPages - 1);
      }
      if (currentPage < totalPages - 1) {
        pages.push("...");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Phone Call":
        return <Phone className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />;
      case "Email":
        return <Mail className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />;
      case "WhatsApp":
        return <MessageCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />;
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Overdue":
        return "bg-rose-50 text-rose-700 border-rose-100";
      default:
        return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  const getAvatarStyle = (name: string) => {
    const chars = name ? name.toUpperCase() : "A";
    const char = chars[0];
    const colors: Record<string, string> = {
      A: "bg-blue-50 text-blue-600 border-blue-100/80",
      R: "bg-purple-50 text-purple-600 border-purple-100/80",
      P: "bg-pink-50 text-pink-600 border-pink-100/80",
      K: "bg-amber-50 text-amber-600 border-amber-100/80",
      V: "bg-teal-50 text-teal-600 border-teal-100/80",
      S: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
      M: "bg-rose-50 text-rose-600 border-rose-100/80",
      I: "bg-emerald-50 text-emerald-600 border-emerald-100/80",
    };
    return colors[char] || "bg-slate-50 text-slate-600 border-slate-100/80";
  };

  // Recharts Donut data for follow ups by status
  const donutData = useMemo(() => [
    { name: "Completed", value: stats.completed, color: "#10b981" },
    { name: "Pending", value: stats.pending, color: "#f59e0b" },
    { name: "Overdue", value: stats.overdue, color: "#f43f5e" },
    { name: "Upcoming", value: stats.upcoming, color: "#3b82f6" },
  ], [stats]);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-[11px] overflow-y-auto leading-tight font-sans relative">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100]">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[12.5px] animate-slide-in ${
            toast.type === "success"
              ? "bg-emerald-600 border-emerald-500"
              : toast.type === "warning"
              ? "bg-amber-600 border-amber-500"
              : "bg-blue-600 border-blue-500"
          }`}>
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-85 text-white/80 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {viewMode === "list" ? (
        /* ==================== LIST VIEW ==================== */
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-3">
          
          {/* SUB HEADER */}
          <div className="flex justify-between items-center flex-shrink-0">
            <div>
              <h1 className="text-[16px] font-extrabold text-slate-800 leading-none">Follow Ups</h1>
              <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide">Track and manage all follow ups to ensure timely communication and better conversions.</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                Import Follow Ups
              </button>
              <button 
                onClick={handleExportFollowUps}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                Export Follow Ups
              </button>
              {/* <button 
                onClick={() => addToast("Advanced filters settings opened", "info")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-650 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                Filters
              </button> */}
              <button 
                onClick={() => setViewMode("add")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer shadow-sm text-[9.5px]"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                Add Follow Up
              </button>
            </div>
          </div>

          {/* KPI ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0">
            {/* KPI 1: Total */}
            <div 
              onClick={() => setStatusFilter("All")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-1 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center border border-violet-100/60 shadow-sm flex-shrink-0">
                <Users className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Total Follow Ups</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.total.toLocaleString()}</span>
                <span className="text-slate-400 text-[8.5px] font-bold block">All Time</span>
              </div>
              
            </div>

            {/* KPI 2: Completed */}
            <div 
              onClick={() => setStatusFilter("Completed")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-1 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100/60 shadow-sm flex-shrink-0">
                <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Completed</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.completed.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-emerald-600 block">
                  {stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>

            {/* KPI 3: Pending */}
            <div 
              onClick={() => setStatusFilter("Pending")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-1 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100/60 shadow-sm flex-shrink-0">
                <Calendar className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Pending</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.pending.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-amber-600 block">
                  {stats.total > 0 ? ((stats.pending / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>

            {/* KPI 4: Overdue */}
            <div 
              onClick={() => setStatusFilter("Overdue")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-1 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-rose-400 hover:shadow-[0_0_12px_rgba(244,63,94,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center border border-rose-100/60 shadow-sm flex-shrink-0">
                <AlertCircle className="w-4.5 h-4.5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Overdue</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.overdue.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-rose-600 block">
                  {stats.total > 0 ? ((stats.overdue / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>

            {/* KPI 5: Upcoming */}
            <div 
              onClick={() => setStatusFilter("Upcoming")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-1 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100/60 shadow-sm flex-shrink-0">
                <TrendingUp className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Upcoming</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.upcoming.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-blue-600 block">
                  {stats.total > 0 ? ((stats.upcoming / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>
          </div>

          {/* TABLE & SIDEBAR GRID */}
          <div className="flex-grow min-h-0 flex gap-3 overflow-hidden">
            
            {/* LEFT SIDE: TABLE CARD */}
            <div className="flex-1 bg-white border border-slate-100 rounded-2xl flex flex-col min-h-0 overflow-hidden shadow-sm">
              
              {/* FILTERS & SEARCH ACTIONS ROW */}
              <div className="flex items-center justify-between gap-3 p-2.5 border-b border-slate-50 bg-slate-50/20 flex-shrink-0">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by student name, email, phone, course, or ID..."
                    value={tableSearch}
                    onChange={(e) => handleTableSearchChange(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-[9.5px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  {tableSearch && (
                    <button
                      onClick={() => handleTableSearchChange("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {statusFilter !== "All" && (
                    <button
                      onClick={() => setStatusFilter("All")}
                      className="text-[9px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 border border-blue-100 hover:border-blue-200 bg-blue-50/50 hover:bg-blue-50 px-2 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Filter className="w-3 h-3" /> Clear KPI Filter ({statusFilter})
                    </button>
                  )}
                  <span className="text-[9px] text-slate-450 font-bold">
                    Showing {paginatedFollowUps.length} of {filteredFollowUps.length} records
                  </span>
                </div>
              </div>

              {/* TABLE CONTAINER - Strictly no scroll constraint */}
              <div className="flex-grow overflow-hidden min-h-0">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
                      <th className="py-2.5 px-3 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  
                      <th className="py-2.5 px-3 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Follow Up ID</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Student / Lead</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Type</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Related To</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Follow Up Date & Time</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="py-2.5 px-2 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Assigned To</th>
                      <th className="py-2.5 px-3 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider text-right pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {paginatedFollowUps.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                          No follow-ups found. Try clearing filter settings.
                        </td>
                      </tr>
                    ) : (
                      paginatedFollowUps.map((item) => (
                        <tr 
                          key={item.id}
                          // onClick={() => router.push("/admission-manager/leads")}
                          className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer"
                        >
                          <td className="py-[4.5px] px-3">
                        <input
                          type="checkbox"
                          
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                          <td className="py-[4.5px] px-3">
                            <span className="font-semibold text-blue-650 text-[10.5px]">{item.id}</span>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <div className="leading-tight">
                              <span className="font-semibold text-slate-800 text-[11px] block">{item.name}</span>
                              <span className="text-slate-400 text-[8.5px] block font-semibold">{item.email}</span>
                              <span className="text-slate-450 text-[8.5px] block">{item.phone}</span>
                            </div>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <div className="flex items-center gap-1.5 font-semibold text-slate-650 text-[10px]">
                              {getTypeIcon(item.type)}
                              <span>{item.type}</span>
                            </div>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <div className="leading-tight">
                              <span className="font-semibold text-slate-700 text-[10px] block">{item.relatedTo}</span>
                              <span className="text-slate-400 text-[9px] font-semibold block">{item.course}</span>
                            </div>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <div className="leading-tight">
                              <span className="font-semibold text-slate-700 text-[10px] block">{item.date}</span>
                              <span className="text-slate-400 text-[9px] font-semibold block">{item.time}</span>
                            </div>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-bold border ${getStatusStyle(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-[4.5px] px-2">
                            <div className="flex items-center gap-2">
                              <div className={`w-5 h-5 rounded-full border ${getAvatarStyle(item.assignedTo)} flex items-center justify-center text-[8.5px] font-extrabold shadow-sm`}>
                                {item.staffAvatar}
                              </div>
                              <span className="font-semibold text-slate-655 text-[10px]">{item.assignedTo}</span>
                            </div>
                          </td>
                          <td className="py-[4.5px] px-3 text-right pr-4 relative" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end">
                              <button 
                                onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                                className="p-1 border border-slate-200/80 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-sm bg-white"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {activeDropdownId === item.id && (
                                <>
                                  <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                  <div className="absolute right-4 top-8 bg-white border border-slate-100 rounded-xl shadow-lg p-1.5 z-20 w-32 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                    <button 
                                      onClick={() => {
                                        setViewPopupItem(item);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" /> View
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setEditPopupItem({ ...item });
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                    >
                                      <Pencil className="w-3.5 h-3.5 text-slate-400" /> Edit
                                    </button>
                                    <button 
                                      onClick={async () => {
                                        try {
                                          const { error } = await supabase.from("follow_ups").delete().eq("id", item.id);
                                          if (error) throw error;
                                          setFollowUps((prev) => prev.filter((f) => f.id !== item.id));
                                          addToast("Follow up deleted!", "success");
                                        } catch (err: any) {
                                          addToast(`Error deleting follow up: ${err.message}`, "error");
                                        }
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-450" /> Delete
                                    </button>
                                    <button 
                                      onClick={() => {
                                        addToast(`Downloading PDF report for ${item.id}`, "success");
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-slate-400" /> Download PDF
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATOR - Strict 5 items page default */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-slate-50 flex-shrink-0 bg-white">
                <span className="text-[10px] text-slate-400 font-bold">
                  Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredFollowUps.length)} of {filteredFollowUps.length} follow ups
                </span>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3 h-3 text-slate-500" />
                    </button>

                    {getPaginatorRange().map((p, idx) => (
                      <button
                        key={idx}
                        disabled={p === "..."}
                        onClick={() => typeof p === "number" && setCurrentPage(p)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                          p === currentPage
                            ? "bg-blue-600 text-white shadow-sm"
                            : p === "..."
                            ? "text-slate-400 cursor-default"
                            : "text-slate-600 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                        }`}
                      >
                        {p}
                      </button>
                    ))}

                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3 h-3 text-slate-500" />
                    </button>
                  </div>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={15}>15 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>

            </div>

            {/* RIGHT: ANALYTICAL SIDEBAR */}
            <div className="w-[280px] flex flex-col gap-3 min-h-0 flex-shrink-0">
              
              {/* Donut: Follow Ups by Status */}
              <div 
                onClick={() => addToast("Viewing detailed status breakdown", "info")}
                className="flex-1 bg-white border border-slate-100 rounded-2xl p-3 flex flex-col min-h-0 overflow-hidden shadow-sm relative transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.2)] hover:scale-[1.01] cursor-pointer"
              >
                <h3 className="font-extrabold text-[11px] text-slate-800 mb-1 flex-shrink-0">Follow Ups by Status</h3>
                <div className="flex-grow flex items-center justify-between gap-1 min-h-0">
                  <div className="w-24 h-24 relative flex-shrink-0">
                    {isMounted && (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutData}
                            cx="50%"
                            cy="50%"
                            innerRadius={30}
                            outerRadius={45}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {donutData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[12px] font-extrabold text-slate-800">{stats.total}</span>
                      <span className="text-[7.5px] font-bold text-slate-400 uppercase leading-none">Total</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1 overflow-hidden max-h-24">
                    {donutData.map((src, i) => (
                      <div key={i} className="flex items-center justify-between text-[9px] font-bold leading-none py-0.5 border-b border-slate-50 last:border-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: src.color }} />
                          <span className="text-slate-500 truncate">{src.name}</span>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 pl-1 text-slate-700">
                          <span>{src.value.toLocaleString()}</span>
                          <span className="text-[8px] font-medium text-slate-400">({stats.total > 0 ? ((src.value / stats.total) * 100).toFixed(1) : "0.0"}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Custom horizontal progress bars: Follow Ups by Type */}
              <div 
                onClick={() => addToast("WhatsApp / Call campaigns loaded", "info")}
                className="h-[120px] bg-white border border-slate-100 rounded-2xl p-3 flex flex-col justify-between shadow-sm flex-shrink-0 transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.2)] hover:scale-[1.01] cursor-pointer"
              >
                <h3 className="font-extrabold text-[11px] text-slate-800 mb-1 flex-shrink-0">Follow Ups by Type</h3>
                <div className="space-y-1.5 flex-grow overflow-hidden">
                  {typeCounts.map((type) => (
                    <div key={type.name} className="space-y-0.5">
                      <div className="flex justify-between text-[9px] font-bold text-slate-600 leading-none">
                        <span>{type.name}</span>
                        <span className="text-slate-800 font-extrabold">{type.val} <span className="text-slate-400 font-normal">({type.percent}%)</span></span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${type.color}`} style={{ width: `${type.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* List: Upcoming Follow Ups */}
              <div 
                onClick={() => router.push("/admission-manager/follow-ups")}
                className="h-[115px] bg-white border border-slate-100 rounded-2xl p-3 flex flex-col shadow-sm flex-shrink-0 transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.2)] hover:scale-[1.01] cursor-pointer"
              >
                <div className="flex justify-between items-center mb-1 flex-shrink-0">
                  <h3 className="font-extrabold text-[11px] text-slate-800">Upcoming Follow Ups</h3>
                  <span className="text-[8.5px] font-bold text-violet-600 hover:text-violet-800">View All</span>
                </div>
                
                <div className="space-y-1.5 overflow-hidden flex-grow">
                  {upcomingList.length === 0 ? (
                    <span className="text-[9px] text-slate-400 font-bold flex items-center justify-center h-full">No upcoming follow-ups</span>
                  ) : (
                    upcomingList.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[9.5px] font-bold border-b border-slate-50 pb-1 last:border-0 last:pb-0">
                        <div className="leading-none min-w-0">
                          <span className="text-slate-700 block truncate">{item.name}</span>
                          <span className="text-[8px] text-slate-400 font-semibold">{item.course}</span>
                        </div>
                        <span className="text-[9px] text-slate-500 font-extrabold flex-shrink-0">{item.date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Grid: Quick Actions */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col shadow-sm flex-shrink-0">
                <h3 className="font-extrabold text-[11px] text-slate-800 mb-1.5 flex-shrink-0">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setViewMode("add")}
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-slate-100 hover:border-violet-250 bg-slate-50/50 hover:bg-violet-50/20 text-center cursor-pointer transition-all duration-200"
                  >
                    <Plus className="w-4 h-4 text-blue-600 mb-1" />
                    <span className="text-[8.5px] font-bold text-slate-700 leading-none">Add Follow Up</span>
                  </button>
                  <button 
                    onClick={handleExportFollowUps}
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-slate-100 hover:border-violet-250 bg-slate-50/50 hover:bg-violet-50/20 text-center cursor-pointer transition-all duration-200"
                  >
                    <Download className="w-4 h-4 text-violet-600 mb-1" />
                    <span className="text-[8.5px] font-bold text-slate-700 leading-none">Export CSV</span>
                  </button>
                  <button 
                    onClick={() => { setStatusFilter("Overdue"); addToast("Filtered table by Overdue tasks", "info"); }}
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-slate-100 hover:border-violet-250 bg-slate-50/50 hover:bg-violet-50/20 text-center cursor-pointer transition-all duration-200"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 mb-1" />
                    <span className="text-[8.5px] font-bold text-slate-700 leading-none">Overdue Tasks</span>
                  </button>
                  <button 
                    onClick={() => addToast("Opening calendar scheduler...", "info")}
                    className="flex flex-col items-center justify-center p-2 rounded-xl border border-slate-100 hover:border-violet-250 bg-slate-50/50 hover:bg-violet-50/20 text-center cursor-pointer transition-all duration-200"
                  >
                    <Calendar className="w-4 h-4 text-amber-600 mb-1" />
                    <span className="text-[8.5px] font-bold text-slate-700 leading-none">Scheduler Calendar</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* Footer Info strip */}
          <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-400 border-t border-slate-100 pt-2 flex-shrink-0">
            <span>© 2026 EduCRM AI. All rights reserved.</span>
            <span>Version 2.5.1</span>
          </div>

        </div>
      ) : (
        /* ==================== ADD NEW FOLLOW UP FORM VIEW ==================== */
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-3">
          
          {/* Form Header */}
          <div className="flex justify-between items-center flex-shrink-0">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px]">
                <Link href="/admission-manager/follow-ups" onClick={(e) => { e.preventDefault(); setViewMode("list"); }} className="hover:text-blue-600">Follow Ups</Link>
                <span>&gt;</span>
                <span className="text-slate-500 font-extrabold">Add Follow Up</span>
              </div>
              <h1 className="text-[16px] font-extrabold text-slate-800 leading-none mt-1">Add New Follow Up</h1>
              <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide">Fill in the details below to create a new follow up activity.</p>
            </div>
            <button 
              onClick={() => setViewMode("list")}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
            >
              Back to Follow Ups
            </button>
          </div>

          {/* Form Grid Body */}
          <div className="flex-grow min-h-0 flex gap-3 overflow-hidden">
            
            {/* Left Column: Form Fields */}
            <form onSubmit={handleSaveFollowUp} className="flex-1 bg-white border border-slate-100 rounded-2xl p-4 flex flex-col justify-between overflow-y-auto shadow-sm">
              <div className="space-y-4">
                
                {/* Section 1: Follow Up Info */}
                <div>
                  <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 text-[11px] uppercase tracking-wider mb-2.5">Follow Up Information</h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Student / Lead Name <span className="text-rose-500">*</span></label>
                      <input 
                        type="text" 
                        required
                        placeholder="Search by name or type..."
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Student Email <span className="text-rose-500">*</span></label>
                      <input 
                        type="email" 
                        required
                        placeholder="Enter email address..."
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Contact Number</label>
                      <input 
                        type="text" 
                        placeholder="+91 99999 88888"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Related To</label>
                      <input 
                        type="text" 
                        placeholder="e.g. ADM-2025-1890"
                        value={formRelatedTo}
                        onChange={(e) => setFormRelatedTo(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Course Preference</label>
                      <select 
                        value={formCourse}
                        onChange={(e) => setFormCourse(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer"
                      >
                        <option>B.Tech (CSE)</option>
                        <option>MBA</option>
                        <option>BBA</option>
                        <option>BCA</option>
                        <option>B.Sc (Data Science)</option>
                        <option>B.Tech (ECE)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Follow Up Type <span className="text-rose-500">*</span></label>
                      <select 
                        value={formType}
                        onChange={(e) => setFormType(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer"
                      >
                        <option>Phone Call</option>
                        <option>WhatsApp</option>
                        <option>Email</option>
                        <option>SMS</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Date <span className="text-rose-500">*</span></label>
                      <input 
                        type="date" 
                        required
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Time <span className="text-rose-500">*</span></label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 11:30 AM"
                        value={formTime}
                        onChange={(e) => setFormTime(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Assigned Staff <span className="text-rose-500">*</span></label>
                      <select 
                        value={formAssigned}
                        onChange={(e) => setFormAssigned(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer"
                      >
                        <option>Neha Sharma</option>
                        <option>Rahul Verma</option>
                        <option>Pooja Mehta</option>
                        <option>Vikram Patel</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Communication Details */}
                <div>
                  <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 text-[11px] uppercase tracking-wider mb-2.5">Communication Details</h4>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-bold text-slate-500">Status <span className="text-rose-500">*</span></label>
                        <select 
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer"
                        >
                          <option>Pending</option>
                          <option>Completed</option>
                          <option>Overdue</option>
                          <option>Upcoming</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9.5px] font-bold text-slate-500">Outcome Intent</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer">
                          <option>Very Interested</option>
                          <option>Interested</option>
                          <option>Neutral</option>
                          <option>Not Interested</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-bold text-slate-500">Notes / Conversation Summary <span className="text-rose-500">*</span></label>
                      <textarea 
                        rows={3}
                        required
                        placeholder="Enter details of conversation..."
                        value={formNotes}
                        onChange={(e) => setFormNotes(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors resize-none"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Form Save buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-50 mt-4 flex-shrink-0">
                <button 
                  type="button" 
                  onClick={() => setViewMode("list")}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-655 font-bold rounded-lg text-[10px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] shadow-sm transition-colors cursor-pointer"
                >
                  Save Follow Up
                </button>
              </div>

            </form>

            {/* Right Column: Tips & Preview */}
            <div className="w-[280px] flex flex-col gap-3 min-h-0 flex-shrink-0">
              
              {/* Quick Tips */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm flex-shrink-0">
                <h3 className="font-extrabold text-[11px] text-slate-800 border-b border-slate-50 pb-1.5 mb-2 flex-shrink-0">Quick Tips</h3>
                <ul className="space-y-2 text-[10px] text-slate-500 font-medium list-disc list-inside">
                  <li>Select the correct follow up type to ensure tracking metrics are accurate.</li>
                  <li>Write clear and concise notes for better transition records.</li>
                  <li>Schedule the next follow up immediately to keep lead momentum.</li>
                  <li>Fields marked with <span className="text-rose-500 font-extrabold">*</span> are strictly required.</li>
                </ul>
              </div>

              {/* Follow Up Live Preview */}
              <div className="flex-1 bg-white border border-slate-100 rounded-2xl p-3 shadow-sm flex flex-col min-h-0 overflow-hidden">
                <h3 className="font-extrabold text-[11px] text-slate-800 border-b border-slate-50 pb-1.5 mb-2.5 flex-shrink-0">Follow Up Preview</h3>
                <div className="bg-[#f8fafc] border border-slate-150 rounded-xl p-3 flex-grow overflow-y-auto space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                    <span className="text-[7.5px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100/80 px-1.5 py-0.5 rounded uppercase leading-none">Live Card</span>
                    <span className="text-[8.5px] font-bold text-slate-400">Preview Mode</span>
                  </div>
                  
                  <div className="space-y-2 text-[10.5px]">
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Student:</span>
                      <span className="font-extrabold text-slate-800 text-right max-w-[140px] truncate">{formName || "---"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Email:</span>
                      <span className="font-extrabold text-slate-700 text-right max-w-[140px] truncate">{formEmail || "---"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Type:</span>
                      <span className="font-extrabold text-slate-800">{formType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Date & Time:</span>
                      <span className="font-extrabold text-slate-800">{formDate || "---"} at {formTime || "---"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Assigned:</span>
                      <span className="font-extrabold text-slate-800">{formAssigned}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-bold">Status:</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold border ${getStatusStyle(formStatus)}`}>
                        {formStatus}
                      </span>
                    </div>
                    
                    <div className="border-t border-slate-200/60 pt-2 space-y-1">
                      <span className="text-slate-450 font-bold block">Conversation Notes:</span>
                      <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed bg-white border border-slate-100 rounded-lg p-2 min-h-12">
                        {formNotes || "No conversation summary details typed yet..."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Need Help */}
              <div className="bg-gradient-to-tr from-violet-600 to-indigo-600 text-white rounded-2xl p-3 shadow-md flex items-center justify-between flex-shrink-0">
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-[11px] leading-tight">Need Help?</h4>
                  <p className="text-[9.5px] text-white/80 font-medium leading-none">Learn how to manage follow ups.</p>
                </div>
                <button onClick={() => addToast("Help Center link clicked", "info")} className="bg-white/20 hover:bg-white/30 text-white text-[9.5px] font-extrabold px-2.5 py-1.5 rounded-lg border border-white/10 transition-colors">
                  FAQ
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* POPUP MODALS */}
      {/* View Follow Up Modal */}
      {viewPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{viewPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">Follow Up Details</h3>
              </div>
              <button onClick={() => setViewPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Content */}
            <div className="p-4 space-y-3.5 text-[10px] overflow-y-auto max-h-[350px]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 font-bold uppercase tracking-wider text-[8px] block">Student Name</label>
                  <span className="text-slate-800 font-extrabold text-[11px] block mt-0.5">{viewPopupItem.name}</span>
                </div>
                <div>
                  <label className="text-slate-450 font-bold uppercase tracking-wider text-[8px] block">Follow Up ID</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.id}</span>
                </div>
                <div className="col-span-2">
                  <div className="grid grid-cols-2 gap-2 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                    <div>
                      <label className="text-slate-400 font-bold text-[8px] block">Email</label>
                      <span className="text-slate-700 font-bold text-[9.5px] truncate block mt-0.5">{viewPopupItem.email}</span>
                    </div>
                    <div>
                      <label className="text-slate-400 font-bold text-[8px] block">Phone</label>
                      <span className="text-slate-700 font-bold text-[9.5px] block mt-0.5">{viewPopupItem.phone}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Type / Channel</label>
                  <span className="text-slate-700 font-bold mt-0.5 flex items-center gap-1.5">
                    {getTypeIcon(viewPopupItem.type)} {viewPopupItem.type}
                  </span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Related To</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.relatedTo}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Course Interested</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.course}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Schedule Date & Time</label>
                  <span className="text-slate-750 font-semibold block mt-0.5">{viewPopupItem.date} at {viewPopupItem.time}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Assigned Counsellor</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.assignedTo}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Status</label>
                  <span className={`px-2 py-0.5 rounded text-[8.5px] font-bold border inline-block mt-0.5 ${getStatusStyle(viewPopupItem.status)}`}>
                    {viewPopupItem.status}
                  </span>
                </div>
              </div>
            </div>
            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-4 py-2.5 flex justify-end">
              <button onClick={() => setViewPopupItem(null)} className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer transition-colors text-[10px]">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Follow Up Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{editPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">Edit Follow Up Details</h3>
              </div>
              <button onClick={() => setEditPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Content */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { error } = await supabase
                  .from("follow_ups")
                  .update({
                    name: editPopupItem.name,
                    email: editPopupItem.email,
                    phone: editPopupItem.phone,
                    type: editPopupItem.type,
                    related_to: editPopupItem.relatedTo,
                    course: editPopupItem.course,
                    status: editPopupItem.status,
                    date: editPopupItem.date,
                    time: editPopupItem.time,
                    assigned_to: editPopupItem.assignedTo
                  })
                  .eq("id", editPopupItem.id);

                if (error) throw error;
                addToast(`Follow Up ${editPopupItem.id} updated!`, "success");
              } catch (err: any) {
                addToast(`Error updating follow up: ${err.message}`, "error");
              }
              setEditPopupItem(null);
            }} className="p-4 space-y-3 text-[10px] overflow-y-auto max-h-[360px]">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Student Name</label>
                <input
                  type="text"
                  value={editPopupItem.name}
                  onChange={(e) => setEditPopupItem({ ...editPopupItem, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Email Address</label>
                  <input
                    type="email"
                    value={editPopupItem.email}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Contact Number</label>
                  <input
                    type="text"
                    value={editPopupItem.phone}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Type / Channel</label>
                  <select
                    value={editPopupItem.type}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, type: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="SMS">SMS</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Related To</label>
                  <input
                    type="text"
                    value={editPopupItem.relatedTo}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, relatedTo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Course Interested</label>
                  <input
                    type="text"
                    value={editPopupItem.course}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, course: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Status</label>
                  <select
                    value={editPopupItem.status}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Upcoming">Upcoming</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Follow Up Date</label>
                  <input
                    type="text"
                    value={editPopupItem.date}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Time</label>
                  <input
                    type="text"
                    value={editPopupItem.time}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, time: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Assigned Counsellor</label>
                <select
                  value={editPopupItem.assignedTo}
                  onChange={(e) => {
                    const val = e.target.value;
                    const initials = val.split(" ").map(w => w[0]).join("").toUpperCase();
                    setEditPopupItem({ ...editPopupItem, assignedTo: val, staffAvatar: initials });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="Neha Sharma">Neha Sharma</option>
                  <option value="Rahul Verma">Rahul Verma</option>
                  <option value="Pooja Mehta">Pooja Mehta</option>
                  <option value="Vikram Patel">Vikram Patel</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 -mx-4 -mb-4 mt-4 px-4 py-2.5 bg-slate-50">
                <button type="button" onClick={() => setEditPopupItem(null)} className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-655 font-bold rounded-lg cursor-pointer text-[9.5px]">
                  Cancel
                </button>
                <button type="submit" className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer text-[9.5px]">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Follow-Ups CSV"
        fields={followUpFields}
        onImport={handleImportFollowUps}
      />

    </div>
  );
}

export default function FollowUpsPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Follow-ups...</div>}>
      <FollowUpsContent />
    </React.Suspense>
  );
}
