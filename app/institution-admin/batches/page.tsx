"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Trash2,
  RefreshCw,
  Calendar,
  Users,
  BookOpen
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal from "@/components/ui/DetailsModal";

export default function BatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedBatch, setSelectedBatch] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("batches").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;

      if (error) {
        console.warn("Error fetching batches:", error);
      } else if (data) {
        setBatches(data);
      }
    } catch (e) {
      console.warn("Fetch batches exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();

    const channel = supabase
      .channel("inst-admin-batches")
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () => fetchBatches())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteBatch = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this batch?")) return;
    try {
      await supabase.from("batches").delete().eq("id", id);
      fetchBatches();
    } catch (e) {
      console.error("Delete batch error:", e);
    }
  };

  const filteredBatches = batches.filter((b: any) => {
    const name = (b.name || b.batch_name || "").toLowerCase();
    const course = (b.course_name || b.course || "").toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || course.includes(searchTerm.toLowerCase());
  });

  const getBatchFields = (b: any) => {
    if (!b) return [];
    const fields = [
      { label: "Batch Name", value: b.name || b.batch_name },
      { label: "Batch Code", value: b.code || b.batch_code },
      { label: "Course", value: b.course_name || b.course },
      { label: "Start Date", value: b.start_date },
      { label: "End Date", value: b.end_date },
      { label: "Timing / Schedule", value: b.time || b.schedule || b.timing },
      { label: "Trainer", value: b.trainer || b.trainer_name },
      { label: "Branch", value: b.branch || b.branch_name },
      { label: "Student Count", value: b.student_count || b.capacity },
      { label: "Status", value: b.status || "Live" },
    ];
    if (b.description || b.notes) {
      fields.push({ label: "Description", value: b.description || b.notes, fullWidth: true });
    }
    return fields.filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Academic Batches</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage batch schedules, student capacity, and timings in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchBatches()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Batches</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{batches.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Batches</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{batches.filter(b => b.status !== "Completed").length}</h3>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search batch by name, course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Batch Name</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Schedule / Time</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">Loading batches from database...</td>
                </tr>
              ) : filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">No active batches found.</td>
                </tr>
              ) : (
                filteredBatches.map((b: any) => (
                  <tr
                    key={b.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for batch ${b.name || b.batch_name}`}
                    onClick={() => { setSelectedBatch(b); setIsViewModalOpen(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBatch(b);
                        setIsViewModalOpen(true);
                      }
                    }}
                    className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {b.name || b.batch_name || "Morning Batch"}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {b.course_name || b.course || "General"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">
                      {b.time || b.schedule || "09:00 AM - 11:00 AM"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {b.status || "Live"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteBatch(b.id);
                        }}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Batch"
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

      {/* View Batch Details Modal */}
      {selectedBatch && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedBatch(null); }}
          title="Batch Details"
          subtitle={`Batch: ${selectedBatch.name || selectedBatch.batch_name}`}
          badge={{
            text: selectedBatch.status || "Live",
            variant: "success"
          }}
          fields={getBatchFields(selectedBatch)}
        />
      )}
    </div>
  );
}