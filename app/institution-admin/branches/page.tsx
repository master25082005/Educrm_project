"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import DetailsModal from "@/components/ui/DetailsModal";
import {
  Building2,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  RefreshCw,
  MapPin
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRealtimePresenceMap } from "@/lib/hooks/useRealtimePresenceMap";

export default function BranchesPage() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { isUserOnline } = useRealtimePresenceMap();

  const [selectedBranch, setSelectedBranch] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      
      // Get current authenticated user profile to filter by institute_id
      const { data: { user } } = await supabase.auth.getUser();
      let userInstituteId: number | null = null;

      if (user?.id) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .maybeSingle();
        userInstituteId = profile?.institute_id || null;
      }

      // Query public.branches first
      let query = supabase.from("branches").select("*").order("id", { ascending: false });
      if (userInstituteId) {
        query = query.eq("institute_id", userInstituteId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching branches:", error);
        setBranches([]);
      } else if (data) {
        setBranches(data);
      }
    } catch (e) {
      console.warn("Fetch branches exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();

    const channel = supabase
      .channel("inst-admin-branches")
      .on("postgres_changes", { event: "*", schema: "public", table: "branches" }, () => fetchBranches())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const [deleteConfirmBranch, setDeleteConfirmBranch] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handlePromptDeleteBranch = (e: React.MouseEvent, b: any) => {
    e.stopPropagation();
    setDeleteConfirmBranch(b);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmBranch) return;
    try {
      setDeleting(true);
      setDeleteError("");
      const { error } = await supabase.from("branches").delete().eq("id", deleteConfirmBranch.id);
      if (error) {
        console.error("Delete branch error:", error);
        setDeleteError(error.message || "Failed to delete branch due to foreign key or database constraint.");
        setDeleting(false);
        return;
      }
      setDeleteConfirmBranch(null);
      fetchBranches();
    } catch (e: any) {
      console.error("Delete branch exception:", e);
      setDeleteError(e?.message || "An error occurred while deleting the branch.");
    } finally {
      setDeleting(false);
    }
  };

  const handleRowClick = (b: any) => {
    setSelectedBranch(b);
    setIsViewModalOpen(true);
  };

  const filteredBranches = branches.filter((b: any) => {
    const name = (b.name || "").toLowerCase();
    const code = (b.code || "").toLowerCase();
    const address = (b.address || b.location || "").toLowerCase();
    const manager = (b.head_name || b.contact_person || b.manager || "").toLowerCase();
    return (
      name.includes(searchQuery.toLowerCase()) ||
      code.includes(searchQuery.toLowerCase()) ||
      address.includes(searchQuery.toLowerCase()) ||
      manager.includes(searchQuery.toLowerCase())
    );
  });

  const activeCount = branches.filter(b => isUserOnline(b.manager_user_id)).length;

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Campus & Branch Network</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage all institute campuses and regional branches in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchBranches()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <Link
            href="/institution-admin/branches/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Branch</span>
          </Link>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-300 p-3.5 rounded-xl flex items-center gap-3 transition-all duration-200 hover:border-indigo-500 cursor-pointer">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Campuses</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{branches.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-300 p-3.5 rounded-xl flex items-center gap-3 transition-all duration-200 hover:border-emerald-500 cursor-pointer">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Campuses</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{activeCount}</h3>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by campus name, code, manager..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Campus Name</th>
                <th className="py-2.5 px-4">Code</th>
                <th className="py-2.5 px-4">Branch Manager</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">Loading campuses from database...</td>
                </tr>
              ) : filteredBranches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">No campus branches found.</td>
                </tr>
              ) : (
                filteredBranches.map((b: any) => (
                  <tr key={b.id} onClick={() => handleRowClick(b)} className="hover:bg-slate-50 transition cursor-pointer">
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      <div>{b.name}</div>
                      {(b.address || b.location) && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-normal mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{b.address || b.location}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {b.code}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                      {b.head_name || b.contact_person || b.manager || "Branch Manager"}
                    </td>
                    <td className="py-2.5 px-4">
                      {isUserOnline(b.manager_user_id) ? (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={(e) => handlePromptDeleteBranch(e, b)}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition cursor-pointer"
                        title="Delete Branch"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Overlay Modal */}
      {selectedBranch && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          title="Campus Branch & Manager Info"
          subtitle={`Branch ID: #${selectedBranch.id}`}
          details={[
            { label: "Campus Name", value: selectedBranch.name },
            { label: "Branch Code", value: selectedBranch.code },
            { label: "Branch Manager", value: selectedBranch.head_name || selectedBranch.contact_person || "N/A" },
            { label: "Branch Email", value: selectedBranch.email || "N/A" },
            { label: "Phone Number", value: selectedBranch.phone || "N/A" },
            { label: "Status", value: selectedBranch.status || "Active", badge: true, badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200" },
            { label: "Address Location", value: selectedBranch.address || selectedBranch.location || "N/A" },
          ]}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmBranch && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full shadow-2xl overflow-hidden p-5 space-y-4 animate-in fade-in zoom-in duration-150">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Delete Branch?</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Are you sure you want to delete <span className="font-bold text-slate-900">&quot;{deleteConfirmBranch.name}&quot;</span>? This action cannot be undone.
              </p>
            </div>

            {deleteError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-semibold text-[11px]">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmBranch(null)}
                disabled={deleting}
                className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-xs transition disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}