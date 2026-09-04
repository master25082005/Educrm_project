"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import EduSelect from "@/components/ui/EduSelect";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { jsPDF } from "jspdf";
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
  Clock,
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
  Info,
  MoreHorizontal,
  PhoneCall,
  ArrowLeft,
  RefreshCw
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import {
  getAdmissionManagerFollowUps,
  getFollowUpDetailsForAdmissionManager,
  updateFollowUpForAdmissionManager,
} from "@/app/admission-manager/actions";

// Canonical FollowUp shape used throughout this page
interface FollowUp {
  id: string;
  lead_id?: number | null;
  assigned_to?: string | null;
  telecallerName: string;
  // lead fields
  leadName: string;
  leadPhone: string;
  leadEmail: string;
  leadCourse: string;
  leadSource: string;
  leadStatus: string;
  // follow-up fields
  type: string;
  status: string;
  scheduled_at?: string | null;
  scheduledDate: string;
  scheduledTime: string;
  remarks: string;
  created_at?: string;
  // computed display helpers
  name: string;    // alias of leadName for backward compat
  email: string;   // alias of leadEmail
  phone: string;   // alias of leadPhone
  course: string;  // alias of leadCourse
  date: string;    // alias of scheduledDate
  time: string;    // alias of scheduledTime
  relatedTo: string;
  assignedTo: string; // alias of telecallerName
  avatar: string;
  staffAvatar: string;
}

interface TelecallerOption { id: string; name: string; email: string; status: string; }

import { supabase } from "@/lib/supabaseClient";

// (FollowUp interface is defined above — no duplicate needed)

