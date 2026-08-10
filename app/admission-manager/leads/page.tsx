"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  source: string;
  status: string;
  assigned: string;
  avatar: string;
  staffAvatar: string;
  created: string;
  dob?: string;
  gender?: string;
  altPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  batch?: string;
  score?: string;
  hearAboutUs?: string;
  preferredContactTime?: string;
  nextFollowUpDate?: string;
  notes?: string;
}

const getStaffInitials = (name: string) => {
  return name ? name.split(" ").map(n => n[0]).join("") : "ST";
};

const getAvatarStyle = (name: string) => {
  const char = name ? name[0].toUpperCase() : "A";
  const colors: Record<string, string> = {
    A: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    B: "bg-blue-50 text-blue-600 border-blue-100/80",
    C: "bg-cyan-50 text-cyan-600 border-cyan-100/80",
    D: "bg-teal-50 text-teal-600 border-teal-100/80",
    E: "bg-emerald-50 text-emerald-600 border-emerald-100/80",
    F: "bg-green-50 text-green-600 border-green-100/80",
    H: "bg-yellow-50 text-yellow-600 border-yellow-100/80",
    I: "bg-amber-50 text-amber-600 border-amber-100/80",
    K: "bg-orange-50 text-orange-600 border-orange-100/80",
    M: "bg-rose-50 text-rose-600 border-rose-100/80",
    P: "bg-purple-50 text-purple-600 border-purple-100/80",
    R: "bg-violet-50 text-violet-600 border-violet-100/80",
    S: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    V: "bg-pink-50 text-pink-600 border-pink-100/80",
  };
  return colors[char] || "bg-slate-50 text-slate-600 border-slate-100/80";
};

