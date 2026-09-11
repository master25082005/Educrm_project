"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Users,
  Plus,
  Search,
  Trash2,
  RefreshCw,
  Eye,
  MapPin
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function BranchesPage() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedBranch, setSelectedBranch] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("institutes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Error fetching institutes/branches:", error);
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
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => fetchBranches())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteBranch = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this campus / branch?")) return;
    try {
      await supabase.from("institutes").delete().eq("id", id);
      fetchBranches();
    } catch (e) {
      console.error("Delete branch error:", e);
    }
  };

  const filteredBranches = branches.filter((b: any) => {
    const name = (b.name || "").toLowerCase();
    const code = (b.code || "").toLowerCase();
    const address = (b.address || "").toLowerCase();
    return name.includes(searchQuery.toLowerCase()) || code.includes(searchQuery.toLowerCase()) || address.includes(searchQuery.toLowerCase());
  });

  const activeCount = branches.filter(b => b.status === "Active" || !b.status).length;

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
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <Link
            href="/institution-admin/branches/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Branch</span>
          </Link>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-none flex items-center gap-3 transition-all duration-200 hover:border-indigo-500 cursor-pointer">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Campuses</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{branches.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-none flex items-center gap-3 transition-all duration-200 hover:border-emerald-500 cursor-pointer">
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
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by campus name, code..."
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
                <th className="py-2.5 px-4">Contact Person / Manager</th>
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
                  <tr key={b.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      <div>{b.name}</div>
                      {b.address && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-normal">
                          <MapPin className="w-3 h-3" />
                          <span>{b.address}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {b.code}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">
                      {b.contact_person || b.manager || "Branch Manager"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {b.status || "Active"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedBranch(b); setIsViewModalOpen(true); }}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBranch(b.id)}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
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

      {/* View Modal */}
      {isViewModalOpen && selectedBranch && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Campus Branch Info</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Campus Name:</span>
                <span className="font-bold text-slate-900">{selectedBranch.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Branch Code:</span>
                <span className="font-bold font-mono text-indigo-600">{selectedBranch.code}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Contact / Manager:</span>
                <span className="font-bold">{selectedBranch.contact_person || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Email:</span>
                <span className="font-bold">{selectedBranch.email || 'N/A'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}