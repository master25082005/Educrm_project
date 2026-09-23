"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  MoreVertical,
  X,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  MapPin,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
  Trash2
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";
import EduSelect, { EduSelectOption } from "@/components/ui/EduSelect";

const DEFAULT_DEPARTMENT_OPTIONS: EduSelectOption[] = [
  { value: "Training", label: "Training" },
  { value: "Computer Science", label: "Computer Science" },
  { value: "Information Technology", label: "Information Technology" },
  { value: "Academic Operations", label: "Academic Operations" },
  { value: "Admissions", label: "Admissions" },
  { value: "Administration", label: "Administration" },
  { value: "Finance", label: "Finance" },
  { value: "Student Affairs", label: "Student Affairs" },
  { value: "General", label: "General" }
];

export default function BranchManagerTrainersPage() {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [presenceMap, setPresenceMap] = useState<Record<string, string>>({});
  const [departmentOptions, setDepartmentOptions] = useState<EduSelectOption[]>(DEFAULT_DEPARTMENT_OPTIONS);
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Details Modal
  const [selectedTrainer, setSelectedTrainer] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Add Trainer Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    department: "Training",
    email: "",
    password: ""
  });

  // Action Menu Portal State
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const getTrainerEffectiveStatus = (trainer: any, pMap: Record<string, string>): "Active" | "Inactive" => {
    if (!trainer) return "Inactive";
    const accountStatus = (trainer.status || "Active").toLowerCase();
    if (accountStatus === "inactive" || accountStatus === "held" || accountStatus === "disabled") {
      return "Inactive";
    }
    const userPresence = pMap[trainer.id];
    if (userPresence === "online") {
      return "Active";
    }
    return "Inactive";
  };

  const fetchTrainers = async () => {
    setLoading(true);
    setQueryError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | string | null = null;

      if (user) {
        const { data: profile, error: profErr } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .maybeSingle();

        if (profErr) {
          console.error("Error fetching user profile for trainers:", profErr);
        }
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      // 1. Strict Trainer Role query with tenant isolation
      let query = supabase
        .from("users")
        .select("*")
        .eq("role", "Trainer")
        .order("created_at", { ascending: false });

      if (userInstId) {
        query = query.eq("institute_id", userInstId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Supabase fetch error for trainers:", error);
        setQueryError("Unable to load trainers. Please try again.");
        setTrainers([]);
      } else if (data) {
        setTrainers(data);
      } else {
        setTrainers([]);
      }

      // 2. Fetch real-time presence data from user_presence
      const { data: presenceData, error: presErr } = await supabase
        .from("user_presence")
        .select("user_id, status, last_seen");

      if (presErr) {
        console.error("Error fetching user presence for trainers:", presErr);
      } else if (presenceData) {
        const map: Record<string, string> = {};
        presenceData.forEach((p: any) => {
          if (p.user_id) {
            map[p.user_id] = p.status;
          }
        });
        setPresenceMap(map);
      }

      // 3. Fetch departments if present in database for this institution
      try {
        let deptQuery = supabase.from("departments").select("id, name, institution_id").eq("is_active", true);
        if (userInstId) {
          deptQuery = deptQuery.eq("institution_id", userInstId);
        }
        const { data: deptData } = await deptQuery;
        if (deptData && deptData.length > 0) {
          const loadedDepts: EduSelectOption[] = deptData.map((d: any) => ({
            value: d.name,
            label: d.name
          }));
          setDepartmentOptions(loadedDepts);
        }
      } catch (deptFetchErr) {
        console.warn("Using default department options:", deptFetchErr);
      }

    } catch (err: any) {
      console.error("Fetch trainers exception:", err?.message || err);
      setQueryError("Unable to load trainers. Please try again.");
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
    const channel = supabase
      .channel("bm-trainers-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchTrainers())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_presence" }, () => fetchTrainers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handlePhoneChange = (val: string) => {
    // Sanitize to exactly numeric digits only
    const digitsOnly = val.replace(/\D/g, "").slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: digitsOnly }));
  };

  const handleAddTrainerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setAddSuccess("");

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.email.trim() || !formData.password.trim()) {
      setAddError("Please fill in all required fields.");
      return;
    }

    // Strict 10-Digit Phone Validation
    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setAddError("Phone number must be exactly 10 numeric digits.");
      return;
    }

    if (formData.password.length < 6) {
      setAddError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setAddLoading(true);

      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/branch-manager/create-user", {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...formData,
          phone: cleanPhone,
          role: "Trainer"
        })
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setAddError(result.message || "Failed to create Trainer account.");
        return;
      }

      setAddSuccess("Trainer account created successfully!");
      setFormData({ name: "", phone: "", address: "", department: "Training", email: "", password: "" });
      fetchTrainers();

      setTimeout(() => {
        setIsAddModalOpen(false);
        setAddSuccess("");
      }, 1500);

    } catch (err: any) {
      setAddError(err?.message || "An unexpected error occurred.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleHoldAccount = async (trainer: any) => {
    setActiveActionsId(null);
    if (!confirm(`Hold Trainer Account "${trainer.name}"?\n\nThis will prevent the trainer from accessing the portal. Their records will be preserved.`)) {
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/branch-manager/manage-user-status", {
        method: "POST",
        headers,
        body: JSON.stringify({ userId: trainer.id, action: "hold" })
      });
      const result = await res.json();
      if (result.success) {
        alert(result.message);
        fetchTrainers();
      } else {
        alert(result.message || "Failed to hold account.");
      }
    } catch (e: any) {
      alert("Error holding account: " + e.message);
    }
  };

  const handleDeleteAccount = async (trainer: any) => {
    setActiveActionsId(null);
    if (!confirm(`Delete Trainer Account "${trainer.name}"?\n\nThis action will deactivate the trainer's account and revoke portal login while preserving historical student & batch data.`)) {
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/branch-manager/manage-user-status", {
        method: "POST",
        headers,
        body: JSON.stringify({ userId: trainer.id, action: "delete" })
      });
      const result = await res.json();
      if (result.success) {
        alert(result.message);
        fetchTrainers();
      } else {
        alert(result.message || "Failed to delete account.");
      }
    } catch (e: any) {
      alert("Error deleting account: " + e.message);
    }
  };

  const filteredTrainers = useMemo(() => {
    return trainers.filter((t) => {
      const matchesSearch =
        (t.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (t.email || "").toLowerCase().includes(search.toLowerCase()) ||
        (t.phone || "").toLowerCase().includes(search.toLowerCase()) ||
        (t.department || "").toLowerCase().includes(search.toLowerCase());

      const effectiveStatus = getTrainerEffectiveStatus(t, presenceMap);
      const matchesStatus =
        statusFilter === "all" ||
        effectiveStatus.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [trainers, search, statusFilter, presenceMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const statsSummary = useMemo(() => {
    const total = trainers.length;
    const active = trainers.filter((t) => getTrainerEffectiveStatus(t, presenceMap) === "Active").length;
    const inactive = trainers.filter((t) => getTrainerEffectiveStatus(t, presenceMap) === "Inactive").length;
    return { total, active, inactive };
  }, [trainers, presenceMap]);

  const totalPages = Math.ceil(filteredTrainers.length / rowsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredTrainers.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredTrainers, currentPage, rowsPerPage]);

  const getTrainerFields = (t: any): DetailField[] => {
    if (!t) return [];
    const effectiveStatus = getTrainerEffectiveStatus(t, presenceMap);
    return [
      { label: "Trainer Name", value: t.name },
      { label: "Email Address", value: t.email },
      { label: "Phone Number", value: t.phone },
      { label: "Department / Specialization", value: t.department || "Training" },
      { label: "Role", value: t.role || "Trainer" },
      { label: "Presence Status", value: effectiveStatus },
      { label: "Account Status", value: t.status || "Active" },
      { label: "Location / Address", value: t.campus || t.address || "N/A" },
      { label: "Joined Date", value: t.created_at ? new Date(t.created_at).toLocaleDateString() : undefined }
    ].filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans text-xs text-slate-800 min-h-screen">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Trainers</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Trainer Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage trainer credentials, specialization, and real-time presence for your branch.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setAddError("");
                setAddSuccess("");
                setFormData({ name: "", phone: "", address: "", department: "Training", email: "", password: "" });
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white px-3.5 py-2 rounded-xl font-bold transition shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Trainer</span>
            </button>
          </div>
        </div>

        {/* KPI Cards with card-specific hover border colors matching icon colors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-300 hover:border-violet-500 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Trainers</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 hover:border-emerald-500 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.active}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Trainers</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 hover:border-amber-500 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 flex-shrink-0">
              <PauseCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.inactive}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">On Hold / Inactive</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by trainer name, email, phone, specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredTrainers.length} Trainers
            </div>
          </div>
        </div>

        {/* Datatable Grid */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading trainers...
            </div>
          ) : queryError ? (
            <div className="p-10 text-center text-xs text-rose-500 font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>{queryError}</span>
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No trainers found for your branch.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Trainer Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Department / Specialization</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedData.map((t) => {
                    const effectiveStatus = getTrainerEffectiveStatus(t, presenceMap);
                    const isOnline = effectiveStatus === "Active";

                    return (
                      <tr
                        key={t.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`View details for trainer ${t.name}`}
                        onClick={() => { setSelectedTrainer(t); setIsViewModalOpen(true); }}
                        className="hover:bg-violet-50/40 transition-colors duration-150 cursor-pointer focus:outline-none"
                      >
                        <td className="py-3 px-4 font-bold text-slate-800">{t.name || "Trainer"}</td>
                        <td className="py-3 px-4 font-mono font-medium text-slate-600">{t.email}</td>
                        <td className="py-3 px-4 font-semibold text-slate-700">{t.phone || "N/A"}</td>
                        <td className="py-3 px-4 font-medium text-slate-600">{t.department || "Training"}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isOnline ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-amber-500"}`} />
                            {effectiveStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-medium">
                          {t.created_at ? new Date(t.created_at).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="py-3 px-4 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveActionsId(activeActionsId === t.id ? null : t.id);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {activeActionsId === t.id && (
                              <div className="absolute right-0 top-8 z-50 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 text-left text-xs font-semibold">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleHoldAccount(t);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-amber-700 hover:bg-amber-50 transition-colors"
                                >
                                  <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Hold Account</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteAccount(t);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 transition-colors border-t border-slate-100"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                  <span>Delete Account</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedData.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredTrainers.length)} of {filteredTrainers.length} trainers
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                <span className="px-3 py-1 bg-[#613AF5] text-white rounded-lg text-xs font-bold shadow-xs">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Read-Only Trainer Details Modal */}
      {selectedTrainer && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedTrainer(null); }}
          title="Trainer Details"
          subtitle={`Trainer ID: ${selectedTrainer.id}`}
          badge={{
            text: getTrainerEffectiveStatus(selectedTrainer, presenceMap),
            variant: getTrainerEffectiveStatus(selectedTrainer, presenceMap) === "Active" ? "success" : "warning"
          }}
          fields={getTrainerFields(selectedTrainer)}
        />
      )}

      {/* Add Trainer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 text-left">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-base font-bold text-slate-800 tracking-tight">Add New Trainer</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Register a real Supabase Auth account for a Trainer under your branch.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddTrainerSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dr. Rajesh Kumar"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={formData.phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="10-digit number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Department / Specialization
                  </label>
                  <EduSelect
                    value={formData.department}
                    onChange={(val) => setFormData({ ...formData, department: val })}
                    options={departmentOptions}
                    placeholder="Select Department"
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Campus / Office Address"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Login Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="trainer@institute.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Assigned Role</span>
                  <span className="font-extrabold text-slate-800 text-xs">Trainer</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                  Auto-Assigned
                </span>
              </div>

              {addError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{addError}</span>
                </div>
              )}

              {addSuccess && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{addSuccess}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] disabled:opacity-50 text-white rounded-lg font-bold transition flex items-center gap-1.5"
                >
                  {addLoading ? "Creating..." : "Create Trainer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
