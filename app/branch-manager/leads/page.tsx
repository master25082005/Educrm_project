/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Search,
  Plus,
  Phone,
  Eye,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  SlidersHorizontal,
  Calendar,
  Pencil,
  Trash2,
  Info,
  Globe,
  UploadCloud,
  FileText,
  PhoneCall,
  GitFork,
  Users,
  UserCheck,
  Hourglass,
  ShieldCheck,
  Upload,
  X,
  Mail,
  User,
  Check,
  ArrowUpDown,
  Lightbulb,
  ExternalLink,
  Save,
  ArrowLeft
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Lead {
  id: string;
  name: string;
  email: string;
  avatar: string;
  avatarBg: string;
  phone: string;
  course: string;
  source: string;
  status: "New" | "Contacted" | "In Progress" | "Converted";
  assignedTo: {
    name: string;
    avatar: string;
  };
  createdOn: string;
}

const getStatusBadgeStyle = (status: Lead["status"]) => {
  switch (status) {
    case "New":
      return "bg-blue-50 text-blue-600 border-blue-100";
    case "Contacted":
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    case "In Progress":
      return "bg-amber-50 text-amber-600 border-amber-100";
    case "Converted":
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    default:
      return "bg-slate-50 text-slate-600 border-slate-100";
  }
};

const COURSES = [
  "B.Tech (CSE)", "MBA", "BBA", "B.Sc (Data Science)", "BCA", "B.Com (Hons.)", "B.Tech (ECE)", "B.Sc (Biotech)", "UI/UX Design"
];

const SOURCES = [
  "Website", "Facebook", "Instagram", "Walk-in", "Google Ads", "Referral"
];

const STATUSES: Lead["status"][] = ["New", "Contacted", "In Progress", "Converted"];

function LeadsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  // Navigation / View mode handling
  const viewModeParam = searchParams?.get("view") || "list";
  const [localViewMode, setLocalViewMode] = useState<"list" | "add">("list");
  const viewMode = (viewModeParam === "add" || localViewMode === "add") ? "add" : "list";

  const setViewMode = (mode: "list" | "add") => {
    setLocalViewMode(mode);
    const params = new URLSearchParams(window.location.search);
    if (mode === "add") {
      params.set("view", "add");
    } else {
      params.delete("view");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  // Dropdowns and Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [courseFilter, setSourceCourseFilter] = useState("All");

  // Pagination and Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<keyof Lead | "">("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Modal and Dialog States
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [leadToView, setLeadToView] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [leadToEdit, setLeadToEdit] = useState<Lead | null>(null);

  // Form inputs state
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formCourse, setFormCourse] = useState("B.Tech (CSE)");
  const [formSource, setFormSource] = useState("Website");
  const [formStatus, setFormStatus] = useState<Lead["status"]>("New");
  const [formAssignedTo, setFormAssignedTo] = useState("Unassigned");

  // Notification Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Fetch leads from Supabase
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
      if (error) {
        console.warn("Supabase error fetching leads:", error);
      }
      if (data) {
        const formatted: Lead[] = data.map((item: any) => ({
          id: item.id || String(item.lead_id),
          name: item.name || item.full_name || "",
          email: item.email || "",
          avatar: (item.name || "L").charAt(0).toUpperCase(),
          avatarBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
          phone: item.phone || "",
          course: item.course || "General",
          source: item.source || "Website",
          status: item.status || "New",
          assignedTo: {
            name: item.assigned_to || item.counsellor || "Unassigned",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
          },
          createdOn: item.created_at ? new Date(item.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : new Date().toLocaleDateString()
        }));
        setLeads(formatted);
      }
    } catch (err) {
      console.warn("Error fetching leads:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();

    const channel = supabase
      .channel("leads-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => {
        fetchLeads();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const resetForm = () => {
    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormCourse("B.Tech (CSE)");
    setFormSource("Website");
    setFormStatus("New");
    setFormAssignedTo("Unassigned");
    setLeadToEdit(null);
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Filter Logic
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery);

    const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
    const matchesSource = sourceFilter === "All" || lead.source === sourceFilter;
    const matchesCourse = courseFilter === "All" || lead.course === courseFilter;
    
    return matchesSearch && matchesStatus && matchesSource && matchesCourse;
  });

  // Sort Logic
  const sortedLeads = [...filteredLeads].sort((a, b) => {
    if (!sortField) return 0;
    
    if (sortField === "assignedTo") {
      const aVal = a.assignedTo.name;
      const bVal = b.assignedTo.name;
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    }

    const aVal = a[sortField] as string;
    const bVal = b[sortField] as string;

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  // Pagination details
  const rowsPerPage = 10;
  const totalPages = Math.ceil(sortedLeads.length / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedLeads = sortedLeads.slice(startIndex, startIndex + rowsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formPhone) {
      triggerToast("Please fill in required lead fields.");
      return;
    }

    const leadPayload = {
      name: formName,
      email: formEmail,
      phone: formPhone,
      course: formCourse,
      source: formSource,
      status: formStatus,
      assigned_to: formAssignedTo
    };

    if (leadToEdit) {
      try {
        await supabase.from("leads").update(leadPayload).eq("id", leadToEdit.id);
      } catch (err) {
        console.warn("Supabase lead update notice:", err);
      }
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadToEdit.id
            ? { ...l, name: formName, email: formEmail, phone: formPhone, course: formCourse, source: formSource, status: formStatus }
            : l
        )
      );
      triggerToast("Lead updated successfully!");
    } else {
      const newId = `lead-${Date.now()}`;
      try {
        await supabase.from("leads").insert([{ id: newId, ...leadPayload }]);
      } catch (err) {
        console.warn("Supabase lead insert notice:", err);
      }
      const newLead: Lead = {
        id: newId,
        name: formName,
        email: formEmail,
        avatar: formName.charAt(0).toUpperCase(),
        avatarBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
        phone: formPhone,
        course: formCourse,
        source: formSource,
        status: formStatus,
        assignedTo: { name: formAssignedTo, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
        createdOn: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      };
      setLeads((prev) => [newLead, ...prev]);
      triggerToast("Lead added successfully!");
    }

    setViewMode("list");
    resetForm();
  };

  const handleDeleteConfirm = async () => {
    if (leadToDelete) {
      try {
        await supabase.from("leads").delete().eq("id", leadToDelete.id);
      } catch (err) {
        console.warn("Supabase delete notice:", err);
      }
      setLeads((prev) => prev.filter((l) => l.id !== leadToDelete.id));
      setSelectedLeads((prev) => prev.filter((id) => id !== leadToDelete.id));
      triggerToast(`Deleted lead: ${leadToDelete.name}`);
      setIsDeleteConfirmOpen(false);
      setLeadToDelete(null);
    }
  };

  const openEditModal = (lead: Lead) => {
    setLeadToEdit(lead);
    setFormName(lead.name);
    setFormEmail(lead.email);
    setFormPhone(lead.phone);
    setFormCourse(lead.course);
    setFormSource(lead.source);
    setFormStatus(lead.status);
    setFormAssignedTo(lead.assignedTo.name);
    setViewMode("add");
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 p-6 select-none font-sans overflow-y-auto">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Leads Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage, filter, and track all incoming student leads with Supabase realtime updates.</p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {viewMode === "list" ? (
            <button
              onClick={() => {
                resetForm();
                setViewMode("add");
              }}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Lead</span>
            </button>
          ) : (
            <button
              onClick={() => setViewMode("list")}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Leads</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === "list" ? (
        <div className="mt-6 flex-1 flex flex-col space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search leads by name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="All">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="All">All Sources</option>
                {SOURCES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden flex-1">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400 font-semibold">
                Loading leads from Supabase...
              </div>
            ) : paginatedLeads.length === 0 ? (
              <div className="p-16 text-center">
                <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-700">No Leads Found</h3>
                <p className="text-xs text-slate-400 mt-1">There are no leads currently stored in Supabase.</p>
                <button
                  onClick={() => { resetForm(); setViewMode("add"); }}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#5c24ff] text-white text-xs font-semibold rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create First Lead</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
                    <th className="py-3 px-4">Lead Name</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">Assigned To</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{lead.name}</div>
                        <div className="text-[11px] text-slate-400 font-medium">{lead.email}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">{lead.phone}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{lead.course}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{lead.source}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block text-[9.5px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeStyle(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{lead.assignedTo.name}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2 text-slate-400">
                          <button
                            onClick={() => openEditModal(lead)}
                            className="hover:text-indigo-600 p-1 rounded hover:bg-slate-100 transition-colors"
                            title="Edit Lead"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setLeadToDelete(lead);
                              setIsDeleteConfirmOpen(true);
                            }}
                            className="hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
                            title="Delete Lead"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        /* Add / Edit Lead Form */
        <div className="mt-6 bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs max-w-2xl">
          <h2 className="text-base font-bold text-slate-800 mb-4">{leadToEdit ? "Edit Lead" : "Create New Lead"}</h2>
          <form onSubmit={handleSaveLead} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="aarav@gmail.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
                <select
                  value={formCourse}
                  onChange={(e) => setFormCourse(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none"
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Source</label>
                <select
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as Lead["status"])}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 outline-none"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-xs font-semibold rounded-lg shadow-xs"
              >
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && leadToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Delete Lead?</h3>
            <p className="text-xs text-slate-500 mt-2">
              Are you sure you want to delete <span className="font-semibold text-slate-800">{leadToDelete.name}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-400 font-semibold">Loading Leads...</div>}>
      <LeadsPageContent />
    </Suspense>
  );
}