const getStaffAvatarBg = (name: string) => {
  if (name === "Neha Sharma") return "bg-rose-50 text-rose-600 border-rose-100/80";
  if (name === "Rahul Verma") return "bg-emerald-50 text-emerald-600 border-emerald-100/80";
  if (name === "Pooja Mehta") return "bg-amber-50 text-amber-600 border-amber-100/80";
  return "bg-violet-50 text-violet-600 border-violet-100/80";
};
import {
  Search,
  Plus,
  Download,
  Upload,
  Filter,
  Calendar,
  Eye,
  Pencil,
  Trash2,
  Users,
  UserPlus,
  Phone,
  Clock,
  Target,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  FileText,
  UserCheck,
  X,
  Check,
  MoreVertical,
  AlertCircle,
  MoreHorizontal,
  ArrowLeft,
  HelpCircle,
  ExternalLink,
  CheckCircle2,
  User
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// Function to generate mock leads (cleared for Supabase)
const generateMockLeads = () => [];

function LeadsContent() {
  const [mounted, setMounted] = useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const leadFields: FieldDefinition[] = [
    { key: "name", label: "Full Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "course", label: "Preferred Course", defaultValue: "B.Tech (CSE)" },
    { key: "source", label: "Lead Source", defaultValue: "Website" },
    { key: "status", label: "Lead Status", defaultValue: "New" },
    { key: "assigned", label: "Assigned Counsellor", defaultValue: "Neha Sharma" }
  ];

  const formatDate = (isoString?: string) => {
    if (!isoString) return "Today";
    const date = new Date(isoString);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  useEffect(() => {
    const fetchLeads = async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        setLeads(data.map((l: any) => ({
          id: l.id,
          name: l.name,
          email: l.email || "",
          phone: l.phone || "",
          course: l.course,
          source: l.source,
          status: l.status,
          assigned: l.counsellor,
          avatar: l.name ? l.name[0].toUpperCase() : "L",
          staffAvatar: getStaffInitials(l.counsellor || "Neha Sharma"),
          created: formatDate(l.created_at),
          dob: l.dob || "",
          gender: l.gender || "",
          altPhone: l.alt_phone || "",
          address: l.address || "",
          city: l.city || "",
          state: l.state || "",
          country: l.country || "",
          pincode: l.pincode || "",
          batch: l.batch || "",
          score: l.score || "",
          hearAboutUs: l.hear_about_us || "",
          preferredContactTime: l.preferred_contact_time || "",
          nextFollowUpDate: l.next_follow_up_date || "",
          notes: l.notes || ""
        })));
      }
    };
    
    fetchLeads();

    const leadsChannel = supabase
      .channel("leads_page_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, (payload) => {
        const mapLead = (l: any) => ({
          id: l.id,
          name: l.name,
          email: l.email || "",
          phone: l.phone || "",
          course: l.course,
          source: l.source,
          status: l.status,
          assigned: l.counsellor,
          avatar: l.name ? l.name[0].toUpperCase() : "L",
          staffAvatar: getStaffInitials(l.counsellor || "Neha Sharma"),
          created: formatDate(l.created_at),
          dob: l.dob || "",
          gender: l.gender || "",
          altPhone: l.alt_phone || "",
          address: l.address || "",
          city: l.city || "",
          state: l.state || "",
          country: l.country || "",
          pincode: l.pincode || "",
          batch: l.batch || "",
          score: l.score || "",
          hearAboutUs: l.hear_about_us || "",
          preferredContactTime: l.preferred_contact_time || "",
          nextFollowUpDate: l.next_follow_up_date || "",
          notes: l.notes || ""
        });

        if (payload.eventType === "INSERT") {
          setLeads(prev => [mapLead(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setLeads(prev => prev.map(item => item.id === payload.new.id ? mapLead(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setLeads(prev => prev.filter(item => item.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
    };
  }, []);

  const handleImportLeads = async (data: any[]) => {
    const sanitizeLeadStatus = (st?: string) => {
      if (!st || st === "New" || st === "New Leads") return "New Leads";
      if (st === "In Progress") return "Follow up";
      return st;
    };

    const leadsToInsert = data.map((item) => ({
      name: item.name,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      phone: item.phone,
      course: item.course || "B.Tech (CSE)",
      source: item.source || "Website",
      status: sanitizeLeadStatus(item.status),
      counsellor: item.assigned || "Neha Sharma",
      last_contact: "Just now"
    }));

    const { error: err } = await supabase.from("leads").insert(leadsToInsert);
    if (err) {
      addToast(`Error importing leads: ${err.message}`, "warning");
    } else {
      addToast(`${leadsToInsert.length} leads imported successfully!`);
      setIsImportOpen(false);
    }
  };

  const handleExportLeads = () => {
    const exportHeaders = [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "course", label: "Course" },
      { key: "source", label: "Source" },
      { key: "status", label: "Status" },
      { key: "assigned", label: "Assigned" },
      { key: "created", label: "Created Date" }
    ];
    exportToCSV(leads, exportHeaders, "Leads_export.csv");
  };

  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get("search") || "";

  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [selectedLeads, setSelectedLeads] = useState<number[]>([]);
  const [selectedpopupLeads, setSelectedpopupLeads] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Stats computed dynamically from leads
  const stats = useMemo(() => {
    const total = leads.length;
    const newLeads = leads.filter(l => l.status === "New").length;
    const contacted = leads.filter(l => l.status === "Contacted").length;
    const inProgress = leads.filter(l => l.status === "In Progress").length;
    const converted = leads.filter(l => l.status === "Converted").length;
    return { total, newLeads, contacted, inProgress, converted };
  }, [leads]);

  // Modal State
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [showCard, setShowCard] = useState<boolean>(false);
  const [editcard,seteditcard] = useState<boolean>(false);
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadEmail, setNewLeadEmail] = useState("");
  const [newLeadPhone, setNewLeadPhone] = useState("");
  const [newLeadCourse, setNewLeadCourse] = useState("B.Tech (CSE)");
  const [newLeadSource, setNewLeadSource] = useState("Website");
  const [newLeadStatus, setNewLeadStatus] = useState("New Leads");
  const [newLeadAssigned, setNewLeadAssigned] = useState("Neha Sharma");

  // Redesigned Add Lead Field States
  const [newLeadPhonePrefix, setNewLeadPhonePrefix] = useState("+91");
  const [newLeadDob, setNewLeadDob] = useState("");
  const [newLeadGender, setNewLeadGender] = useState("");
  const [newLeadAltPhonePrefix, setNewLeadAltPhonePrefix] = useState("+91");
  const [newLeadAltPhone, setNewLeadAltPhone] = useState("");
  const [newLeadAddress, setNewLeadAddress] = useState("");
  const [newLeadCity, setNewLeadCity] = useState("");
  const [newLeadState, setNewLeadState] = useState("");
  const [newLeadCountry, setNewLeadCountry] = useState("");
  const [newLeadPincode, setNewLeadPincode] = useState("");
  const [newLeadBatch, setNewLeadBatch] = useState("");
  const [newLeadScore, setNewLeadScore] = useState("");
  const [newLeadHearAboutUs, setNewLeadHearAboutUs] = useState("");
  const [newLeadPreferredContactTime, setNewLeadPreferredContactTime] = useState("");
  const [newLeadNextFollowUpDate, setNewLeadNextFollowUpDate] = useState("");
  const [newLeadNotes, setNewLeadNotes] = useState("");

  // Edit Lead State
  const [editLeadId, setEditLeadId] = useState<number | null>(null);
  const [editLeadName, setEditLeadName] = useState("");
  const [editLeadEmail, setEditLeadEmail] = useState("");
  const [editLeadPhone, setEditLeadPhone] = useState("");
  const [editLeadCourse, setEditLeadCourse] = useState("");
  const [editLeadSource, setEditLeadSource] = useState("");
  const [editLeadStatus, setEditLeadStatus] = useState("");
  const [editLeadAssigned, setEditLeadAssigned] = useState("");

  // Toast Notification
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
 

  // Avatar style helper functions moved to module level to prevent closure dependencies

  // Filtering Logic
  const filteredLeadsList = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.includes(searchQuery);

      const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
      const matchesSource = sourceFilter === "All" || lead.source === sourceFilter;
      const matchesCourse = courseFilter === "All" || lead.course === courseFilter;

      return matchesSearch && matchesStatus && matchesSource && matchesCourse;
    });
  }, [leads, searchQuery, statusFilter, sourceFilter, courseFilter]);

  // Pagination Slicing
  const paginatedLeadsList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLeadsList.slice(start, start + pageSize);
  }, [filteredLeadsList, currentPage, pageSize]);
 //show card
  const handleshowcard = (id: number) => {
  const lead = paginatedLeadsList.find((item) => item.id === id);
  if (!lead) return; 
  setShowCard(true);
    setSelectedpopupLeads(lead);
  console.log(lead); 

};
//Edit Card
const handleEditLead = (id: number) => {
  const lead = leads.find((item) => item.id === id);
  if (!lead) return;
  setEditLeadId(lead.id);
  setEditLeadName(lead.name);
  setEditLeadEmail(lead.email);
  setEditLeadPhone(lead.phone);
  setEditLeadCourse(lead.course);
  setEditLeadSource(lead.source);
  setEditLeadStatus(lead.status);
  setEditLeadAssigned(lead.assigned);
  seteditcard(true);
};

const handleSaveEditLead = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!editLeadName.trim() || !editLeadPhone.trim()) {
    addToast("Please fill in Name and Phone Number", "warning");
    return;
  }

  const { error: err } = await supabase
    .from("leads")
    .update({
      name: editLeadName,
      email: editLeadEmail,
      phone: editLeadPhone,
      course: editLeadCourse,
      source: editLeadSource,
      status: editLeadStatus,
      counsellor: editLeadAssigned
    })
    .eq("id", editLeadId);

  if (err) {
    addToast(`Error updating lead: ${err.message}`, "warning");
    return;
  }

  addToast("Lead details updated successfully!");
  seteditcard(false);
};

// Convert Lead to Student (System Workflow Action)
const handleConvertToStudent = async (lead: Lead) => {
  try {
    const enrId = `ENR-2025-${Math.floor(1000 + Math.random() * 9000)}`;
    const studentEmail = lead.email || `${lead.name.toLowerCase().replace(/[^a-z0-9]/g, ".")}@gmail.com`;

    // 1. Insert into public.students table
    const { error: studentErr } = await supabase
      .from("students")
      .insert({
        name: lead.name,
        username: enrId,
        course: lead.course || "B.Tech (CSE)",
        batch: lead.batch || "Morning M1",
        status: "Active",
        phone: lead.phone,
        email: studentEmail,
        dob: lead.dob || "",
        gender: lead.gender || "",
        city: lead.city || "",
        state: lead.state || "",
        country: lead.country || "India",
        pincode: lead.pincode || "",
        address: lead.address || "",
        referral_source: lead.source || "Website",
        contact_time: lead.preferredContactTime || "Morning",
        notes: lead.notes || `Converted from Lead #${lead.id} by Admission Manager.`
      });

    if (studentErr) {
      addToast(`Error converting lead to student: ${studentErr.message}`, "warning");
      return;
    }

    // 2. Provision User account for Student Portal
    await supabase.from("users").upsert([
      {
        name: lead.name,
        email: studentEmail,
        phone: lead.phone || "",
        role: "Student",
        status: "Active"
      }
    ], { onConflict: "email" });

    // 3. Update status in leads table to 'Converted'
    await supabase
      .from("leads")
      .update({ status: "Converted" })
      .eq("id", lead.id);

    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, status: "Converted" } : l))
    );

    addToast(`Successfully converted ${lead.name} to Student (${enrId})!`, "success");
  } catch (err: any) {
    console.error("Error converting lead:", err);
    addToast(`Conversion failed: ${err.message || "Unknown error"}`, "warning");
  }
};

