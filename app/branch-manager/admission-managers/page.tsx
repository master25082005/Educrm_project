"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Plus,
  X,
  MoreVertical,
  AlertTriangle,
  UserX,
  Check,
  Lock,
  Mail,
  Phone,
  User,
  MapPin,
  AlertCircle
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

interface AdmissionManagerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  department?: string;
  status: "Active" | "Inactive";
  joinedDate: string;
  role: string;
  institute_id?: string;
  branch_id?: string;
  raw: any;
}

export default function AdmissionManagersPage() {
  const [managers, setManagers] = useState<AdmissionManagerRow[]>([]);
  const [presenceMap, setPresenceMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected row for details modal
  const [selectedManager, setSelectedManager] = useState<AdmissionManagerRow | null>(null);

  // Modal State for Add Admission Manager
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: ""
  });

  // Action Menu state
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Hold / Delete confirmation modal state
  const [actionTarget, setActionTarget] = useState<{
    type: "hold" | "delete";
    manager: AdmissionManagerRow;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const getManagerEffectiveStatus = (manager: AdmissionManagerRow, pMap: Record<string, string>): "Active" | "Inactive" => {
    if (!manager) return "Inactive";
    const accountStatus = (manager.status || "Active").toLowerCase();
    if (accountStatus === "inactive" || accountStatus === "held" || accountStatus === "disabled") {
      return "Inactive";
    }
    const userPresence = pMap[manager.id];
    if (userPresence === "online") {
      return "Active";
    }
    return "Inactive";
  };

  const fetchManagers = async () => {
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
          console.error("Error fetching user profile for admission managers:", profErr);
        }
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      // 1. Scoped Admission Manager query
      let query = supabase
        .from("users")
        .select("*")
        .eq("role", "Admission Manager")
        .order("created_at", { ascending: false });

      if (userInstId) {
        query = query.eq("institute_id", userInstId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Fetch admission managers error:", error);
        setQueryError("Unable to load Admission Managers. Please try again.");
        setManagers([]);
      } else if (data && data.length > 0) {
        setManagers(
          data.map((item: any) => ({
            id: item.id,
            name: item.full_name || item.name || "Unnamed Manager",
            email: item.email || "No Email",
            phone: item.phone || item.phone_number || "N/A",
            address: item.address || item.campus || "N/A",
            department: item.department || "Admissions",
            status: (item.status === "Inactive" || item.status === "inactive" || item.status === "held" || item.status === "Held") ? "Inactive" : "Active",
            joinedDate: item.created_at ? new Date(item.created_at).toLocaleDateString() : "N/A",
            role: item.role || "Admission Manager",
            institute_id: item.institute_id,
            raw: item
          }))
        );
      } else {
        setManagers([]);
      }

      // 2. Fetch real-time presence data
      const { data: presenceData, error: presErr } = await supabase
        .from("user_presence")
        .select("user_id, status, last_seen");

      if (presErr) {
        console.error("Error fetching user presence for admission managers:", presErr);
      } else if (presenceData) {
        const map: Record<string, string> = {};
        presenceData.forEach((p: any) => {
          if (p.user_id) {
            map[p.user_id] = p.status;
          }
        });
        setPresenceMap(map);
      }

    } catch (err: any) {
      console.error("Fetch admission managers exception:", err);
      setQueryError("Unable to load Admission Managers. Please try again.");
      setManagers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();

    const channel = supabase
      .channel("bm-admission-managers-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchManagers())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_presence" }, () => fetchManagers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Close 3-dot menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePhoneChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, "").slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: digitsOnly }));
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setFormError("Phone number must be exactly 10 digits.");
      return;
    }

    if (formData.password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/branch-manager/create-user", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: cleanPhone,
          address: formData.address,
          role: "Admission Manager"
        })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error || "Failed to create Admission Manager.");
      }

      setToastMsg(`Admission Manager ${formData.name} created successfully.`);
      setIsAddModalOpen(false);
      setFormData({
        name: "",
        email: "",
        password: "",
        phone: "",
        address: ""
      });
      fetchManagers();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExecuteAction = async () => {
    if (!actionTarget) return;
    setActionLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/branch-manager/manage-user-status", {
        method: "POST",
        headers,
        body: JSON.stringify({
          userId: actionTarget.manager.id,
          action: actionTarget.type === "hold" ? "hold" : "delete"
        })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error || `Failed to ${actionTarget.type} account.`);
      }

      setToastMsg(
        actionTarget.type === "hold"
          ? `Account for ${actionTarget.manager.name} placed on hold.`
          : `Account for ${actionTarget.manager.name} deactivated.`
      );
      setActionTarget(null);
      fetchManagers();
    } catch (err: any) {
      alert(err.message || "Operation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredManagers = useMemo(() => {
    return managers.filter((m) => {
      const matchesSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.department && m.department.toLowerCase().includes(searchQuery.toLowerCase()));

      const effectiveStatus = getManagerEffectiveStatus(m, presenceMap);
      const matchesStatus =
        statusFilter === "All Status" ||
        effectiveStatus.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [managers, searchQuery, statusFilter, presenceMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredManagers.length / itemsPerPage) || 1;
  const paginatedManagers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredManagers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredManagers, currentPage, itemsPerPage]);

  const getManagerFields = (m: AdmissionManagerRow): DetailField[] => {
    if (!m) return [];
    const effectiveStatus = getManagerEffectiveStatus(m, presenceMap);
    return [
      { label: "Full Name", value: m.name },
      { label: "Email", value: m.email },
      { label: "Phone", value: m.phone },
      { label: "Address", value: m.address || "N/A" },
      { label: "Department", value: m.department || "Admissions" },
      { label: "Role", value: m.role },
      { label: "Presence Status", value: effectiveStatus },
      { label: "Account Status", value: m.status },
      { label: "Joined Date", value: m.joinedDate },
      { label: "Institute ID", value: m.institute_id || "N/A" },
      { label: "Branch ID", value: m.branch_id || "N/A" }
    ].filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-xl shadow-md border text-xs font-bold bg-emerald-50 border-emerald-200 text-emerald-800 pointer-events-auto">
          <Check className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5" />
          <span>{toastMsg}</span>
          <button
            onClick={() => setToastMsg(null)}
            className="ml-2 text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] text-[10px] font-bold transition-colors">
                Dashboard
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-400 mx-0.5" />
              <span className="text-[10px] font-bold text-slate-500">Admission Managers</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Admission Managers Directory
            </h1>
            <p className="text-[12px] font-semibold text-slate-500 mt-1.5">
              Manage admission manager accounts, tenant authorizations, and real-time presence.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 h-9 bg-[#613AF5] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#502bd8] transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Admission Manager</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search admission managers by name, email, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "All Status", label: "All Statuses" },
                  { value: "Active", label: "Active" },
                  { value: "Inactive", label: "Inactive" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredManagers.length} Managers
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading Admission Managers...
            </div>
          ) : queryError ? (
            <div className="p-10 text-center text-xs text-rose-500 font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>{queryError}</span>
            </div>
          ) : paginatedManagers.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No Admission Manager records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Admission Manager</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl w-20">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedManagers.map((m) => {
                    const effectiveStatus = getManagerEffectiveStatus(m, presenceMap);
                    const isOnline = effectiveStatus === "Active";

                    return (
                      <tr
                        key={m.id}
                        onClick={() => setSelectedManager(m)}
                        className="hover:bg-violet-50/40 cursor-pointer transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <strong className="font-bold text-slate-800 leading-tight block">{m.name}</strong>
                          {m.department && (
                            <span className="text-[10px] text-slate-400 font-medium block">{m.department}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium font-mono">{m.email}</td>
                        <td className="py-3 px-4 text-slate-600 font-semibold">{m.phone}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isOnline ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-amber-500"}`} />
                            {effectiveStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-medium">{m.joinedDate}</td>
                        <td
                          className="py-3 px-4 text-center relative"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveMenuId(activeMenuId === m.id ? null : m.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* 3-Dot Action Menu */}
                          {activeMenuId === m.id && (
                            <div
                              ref={menuRef}
                              className="absolute right-4 top-10 z-30 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1 text-left text-xs font-semibold"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setActionTarget({ type: "hold", manager: m });
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-amber-600 transition-colors cursor-pointer"
                              >
                                <UserX className="w-3.5 h-3.5 text-amber-500" />
                                <span>Hold Account</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setActionTarget({ type: "delete", manager: m });
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 transition-colors border-t border-slate-100 cursor-pointer"
                              >
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                                <span>Delete Account</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedManagers.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredManagers.length)} of {filteredManagers.length} managers
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                <span className="px-3 py-1 bg-[#613AF5] text-white rounded-lg text-xs font-bold">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Read-Only Admission Manager Details Popup */}
      {selectedManager && (
        <DetailsModal
          isOpen={!!selectedManager}
          onClose={() => setSelectedManager(null)}
          title="Admission Manager Details"
          subtitle={`Manager ID: ${selectedManager.id}`}
          badge={{
            text: getManagerEffectiveStatus(selectedManager, presenceMap),
            variant: getManagerEffectiveStatus(selectedManager, presenceMap) === "Active" ? "success" : "warning"
          }}
          fields={getManagerFields(selectedManager)}
        />
      )}

      {/* Add Admission Manager Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add Admission Manager</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create a new Admission Manager account with real Supabase Auth credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3 text-xs">
              {/* 1. Full Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-9 border border-slate-200 rounded-lg pl-9 pr-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-medium"
                  />
                </div>
              </div>

              {/* 2. Phone Number */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    placeholder="10-digit number"
                    value={formData.phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="w-full h-9 border border-slate-200 rounded-lg pl-9 pr-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-medium"
                  />
                </div>
              </div>

              {/* 3. Address */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Address *</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="123 Education Lane, City"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full h-9 border border-slate-200 rounded-lg pl-9 pr-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-medium"
                  />
                </div>
              </div>

              {/* 4. Login Email */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Login Email *</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="manager@institute.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-9 border border-slate-200 rounded-lg pl-9 pr-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-medium"
                  />
                </div>
              </div>

              {/* 5. Password */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Password *</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full h-9 border border-slate-200 rounded-lg pl-9 pr-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-medium"
                  />
                </div>
              </div>

              {/* 6. Role / Authorization Info */}
              <div className="p-3 bg-violet-50/60 border border-violet-100 rounded-xl text-[11px] text-slate-600 font-medium space-y-1">
                <p>• Role will automatically be set to <strong>Admission Manager</strong>.</p>
                <p>• Institute & Branch will be derived securely from your Branch Manager profile.</p>
              </div>

              {/* 7 & 8. Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 h-9 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 h-9 bg-[#613AF5] text-white rounded-xl hover:bg-[#502bd8] font-bold transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {submitting ? "Creating Account..." : "Create Admission Manager"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Hold / Delete */}
      {actionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150 text-left">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  actionTarget.type === "hold"
                    ? "bg-amber-50 text-amber-600 border border-amber-200"
                    : "bg-rose-50 text-rose-600 border border-rose-200"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {actionTarget.type === "hold"
                    ? "Hold Admission Manager Account?"
                    : "Delete Admission Manager Account?"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Target: <strong>{actionTarget.manager.name}</strong> ({actionTarget.manager.email})
                </p>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-600 font-medium leading-relaxed bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
              {actionTarget.type === "hold" ? (
                <span>
                  Holding this account will change its status to <strong>Inactive</strong>. The Admission Manager will be unable to log in, but all historical records and admissions data will be safely preserved.
                </span>
              ) : (
                <span>
                  Deactivating this account will revoke portal access. Historical lead and admission records will be preserved to maintain referential integrity.
                </span>
              )}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setActionTarget(null)}
                className="px-4 h-9 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleExecuteAction}
                className={`px-4 h-9 text-white rounded-xl font-bold transition-colors shadow-xs cursor-pointer ${
                  actionTarget.type === "hold"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {actionLoading
                  ? "Processing..."
                  : actionTarget.type === "hold"
                  ? "Confirm Hold Account"
                  : "Confirm Deletion"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
