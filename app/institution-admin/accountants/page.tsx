"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff,
  X,
  Lock,
  Mail,
  Phone,
  User,
  MapPin,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";
import { useRealtimePresenceMap } from "@/lib/hooks/useRealtimePresenceMap";

export default function AccountantsPage() {
  const [accountants, setAccountants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const { isUserOnline } = useRealtimePresenceMap();

  // Read-only View Modal state
  const [selectedAccountant, setSelectedAccountant] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Add Accountant Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);

  const fetchAccountants = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase
        .from("users")
        .select("*")
        .eq("role", "Accountant")
        .order("created_at", { ascending: false });

      if (userInstId) {
        query = query.eq("institute_id", userInstId);
      }

      const { data, error } = await query;

      if (error) {
        console.warn("Supabase fetch error for accountants:", error);
      } else if (data) {
        setAccountants(data);
      }
    } catch (e) {
      console.warn("Fetch accountants exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccountants();

    const channel = supabase
      .channel("inst-admin-accountants")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users", filter: "role=eq.Accountant" },
        () => fetchAccountants()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleAddAccountantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setAddSuccess("");

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.email.trim() || !formData.password.trim()) {
      setAddError("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setAddError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setAddLoading(true);

      const res = await fetch("/api/accountants/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setAddError(result.message || "Failed to create Accountant account.");
        return;
      }

      setAddSuccess("Accountant account created successfully!");
      setFormData({ name: "", phone: "", address: "", email: "", password: "" });
      fetchAccountants();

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

  const filteredAccountants = accountants.filter((acc: any) => {
    const name = (acc.name || "").toLowerCase();
    const email = (acc.email || "").toLowerCase();
    const phone = (acc.phone || "").toLowerCase();

    const matchesSearch = name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase()) || phone.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || acc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAccountants = accountants.length;
  const activeAccountants = accountants.filter(a => isUserOnline(a.id)).length;

  const kpis = [
    { label: "Total Accountants", value: totalAccountants.toString(), icon: Users, color: "bg-indigo-50 text-indigo-600" },
    { label: "Active Staff", value: activeAccountants.toString(), icon: UserCheck, color: "bg-emerald-50 text-emerald-600" },
    { label: "Role Permission", value: "Finance & Fees", icon: ShieldCheck, color: "bg-purple-50 text-purple-600" },
  ];

  const getAccountantFields = (acc: any): DetailField[] => {
    if (!acc) return [];
    return [
      { label: "Accountant Name", value: acc.name },
      { label: "Email Address", value: acc.email },
      { label: "Phone Number", value: acc.phone },
      { label: "Role", value: acc.role || "Accountant" },
      { label: "Status", value: acc.status || "Active" },
      { label: "Institute ID", value: acc.institute_id ? `Institute #${acc.institute_id}` : "Assigned" },
      { label: "Address / Location", value: acc.campus || acc.address },
      { label: "Date Joined", value: acc.created_at || acc.date_of_joining ? new Date(acc.created_at || acc.date_of_joining).toLocaleDateString() : undefined },
    ].filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Accountants Management</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage finance staff and accountant credentials for your institute.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchAccountants()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={() => {
              setAddError("");
              setAddSuccess("");
              setFormData({ name: "", phone: "", address: "", email: "", password: "" });
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Accountant</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {kpis.map((kpi, idx) => {
          const IconComp = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-300 p-3.5 rounded-xl flex items-center gap-3">
              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{kpi.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Workspace Table Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by accountant name, email, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Status Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Accountant Name</th>
                <th className="py-2.5 px-4">Phone</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Address</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">Loading accountants...</td>
                </tr>
              ) : filteredAccountants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">No accountant profiles found for your institute.</td>
                </tr>
              ) : (
                filteredAccountants.map((acc: any) => (
                  <tr
                    key={acc.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for accountant ${acc.name}`}
                    onClick={() => { setSelectedAccountant(acc); setIsViewModalOpen(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAccountant(acc);
                        setIsViewModalOpen(true);
                      }
                    }}
                    className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {acc.name || "Accountant"}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {acc.phone || "N/A"}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-600">
                      {acc.email}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600 max-w-[200px] truncate">
                      {acc.campus || acc.address || "Main Office"}
                    </td>
                    <td className="py-2.5 px-4">
                      {isUserOnline(acc.id) ? (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-500">
                      {acc.created_at ? new Date(acc.created_at).toLocaleDateString() : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Read-Only Accountant Details Modal */}
      {selectedAccountant && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedAccountant(null); }}
          title="Accountant Details"
          subtitle={`Account ID: ${selectedAccountant.id}`}
          badge={{
            text: selectedAccountant.status || "Active",
            variant: "success"
          }}
          fields={getAccountantFields(selectedAccountant)}
        />
      )}

      {/* Add Accountant Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-base font-bold text-slate-800 tracking-tight">Add New Accountant</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Create real Supabase Auth credentials & profile for your institute's Accountant.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddAccountantSubmit} className="p-6 space-y-4 text-xs">
              {/* Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Accountant Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Anish Kumar"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Phone & Address Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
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
              </div>

              {/* Login Email */}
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
                    placeholder="accountant@institute.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Password */}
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

              {/* Automatically Assigned Role Badge */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Assigned Role</span>
                  <span className="font-extrabold text-slate-800 text-xs">Accountant</span>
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

              {/* Footer Actions */}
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
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-bold transition flex items-center gap-1.5"
                >
                  {addLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span>Create Accountant</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