// Assign Counsellor / Telecaller to Lead
const handleAssignCounsellor = async (leadId: number, counsellorName: string) => {
  const { error: err } = await supabase
    .from("leads")
    .update({ counsellor: counsellorName })
    .eq("id", leadId);

  if (err) {
    addToast(`Error assigning telecaller: ${err.message}`, "warning");
    return;
  }

  setLeads((prev) =>
    prev.map((l) => (l.id === leadId ? { ...l, assigned: counsellorName, staffAvatar: getStaffInitials(counsellorName) } : l))
  );
  addToast(`Assigned Lead #${leadId} to Telecaller ${counsellorName}!`, "success");
};

  // Recomputing Sources Distribution dynamically
  const computedSourceStats = useMemo(() => {
    const counts = {
      "Website": 0,
      "Facebook": 0,
      "Instagram": 0,
      "Walk-in": 0,
      "Google Ads": 0,
      "Referral": 0
    };
    leads.forEach(l => {
      if (l.source in counts) {
        counts[l.source as keyof typeof counts]++;
      }
    });
    const total = leads.length;
    return [
      { name: "Website", value: counts["Website"] },
      { name: "Facebook", value: counts["Facebook"] },
      { name: "Instagram", value: counts["Instagram"] },
      { name: "Walk-in", value: counts["Walk-in"] },
      { name: "Google Ads", value: counts["Google Ads"] },
      { name: "Referral", value: counts["Referral"] }
    ].map(s => ({
      ...s,
      percent: total > 0 ? `${((s.value / total) * 100).toFixed(1)}%` : "0%"
    }));
  }, [leads]);

  // Recharts Doughnut Chart Data
  const doughnutData = useMemo(() => [
    { name: "New", value: stats.newLeads, color: "#3b82f6" },
    { name: "Contacted", value: stats.contacted, color: "#0ea5e9" },
    { name: "In Progress", value: stats.inProgress, color: "#f59e0b" },
    { name: "Converted", value: stats.converted, color: "#f43f5e" },
  ], [stats]);

  // Select all handler (page level only)
  const handleSelectAll = () => {
    const pageIds = paginatedLeadsList.map(l => l.id);
    const allSelected = pageIds.every(id => selectedLeads.includes(id));
    if (allSelected) {
      setSelectedLeads(prev => prev.filter(id => !pageIds.includes(id)));
    } else {
      setSelectedLeads(prev => [...new Set([...prev, ...pageIds])]);
    }
  };

  // Toggle single selection
  const handleSelectLead = (id: number) => {
    setSelectedLeads(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Add Lead Submit
  const handleAddLead = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!newLeadName.trim() || !newLeadPhone.trim()) {
      addToast("Please fill in Name and Phone Number", "warning");
      return;
    }

    const { error: err } = await supabase
      .from("leads")
      .insert({
        name: newLeadName,
        email: newLeadEmail || `${newLeadName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
        phone: `${newLeadPhonePrefix} ${newLeadPhone}`,
        course: newLeadCourse,
        source: newLeadSource,
        status: newLeadStatus === "New" || newLeadStatus === "New Leads" || !newLeadStatus ? "New Leads" : newLeadStatus === "In Progress" ? "Follow up" : newLeadStatus,
        counsellor: newLeadAssigned,
        dob: newLeadDob,
        gender: newLeadGender,
        alt_phone: newLeadAltPhone ? `${newLeadAltPhonePrefix} ${newLeadAltPhone}` : "",
        address: newLeadAddress,
        city: newLeadCity,
        state: newLeadState,
        country: newLeadCountry,
        pincode: newLeadPincode,
        batch: newLeadBatch,
        score: newLeadScore,
        hear_about_us: newLeadHearAboutUs,
        preferred_contact_time: newLeadPreferredContactTime,
        next_follow_up_date: newLeadNextFollowUpDate,
        notes: newLeadNotes,
        last_contact: "Just now"
      });

    if (err) {
      addToast(`Error adding lead: ${err.message}`, "warning");
      return;
    }

    addToast("Lead added successfully!");
    setIsAddLeadOpen(false);

    // Reset Form
    setNewLeadName("");
    setNewLeadEmail("");
    setNewLeadPhone("");
    setNewLeadPhonePrefix("+91");
    setNewLeadDob("");
    setNewLeadGender("");
    setNewLeadAltPhonePrefix("+91");
    setNewLeadAltPhone("");
    setNewLeadAddress("");
    setNewLeadCity("");
    setNewLeadState("");
    setNewLeadCountry("");
    setNewLeadPincode("");
    setNewLeadCourse("B.Tech (CSE)");
    setNewLeadBatch("");
    setNewLeadSource("Website");
    setNewLeadStatus("New Leads");
    setNewLeadScore("");
    setNewLeadAssigned("Neha Sharma");
    setNewLeadHearAboutUs("");
    setNewLeadPreferredContactTime("");
    setNewLeadNextFollowUpDate("");
    setNewLeadNotes("");
  };

  // Delete Lead
  const handleDeleteLead = async (id: number, status: string, source: string) => {
    const { error: err } = await supabase
      .from("leads")
      .delete()
      .eq("id", id);
    if (err) {
      addToast(`Error deleting lead: ${err.message}`, "warning");
      return;
    }
    setLeads((prev) => prev.filter((item) => item.id !== id));
    setSelectedLeads(prev => prev.filter(x => x !== id));
    addToast("Lead deleted successfully.", "info");
  };

  const totalPages = Math.ceil(filteredLeadsList.length / pageSize);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push("...");
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        }
      }
      if (currentPage < totalPages - 2) {
        pages.push("...");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  if (isAddLeadOpen) {
    return (
      <div className="h-full flex flex-col gap-3 overflow-hidden font-sans text-slate-700 p-4 lg:p-6 bg-slate-50/50">
        
        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-[100]">
            <div
              key={toast.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[12.5px] animate-slide-in ${
                toast.type === "success"
                  ? "bg-emerald-600 border-emerald-500"
                  : toast.type === "warning"
                  ? "bg-amber-600 border-amber-500"
                  : "bg-blue-600 border-blue-500"
              }`}
            >
              {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
              <span>{toast.message}</span>
              <button 
                onClick={() => setToast(null)} 
                className="ml-2 hover:opacity-85 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* FULL PAGE ADD LEAD WORKSPACE */}
        <div className="flex-grow flex flex-col min-h-0 overflow-hidden bg-slate-50/40">
          
          {/* HEADER ACTION BAR */}
          <div className="flex justify-between items-center px-4 py-3 bg-white border border-slate-200/80 rounded-2xl flex-shrink-0 mb-3 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAddLeadOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                  <span className="hover:text-slate-655 cursor-pointer" onClick={() => setIsAddLeadOpen(false)}>Leads</span>
                  <span>&gt;</span>
                  <span className="text-slate-700">Add New Lead</span>
                </div>
                <h1 className="text-[15px] font-extrabold text-slate-800 mt-0.5 leading-none">Add New Lead</h1>
                <p className="text-[9.5px] text-slate-400 font-bold mt-1 tracking-wide">Create a premium workspace for new lead admission profile.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAddLeadOpen(false)}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold rounded-lg cursor-pointer transition-colors shadow-sm text-[9.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={() => handleAddLead()}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[9.5px]"
              >
                Save Lead
              </button>
            </div>
          </div>

          {/* TWO-COLUMN WORKSPACE LAYOUT */}
          <div className="flex-grow flex min-h-0 overflow-hidden gap-4 text-[10px]">
            
            {/* LEFT SIDE: MULTI-SECTION FORM */}
            <form 
              onSubmit={(e) => handleAddLead(e)}
              className="flex-grow bg-white border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between overflow-hidden shadow-sm min-h-0"
            >
              <div className="space-y-4">
                
                {/* 1. PERSONAL INFORMATION */}
                <div className="space-y-2">
                  <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    <span>1. Personal Information</span>
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="col-span-2 space-y-1">
                      <label className="font-bold text-slate-600">Full Name <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={newLeadName}
                        onChange={(e) => setNewLeadName(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="font-bold text-slate-600">Email Address</label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={newLeadEmail}
                        onChange={(e) => setNewLeadEmail(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div className="col-span-2 space-y-1">
                      <label className="font-bold text-slate-600">Phone Number <span className="text-rose-500">*</span></label>
                      <div className="flex gap-1.5">
                        <select
                          value={newLeadPhonePrefix}
                          onChange={(e) => setNewLeadPhonePrefix(e.target.value)}
                          className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                          <option value="+971">+971</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="98765 43210"
                          value={newLeadPhone}
                          onChange={(e) => setNewLeadPhone(e.target.value)}
                          className="flex-grow bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="font-bold text-slate-600">Alternate Number</label>
                      <div className="flex gap-1.5">
                        <select
                          value={newLeadAltPhonePrefix}
                          onChange={(e) => setNewLeadAltPhonePrefix(e.target.value)}
                          className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                          <option value="+971">+971</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="Alternate number"
                          value={newLeadAltPhone}
                          onChange={(e) => setNewLeadAltPhone(e.target.value)}
                          className="flex-grow bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Date of Birth</label>
                      <input
                        type="date"
                        value={newLeadDob}
                        onChange={(e) => setNewLeadDob(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Gender</label>
                      <select
                        value={newLeadGender}
                        onChange={(e) => setNewLeadGender(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">City</label>
                      <input
                        type="text"
                        placeholder="Enter city"
                        value={newLeadCity}
                        onChange={(e) => setNewLeadCity(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Pincode</label>
                      <input
                        type="text"
                        placeholder="Pincode"
                        value={newLeadPincode}
                        onChange={(e) => setNewLeadPincode(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">State</label>
                      <input
                        type="text"
                        placeholder="State"
                        value={newLeadState}
                        onChange={(e) => setNewLeadState(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">Country</label>
                      <input
                        type="text"
                        placeholder="Country"
                        value={newLeadCountry}
                        onChange={(e) => setNewLeadCountry(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="font-bold text-slate-600">Address</label>
                        <span className="text-[8px] text-slate-400 font-bold">{(newLeadAddress || "").length}/100</span>
                      </div>
                      <input
                        type="text"
                        placeholder="Enter full address"
                        value={newLeadAddress}
                        onChange={(e) => {
                          if (e.target.value.length <= 100) setNewLeadAddress(e.target.value);
                        }}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. LEAD DETAILS & 3. ADDITIONAL INFO SIDE BY SIDE */}
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* LEFT: 2. LEAD DETAILS */}
                  <div className="space-y-2">
                    <h3 className="text-[10.5px] font-extrabold text-blue-750 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" />
                      <span>2. Lead Details</span>
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Course Interested In <span className="text-rose-500">*</span></label>
                        <select
                          value={newLeadCourse}
                          onChange={(e) => setNewLeadCourse(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                          required
                        >
                          <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                          <option value="MBA">MBA</option>
                          <option value="BBA">BBA</option>
                          <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                          <option value="BCA">BCA</option>
                          <option value="B.Com (Hons.)">B.Com (Hons.)</option>
                          <option value="B.Tech (ECE)">B.Tech (ECE)</option>
                          <option value="B.Sc (Biotech)">B.Sc (Biotech)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Batch Interested In</label>
                        <select
                          value={newLeadBatch}
                          onChange={(e) => setNewLeadBatch(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="">Select batch</option>
                          <option value="Morning Batch">Morning Batch</option>
                          <option value="Afternoon Batch">Afternoon Batch</option>
                          <option value="Evening Batch">Evening Batch</option>
                          <option value="Weekend Batch">Weekend Batch</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Source <span className="text-rose-500">*</span></label>
                        <select
                          value={newLeadSource}
                          onChange={(e) => setNewLeadSource(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                          required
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
                        <label className="font-bold text-slate-600">Status <span className="text-rose-500">*</span></label>
                        <select
                          value={newLeadStatus}
                          onChange={(e) => setNewLeadStatus(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                          required
                        >
                          <option value="New Leads">New Leads</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Follow up">Follow up / In Progress</option>
                          <option value="Converted">Converted</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Assigned To <span className="text-rose-500">*</span></label>
                        <select
                          value={newLeadAssigned}
                          onChange={(e) => setNewLeadAssigned(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                          required
                        >
                          <option value="Neha Sharma">Neha Sharma</option>
                          <option value="Rahul Verma">Rahul Verma</option>
                          <option value="Pooja Mehta">Pooja Mehta</option>
                          <option value="Vikram Patel">Vikram Patel</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Lead Score</label>
                        <input
                          type="number"
                          placeholder="e.g. 85"
                          min="0"
                          max="100"
                          value={newLeadScore}
                          onChange={(e) => setNewLeadScore(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: 3. ADDITIONAL INFORMATION */}
                  <div className="space-y-2">
                    <h3 className="text-[10.5px] font-extrabold text-blue-755 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>3. Additional Information</span>
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">How did you hear about us</label>
                        <select
                          value={newLeadHearAboutUs}
                          onChange={(e) => setNewLeadHearAboutUs(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="">Select option</option>
                          <option value="Social Media">Social Media</option>
                          <option value="Friend / Family">Friend / Family</option>
                          <option value="Newspaper Ad">Newspaper Ad</option>
                          <option value="Billboard">Billboard</option>
                          <option value="Search Engine">Search Engine</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Preferred Contact Time</label>
                        <select
                          value={newLeadPreferredContactTime}
                          onChange={(e) => setNewLeadPreferredContactTime(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          <option value="">Select time slot</option>
                          <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                          <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                          <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Next Follow Up Date</label>
                        <input
                          type="date"
                          value={newLeadNextFollowUpDate}
                          onChange={(e) => setNewLeadNextFollowUpDate(e.target.value)}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="font-bold text-slate-600">Notes / Remarks</label>
                          <span className="text-[8px] text-slate-400 font-bold">{(newLeadNotes || "").length}/200</span>
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Enter notes..."
                          value={newLeadNotes}
                          onChange={(e) => {
                            if (e.target.value.length <= 200) setNewLeadNotes(e.target.value);
                          }}
                          className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        />
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* REQUIRED HELPER BOTTOM */}
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold pt-3 border-t border-slate-100 text-[9px] mt-2 flex-shrink-0">
                <AlertCircle className="w-3.5 h-3.5 text-slate-350" />
                <span>Fields marked with <span className="text-rose-500">*</span> are required.</span>
              </div>
            </form>

            {/* RIGHT SIDEBAR: LIVE PREVIEW & HELPERS */}
            <div className="w-[260px] flex flex-col gap-3 min-h-0 overflow-hidden flex-shrink-0">
              
              {/* LIVE PREVIEW CARD */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex-shrink-0 hover:scale-[1.01] hover:shadow-md transition-all duration-300">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2.5 border-b border-slate-100 pb-1.5">
                  Lead Profile Preview
                </span>
                
                <div className="flex items-center gap-2.5 mb-3 bg-blue-50/50 border border-blue-100/50 p-2.5 rounded-xl">
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-extrabold text-[14px] flex items-center justify-center flex-shrink-0 shadow-sm">
                    {newLeadName ? newLeadName[0].toUpperCase() : "L"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold text-slate-800 block truncate leading-tight">
                      {newLeadName || "Student Name"}
                    </span>
                    <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-none">
                      {newLeadEmail || "student@gmail.com"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-[9px] border-b border-slate-100 pb-2.5">
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Phone</span>
                    <span className="text-slate-800 font-semibold">
                      {newLeadPhone ? `${newLeadPhonePrefix} ${newLeadPhone}` : "+91 98765 43210"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Course</span>
                    <span className="text-slate-800 font-semibold truncate max-w-[130px]">
                      {newLeadCourse || "B.Tech (CSE)"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Lead Source</span>
                    <span className="text-slate-800 font-semibold">
                      {newLeadSource || "Website"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Status</span>
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold border ${
                      newLeadStatus === "New" 
                        ? "bg-blue-50 text-blue-700 border-blue-100"
                        : newLeadStatus === "Contacted"
                        ? "bg-sky-50 text-sky-700 border-sky-100"
                        : newLeadStatus === "In Progress"
                        ? "bg-amber-50 text-amber-700 border-amber-100"
                        : "bg-rose-50 text-rose-700 border-rose-100"
                    }`}>
                      {newLeadStatus}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Assigned To</span>
                    <span className="text-slate-800 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      {newLeadAssigned || "Neha Sharma"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Follow Up</span>
                    <span className="text-slate-800 font-semibold">
                      {newLeadNextFollowUpDate || "Not Scheduled"}
                    </span>
                  </div>
                </div>

                <div className="pt-2 text-[8px] text-slate-400 font-semibold flex items-center justify-between">
                  <span>Score: <span className="text-slate-700 font-bold">{newLeadScore || "N/A"}</span></span>
                  <span>Batch: <span className="text-slate-700 font-bold truncate max-w-[80px] inline-block align-bottom">{newLeadBatch || "Not Selected"}</span></span>
                </div>
              </div>

              {/* QUICK TIPS CHECKLIST */}
              <div className="bg-white border border-slate-200/60 rounded-2xl p-3 shadow-sm flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2 border-b border-slate-100 pb-1.5">
                  Quick Tips
                </span>
                <ul className="space-y-2 text-[9px] font-medium text-slate-500">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>Verify primary contact details to ensure direct counsellor reach.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>Set a next follow-up date to automate calendar callbacks.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>Map the correct marketing source for conversion reports.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>Assign to an active staff to trigger email notifications.</span>
                  </li>
                </ul>
              </div>

              {/* NEED HELP */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-3 shadow-sm flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="font-extrabold text-blue-800 text-[10.5px] flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    <span>Need Help?</span>
                  </span>
                  <p className="text-[9px] text-blue-650 leading-relaxed font-medium">
                    Refer to our documentation on admission workflow rules, lead statuses, or contact our support team.
                  </p>
                </div>
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); addToast("Opening documentation center...", "info"); }}
                  className="inline-flex items-center gap-1 text-[9px] font-bold text-blue-700 hover:text-blue-800 transition-colors mt-2"
                >
                  <span>Admission Guide</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

            </div>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-3 overflow-y-auto font-sans text-slate-700 p-4 lg:p-6 bg-slate-50/50">
      
      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100]">
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[12.5px] animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-amber-600 border-amber-500"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
            <button 
              onClick={() => setToast(null)} 
              className="ml-2 hover:opacity-85 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Title, description and quick actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 flex-shrink-0">
          <div>
            <h1 className="text-[20px] font-extrabold text-slate-800 leading-none">Leads</h1>
            <p className="text-[10.5px] text-slate-400 font-bold mt-1 tracking-wide">Manage and track all your leads in one place.</p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button 
              onClick={() => setIsImportOpen(true)}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-655 text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 cursor-pointer flex-1 sm:flex-none transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Leads</span>
            </button>
            <button 
              onClick={handleExportLeads}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-655 text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 cursor-pointer flex-1 sm:flex-none transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-450" />
              <span>Export Leads</span>
            </button>
            {/* <button 
              onClick={() => addToast("Advanced filters toggle", "info")}
              className="flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-655 text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 cursor-pointer flex-1 sm:flex-none transition-colors"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button> */}
            <button 
              onClick={() => setIsAddLeadOpen(true)}
              className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm cursor-pointer flex-1 sm:flex-none transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Lead</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Cards (aligned with Dashboard style but Leads specific stats) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0">
          {/* Card 1: Total Leads */}
          <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.2)]">
            <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block leading-none">Total Leads</span>
              <span className="text-[14px] font-semibold text-slate-800 block mt-1 leading-none font-sans">{stats.total.toLocaleString()}</span>
              <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-none">All time</span>
            </div>
          </div>

          {/* Card 2: New Leads */}
          <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm transition-all duration-300 ease-out hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.2)]">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block leading-none">New Leads</span>
              <span className="text-[14px] font-semibold text-slate-800 block mt-1 leading-none font-sans">{stats.newLeads.toLocaleString()}</span>
              <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-none">This Month</span>
            </div>
          </div>

          {/* Card 3: Contacted */}
          <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm transition-all duration-300 ease-out hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.2)]">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block leading-none">Contacted</span>
              <span className="text-[14px] font-semibold text-slate-800 block mt-1 leading-none font-sans">{stats.contacted.toLocaleString()}</span>
              <span className="text-[8.5px] text-emerald-600 font-bold block mt-0.5 leading-none">
                {stats.total > 0 ? ((stats.contacted / stats.total) * 100).toFixed(1) : 0}% <span className="text-slate-400 font-normal">of total</span>
              </span>
            </div>
          </div>

          {/* Card 4: In Progress */}
          <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.25)]">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block leading-none">In Progress</span>
              <span className="text-[14px] font-semibold text-slate-800 block mt-1 leading-none font-sans">{stats.inProgress.toLocaleString()}</span>
              <span className="text-[8.5px] text-emerald-600 font-bold block mt-0.5 leading-none">
                {stats.total > 0 ? ((stats.inProgress / stats.total) * 100).toFixed(1) : 0}% <span className="text-slate-400 font-normal">of total</span>
              </span>
            </div>
          </div>

          {/* Card 5: Converted */}
          <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-2.5 shadow-sm transition-all duration-300 ease-out hover:border-rose-400 hover:shadow-[0_0_12px_rgba(244,63,94,0.2)]">
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block leading-none">Converted</span>
              <span className="text-[14px] font-semibold text-slate-800 block mt-1 leading-none font-sans">{stats.converted.toLocaleString()}</span>
              <span className="text-[8.5px] text-emerald-600 font-bold block mt-0.5 leading-none">
                {stats.total > 0 ? ((stats.converted / stats.total) * 100).toFixed(1) : 0}% <span className="text-slate-400 font-normal">of total</span>
              </span>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Two-column split layout below KPI cards */}
        <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 overflow-hidden">
          
          {/* LEFT SECTION: Leads list and filters */}
          <div className="flex-1 flex flex-col min-w-0 h-full justify-between space-y-3 overflow-hidden">

            {/* Filter Toolbar (Search + drop-down filters) */}
            {/* <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-100 p-2 rounded-xl shadow-sm flex-shrink-0"> */}
          
         
          {/* Status Dropdown */}
          {/* <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-655 px-2.5 py-1 focus:outline-none cursor-pointer hover:bg-slate-50"
          >
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="In Progress">In Progress</option>
            <option value="Converted">Converted</option>
          </select> */}

          {/* Source Dropdown */}
          {/* <select
            value={sourceFilter}
            onChange={(e) => { setSourceFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-655 px-2.5 py-1 focus:outline-none cursor-pointer hover:bg-slate-50"
          >
            <option value="All">All Sources</option>
            <option value="Website">Website</option>
            <option value="Facebook">Facebook</option>
            <option value="Instagram">Instagram</option>
            <option value="Walk-in">Walk-in</option>
            <option value="Google Ads">Google Ads</option>
            <option value="Referral">Referral</option>
          </select> */}

          {/* Course Dropdown */}
          {/* <select
            value={courseFilter}
            onChange={(e) => { setCourseFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-655 px-2.5 py-1 focus:outline-none cursor-pointer hover:bg-slate-50"
          >
            <option value="All">All Courses</option>
            <option value="B.Tech (CSE)">B.Tech (CSE)</option>
            <option value="MBA">MBA</option>
            <option value="BBA">BBA</option>
            <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
            <option value="BCA">BCA</option>
            <option value="B.Com (Hons.)">B.Com (Hons.)</option>
            <option value="B.Tech (ECE)">B.Tech (ECE)</option>
            <option value="B.Sc (Biotech)">B.Sc (Biotech)</option>
          </select> */}

          {/* Branch Dropdown */}
          {/* <select
            value={branchFilter}
            onChange={(e) => { setBranchFilter(e.target.value); addToast(`Branch filter: ${e.target.value}`, "info"); }}
            className="bg-white border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-655 px-2.5 py-1 focus:outline-none cursor-pointer hover:bg-slate-50"
          >
            <option value="All">All Branches</option>
            <option value="Main">Main Campus</option>
            <option value="City">City Campus</option>
            <option value="North">North Wing</option>
          </select> */}

          {/* Date Picker Button */}
          {/* <div className="relative">
            <button 
              onClick={() => addToast("Select Date Range Triggered", "info")}
              className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg text-[10.5px] font-semibold text-slate-655 px-2.5 py-1 hover:bg-slate-50 cursor-pointer animate-none"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Select Date Range</span>
            </button>
          </div> */}
        {/* </div> */}

        {/* Database Table Container */}
        <div className="flex-1 min-h-0 bg-white border border-slate-100 rounded-xl shadow-sm flex flex-col overflow-y-auto transition-all duration-300 ease-out hover:border-violet-400/80 hover:shadow-[0_0_12px_rgba(109,40,217,0.12)]">
          <div className="flex-grow overflow-y-auto min-h-0">

            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-extrabold text-[9px] uppercase tracking-wider sticky top-0 z-10">
                  <th className="py-1 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={paginatedLeadsList.length > 0 && paginatedLeadsList.every(l => selectedLeads.includes(l.id))}
                      onChange={handleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-1 px-2 w-[22%]">Lead Details</th>
                  <th className="py-1 px-2 w-[14%]">Contact</th>
                  <th className="py-1 px-2 w-[16%]">Course Interested</th>
                  <th className="py-1 px-2 w-[11%]">Source</th>
                  <th className="py-1 px-2 w-[10%]">Status</th>
                  <th className="py-1 px-2 w-[11%]">Assigned To</th>
                  <th className="py-1 px-2 w-[17%]">Created On</th>
                  <th className="py-1 px-2 text-right w-[10%] pr-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedLeadsList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-bold">
                      <div className="flex flex-col items-center gap-1">
                        <AlertCircle className="w-6 h-6 text-slate-300" />
                        <span>No records match selected filters.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedLeadsList.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/40 h-11.5 border-b border-slate-50 last:border-0 text-slate-600 font-semibold transition-colors">
                      <td className="py-[4.5px] px-3">
                        <input
                          type="checkbox"
                          checked={selectedLeads.includes(lead.id)}
                          onChange={() => handleSelectLead(lead.id)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-[4.5px] px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* Colored Initial Avatar */}
                          <div className={`w-5.5 h-5.5 rounded-full border ${getAvatarStyle(lead.name)} flex items-center justify-center text-[9px] font-extrabold flex-shrink-0 shadow-sm`}>
                            {lead.avatar}
                          </div>
                          <div className="truncate leading-tight">
                            <span className="font-bold text-slate-800 block text-[11.5px] truncate"><a className="cursor-pointer" onMouseDown={(e) => e.stopPropagation()} onClick={(e) => {e.stopPropagation();handleshowcard(lead.id);}}>{lead.name}</a></span>
                            <span className="text-[9.5px] text-slate-400 font-semibold block mt-0.5 truncate">{lead.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <div className="flex items-center gap-1 text-slate-500 font-semibold truncate">
                          <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span>{lead.phone}</span>
                        </div>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <span className="text-slate-655 font-bold truncate max-w-[130px] block">{lead.course}</span>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <span className="text-slate-500 font-semibold">{lead.source}</span>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                          lead.status === "New" ? "bg-blue-50 text-blue-600 border-blue-100" :
                          lead.status === "Contacted" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                          lead.status === "In Progress" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className={`w-5 h-5 rounded-full border ${getStaffAvatarBg(lead.assigned)} flex items-center justify-center text-[8px] font-extrabold flex-shrink-0`}>
                            {lead.staffAvatar}
                          </div>
                          <span className="text-slate-655 font-bold truncate text-[10.5px]">{lead.assigned}</span>
                        </div>
                      </td>
                      <td className="py-[4.5px] px-2">
                        <span className="text-slate-400 font-bold text-[10px]">{lead.created}</span>
                      </td>
                      <td className="py-[4.5px] px-2 text-right pr-3 relative" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end">
                          <button 
                            onClick={() => setActiveDropdownId(activeDropdownId === lead.id ? null : lead.id)}
                            className="p-1 border border-slate-200/80 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-sm bg-white"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>

                          {activeDropdownId === lead.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                              <div className="absolute right-3 top-7 bg-white border border-slate-100 rounded-xl shadow-lg p-1.5 z-20 w-44 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                <button 
                                  onClick={() => {
                                    handleConvertToStudent(lead);
                                    setActiveDropdownId(null);
                                  }}
                                  disabled={lead.status === "Converted"}
                                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg font-semibold text-[9.5px] transition-colors ${
                                    lead.status === "Converted"
                                      ? "text-emerald-600 bg-emerald-50/60 cursor-default"
                                      : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 cursor-pointer"
                                  }`}
                                >
                                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  {lead.status === "Converted" ? "Converted Student" : "Convert to Student"}
                                </button>

                                <button 
                                  onClick={() => {
                                    handleshowcard(lead.id);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" /> View Details
                                </button>
                                <button 
                                  onClick={() => {
                                    handleEditLead(lead.id);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-slate-400" /> Edit Lead
                                </button>
                                <button 
                                  onClick={() => {
                                    handleDeleteLead(lead.id, lead.status, lead.source);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-450" /> Delete
                                </button>
                                <button 
                                  onClick={() => {
                                    addToast(`Downloading PDF report for Lead ${lead.id}`, "success");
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

          {/* Table Footer: Results count & pagination controls */}
          <div className="h-10 border-t border-slate-100 px-3 py-1 flex items-center justify-between flex-shrink-0 text-slate-400 font-bold text-[10px] bg-slate-50/30">
            <span>
              Showing {filteredLeadsList.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredLeadsList.length)} of {filteredLeadsList.length.toLocaleString()} leads
            </span>
            <div className="flex items-center gap-4">
              {/* Pagination indicators */}
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => { if(currentPage > 1) { setCurrentPage(prev => prev - 1); addToast("Previous Page", "info"); } }}
                  className="p-1 border border-slate-200 rounded hover:bg-white text-slate-655 hover:text-violet-600 cursor-pointer disabled:opacity-50"
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {getPageNumbers().map((p, idx) => {
                  if (p === "...") {
                    return <span key={idx} className="px-1 text-[10px]">...</span>;
                  }
                  const isSelected = p === currentPage;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentPage(p as number);
                        addToast(`Page ${p} loaded`, "info");
                      }}
                      className={`w-5.5 h-5.5 rounded border text-[10px] font-extrabold flex items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? "border-blue-600 bg-blue-600 text-white font-extrabold shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300 text-slate-655"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button 
                  onClick={() => { if(currentPage < totalPages) { setCurrentPage(prev => prev + 1); addToast("Next Page", "info"); } }}
                  className="p-1 border border-slate-200 rounded hover:bg-white text-slate-655 hover:text-violet-600 cursor-pointer disabled:opacity-50"
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Rows per page select */}
              <div className="flex items-center gap-1">
                <select 
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); addToast(`Show ${e.target.value} per page`, "info"); }}
                  className="bg-white border rounded px-1 py-0.5 text-[10px] font-bold text-slate-655 focus:outline-none cursor-pointer"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Leads distribution & quick actions */}
      <div className="w-full lg:w-[290px] flex-shrink-0 flex flex-col space-y-3 h-full pr-1 pb-1">
        
        {/* Card 1: Leads by Status (Doughnut Chart) */}
        <div className="flex-1 min-h-0 bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex flex-col justify-between transition-all duration-300 ease-out hover:border-violet-400/80 hover:shadow-[0_0_12px_rgba(109,40,217,0.12)]">
          <h3 className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider mb-2 flex-shrink-0">Leads by Status</h3>
          <div className="flex-1 flex items-center justify-between gap-3 min-h-0">
            {/* Pie Chart */}
            <div className="relative w-[130px] h-[130px] flex-shrink-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={doughnutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={52}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {doughnutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-[100px] h-[100px] rounded-full border-4 border-slate-100/50 animate-pulse m-auto" />
              )}
              {/* Perfectly Centered Content Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[16px] font-extrabold text-slate-800 leading-none">{stats.total.toLocaleString()}</span>
                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider leading-none mt-0.5 font-sans">Total</span>
              </div>
            </div>

            {/* Color Legend */}
            <div className="flex-1 flex flex-col justify-center space-y-1.5 text-[9.5px] font-bold text-slate-500 min-w-0 pr-1">
              {doughnutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 truncate max-w-[85px]">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-700 font-extrabold ml-1 leading-none text-right">
                    {item.value} ({stats.total > 0 ? ((item.value / stats.total) * 100).toFixed(0) : 0}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Leads by Source */}
        <div className="flex-1 min-h-0 bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex flex-col justify-between transition-all duration-300 ease-out hover:border-violet-400/80 hover:shadow-[0_0_12px_rgba(109,40,217,0.12)]">
          <h3 className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider mb-2 flex-shrink-0">Leads by Source</h3>
          <div className="flex-1 flex flex-col justify-between text-[9.5px] font-bold text-slate-500 py-1">
            {computedSourceStats.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between w-full border-b border-slate-55 pb-1 last:border-0 last:pb-0">
                <div className="flex items-center gap-1.5 truncate">
                  {/* Icon or indicator based on source */}
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    index === 0 ? "bg-blue-600" :
                    index === 1 ? "bg-sky-500" :
                    index === 2 ? "bg-pink-500" :
                    index === 3 ? "bg-amber-500" :
                    index === 4 ? "bg-red-500" : "bg-purple-500"
                  }`}></span>
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="text-slate-700 font-extrabold ml-1 leading-none">
                  {item.value} <span className="text-slate-400 font-medium font-sans">({item.percent})</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Quick Actions Box (exactly replicates the 6 grid actions from screenshot) */}
        <div className="flex-1 min-h-0 bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex flex-col justify-between transition-all duration-300 ease-out hover:border-violet-400/80 hover:shadow-[0_0_12px_rgba(109,40,217,0.12)]">
          <h3 className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider mb-2 flex-shrink-0">Quick Actions</h3>
          <div className="flex-1 grid grid-cols-3 gap-2 mt-1 min-h-0">
            
            {/* Action 1: Add Lead */}
            <button 
              onClick={() => setIsAddLeadOpen(true)}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <UserPlus className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Add Lead</span>
            </button>

            {/* Action 2: Import Leads */}
            <button 
              onClick={() => setIsImportOpen(true)}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <Upload className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Import Leads</span>
            </button>

            {/* Action 3: Lead Report */}
            <button 
              onClick={handleExportLeads}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <Download className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Export Leads</span>
            </button>

            {/* Action 4: Follow Ups */}
            <button 
              onClick={() => addToast("Scheduling follow-up checks...", "success")}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <Clock className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Follow Ups</span>
            </button>

            {/* Action 5: Lead Sources */}
            <button 
              onClick={() => addToast("Lead Sources manager opened", "info")}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <Users className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Lead Sources</span>
            </button>

            {/* Action 6: Lead Pipeline */}
            <button 
              onClick={() => addToast("Pipeline views refreshed", "success")}
              className="flex flex-col items-center justify-center py-1.5 px-2 border border-slate-100 bg-slate-50/30 hover:bg-slate-50 rounded-lg text-center cursor-pointer transition-colors w-full h-full group"
            >
              <GitBranch className="w-4 h-4 text-violet-600 group-hover:scale-105 transition-transform" />
              <span className="text-[8px] font-extrabold text-slate-500 block mt-1 leading-tight">Lead Pipeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: Two-column split layout below KPI cards closing */}
      </div>
      {/* showcard popup modal */}
      {showCard && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Background overlay */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setShowCard(false)}
          />
          
          {/* Modal Content container */}
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-slate-100">
              <span className="font-extrabold text-[13px] text-slate-800">Lead Details</span>
              <button 
                onClick={() => setShowCard(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3">
              {/* Profile summary */}
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className={`w-10 h-10 rounded-full border ${getAvatarStyle(selectedpopupLeads?.name || "")} flex items-center justify-center text-[12px] font-bold shadow-sm`}>
                  {selectedpopupLeads?.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-[13px] font-bold text-slate-800 leading-tight">{selectedpopupLeads?.name}</h3>
                  <span className="text-[9.5px] font-bold text-slate-400 block mt-0.5 uppercase tracking-wider">Prospective Student</span>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lead Status</span>
                <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                  selectedpopupLeads?.status === "New" ? "bg-blue-50 text-blue-600 border-blue-100" :
                  selectedpopupLeads?.status === "Contacted" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                  selectedpopupLeads?.status === "In Progress" ? "bg-amber-50 text-amber-700 border-amber-100" :
                  "bg-rose-50 text-rose-700 border-rose-100"
                }`}>
                  {selectedpopupLeads?.status}
                </span>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 col-span-2 sm:col-span-1">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Email</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700 truncate">{selectedpopupLeads?.email}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 col-span-2 sm:col-span-1">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Phone</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700">{selectedpopupLeads?.phone}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Course</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700 truncate">{selectedpopupLeads?.course}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Source</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700">{selectedpopupLeads?.source}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 col-span-2">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Assigned To</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700">{selectedpopupLeads?.assigned}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 col-span-2">
                  <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">Created On</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700">{selectedpopupLeads?.created}</p>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCard(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-655 rounded-lg text-[11px] font-bold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToast(`Contacting ${selectedpopupLeads?.name}...`, "success");
                    setShowCard(false);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-sm cursor-pointer transition-colors"
                >
                  Contact Lead
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* editcard popup modal */}
      {editcard && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Background overlay */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => seteditcard(false)}
          />
          
          {/* Modal Content container */}
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-slate-100">
              <span className="font-extrabold text-[13px] text-slate-800">Edit Lead</span>
              <button 
                type="button"
                onClick={() => seteditcard(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEditLead} className="p-4 space-y-3">
              {/* Profile summary */}
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className={`w-10 h-10 rounded-full border ${getAvatarStyle(editLeadName)} flex items-center justify-center text-[12px] font-bold shadow-sm`}>
                  {editLeadName ? editLeadName.charAt(0) : "A"}
                </div>
                <div>
                  <h3 className="text-[13px] font-bold text-slate-800 leading-tight">Edit Lead Info</h3>
                  <span className="text-[9.5px] font-bold text-slate-400 block mt-0.5 uppercase tracking-wider">Prospective Student</span>
                </div>
              </div>

              {/* Student Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={editLeadName}
                  onChange={(e) => setEditLeadName(e.target.value)}
                  className="w-full border border-slate-200 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>

              {/* Email & Phone grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email address</label>
                  <input
                    type="email"
                    value={editLeadEmail}
                    onChange={(e) => setEditLeadEmail(e.target.value)}
                    className="w-full border border-slate-200 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={editLeadPhone}
                    onChange={(e) => setEditLeadPhone(e.target.value)}
                    className="w-full border border-slate-200 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Course & Source grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course</label>
                  <select
                    value={editLeadCourse}
                    onChange={(e) => setEditLeadCourse(e.target.value)}
                    className="w-full border border-slate-200 px-2 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 focus:outline-none bg-white cursor-pointer"
                  >
                    <option>B.Tech (CSE)</option>
                    <option>MBA</option>
                    <option>BBA</option>
                    <option>B.Sc (Data Science)</option>
                    <option>BCA</option>
                    <option>B.Com (Hons.)</option>
                    <option>B.Tech (ECE)</option>
                    <option>B.Sc (Biotech)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Lead Source</label>
                  <select
                    value={editLeadSource}
                    onChange={(e) => setEditLeadSource(e.target.value)}
                    className="w-full border border-slate-200 px-2 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 focus:outline-none bg-white cursor-pointer"
                  >
                    <option>Website</option>
                    <option>Facebook</option>
                    <option>Instagram</option>
                    <option>Walk-in</option>
                    <option>Google Ads</option>
                    <option>Referral</option>
                  </select>
                </div>
              </div>

              {/* Status & Assigned grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</label>
                  <select
                    value={editLeadStatus}
                    onChange={(e) => setEditLeadStatus(e.target.value)}
                    className="w-full border border-slate-200 px-2 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="New Leads">New Leads</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Follow up">Follow up / In Progress</option>
                    <option value="Converted">Converted</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assign To Staff</label>
                  <select
                    value={editLeadAssigned}
                    onChange={(e) => setEditLeadAssigned(e.target.value)}
                    className="w-full border border-slate-200 px-2 py-1.5 rounded-lg text-[11.5px] font-semibold text-slate-800 focus:outline-none bg-white cursor-pointer"
                  >
                    <option>Neha Sharma</option>
                    <option>Rahul Verma</option>
                    <option>Pooja Mehta</option>
                    <option>Vikram Patel</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => seteditcard(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-655 rounded-lg text-[11px] font-bold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-sm cursor-pointer transition-colors"
                >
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
        title="Import Leads CSV"
        fields={leadFields}
        onImport={handleImportLeads}
      />

    </div>
  );
}

export default function LeadsPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Leads Workspace...</div>}>
      <LeadsContent />
    </React.Suspense>
  );
}