export default function FollowUpsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchQuery = searchParams?.get("search") || "";

  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "add">("list");
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Live KPI data from server actions
  const [kpis, setKpis] = useState({ total: 0, pending: 0, pendingToday: 0, upcoming: 0, completed: 0, overdue: 0 });
  const [kpisLoading, setKpisLoading] = useState(true);
  // Dynamic telecallers from public.users
  const [telecallers, setTelecallers] = useState<TelecallerOption[]>([]);
  // Date range from sessionStorage
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | undefined>(undefined);
  // Detail panel state
  const [detailItem, setDetailItem] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  // Edit state
  const [editSaving, setEditSaving] = useState(false);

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

  // Server-action-driven data loader
  const loadFollowUps = useCallback(async (dr?: { from: string; to: string }) => {
    setLoading(true);
    setKpisLoading(true);
    try {
      const result = await getAdmissionManagerFollowUps({
        dateRange: dr,
        // status/channel/telecaller filters are applied client-side after load for instant UX
      });
      if (result.success && result.followUps) {
        // Map server response shape to FollowUp display shape
        const mapped: FollowUp[] = result.followUps.map((fu: any) => ({
          ...fu,
          name: fu.leadName,
          email: fu.leadEmail,
          phone: fu.leadPhone,
          course: fu.leadCourse,
          date: fu.scheduledDate,
          time: fu.scheduledTime,
          relatedTo: fu.lead_id ? `ADM-${fu.lead_id}` : fu.id,
          assignedTo: fu.telecallerName,
          avatar: fu.leadName ? fu.leadName[0].toUpperCase() : "S",
          staffAvatar: fu.telecallerName
            ? fu.telecallerName.split(" ").map((n: string) => n[0]).join("").toUpperCase()
            : "TC",
        }));
        setFollowUps(mapped);
        setKpis(result.kpis);
        if (result.telecallers?.length) {
          setTelecallers(result.telecallers);
        }
      } else if (!result.success) {
        console.warn("[FollowUpsPage] Server action error:", result.error);
        addToast(result.error || "Failed to load follow-ups", "error");
      }
    } catch (err: any) {
      console.error("Error loading follow-ups:", err.message);
      addToast(err.message || "Failed to load follow-ups", "error");
    } finally {
      setLoading(false);
      setKpisLoading(false);
    }
  }, []);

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

  const handleDownloadPDF = (item: FollowUp) => {
    try {
      const doc = new jsPDF();
      
      // Theme colors
      const primaryColor = "#613AF5";
      const secondaryColor = "#1e293b";
      
      // Header Banner
      doc.setFillColor(97, 58, 245); // Violet primary
      doc.rect(0, 0, 210, 30, "F");
      
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("EDUCRM", 15, 20);
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("ADMISSION MANAGER PORTAL", 145, 20);
      
      // Document Title
      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("Follow Up Details", 15, 45);
      
      // Info Details Banner
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, 52);
      doc.text(`Follow-Up ID: ${item.id}`, 140, 52);
      
      // Horizontal Line
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 57, 195, 57);
      
      // Grid Information
      // Section 1: Lead Details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("PROSPECT / LEAD INFORMATION", 15, 68);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      
      // Details list
      const leadDetailsList = [
        { label: "Student Name:", value: item.name },
        { label: "Email Address:", value: item.email },
        { label: "Contact Number:", value: `+91 ${item.phone}` },
        { label: "Course Preference:", value: item.course }
      ];
      
      let y = 76;
      leadDetailsList.forEach((det) => {
        doc.setFont("helvetica", "bold");
        doc.text(det.label, 15, y);
        doc.setFont("helvetica", "normal");
        doc.text(det.value, 55, y);
        y += 7;
      });
      
      y += 5;
      // Section 2: Follow Up Details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("FOLLOW UP INFORMATION", 15, y);
      
      y += 8;
      const followUpDetailsList = [
        { label: "Type / Channel:", value: item.type },
        { label: "Related To:", value: item.relatedTo || "---" },
        { label: "Scheduled Date:", value: item.date },
        { label: "Scheduled Time:", value: item.time },
        { label: "Assigned Counsellor:", value: item.assignedTo },
        { label: "Current Status:", value: item.status }
      ];
      
      followUpDetailsList.forEach((det) => {
        doc.setFont("helvetica", "bold");
        doc.text(det.label, 15, y);
        doc.setFont("helvetica", "normal");
        doc.text(det.value, 55, y);
        y += 7;
      });
      
      y += 5;
      // Section 3: Notes / Remarks
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("CONVERSATION SUMMARY / NOTES", 15, y);
      
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      
      const remarksText = item.remarks || "No conversation notes available.";
      const splitRemarks = doc.splitTextToSize(remarksText, 180);
      doc.text(splitRemarks, 15, y);
      
      // Footer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text("EduCRM AI Admission Manager • Confidential CRM Export Report", 15, 287);
        doc.text(`Page ${i} of ${pageCount}`, 180, 287);
      }
      
      // Save PDF
      doc.save(`EDUCRM_Follow_Up_${item.id}.pdf`);
      addToast("PDF report generated successfully!", "success");
    } catch (err: any) {
      console.error("Error generating PDF:", err);
      addToast("Failed to generate PDF report.", "error");
    }
  };

  const handleExportFollowUps = () => {
    if (!followUps || followUps.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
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
  const [typeFilter, setTypeFilter] = useState("All");
  // Telecaller filter stores telecaller UUID (assigned_to)
  const [assignedFilter, setAssignedFilter] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isMounted, setIsMounted] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Popup States for View & Edit
  const [viewPopupItem, setViewPopupItem] = useState<FollowUp | null>(null);
  const [editPopupItem, setEditPopupItem] = useState<FollowUp | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [activeDropdownItem, setActiveDropdownItem] = useState<FollowUp | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; maxHeight: number } | null>(null);
  const activeAnchorRef = useRef<HTMLButtonElement | null>(null);

  const calculateMenuPosition = useCallback((btn: HTMLButtonElement) => {
    const rect = btn.getBoundingClientRect();
    const menuWidth = 144; // w-36 = 144px
    const menuHeight = 165; // estimated height for 4 action items
    const vHeight = window.innerHeight;
    const vWidth = window.innerWidth;

    const spaceBelow = vHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number;
    let maxHeight: number;

    if (spaceBelow < menuHeight && spaceAbove > spaceBelow) {
      top = Math.max(10, rect.top - menuHeight - 6);
      maxHeight = Math.min(menuHeight, spaceAbove - 16);
    } else {
      top = rect.bottom + 6;
      maxHeight = Math.min(menuHeight, spaceBelow - 16);
    }

    let left = rect.right - menuWidth;
    if (left + menuWidth > vWidth - 10) {
      left = vWidth - menuWidth - 10;
    }
    if (left < 10) {
      left = 10;
    }

    setMenuPos({ top, left, maxHeight: Math.max(100, maxHeight) });
  }, []);

  const toggleDropdown = (e: React.MouseEvent<HTMLButtonElement>, item: FollowUp) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setActiveDropdownItem(null);
      setMenuPos(null);
      activeAnchorRef.current = null;
    } else {
      const btn = e.currentTarget;
      activeAnchorRef.current = btn;
      calculateMenuPosition(btn);
      setActiveDropdownItem(item);
      setActiveDropdownId(item.id);
    }
  };

  useEffect(() => {
    if (!activeDropdownId || !activeAnchorRef.current) return;

    const handleUpdate = () => {
      if (activeAnchorRef.current) {
        calculateMenuPosition(activeAnchorRef.current);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdownId(null);
        setActiveDropdownItem(null);
        setMenuPos(null);
      }
    };

    window.addEventListener("scroll", handleUpdate, true);
    window.addEventListener("resize", handleUpdate);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleUpdate, true);
      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDropdownId, calculateMenuPosition]);

  // Local Search Input sync
  const [tableSearch, setTableSearch] = useState("");

  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  const handleTableSearchChange = (val: string) => {
    setTableSearch(val);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (val) params.set("search", val);
    else params.delete("search");
    router.replace(`${pathname}?${params.toString()}`);
  };

  // Toast System
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  // Load detail panel for a follow-up
  const loadDetail = useCallback(async (fuId: string) => {
    setDetailLoading(true);
    try {
      const result = await getFollowUpDetailsForAdmissionManager(fuId);
      if (result.success) {
        setDetailItem(result);
      } else {
        addToast(result.error || "Failed to load details", "error");
      }
    } catch (err: any) {
      addToast("Failed to load details", "error");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);

    // Read initial date range from sessionStorage
    const readDateRange = () => {
      try {
        const f = sessionStorage.getItem("role_layout_start_date");
        const t = sessionStorage.getItem("role_layout_end_date");
        if (f && t && f !== "" && t !== "") {
          const fromStr = f.includes("T") ? f.split("T")[0] : f;
          const toStr = t.includes("T") ? t.split("T")[0] : t;
          return { from: fromStr, to: toStr };
        }
      } catch {}
      return undefined;
    };
    const initialRange = readDateRange();
    setDateRange(initialRange);
    loadFollowUps(initialRange);

    // Poll sessionStorage for date range changes every 2s
    const drInterval = setInterval(() => {
      const newRange = readDateRange();
      setDateRange(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(newRange)) {
          loadFollowUps(newRange);
          return newRange;
        }
        return prev;
      });
    }, 2000);

    // Realtime subscriptions
    const channel = supabase
      .channel("realtime-admission-followups")
      .on("postgres_changes", { event: "*", schema: "public", table: "follow_ups" }, () => loadFollowUps(readDateRange()))
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => loadFollowUps(readDateRange()))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      clearInterval(drInterval);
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
  }, [searchQuery, statusFilter, typeFilter, assignedFilter]);

  // Form State
  const [formOutcomeIntent, setFormOutcomeIntent] = useState("Very Interested");
  const [formStep, setFormStep] = useState<"form" | "review">("form");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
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

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formName.trim()) newErrors.name = "Student / Lead Name is required";
    if (!formEmail.trim()) {
      newErrors.email = "Student Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formPhone.trim()) {
      newErrors.phone = "Contact Number is required";
    } else if (formPhone.length !== 10) {
      newErrors.phone = "Contact Number must be exactly 10 digits";
    }
    if (!formType) newErrors.type = "Follow Up Type is required";
    if (!formDate) newErrors.date = "Date is required";
    if (!formTime) newErrors.time = "Time is required";
    if (!formAssigned) newErrors.assigned = "Assigned Staff is required";
    if (!formStatus) newErrors.status = "Status is required";
    if (!formNotes.trim()) newErrors.notes = "Notes / Conversation Summary is required";

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatTime12h = (time24: string) => {
    if (!time24) return "---";
    if (time24.includes("AM") || time24.includes("PM")) return time24;
    const parts = time24.split(":");
    if (parts.length < 2) return time24;
    const hour = parseInt(parts[0], 10);
    const minStr = parts[1];
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minStr} ${ampm}`;
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return "---";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  const handleSaveFollowUp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    if (!validateStep1()) {
      addToast("Please fill in all required fields correctly", "warning");
      return;
    }

    setIsSaving(true);
    try {
      // 1. Search for an existing lead matching the email or phone number
      let leadId = null;
      const cleanEmail = formEmail.trim();
      const cleanPhone = formPhone.trim();

      const { data: existingLeads, error: searchError } = await supabase
        .from("leads")
        .select("id")
        .or(`email.eq.${cleanEmail},phone.eq.${cleanPhone}`)
        .limit(1);

      if (searchError) {
        console.warn("Search lead warning:", searchError);
      }

      if (existingLeads && existingLeads.length > 0) {
        leadId = existingLeads[0].id;
        // Update existing lead's course and counsellor
        await supabase
          .from("leads")
          .update({
            counsellor: formAssigned,
            course: formCourse
          })
          .eq("id", leadId);
      } else {
        // Create a new lead first
        const { data: newLead, error: insertLeadError } = await supabase
          .from("leads")
          .insert({
            name: formName.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            course: formCourse,
            status: "Follow up",
            counsellor: formAssigned
          })
          .select("id")
          .single();

        if (insertLeadError) throw insertLeadError;
        if (newLead) {
          leadId = newLead.id;
        }
      }

      // 2. Combine date and time for scheduled_at ISO timestamp
      let scheduledAtIso = null;
      if (formDate && formTime) {
        const dateObj = new Date(`${formDate}T${formTime}`);
        if (!isNaN(dateObj.getTime())) {
          scheduledAtIso = dateObj.toISOString();
        }
      }
      if (!scheduledAtIso) {
        scheduledAtIso = new Date().toISOString();
      }

      // 3. Insert follow_up record matching database schema exactly
      const { error } = await supabase
        .from("follow_ups")
        .insert({
          lead_id: leadId,
          scheduled_at: scheduledAtIso,
          type: formType,
          status: formStatus,
          remarks: formNotes.trim()
        });

      if (error) throw error;
      addToast("Follow Up created successfully!", "success");

      // Reset form variables
      setFormName("");
      setFormEmail("");
      setFormPhone("");
      setFormRelatedTo("");
      setFormNotes("");
      setFormStep("form");
      setViewMode("list");
    } catch (err: any) {
      addToast(`Error saving follow up: ${err.message}`, "error");
    } finally {
      setIsSaving(false);
    }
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

  // KPI data comes from server action (kpis state)
  // Keep stats as an alias for backward compat with the pie chart
  const stats = useMemo(() => kpis, [kpis]);

  // Dynamic Follow Ups by Type
  const typeCounts = useMemo(() => {
    const calls = followUps.filter(f => f.type === "Phone Call").length;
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

  // Client-side filter: status, type, telecaller UUID, search
  const filteredFollowUps = useMemo(() => {
    return followUps.filter((item) => {
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (typeFilter !== "All" && item.type !== typeFilter) return false;
      // Use assigned_to UUID for telecaller filter (authoritative)
      if (assignedFilter !== "All" && item.assigned_to !== assignedFilter) return false;
      // Local search
      const q = (tableSearch || searchQuery || "").toLowerCase();
      if (q) {
        const match =
          item.leadName.toLowerCase().includes(q) ||
          item.leadEmail.toLowerCase().includes(q) ||
          item.leadPhone.includes(q) ||
          item.leadCourse.toLowerCase().includes(q) ||
          item.telecallerName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [followUps, searchQuery, tableSearch, statusFilter, typeFilter, assignedFilter]);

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
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 ${
          toast.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-100" :
          toast.type === "warning" ? "bg-amber-50 text-amber-800 border border-amber-100" :
          "bg-blue-50 text-blue-800 border border-blue-100"
        }`}>
          <AlertCircle className="w-4 h-4 text-slate-500" />
          <span>{toast.message}</span>
        </div>
      )}

      {viewMode === "list" ? (
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-4">
          
          {/* Breadcrumb & Header Title */}
          <PageHeader
            title="Follow Ups"
            description="Track, coordinate, and log all prospect interactions to accelerate admissions conversion rates."
            breadcrumbs={[
              { label: "Dashboard", href: "/admission-manager/dashboard" },
              { label: "Follow Ups" }
            ]}
            actions={
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsImportOpen(true)}
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Upload className="w-4 h-4 text-slate-400" /> Import Follow Ups
                </button>
                <button 
                  onClick={handleExportFollowUps}
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Download className="w-4 h-4 text-slate-400" /> Export Follow Ups
                </button>
                <button 
                  onClick={() => setViewMode("add")}
                  className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Plus className="w-4 h-4" /> Add Follow Up
                </button>
              </div>
            }
            className="py-3 mb-2"
          />

          {/* KPI Summary Row — database-driven from server actions */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
            {[
              { label: "Total", value: kpis.total, color: "violet", icon: <Users className="w-4.5 h-4.5" /> },
              { label: "Pending Today", value: kpis.pendingToday, color: "orange", icon: <Calendar className="w-4.5 h-4.5" /> },
              { label: "Pending", value: kpis.pending, color: "amber", icon: <Clock className="w-4.5 h-4.5" /> },
              { label: "Upcoming", value: kpis.upcoming, color: "blue", icon: <TrendingUp className="w-4.5 h-4.5" /> },
              { label: "Completed", value: kpis.completed, color: "emerald", icon: <UserCheck className="w-4.5 h-4.5" /> },
              { label: "Overdue", value: kpis.overdue, color: "rose", icon: <AlertCircle className="w-4.5 h-4.5" /> },
            ].map(({ label, value, color, icon }) => (
              <div key={label} className={`bg-white border border-slate-200/60 rounded-2xl p-3.5 flex items-center gap-3 shadow-sm transition-colors hover:border-${color}-400 min-h-[80px]`}>
                <div className={`w-9 h-9 rounded-xl bg-${color}-50 text-${color}-600 flex items-center justify-center border border-${color}-100/60 shadow-xs flex-shrink-0`}>
                  {icon}
                </div>
                <div className="space-y-0.5">
                  {kpisLoading ? (
                    <span className="block w-10 h-4 bg-slate-100 animate-pulse rounded" />
                  ) : (
                    <span className="text-[18px] font-bold text-slate-800 block leading-tight">{value.toLocaleString()}</span>
                  )}
                  <span className="text-[11px] font-semibold text-slate-500 block">{label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* FULL-WIDTH CONTENT PANEL */}
          <div className="flex flex-grow min-h-0 overflow-hidden gap-4">
            
            {/* Main List Panel — flex vertical */}
            <div className="flex-1 flex flex-col gap-3 overflow-hidden h-full">

              {/* SEARCH AND FILTERS BAR */}
              <div className="bg-white border border-slate-200/85 rounded-2xl p-4 shadow-sm flex-shrink-0">
                <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                  {/* Search Input (flex-1) */}
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input 
                      type="text"
                      placeholder="Search by student name, email, phone..."
                      value={tableSearch}
                      onChange={(e) => handleTableSearchChange(e.target.value)}
                      className="w-full h-11 bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-[14px] text-slate-855 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                    {tableSearch && (
                      <button
                        onClick={() => handleTableSearchChange("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <EduSelect
                    value={statusFilter}
                    onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                    options={[
                      { value: "All", label: "All Statuses" },
                      { value: "Completed", label: "Completed" },
                      { value: "Pending", label: "Pending" },
                      { value: "Overdue", label: "Overdue" },
                      { value: "Upcoming", label: "Upcoming" }
                    ]}
                    placeholder="All Statuses"
                    className="w-[160px] flex-shrink-0"
                  />

                  {/* Type Filter */}
                  <EduSelect
                    value={typeFilter}
                    onChange={(val) => { setTypeFilter(val); setCurrentPage(1); }}
                    options={[
                      { value: "All", label: "All Types" },
                      { value: "Phone Call", label: "Phone Call" },
                      { value: "Email", label: "Email" },
                      { value: "WhatsApp", label: "WhatsApp" },
                      { value: "SMS", label: "SMS" }
                    ]}
                    placeholder="All Types"
                    className="w-[150px] flex-shrink-0"
                  />

                  {/* Telecaller Filter — dynamic from public.users, filters by assigned_to UUID */}
                  <EduSelect
                    value={assignedFilter}
                    onChange={(val) => { setAssignedFilter(val); setCurrentPage(1); }}
                    options={[
                      { value: "All", label: "All Telecallers" },
                      ...telecallers.map((tc) => ({ value: tc.id, label: tc.name || tc.email }))
                    ]}
                    placeholder="All Telecallers"
                    className="w-[180px] flex-shrink-0"
                  />

                  {/* Result Count (shrink-0) */}
                  <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-xl px-4 h-11 flex items-center justify-center font-semibold text-[13px]">
                    {filteredFollowUps.length} Follow Ups
                  </div>
                </div>
              </div>

              {/* TABLE CONTAINER CARD */}
              <div className="flex-1 min-h-0 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
                <div className="overflow-x-auto overflow-y-auto max-h-[340px] flex-grow">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead className="sticky top-0 z-10">
                      <tr className="border-b border-slate-200 text-slate-500 uppercase text-[12px] font-semibold tracking-wider bg-[#F8FAFC]">
                        <th className="py-3 px-5 w-[120px]">Follow Up ID</th>
                        <th className="py-3 px-5">Student / Lead</th>
                        <th className="py-3 px-5">Type</th>
                        <th className="py-3 px-5">Related To</th>
                        <th className="py-3 px-5">Follow Up Date & Time</th>
                        <th className="py-3 px-5 w-[100px]">Status</th>
                        <th className="py-3 px-5">Assigned To</th>
                        <th className="py-3 px-5 text-center w-[80px]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedFollowUps.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                            No Follow Ups found.
                          </td>
                        </tr>
                      ) : (
                        paginatedFollowUps.map((item) => (
                          <tr
                            key={item.id}
                            onClick={() => { setViewPopupItem(item); loadDetail(item.id); }}
                            className="hover:bg-[#F8FAFC] text-slate-655 transition-colors duration-150 text-[13px] cursor-pointer">
                            <td className="py-3.5 px-5 font-semibold text-slate-800">
                              {item.id}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="leading-tight">
                                <span className="font-semibold text-slate-800 block text-[13px] truncate">{item.name}</span>
                                <span className="text-slate-450 text-[12px] font-normal block mt-0.5 truncate">{item.email}</span>
                                <span className="text-slate-400 text-[12px] font-normal block mt-0.5 truncate">{item.phone}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-1.5 font-semibold text-slate-650">
                                {getTypeIcon(item.type)}
                                <span>{item.type}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="leading-tight">
                                <span className="font-semibold text-slate-700 block">{item.relatedTo}</span>
                                <span className="text-slate-400 text-[12px] font-normal block mt-0.5">{item.course}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="leading-tight">
                                <span className="font-semibold text-slate-700 block">{item.date}</span>
                                <span className="text-slate-400 text-[12px] font-normal block mt-0.5">{item.time}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${getStatusStyle(item.status)}`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-full border ${getAvatarStyle(item.assignedTo)} flex items-center justify-center text-[9px] font-bold shadow-sm`}>
                                  {item.staffAvatar}
                                </div>
                                <span className="text-slate-700 font-medium">{item.assignedTo}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-5 text-center relative" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-center">
                                <button 
                                  onClick={(e) => toggleDropdown(e, item)}
                                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-xs bg-white"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="flex items-center justify-between p-4 border-t border-slate-150 bg-[#F8FAFC] flex-shrink-0">
                  <span className="text-[13px] font-semibold text-slate-500">
                    Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredFollowUps.length)} of {filteredFollowUps.length} entries
                  </span>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                      >
                        <ChevronLeft className="w-4 h-4 text-slate-655" />
                      </button>
                      
                      {getPaginatorRange().map((p, idx) => (
                        <button
                          key={idx}
                          disabled={p === "..."}
                          onClick={() => typeof p === "number" && setCurrentPage(p)}
                          className={`w-8 h-8 flex items-center justify-center rounded-xl text-[13px] font-semibold transition-all ${
                            p === currentPage
                              ? "bg-[#613AF5] text-white shadow-xs"
                              : p === "..."
                              ? "text-slate-400 cursor-default"
                              : "text-slate-600 border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                          }`}
                        >
                          {p}
                        </button>
                      ))}

                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                      >
                        <ChevronRight className="w-4 h-4 text-slate-655" />
                      </button>
                    </div>

                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="h-10 bg-white border border-slate-200 rounded-xl px-2.5 text-[13px] font-medium text-slate-655 focus:outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-xs"
                    >
                      <option value={5}>5 / page</option>
                      <option value={10}>10 / page</option>
                      <option value={15}>15 / page</option>
                      <option value={20}>20 / page</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Footer Info strip */}
          <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-400 border-t border-slate-100 pt-2 flex-shrink-0">
            <span>┬⌐ 2026 EduCRM AI. All rights reserved.</span>
            <span>Version 2.5.1</span>
          </div>

        </div>
      ) : (
        /* ==================== ADD NEW FOLLOW UP FORM VIEW ==================== */
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-3 relative font-sans">
          
          {/* Form Header */}
          <div className="flex justify-between items-center flex-shrink-0">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px]">
                <Link href="/admission-manager/follow-ups" onClick={(e) => { e.preventDefault(); setViewMode("list"); setFormStep("form"); }} className="hover:text-blue-600">Follow Ups</Link>
                <span>&gt;</span>
                <span className="text-slate-500 font-extrabold">Add Follow Up</span>
              </div>
              <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">Add New Follow Up</h1>
              <p className="text-[12px] text-slate-405 font-medium mt-1 tracking-wide">
                {formStep === "form" 
                  ? "Fill in the details below to create a new follow up activity." 
                  : "Review the follow up details before saving."}
              </p>
            </div>
          </div>

          {/* Form Grid Body */}
          <div className="flex-grow min-h-0 flex gap-3 overflow-hidden">
            
            {formStep === "form" ? (
              /* ==================== STEP 1: FORM ENTRY ==================== */
              <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between overflow-y-auto shadow-sm">
                <div className="space-y-6">
                  
                  {/* Section 1: Follow Up Info */}
                  <div>
                    <h4 className="text-[16px] font-semibold text-slate-850 tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">Follow Up Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Student / Lead Name <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" 
                          placeholder="Search by name or type..."
                          value={formName}
                          onChange={(e) => {
                            setFormName(e.target.value);
                            if (formErrors.name) setFormErrors(prev => ({ ...prev, name: "" }));
                          }}
                          className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors ${
                            formErrors.name ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                          }`}
                        />
                        {formErrors.name && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.name}</span>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Student Email <span className="text-rose-500">*</span></label>
                        <input 
                          type="email" 
                          placeholder="Enter email address..."
                          value={formEmail}
                          onChange={(e) => {
                            setFormEmail(e.target.value);
                            if (formErrors.email) setFormErrors(prev => ({ ...prev, email: "" }));
                          }}
                          className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors ${
                            formErrors.email ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                          }`}
                        />
                        {formErrors.email && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.email}</span>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Contact Number <span className="text-rose-500">*</span></label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3.5 text-[14px] text-slate-500 font-semibold font-sans">+91</span>
                          <input 
                            type="text" 
                            placeholder="9876543210"
                            value={formPhone}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "");
                              if (digits.length <= 10) {
                                setFormPhone(digits);
                                if (formErrors.phone) setFormErrors(prev => ({ ...prev, phone: "" }));
                              }
                            }}
                            className={`w-full h-10 border rounded-xl pl-12 pr-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-sans tracking-wide ${
                              formErrors.phone ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                            }`}
                          />
                        </div>
                        {formErrors.phone && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.phone}</span>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Related To</label>
                        <input 
                          type="text" 
                          placeholder="e.g. ADM-2025-1890"
                          value={formRelatedTo}
                          onChange={(e) => setFormRelatedTo(e.target.value)}
                          className="w-full h-10 border border-slate-200 bg-slate-50/50 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <EduSelect
                          label="Course Preference"
                          placeholder="Select course..."
                          value={formCourse}
                          options={[
                            { value: "B.Tech (CSE)", label: "B.Tech (CSE)" },
                            { value: "MBA", label: "MBA" },
                            { value: "BBA", label: "BBA" },
                            { value: "BCA", label: "BCA" },
                            { value: "B.Sc (Data Science)", label: "B.Sc (Data Science)" },
                            { value: "B.Tech (ECE)", label: "B.Tech (ECE)" }
                          ]}
                          onChange={(val) => setFormCourse(val)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <EduSelect
                          label="Follow Up Type *"
                          placeholder="Select type..."
                          value={formType}
                          options={[
                            { value: "Phone Call", label: "Phone Call" },
                            { value: "WhatsApp", label: "WhatsApp" },
                            { value: "Email", label: "Email" },
                            { value: "SMS", label: "SMS" }
                          ]}
                          onChange={(val) => {
                            setFormType(val as any);
                            if (formErrors.type) setFormErrors(prev => ({ ...prev, type: "" }));
                          }}
                          error={formErrors.type}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Date <span className="text-rose-500">*</span></label>
                        <div className="relative">
                          <input 
                            type="date" 
                            value={formDate}
                            onChange={(e) => {
                              setFormDate(e.target.value);
                              if (formErrors.date) setFormErrors(prev => ({ ...prev, date: "" }));
                            }}
                            className={`w-full h-10 border rounded-xl px-3.5 pr-10 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-all ${
                              formErrors.date ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                            }`}
                          />
                        </div>
                        {formErrors.date && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.date}</span>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Time <span className="text-rose-500">*</span></label>
                        <div className="relative">
                          <input 
                            type="time" 
                            value={formTime}
                            onChange={(e) => {
                              setFormTime(e.target.value);
                              if (formErrors.time) setFormErrors(prev => ({ ...prev, time: "" }));
                            }}
                            className={`w-full h-10 border rounded-xl px-3.5 pr-10 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-all ${
                              formErrors.time ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                            }`}
                          />
                        </div>
                        {formErrors.time && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.time}</span>}
                      </div>

                      <div className="space-y-1.5">
                        <EduSelect
                          label="Assigned Staff *"
                          placeholder="Select assigned counsellor..."
                          value={formAssigned}
                          options={[
                            { value: "Neha Sharma", label: "Neha Sharma" },
                            { value: "Rahul Verma", label: "Rahul Verma" },
                            { value: "Pooja Mehta", label: "Pooja Mehta" },
                            { value: "Vikram Patel", label: "Vikram Patel" }
                          ]}
                          onChange={(val) => {
                            setFormAssigned(val);
                            if (formErrors.assigned) setFormErrors(prev => ({ ...prev, assigned: "" }));
                          }}
                          error={formErrors.assigned}
                        />
                      </div>

                    </div>
                  </div>

                  {/* Section 2: Communication Details */}
                  <div>
                    <h4 className="text-[16px] font-semibold text-slate-855 tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">Communication Details</h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <EduSelect
                            label="Status *"
                            placeholder="Select status..."
                            value={formStatus}
                            options={[
                              { value: "Pending", label: "Pending" },
                              { value: "Completed", label: "Completed" },
                              { value: "Overdue", label: "Overdue" },
                              { value: "Upcoming", label: "Upcoming" }
                            ]}
                            onChange={(val) => {
                              setFormStatus(val as any);
                              if (formErrors.status) setFormErrors(prev => ({ ...prev, status: "" }));
                            }}
                            error={formErrors.status}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <EduSelect
                            label="Outcome Intent"
                            placeholder="Select intent..."
                            value={formOutcomeIntent}
                            options={[
                              { value: "Very Interested", label: "Very Interested" },
                              { value: "Interested", label: "Interested" },
                              { value: "Neutral", label: "Neutral" },
                              { value: "Not Interested", label: "Not Interested" }
                            ]}
                            onChange={(val) => setFormOutcomeIntent(val)}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Notes / Conversation Summary <span className="text-rose-500">*</span></label>
                        <textarea 
                          rows={4}
                          placeholder="Enter details of conversation..."
                          value={formNotes}
                          onChange={(e) => {
                            setFormNotes(e.target.value);
                            if (formErrors.notes) setFormErrors(prev => ({ ...prev, notes: "" }));
                          }}
                          className={`w-full border rounded-xl px-3.5 py-2.5 text-[14px] text-slate-800 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors resize-none ${
                            formErrors.notes ? "border-rose-400 bg-rose-50/10" : "border-slate-200 bg-slate-50/50"
                          }`}
                        />
                        {formErrors.notes && <span className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.notes}</span>}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                  <button 
                    type="button" 
                    onClick={() => { setViewMode("list"); setFormStep("form"); }}
                    className="h-11 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[14px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      if (validateStep1()) {
                        setFormStep("review");
                      } else {
                        addToast("Please correct the form fields highlighted in red", "warning");
                      }
                    }}
                    className="h-11 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[14px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : (
              /* ==================== STEP 2: REVIEW / PREVIEW ==================== */
              <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between overflow-y-auto shadow-sm">
                <div className="space-y-8">
                  
                  {/* Review Section 1: Follow Up Info */}
                  <div>
                    <h4 className="text-[16px] font-semibold text-slate-850 tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">Follow Up Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                      
                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-450 uppercase tracking-wide">Student / Lead Name</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formName}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Student Email</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formEmail}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Contact Number</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5 font-sans">+91 {formPhone}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Related To</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formRelatedTo || "---"}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Course Preference</span>
                        <span className="text-[14px] font-semibold text-slate-855 mt-0.5">{formCourse}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Follow Up Type</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5 flex items-center gap-1.5">
                          {getTypeIcon(formType)}
                          <span>{formType}</span>
                        </span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Date</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formatDateDisplay(formDate)}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Time</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5 font-sans">{formatTime12h(formTime)}</span>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Assigned Staff</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formAssigned}</span>
                      </div>

                    </div>
                  </div>

                  {/* Review Section 2: Communication Details */}
                  <div>
                    <h4 className="text-[16px] font-semibold text-slate-850 tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">Communication Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-4">
                      
                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Status</span>
                        <div className="mt-1">
                          <span className={`inline-block px-3 py-0.5 rounded-full text-[12px] font-semibold border ${getStatusStyle(formStatus)}`}>
                            {formStatus}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col py-1 border-b border-slate-55">
                        <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Outcome Intent</span>
                        <span className="text-[14px] font-semibold text-slate-805 mt-0.5">{formOutcomeIntent}</span>
                      </div>

                    </div>

                    <div className="flex flex-col bg-slate-50 border border-slate-150 p-4 rounded-xl mt-4">
                      <span className="text-[12px] font-semibold text-slate-455 uppercase tracking-wide">Notes / Conversation Summary</span>
                      <p className="text-[14px] text-slate-700 leading-relaxed font-medium italic mt-1.5 whitespace-pre-line">
                        {formNotes}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Review Action Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0 font-sans">
                  <button 
                    type="button" 
                    onClick={() => setFormStep("form")}
                    className="h-11 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[14px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Edit
                  </button>
                  <button 
                    type="button" 
                    disabled={isSaving}
                    onClick={() => handleSaveFollowUp()}
                    className="h-11 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[14px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? "Saving Follow Up..." : "Save Follow Up"}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}{/* POPUP MODALS */}
      {/* View Follow Up Modal */}
      {viewPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <h3 className="text-[16px] font-bold text-slate-800">Follow Up Details</h3>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">{viewPopupItem.id}</span>
              </div>
              <button onClick={() => setViewPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            {/* Content (Scrollable) */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-120px)]">
              {/* Profile Card Header */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div className={`w-12 h-12 rounded-2xl border ${getAvatarStyle(viewPopupItem.name)} flex items-center justify-center text-[16px] font-bold shadow-sm`}>
                  {viewPopupItem.avatar}
                </div>
                <div className="leading-tight">
                  <h4 className="text-[16px] font-bold text-slate-800">{viewPopupItem.name}</h4>
                  <span className="text-slate-500 text-[12px] font-medium mt-0.5 block">{viewPopupItem.course} Interested</span>
                </div>
              </div>

              {/* Info sections in grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left side: Contact Info & Status */}
                <div className="space-y-5">
                  <div className="bg-slate-50/30 p-4 rounded-xl border border-slate-100 space-y-3.5">
                    <h5 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider">Contact Information</h5>
                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Email Address</span>
                        <span className="text-[13px] font-semibold text-slate-700 block mt-0.5 truncate">{viewPopupItem.email}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Contact Number</span>
                        <span className="text-[13px] font-semibold text-slate-700 block mt-0.5 font-sans">+91 {viewPopupItem.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/30 p-4 rounded-xl border border-slate-100 space-y-3.5">
                    <h5 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider">Assignment & Status</h5>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block">Assigned Counsellor</span>
                        <div className="flex items-center gap-2 mt-1">
                          <div className={`w-6 h-6 rounded-full border ${getAvatarStyle(viewPopupItem.assignedTo)} flex items-center justify-center text-[9px] font-bold shadow-xs`}>
                            {viewPopupItem.staffAvatar}
                          </div>
                          <span className="text-slate-700 font-semibold text-[13px]">{viewPopupItem.assignedTo}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block">Current Status</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block mt-1 ${getStatusStyle(viewPopupItem.status)}`}>
                          {viewPopupItem.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Follow Up Info */}
                <div className="bg-slate-50/30 p-4 rounded-xl border border-slate-100 space-y-3.5">
                  <h5 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider">Follow Up Information</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Type / Channel</span>
                      <span className="text-slate-700 font-semibold text-[13px] mt-0.5 flex items-center gap-1.5">
                        {getTypeIcon(viewPopupItem.type)} {viewPopupItem.type}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Related To</span>
                      <span className="text-slate-700 font-semibold text-[13px] block mt-0.5">{viewPopupItem.relatedTo || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Scheduled Date</span>
                      <span className="text-slate-700 font-semibold text-[13px] block mt-0.5">{viewPopupItem.date}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Scheduled Time</span>
                      <span className="text-slate-700 font-semibold text-[13px] block mt-0.5 font-sans">{viewPopupItem.time}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Conversation summary */}
              <div className="bg-slate-50/30 p-4 rounded-xl border border-slate-100 space-y-2">
                <span className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider block">Notes / Conversation Summary</span>
                <p className="text-[13px] text-slate-700 font-medium leading-relaxed italic whitespace-pre-line mt-1 bg-white p-3 rounded-lg border border-slate-100">
                  {viewPopupItem.remarks || "No conversation summary notes added yet."}
                </p>
              </div>

              {/* Activity Timeline from server action */}
              {detailLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-5 h-5 text-[#613AF5] animate-spin" />
                  <span className="ml-2 text-[12px] text-slate-500 font-semibold">Loading history...</span>
                </div>
              ) : detailItem?.timeline && detailItem.timeline.length > 0 ? (
                <div className="bg-slate-50/30 p-4 rounded-xl border border-slate-100 space-y-3">
                  <h5 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider">Activity History</h5>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto">
                    {detailItem.timeline.map((act: any) => (
                      <div key={act.id} className="flex gap-3 p-2.5 bg-white rounded-lg border border-slate-100">
                        <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${
                          act.kind === "call" ? "bg-blue-50 text-blue-600 border border-blue-100" :
                          act.kind === "comm" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                          "bg-violet-50 text-violet-600 border border-violet-100"
                        }`}>
                          {act.kind === "call" ? <Phone className="w-3 h-3" /> : act.kind === "comm" ? <MessageSquare className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold text-slate-700 capitalize">{act.kind === "call" ? "Call" : act.kind === "comm" ? "Message" : "Follow Up"}</span>
                            <span className="text-[10px] font-semibold text-slate-400">{act.type}</span>
                            <span className="text-[10px] text-slate-400 ml-auto">{new Date(act.time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                          </div>
                          {act.remarks && <p className="text-[11px] text-slate-500 mt-0.5 truncate">{act.remarks}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
              <button
                onClick={async () => {
                  const result = await updateFollowUpForAdmissionManager(viewPopupItem.id, { status: "Completed" });
                  if (result.success) {
                    addToast("Marked as Completed", "success");
                    await loadFollowUps(dateRange);
                    setViewPopupItem(null);
                    setDetailItem(null);
                  } else {
                    addToast(result.error || "Failed", "error");
                  }
                }}
                disabled={viewPopupItem.status === "Completed"}
                className="h-10 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl cursor-pointer transition-colors text-[12px] active:scale-95 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Check className="w-3.5 h-3.5" /> Mark Complete
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => { setEditPopupItem({ ...viewPopupItem }); setViewPopupItem(null); }}
                  className="h-10 px-4 border border-[#613AF5]/30 bg-violet-50 hover:bg-violet-100 text-[#613AF5] font-semibold rounded-xl cursor-pointer transition-colors text-[12px] active:scale-95"
                >
                  Edit
                </button>
                <button onClick={() => { setViewPopupItem(null); setDetailItem(null); }} className="h-10 px-5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors text-[13px] active:scale-95">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Follow Up Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <h3 className="text-[16px] font-bold text-slate-800">Edit Follow Up Details</h3>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">{editPopupItem.id}</span>
              </div>
              <button onClick={() => setEditPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            {/* Content (Scrollable form) */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (editSaving) return;
              setEditSaving(true);
              try {
                // Build scheduled_at from date + time fields
                let scheduledAt: string | undefined;
                const rawDate = editPopupItem.date;
                const rawTime = editPopupItem.time;
                // Try to parse display strings back to ISO
                if (editPopupItem.scheduled_at) {
                  // Use original if user hasn't changed date/time fields
                  scheduledAt = editPopupItem.scheduled_at;
                }
                // If user has typed into date/time fields, attempt to re-parse
                const combinedStr = `${rawDate} ${rawTime}`;
                const parsedDateObj = new Date(combinedStr);
                if (!isNaN(parsedDateObj.getTime())) {
                  scheduledAt = parsedDateObj.toISOString();
                }

                const result = await updateFollowUpForAdmissionManager(editPopupItem.id, {
                  status: editPopupItem.status,
                  type: editPopupItem.type,
                  scheduled_at: scheduledAt,
                  remarks: editPopupItem.remarks || "",
                });

                if (!result.success) throw new Error(result.error || "Update failed");
                addToast("Follow Up updated successfully!", "success");
                await loadFollowUps(dateRange);
              } catch (err: any) {
                addToast(`Error: ${err.message}`, "error");
              } finally {
                setEditSaving(false);
                setEditPopupItem(null);
              }
            }} className="p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-120px)] text-[13px]">
              
              {/* Form Section 1: Lead Details */}
              <div className="space-y-4">
                <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">Lead Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Student Name *</label>
                    <input
                      type="text"
                      value={editPopupItem.name}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, name: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Email Address *</label>
                    <input
                      type="email"
                      value={editPopupItem.email}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, email: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Contact Number *</label>
                    <input
                      type="text"
                      value={editPopupItem.phone}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, phone: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-sans"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Form Section 2: Follow Up Info */}
              <div className="space-y-4">
                <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">Follow Up Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Type / Channel *</label>
                    <select
                      value={editPopupItem.type}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, type: e.target.value as any })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-all cursor-pointer font-semibold text-[13px]"
                    >
                      <option value="Phone Call">Phone Call</option>
                      <option value="Email">Email</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="SMS">SMS</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Related To</label>
                    <input
                      type="text"
                      value={editPopupItem.relatedTo}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, relatedTo: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Course Interested *</label>
                    <input
                      type="text"
                      value={editPopupItem.course}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, course: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Status *</label>
                    <select
                      value={editPopupItem.status}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, status: e.target.value as any })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-all cursor-pointer font-semibold text-[13px]"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Pending">Pending</option>
                      <option value="Overdue">Overdue</option>
                      <option value="Upcoming">Upcoming</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Follow Up Date *</label>
                    <input
                      type="text"
                      placeholder="e.g. 17 Aug 2026"
                      value={editPopupItem.date}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, date: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Time *</label>
                    <input
                      type="text"
                      placeholder="e.g. 10:30 AM"
                      value={editPopupItem.time}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, time: e.target.value })}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Form Section 3: Assignment & Notes */}
              <div className="space-y-4">
                <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">Assignment & Notes</h4>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Assigned Counsellor *</label>
                    <select
                      value={editPopupItem.assignedTo}
                      onChange={(e) => {
                        const val = e.target.value;
                        const initials = val.split(" ").map(w => w[0]).join("").toUpperCase();
                        setEditPopupItem({ ...editPopupItem, assignedTo: val, staffAvatar: initials });
                      }}
                      className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-all cursor-pointer font-semibold text-[13px]"
                    >
                      <option value="Neha Sharma">Neha Sharma</option>
                      <option value="Rahul Verma">Rahul Verma</option>
                      <option value="Pooja Mehta">Pooja Mehta</option>
                      <option value="Vikram Patel">Vikram Patel</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Notes / Conversation Summary</label>
                    <textarea
                      rows={3}
                      value={editPopupItem.remarks || ""}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, remarks: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons inside footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 -mx-6 -mb-6 mt-6 px-6 py-4 bg-slate-50">
                <button type="button" onClick={() => setEditPopupItem(null)} className="h-10 px-5 border border-slate-200 hover:bg-slate-150 text-slate-700 font-semibold rounded-xl cursor-pointer text-[13px] active:scale-95 bg-white transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={editSaving} className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer text-[13px] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed gap-1.5">
                  {editSaving ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving...</> : "Save Changes"}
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

      {/* Viewport-Aware Action Menu Portal */}
      {isMounted && activeDropdownId && activeDropdownItem && menuPos && createPortal(
        <>
          <div 
            className="fixed inset-0 z-[9998]" 
            onClick={(e) => {
              e.stopPropagation();
              setActiveDropdownId(null);
              setActiveDropdownItem(null);
              setMenuPos(null);
            }} 
          />
          <div 
            className="fixed bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] w-36 text-left space-y-0.5 animate-in fade-in duration-150 overflow-y-auto"
            style={{
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              maxHeight: `${menuPos.maxHeight}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => {
                setViewPopupItem(activeDropdownItem);
                setActiveDropdownId(null);
                setActiveDropdownItem(null);
                setMenuPos(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
            >
              <Eye className="w-4 h-4 text-slate-400" /> View Details
            </button>
            <button 
              onClick={() => {
                setEditPopupItem({ ...activeDropdownItem });
                setActiveDropdownId(null);
                setActiveDropdownItem(null);
                setMenuPos(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
            >
              <Pencil className="w-4 h-4 text-slate-400" /> Edit Details
            </button>
            <button 
              onClick={async () => {
                const targetId = activeDropdownItem.id;
                setActiveDropdownId(null);
                setActiveDropdownItem(null);
                setMenuPos(null);
                try {
                  const { error } = await supabase.from("follow_ups").delete().eq("id", targetId);
                  if (error) throw error;
                  addToast("Follow up deleted!", "success");
                  await loadFollowUps(dateRange);
                } catch (err: any) {
                  addToast(`Error deleting follow up: ${err.message}`, "error");
                }
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
            >
              <Trash2 className="w-4 h-4 text-rose-550" /> Delete
            </button>
            <button 
              onClick={() => {
                handleDownloadPDF(activeDropdownItem);
                setActiveDropdownId(null);
                setActiveDropdownItem(null);
                setMenuPos(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
            >
              <FileText className="w-4 h-4 text-slate-400" /> Download PDF
            </button>
          </div>
        </>,
        document.body
      )}

    </div>
  );
}
