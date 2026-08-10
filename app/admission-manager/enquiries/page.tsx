"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";
import { Download } from "lucide-react";
import {
  Search,
  Plus,
  Upload,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Phone,
  Mail,
  MessageSquare,
  MessageCircle,
  FileText,
  UserCheck,
  Users,
  TrendingUp,
  MoreVertical,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  AlertCircle,
  Info,
  Clock,
  CheckCircle2,
  MapPin,
  Sparkles
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  source: string;
  date: string;
  counsellor: string;
  status: "New" | "Contacted" | "In Progress" | "Converted" | "Lost";
  priority: "Low" | "Medium" | "High";
  avatar: string;
}

const initialEnquiries: Enquiry[] = [];

function EnquiriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchQuery = searchParams?.get("search") || "";

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "add">("list");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const enquiryFields: FieldDefinition[] = [
    { key: "name", label: "Prospect Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "course", label: "Interested Course", defaultValue: "B.Tech (CSE)" },
    { key: "source", label: "Lead Source", defaultValue: "Website" },
    { key: "counsellor", label: "Assigned Counsellor", defaultValue: "Neha Sharma" },
    { key: "status", label: "Status (New/Contacted/In Progress/Converted/Lost)", defaultValue: "New" },
    { key: "priority", label: "Priority (Low/Medium/High)", defaultValue: "Medium" }
  ];

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "22 May 2025";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  useEffect(() => {
    const fetchEnquiries = async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        setEnquiries(data.map((e: any) => ({
          id: String(e.id),
          name: e.name,
          email: e.email || "",
          phone: e.phone || "",
          course: e.course,
          source: e.source,
          date: e.enquiry_date ? formatDate(e.enquiry_date) : formatDate(e.created_at),
          counsellor: e.counsellor,
          status: e.status,
          priority: e.priority,
          avatar: e.name ? e.name[0].toUpperCase() : "E",
          dob: e.dob || "",
          gender: e.gender || "",
          altPhone: e.alt_phone || "",
          address: e.address || "",
          city: e.city || "",
          state: e.state || "",
          pincode: e.pincode || "",
          batch: e.batch || "",
          admissionYear: e.admission_year || "2025-26",
          studyMode: e.study_mode || "",
          subSource: e.sub_source || "",
          campaign: e.campaign || "",
          referredBy: e.referred_by || "",
          followUpDate: e.follow_up_date || "",
          notes: e.notes || ""
        })));
      }
    };

    fetchEnquiries();

    const channel = supabase
      .channel("enquiries_realtime_channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "enquiries" }, (payload) => {
        const mapEnquiry = (e: any) => ({
          id: String(e.id),
          name: e.name,
          email: e.email || "",
          phone: e.phone || "",
          course: e.course,
          source: e.source,
          date: e.enquiry_date ? formatDate(e.enquiry_date) : formatDate(e.created_at),
          counsellor: e.counsellor,
          status: e.status,
          priority: e.priority,
          avatar: e.name ? e.name[0].toUpperCase() : "E",
          dob: e.dob || "",
          gender: e.gender || "",
          altPhone: e.alt_phone || "",
          address: e.address || "",
          city: e.city || "",
          state: e.state || "",
          pincode: e.pincode || "",
          batch: e.batch || "",
          admissionYear: e.admission_year || "2025-26",
          studyMode: e.study_mode || "",
          subSource: e.sub_source || "",
          campaign: e.campaign || "",
          referredBy: e.referred_by || "",
          followUpDate: e.follow_up_date || "",
          notes: e.notes || ""
        });

        if (payload.eventType === "INSERT") {
          setEnquiries(prev => [mapEnquiry(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setEnquiries(prev => prev.map(item => item.id === String(payload.new.id) ? mapEnquiry(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setEnquiries(prev => prev.filter(item => item.id !== String(payload.old.id)));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleImportEnquiries = async (data: any[]) => {
    const enquiriesToInsert = data.map((item, idx) => ({
      name: item.name,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      phone: item.phone,
      course: item.course || "B.Tech (CSE)",
      source: item.source || "Website",
      counsellor: item.counsellor || "Neha Sharma",
      status: item.status || "New",
      priority: item.priority || "Medium"
    }));

    const { error: err } = await supabase.from("enquiries").insert(enquiriesToInsert);
    if (err) {
      addToast(`Error importing enquiries: ${err.message}`, "warning");
    } else {
      addToast(`${enquiriesToInsert.length} enquiries imported successfully!`);
      setIsImportOpen(false);
    }
  };

  const handleExportEnquiries = () => {
    const exportHeaders = [
      { key: "id", label: "Enquiry ID" },
      { key: "name", label: "Prospect Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "course", label: "Course" },
      { key: "source", label: "Source" },
      { key: "date", label: "Date" },
      { key: "counsellor", label: "Counsellor" },
      { key: "status", label: "Status" },
      { key: "priority", label: "Priority" }
    ];
    exportToCSV(enquiries, exportHeaders, "Enquiries_export.csv");
    addToast("Enquiries list exported successfully!", "success");
  };

  // Filters & Search States
  const [statusFilter, setStatusFilter] = useState("All");
  const [tableSearch, setTableSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // Fits perfectly without page scrolling
  const [isMounted, setIsMounted] = useState(false);

  // Popup States for View & Edit
  const [viewPopupItem, setViewPopupItem] = useState<Enquiry | null>(null);
  const [editPopupItem, setEditPopupItem] = useState<Enquiry | null>(null);

  // Active Dropdown state
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Toast State
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  // Form Field States
  const [formName, setFormName] = useState("");
  const [formDob, setFormDob] = useState("");
  const [formGender, setFormGender] = useState("");
  const [formCountryCode, setFormCountryCode] = useState("+91");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formAltCountryCode, setFormAltCountryCode] = useState("+91");
  const [formAltPhone, setFormAltPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formPinCode, setFormPinCode] = useState("");

  const [formCourse, setFormCourse] = useState("");
  const [formBatch, setFormBatch] = useState("");
  const [formAdmissionYear, setFormAdmissionYear] = useState("2025-26");
  const [formStudyMode, setFormStudyMode] = useState("");

  const [formSource, setFormSource] = useState("");
  const [formSubSource, setFormSubSource] = useState("");
  const [formCampaign, setFormCampaign] = useState("");
  const [formReferredBy, setFormReferredBy] = useState("");

  const [formEnquiryDate, setFormEnquiryDate] = useState("2025-05-22");
  const [formCounsellor, setFormCounsellor] = useState("");
  const [formPriority, setFormPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [formFollowUpDate, setFormFollowUpDate] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formFiles, setFormFiles] = useState<File[]>([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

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

  const handleConvertEnquiryToLead = async (item: Enquiry) => {
    try {
      const { error: leadErr } = await supabase.from("leads").insert({
        name: item.name,
        email: item.email,
        phone: item.phone,
        course: item.course,
        source: item.source || "Enquiry",
        status: "New Leads",
        counsellor: item.counsellor || "Neha Sharma",
        notes: `Converted from Enquiry ${item.id}`
      });

      if (leadErr) {
        addToast(`Error converting to lead: ${leadErr.message}`, "warning");
        return;
      }

      await supabase.from("enquiries").update({ status: "Converted" }).eq("id", item.id);
      addToast(`Converted Enquiry ${item.name} to Lead! Assigned to ${item.counsellor || "Neha Sharma"}.`, "success");
    } catch (err: any) {
      addToast(`Failed to convert enquiry: ${err.message}`, "warning");
    }
  };

  const handleSaveEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) {
      addToast("Please fill in Student Name", "warning");
      return;
    }
    if (!formPhone) {
      addToast("Please enter Contact Number", "warning");
      return;
    }
    if (!formCourse) {
      addToast("Please select Course Interested In", "warning");
      return;
    }
    if (!formSource) {
      addToast("Please select Enquiry Source", "warning");
      return;
    }
    if (!formCounsellor) {
      addToast("Please select Counsellor", "warning");
      return;
    }

    const enqId = `ENQ-2025-${Math.floor(1000 + Math.random() * 9000)}`;

    const { error: err } = await supabase
      .from("enquiries")
      .insert({
        name: formName,
        email: formEmail || `${formName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
        phone: `${formCountryCode} ${formPhone}`,
        course: formCourse,
        source: formSource,
        counsellor: formCounsellor,
        status: "New",
        priority: formPriority,
        dob: formDob,
        gender: formGender,
        alt_phone: formAltPhone ? `${formAltCountryCode} ${formAltPhone}` : "",
        address: formAddress,
        city: formCity,
        state: formState,
        pincode: formPinCode,
        batch: formBatch,
        admission_year: formAdmissionYear,
        study_mode: formStudyMode,
        sub_source: formSubSource,
        campaign: formCampaign,
        referred_by: formReferredBy,
        enquiry_date: formEnquiryDate,
        follow_up_date: formFollowUpDate,
        notes: formNotes
      });

    if (err) {
      addToast(`Error creating enquiry: ${err.message}`, "warning");
      return;
    }

    addToast("Enquiry created successfully!", "success");

    // Reset Form fields
    setFormName("");
    setFormDob("");
    setFormGender("");
    setFormPhone("");
    setFormEmail("");
    setFormAltPhone("");
    setFormAddress("");
    setFormCity("");
    setFormState("");
    setFormPinCode("");
    setFormCourse("");
    setFormBatch("");
    setFormAdmissionYear("2025-26");
    setFormStudyMode("");
    setFormSource("");
    setFormSubSource("");
    setFormCampaign("");
    setFormReferredBy("");
    setFormCounsellor("");
    setFormPriority("Medium");
    setFormFollowUpDate("");
    setFormNotes("");
    setFormFiles([]);
    setViewMode("list");
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = enquiries.length;
    const newEnqs = enquiries.filter(item => item.status === "New").length;
    const contacted = enquiries.filter(item => item.status === "Contacted" || item.status === "In Progress").length;
    const converted = enquiries.filter(item => item.status === "Converted").length;
    const lost = enquiries.filter(item => item.status === "Lost").length;
    return { total, newEnqs, contacted, converted, lost };
  }, [enquiries]);

  // Filter application
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      // Status KPI Filter
      if (statusFilter !== "All") {
        if (statusFilter === "Contacted" && item.status !== "Contacted" && item.status !== "In Progress") return false;
        if (statusFilter !== "Contacted" && item.status !== statusFilter) return false;
      }

      // Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.course.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, searchQuery, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / pageSize));
  const paginatedEnquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEnquiries.slice(start, start + pageSize);
  }, [filteredEnquiries, currentPage, pageSize]);

  const getPaginatorRange = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 2) pages.push("...");
      if (currentPage !== 1 && currentPage !== totalPages) {
        pages.push(currentPage);
      } else if (currentPage === 1) {
        pages.push(2);
      } else if (currentPage === totalPages) {
        pages.push(totalPages - 1);
      }
      if (currentPage < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "Medium":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Converted":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Lost":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "In Progress":
      case "Contacted":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  const getAvatarStyle = (name: string) => {
    const chars = name ? name.toUpperCase() : "E";
    const char = chars[0];
    const colors: Record<string, string> = {
      A: "bg-blue-50 text-blue-600 border-blue-100",
      R: "bg-purple-50 text-purple-600 border-purple-100",
      S: "bg-indigo-50 text-indigo-600 border-indigo-100",
      P: "bg-pink-50 text-pink-600 border-pink-100",
      K: "bg-amber-50 text-amber-600 border-amber-100",
      T: "bg-teal-50 text-teal-600 border-teal-100",
      D: "bg-emerald-50 text-emerald-600 border-emerald-100",
      M: "bg-rose-50 text-rose-600 border-rose-100"
    };
    return colors[char] || "bg-slate-50 text-slate-600 border-slate-100";
  };

  // Recharts Status breakdown data
  const donutData = useMemo(() => [
    { name: "New", value: stats.newEnqs, color: "#3b82f6" },
    { name: "Contacted", value: stats.contacted, color: "#f59e0b" },
    { name: "Converted", value: stats.converted, color: "#10b981" },
    { name: "Lost", value: stats.lost, color: "#f43f5e" }
  ], [stats]);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-[11px] overflow-y-auto leading-tight font-sans relative">
      
      {/* Toast System */}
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
        /* ==================== ENQUIRIES LIST VIEW ==================== */
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-3">
          
          {/* HEADER ROW */}
          <div className="flex justify-between items-center flex-shrink-0">
            <div>
              <h1 className="text-[16px] font-extrabold text-slate-800 leading-none">Enquiries</h1>
              <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide">Capture, assign, and track student enquiries to boost admission conversions.</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                Import Enquiries
              </button>
              <button 
                onClick={handleExportEnquiries}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                Export Enquiries
              </button>
              <button 
                onClick={() => setViewMode("add")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer shadow-sm text-[9.5px]"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                Add Enquiry
              </button>
            </div>
          </div>

          {/* KPI METRIC CARDS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 h-auto lg:h-15 flex-shrink-0">
            {/* KPI 1: Total */}
            <div 
              onClick={() => setStatusFilter("All")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center border border-violet-100/60 shadow-sm flex-shrink-0">
                <Users className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Total Enquiries</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.total.toLocaleString()}</span>
                <span className="text-slate-400 text-[8.5px] font-bold block">All Time</span>
              </div>
              
            </div>

            {/* KPI 2: New */}
            <div 
              onClick={() => setStatusFilter("New")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100/60 shadow-sm flex-shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">New Enquiries</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.newEnqs.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-blue-600 block">
                  {stats.total > 0 ? ((stats.newEnqs / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>

            {/* KPI 3: In Progress */}
            <div 
              onClick={() => setStatusFilter("Contacted")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:scale-[1.02] cursor-pointer"
            >
               <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100/60 shadow-sm flex-shrink-0">
                <Phone className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">In Progress</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.contacted.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-amber-600 block">
                  {stats.total > 0 ? ((stats.contacted / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
             
            </div>

            {/* KPI 4: Converted */}
            <div 
              onClick={() => setStatusFilter("Converted")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:scale-[1.02] cursor-pointer"
            >
               <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100/60 shadow-sm flex-shrink-0">
                <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Converted</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.converted.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-emerald-600 block">
                  {stats.total > 0 ? ((stats.converted / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>

            {/* KPI 5: Lost */}
            <div 
              onClick={() => setStatusFilter("Lost")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-rose-400 hover:shadow-[0_0_12px_rgba(244,63,94,0.15)] hover:scale-[1.02] cursor-pointer"
            >
               <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center border border-rose-100/60 shadow-sm flex-shrink-0">
                <AlertCircle className="w-4.5 h-4.5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Lost / Rejected</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.lost.toLocaleString()}</span>
                <span className="text-[8.5px] font-bold text-rose-600 block">
                  {stats.total > 0 ? ((stats.lost / stats.total) * 100).toFixed(1) : "0.0"}% of total
                </span>
              </div>
              
            </div>
          </div>

          {/* TABLE & SIDEBAR SPLIT GRID */}
          <div className="flex-grow min-h-0 flex gap-3 overflow-hidden">
            
            {/* DETAILED TABLE CARD */}
            <div className="flex-1 bg-white border border-slate-100 rounded-2xl flex flex-col min-h-0 overflow-hidden shadow-sm">
              
              {/* FILTERS & LOCAL SEARCH BAR ROW */}
              <div className="flex items-center justify-between gap-3 p-2.5 border-b border-slate-50 bg-slate-50/20 flex-shrink-0">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by student name, email, phone, course, or source..."
                    value={tableSearch}
                    onChange={(e) => handleTableSearchChange(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-[9.5px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  {tableSearch && (
                    <button
                      onClick={() => handleTableSearchChange("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                    >
                      <X className="w-3.5 h-3.5" />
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
                    Showing {paginatedEnquiries.length} of {filteredEnquiries.length} records
                  </span>
                </div>
              </div>

              {/* TABLE CONTAINER - Scroll-free constraint */}
              <div className="flex-grow overflow-hidden min-h-0">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[8.5px] font-extrabold tracking-wider bg-slate-50/30">
                      <th className="px-4 py-2.5 w-[130px]">Enquiry ID</th>
                      <th className="px-4 py-2.5">Student / Contact</th>
                      <th className="px-4 py-2.5">Course Interested</th>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5 w-[90px]">Enquiry Date</th>
                      <th className="px-4 py-2.5 w-[110px]">Assigned Counsellor</th>
                      <th className="px-4 py-2.5 w-[75px]">Priority</th>
                      <th className="px-4 py-2.5 w-[80px]">Status</th>
                      <th className="px-4 py-2.5 w-[30px] text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedEnquiries.map((item) => (
                      <tr 
                        key={item.id} 
                        onClick={() => router.push("/admission-manager/leads")}
                        className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer group"
                      >
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{item.id}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-[9.5px] flex-shrink-0 ${getAvatarStyle(item.name)}`}>
                              {item.avatar}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">{item.name}</div>
                              <div className="text-[9.5px] text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                                <span className="flex items-center gap-0.5"><Phone className="w-2.5 h-2.5" />{item.phone}</span>
                                {/* <span className="text-slate-200">|</span> */}
                                {/* <span className="flex items-center gap-0.5"><Mail className="w-2.5 h-2.5" />{item.email}</span> */}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="font-bold text-slate-655">{item.course}</span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 font-bold">{item.source}</td>
                        <td className="px-4 py-2.5 text-slate-400 font-bold">{item.date}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center font-extrabold text-[8px] text-slate-600 border border-slate-200">
                              {item.counsellor.split(" ").map(w => w[0]).join("")}
                            </div>
                            <span className="font-semibold text-slate-600">{item.counsellor}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border ${getPriorityStyle(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border ${getStatusStyle(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                              className="p-1 border border-slate-200/80 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-sm bg-white"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>

                            {activeDropdownId === item.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                <div className="absolute right-4 top-8 bg-white border border-slate-100 rounded-xl shadow-lg p-1.5 z-20 w-40 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                  <button 
                                    onClick={() => {
                                      handleConvertEnquiryToLead(item);
                                      setActiveDropdownId(null);
                                    }}
                                    disabled={item.status === "Converted"}
                                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg font-semibold text-[9.5px] transition-colors ${
                                      item.status === "Converted"
                                        ? "text-emerald-600 bg-emerald-50/60 cursor-default"
                                        : "text-blue-700 bg-blue-50 hover:bg-blue-100 cursor-pointer"
                                    }`}
                                  >
                                    <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                                    {item.status === "Converted" ? "Converted Lead" : "Convert to Lead"}
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setViewPopupItem(item);
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" /> View Details
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setEditPopupItem({ ...item });
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-slate-400" /> Edit Enquiry
                                  </button>
                                  <button 
                                    onClick={async () => {
                                      const { error: err } = await supabase
                                        .from("enquiries")
                                        .delete()
                                        .eq("id", item.id);
                                      if (err) {
                                        addToast(`Error deleting enquiry: ${err.message}`, "warning");
                                      } else {
                                        setEnquiries((prev) => prev.filter((e) => e.id !== item.id));
                                        addToast(`Deleted enquiry ${item.id}`, "success");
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
                    ))}
                    {paginatedEnquiries.length === 0 && (
                      <tr>
                        <td colSpan={9} className="text-center py-8 text-slate-400 font-bold">
                          No enquiry records found matching your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PAGINATOR CONTROLS */}
              <div className="p-2.5 border-t border-slate-100 bg-slate-50/10 flex justify-between items-center flex-shrink-0">
                <span className="text-[9.5px] text-slate-400 font-bold">
                  Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredEnquiries.length)} of {filteredEnquiries.length} enquiries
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

            {/* RIGHT ANALYTICAL SIDEBAR */}
            <div className="w-[240px] flex flex-col gap-2 flex-shrink-0 min-h-0 overflow-hidden">
              
              {/* SIDEBAR WIDGET 1: STATUS DISTRIBUTION (DONUT) */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col shadow-sm min-h-0 flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-1">Enquiries by Status</span>
                <div className="h-[90px] w-full flex items-center justify-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={28}
                        outerRadius={40}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute flex flex-col items-center justify-center leading-none">
                    <span className="text-[12px] font-extrabold text-slate-800">{stats.total}</span>
                    <span className="text-[7.5px] font-bold text-slate-400 mt-0.5">Total</span>
                  </div>
                </div>
                {/* LEGEND GRID */}
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-1 border-t border-slate-50 pt-2 flex-shrink-0">
                  {donutData.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-[8.5px]">
                      <div className="flex items-center gap-1 min-w-0">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }}></div>
                        <span className="text-slate-500 font-semibold truncate">{d.name}</span>
                      </div>
                      <span className="text-slate-800 font-bold ml-1">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SIDEBAR WIDGET 2: CHANNELS BREAKDOWN */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col shadow-sm min-h-0 flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2">Top Sources</span>
                <div className="space-y-2">
                  {/* Website */}
                  <div>
                    <div className="flex justify-between text-[9px] font-bold mb-1">
                      <span className="text-slate-600">Website Portal</span>
                      <span className="text-slate-800">42.1% (1,617)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: "42.1%" }}></div>
                    </div>
                  </div>
                  {/* Walk-in */}
                  <div>
                    <div className="flex justify-between text-[9px] font-bold mb-1">
                      <span className="text-slate-600">Direct Walk-ins</span>
                      <span className="text-slate-800">26.5% (1,018)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: "26.5%" }}></div>
                    </div>
                  </div>
                  {/* Facebook */}
                  <div>
                    <div className="flex justify-between text-[9px] font-bold mb-1">
                      <span className="text-slate-600">Facebook Leads</span>
                      <span className="text-slate-800">18.4% (707)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: "18.4%" }}></div>
                    </div>
                  </div>
                  {/* Instagram */}
                  <div>
                    <div className="flex justify-between text-[9px] font-bold mb-1">
                      <span className="text-slate-600">Instagram Ads</span>
                      <span className="text-slate-800">13.0% (500)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-pink-500 rounded-full" style={{ width: "13%" }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SIDEBAR WIDGET 3: UPCOMING FOLLOWUPS */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col shadow-sm min-h-0 flex-1 overflow-hidden scrollbars-none flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2">Upcoming Follow-ups</span>
                <div className="space-y-2 overflow-hidden pr-1 flex-1 min-h-0">
                  <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700 truncate">Anish Deshmukh</span>
                      <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[8px] font-extrabold border border-rose-100">Today</span>
                    </div>
                    <div className="text-[9.5px] text-slate-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-350" /> 11:30 AM | Neha Sharma
                    </div>
                  </div>

                  <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700 truncate">Riya Sen</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[8px] font-extrabold border border-amber-100">Tomorrow</span>
                    </div>
                    <div className="text-[9.5px] text-slate-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-350" /> 02:00 PM | Rahul Verma
                    </div>
                  </div>

                  <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700 truncate">Devansh Joshi</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[8px] font-extrabold border border-slate-200">24 May</span>
                    </div>
                    <div className="text-[9.5px] text-slate-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-350" /> 10:00 AM | Pooja Mehta
                    </div>
                  </div>
                </div>
              </div>

              {/* QUICK ACTIONS GRID */}
              <div className="bg-white border border-slate-100 rounded-2xl p-2.5 shadow-sm flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[9.5px] uppercase tracking-wider block mb-1.5 px-0.5">Quick Actions</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button 
                    onClick={() => setViewMode("add")}
                    className="p-1.5 border border-slate-100 bg-slate-50/50 hover:bg-blue-50/40 hover:border-blue-200 rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all duration-200"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-[7.5px] font-bold text-slate-600 text-center">Add Enquiry</span>
                  </button>
                  <button 
                    onClick={() => addToast("Report generation started", "info")}
                    className="p-1.5 border border-slate-100 bg-slate-50/50 hover:bg-violet-50/40 hover:border-violet-200 rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all duration-200"
                  >
                    <FileText className="w-3.5 h-3.5 text-violet-500" />
                    <span className="text-[7.5px] font-bold text-slate-600 text-center">Reports</span>
                  </button>
                  <button 
                    onClick={() => { setStatusFilter("Converted"); addToast("Filtered table by Converted leads", "info"); }}
                    className="p-1.5 border border-slate-100 bg-slate-50/50 hover:bg-emerald-50/40 hover:border-emerald-200 rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all duration-200"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[7.5px] font-bold text-slate-600 text-center">Converted</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* ==================== ADD ENQUIRY FORM VIEW ==================== */
        <div className="flex-grow flex flex-col min-h-0 overflow-hidden bg-slate-50/40">
          
          {/* HEADER ACTION BAR */}
          <div className="flex justify-between items-center px-4 py-3 bg-white border-b border-slate-100 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                  <span className="hover:text-slate-600 cursor-pointer" onClick={() => setViewMode("list")}>Enquiries</span>
                  <span>&gt;</span>
                  <span className="text-slate-700">Add Enquiry</span>
                </div>
                <h1 className="text-[15px] font-extrabold text-slate-800 mt-0.5 leading-none">Add Enquiry</h1>
                <p className="text-[9.5px] text-slate-400 font-bold mt-1 tracking-wide">Capture new student enquiry details.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold rounded-lg cursor-pointer transition-colors shadow-sm text-[9.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSaveEnquiry}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[9.5px]"
              >
                Save Enquiry
              </button>
            </div>
          </div>

          {/* TWO-COLUMN FORM LAYOUT */}
          <div className="flex-grow flex min-h-0 overflow-hidden p-4 gap-4">
            
            {/* LEFT SIDE: MULTI-SECTION FORM (Scrollable itself but page fits screen) */}
            <form 
              onSubmit={handleSaveEnquiry} 
              className="flex-1 bg-white border border-slate-100 rounded-2xl p-4 space-y-2 overflow-hidden shadow-sm min-h-0 text-[10px]"
            >
              
              {/* 1. PERSONAL INFORMATION */}
              <div className="space-y-2">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  1. Personal Information
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  <div className="col-span-2 space-y-1">
                    <label className="font-bold text-slate-600">Student Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      placeholder="Enter student full name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Date of Birth</label>
                    <input
                      type="date"
                      value={formDob}
                      onChange={(e) => setFormDob(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Gender</label>
                    <select
                      value={formGender}
                      onChange={(e) => setFormGender(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Email Address</label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Contact Number <span className="text-rose-500">*</span></label>
                    <div className="flex gap-1.5">
                      <select
                        value={formCountryCode}
                        onChange={(e) => setFormCountryCode(e.target.value)}
                        className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-1 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                        <option value="+971">+971</option>
                      </select>
                      <input
                        type="tel"
                        placeholder="Enter mobile number"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        className="flex-1 bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Alternate Number</label>
                    <div className="flex gap-1.5">
                      <select
                        value={formAltCountryCode}
                        onChange={(e) => setFormAltCountryCode(e.target.value)}
                        className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-1 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                      </select>
                      <input
                        type="tel"
                        placeholder="Enter alternate number"
                        value={formAltPhone}
                        onChange={(e) => setFormAltPhone(e.target.value)}
                        className="flex-1 bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div className="col-span-2 space-y-1">
                    <label className="font-bold text-slate-600">Address</label>
                    <input
                      type="text"
                      placeholder="Enter address"
                      value={formAddress}
                      onChange={(e) => setFormAddress(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">City</label>
                    <input
                      type="text"
                      placeholder="Enter city"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">State / Province</label>
                    <select
                      value={formState}
                      onChange={(e) => setFormState(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select state</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Haryana">Haryana</option>
                      <option value="Uttar Pradesh">Uttar Pradesh</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 2. COURSE INFORMATION */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  2. Course Information
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Course Interested In <span className="text-rose-500">*</span></label>
                    <select
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer animate-pulse-subtle"
                      required
                    >
                      <option value="">Select course</option>
                      <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                      <option value="MBA">MBA</option>
                      <option value="BBA">BBA</option>
                      <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                      <option value="B.Tech (ECE)">B.Tech (ECE)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Preferred Batch / Session</label>
                    <select
                      value={formBatch}
                      onChange={(e) => setFormBatch(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select batch or session</option>
                      <option value="Morning Batch">Morning Batch</option>
                      <option value="Afternoon Batch">Afternoon Batch</option>
                      <option value="Evening Batch">Evening Batch</option>
                      <option value="Weekend Batch">Weekend Batch</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Admission Year <span className="text-rose-500">*</span></label>
                    <select
                      value={formAdmissionYear}
                      onChange={(e) => setFormAdmissionYear(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="2025-26">2025-26</option>
                      <option value="2026-27">2026-27</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Mode of Study</label>
                    <select
                      value={formStudyMode}
                      onChange={(e) => setFormStudyMode(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select mode</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                      <option value="Online">Online</option>
                      <option value="Distance">Distance</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. SOURCE INFORMATION */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  3. Source Information
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Source <span className="text-rose-500">*</span></label>
                    <select
                      value={formSource}
                      onChange={(e) => setFormSource(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="">Select source</option>
                      <option value="Website">Website</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Sub Source</label>
                    <select
                      value={formSubSource}
                      onChange={(e) => setFormSubSource(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select sub source</option>
                      <option value="Contact Form">Contact Form</option>
                      <option value="Ad Campaign">Ad Campaign</option>
                      <option value="Exhibition">Exhibition</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Campaign (Optional)</label>
                    <select
                      value={formCampaign}
                      onChange={(e) => setFormCampaign(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select campaign</option>
                      <option value="Summer Admission 2025">Summer Admission 2025</option>
                      <option value="MBA Mega Drive">MBA Mega Drive</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Referred By (Optional)</label>
                    <input
                      type="text"
                      placeholder="Enter name or contact number"
                      value={formReferredBy}
                      onChange={(e) => setFormReferredBy(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* 4. ENQUIRY DETAILS */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  4. Enquiry Details
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Enquiry Date <span className="text-rose-500">*</span></label>
                    <input
                      type="date"
                      value={formEnquiryDate}
                      onChange={(e) => setFormEnquiryDate(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Counsellor <span className="text-rose-500">*</span></label>
                    <select
                      value={formCounsellor}
                      onChange={(e) => setFormCounsellor(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="">Select counsellor</option>
                      <option value="Neha Sharma">Neha Sharma</option>
                      <option value="Rahul Verma">Rahul Verma</option>
                      <option value="Pooja Mehta">Pooja Mehta</option>
                      <option value="Vikram Patel">Vikram Patel</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Priority</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value as "Low" | "Medium" | "High")}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Follow-up Date</label>
                    <input
                      type="date"
                      value={formFollowUpDate}
                      onChange={(e) => setFormFollowUpDate(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Enquiry Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Enter enquiry details, requirements or any additional notes..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
              </div>

              {/* 5. DOCUMENTS (OPTIONAL) */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  5. Documents (Optional)
                </h3>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Upload Documents</label>
                  <div 
                    onClick={() => addToast("Mock file selector loaded", "info")}
                    className="border border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-50/30 hover:bg-blue-50/10 hover:border-blue-300 transition-all cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-slate-400 mb-1" />
                    <span className="text-[9px] font-bold text-blue-600">Click to upload or drag and drop</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">PDF, JPG, PNG up to 10MB each (Max 5 files)</span>
                  </div>
                </div>
              </div>

              {/* REQUIRED HELPER BOTTOM */}
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold pt-1 text-[9px]">
                <Info className="w-3.5 h-3.5 text-slate-350" />
                <span>Fields marked with <span className="text-rose-500">*</span> are required.</span>
              </div>

            </form>

            {/* RIGHT SIDEBAR: LIVE SUMMARY CARD & WIDGETS */}
            <div className="w-[260px] flex flex-col gap-3 min-h-0 overflow-hidden flex-shrink-0">
              
              {/* ENQUIRY SUMMARY LIVE CARD */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2.5 border-b border-slate-50 pb-1">
                  Enquiry Summary
                </span>
                
                <div className="space-y-2.5 text-[9.5px]">
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Course</span>
                    <span className="text-slate-800 font-bold truncate max-w-[150px]">
                      {formCourse || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Source</span>
                    <span className="text-slate-800 font-bold truncate max-w-[150px]">
                      {formSource || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Counsellor</span>
                    <span className="text-slate-800 font-bold truncate max-w-[150px]">
                      {formCounsellor || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Status</span>
                    <span className="px-2 py-0.5 rounded-full text-[8.5px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100">
                      New
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Priority</span>
                    <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border ${getPriorityStyle(formPriority)}`}>
                      {formPriority}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Follow-up Date</span>
                    <span className="text-slate-800 font-bold">
                      {formFollowUpDate ? new Date(formFollowUpDate).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "-"}
                    </span>
                  </div>
                </div>
              </div>

              {/* POST-SAVE INFO NOTE */}
              <div className="p-3 bg-blue-50/60 border border-blue-100/40 rounded-2xl flex gap-2.5 items-start shadow-sm flex-shrink-0">
                <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-[9.5px] font-bold text-blue-700 leading-normal">
                  After saving, you can send follow-up reminders, assign tasks and convert enquiry to application.
                </p>
              </div>

              {/* NEXT STEPS WIDGET */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm flex-1 min-h-0 flex flex-col overflow-hidden">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2.5">
                  Next Steps
                </span>
                
                <div className="space-y-3 flex-1 overflow-y-auto pr-0.5 min-h-0">
                  <div className="flex items-start gap-2 text-[9.5px]">
                    <div className="w-4 h-4 rounded-full border border-blue-500 bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600 font-bold">
                      <Check className="w-2.5 h-2.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 leading-tight">Add enquiry details</div>
                      <div className="text-[8.5px] text-slate-400 font-semibold mt-0.5">Completed</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-[9.5px]">
                    <div className="w-4 h-4 rounded-full border border-slate-200 bg-white flex items-center justify-center flex-shrink-0 text-slate-400 font-bold">
                      2
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-655 leading-tight">Schedule follow-up</div>
                      <div className="text-[8.5px] text-slate-400 font-semibold mt-0.5">Pending</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-[9.5px]">
                    <div className="w-4 h-4 rounded-full border border-slate-200 bg-white flex items-center justify-center flex-shrink-0 text-slate-400 font-bold">
                      3
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-655 leading-tight">Contact student</div>
                      <div className="text-[8.5px] text-slate-400 font-semibold mt-0.5">Pending</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-[9.5px]">
                    <div className="w-4 h-4 rounded-full border border-slate-200 bg-white flex items-center justify-center flex-shrink-0 text-slate-400 font-bold">
                      4
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-655 leading-tight">Convert to application</div>
                      <div className="text-[8.5px] text-slate-400 font-semibold mt-0.5">Pending</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* POPUP MODALS */}
      {/* View Enquiry Modal */}
      {viewPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{viewPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">Enquiry Details</h3>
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
                  <label className="text-slate-450 font-bold uppercase tracking-wider text-[8px] block">Enquiry ID</label>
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
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Course Interested</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.course}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Source</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.source}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Enquiry Date</label>
                  <span className="text-slate-700 font-semibold block mt-0.5">{viewPopupItem.date}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Assigned Counsellor</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.counsellor}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Priority</label>
                  <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border inline-block mt-0.5 ${getPriorityStyle(viewPopupItem.priority)}`}>
                    {viewPopupItem.priority}
                  </span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Status</label>
                  <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border inline-block mt-0.5 ${getStatusStyle(viewPopupItem.status)}`}>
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

      {/* Edit Enquiry Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{editPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">Edit Enquiry Details</h3>
              </div>
              <button onClick={() => setEditPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Content */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              
              const { error: err } = await supabase
                .from("enquiries")
                .update({
                  name: editPopupItem.name,
                  email: editPopupItem.email,
                  phone: editPopupItem.phone,
                  course: editPopupItem.course,
                  source: editPopupItem.source,
                  counsellor: editPopupItem.counsellor,
                  priority: editPopupItem.priority,
                  status: editPopupItem.status
                })
                .eq("id", editPopupItem.id);

              if (err) {
                addToast(`Error updating enquiry: ${err.message}`, "warning");
                return;
              }

              addToast(`Enquiry ${editPopupItem.id} updated!`, "success");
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
                  <label className="font-bold text-slate-600">Course Interested</label>
                  <select
                    value={editPopupItem.course}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, course: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                    <option value="MBA">MBA</option>
                    <option value="BBA">BBA</option>
                    <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                    <option value="B.Tech (ECE)">B.Tech (ECE)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Source</label>
                  <select
                    value={editPopupItem.source}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, source: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Website">Website</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Google Ads">Google Ads</option>
                    <option value="Referral">Referral</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Enquiry Date</label>
                  <input
                    type="text"
                    value={editPopupItem.date}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Counsellor</label>
                  <select
                    value={editPopupItem.counsellor}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, counsellor: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Neha Sharma">Neha Sharma</option>
                    <option value="Rahul Verma">Rahul Verma</option>
                    <option value="Pooja Mehta">Pooja Mehta</option>
                    <option value="Vikram Patel">Vikram Patel</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Priority</label>
                  <select
                    value={editPopupItem.priority}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, priority: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Status</label>
                  <select
                    value={editPopupItem.status}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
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
        title="Import Enquiries CSV"
        fields={enquiryFields}
        onImport={handleImportEnquiries}
      />

    </div>
  );
}

export default function EnquiriesPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Enquiries Workspace...</div>}>
      <EnquiriesContent />
    </React.Suspense>
  );
}
