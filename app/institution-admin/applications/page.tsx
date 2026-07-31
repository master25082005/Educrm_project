"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  UserPlus,
  CheckCircle,
  XCircle,
  TrendingUp,
  Search,
  Plus,
  Eye,
  Trash2,
  Download,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("admissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        // Fallback to leads table
        const { data: leadsData } = await supabase.from("leads").select("*");
        setApplications(leadsData || []);
      } else {
        setApplications(data);
      }
    } catch (e) {
      console.warn("Fetch applications exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();

    const channel = supabase
      .channel("inst-admin-applications")
      .on("postgres_changes", { event: "*", schema: "public" }, () => fetchApplications())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteApp = async (id: string | number) => {
    if (!confirm("Are you sure you want to remove this application?")) return;
    try {
      await supabase.from("admissions").delete().eq("id", id);
      fetchApplications();
    } catch (e) {
      setApplications(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleExport = () => {
    if (applications.length === 0) return alert("No applications to export.");
    const content = applications.map(a =>
      `App No: ${a.adm_no || a.id}\nApplicant Name: ${a.student_name || a.name || 'N/A'}\nCourse: ${a.course_name || a.course || 'N/A'}\nStatus: ${a.status || 'In Progress'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "applications_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredApps = applications.filter((a: any) => {
    const name = (a.student_name || a.name || "").toLowerCase();
    const appNo = (a.adm_no || String(a.id) || "").toLowerCase();

    const matchesSearch = name.includes(searchTerm.toLowerCase()) || appNo.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Student Applications</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Track, evaluate, and shortlist application submissions in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchApplications()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export</span>
          </button>
          <Link
            href="/institution-admin/applications/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Application</span>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Submissions</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{applications.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-sky-50 text-sky-600 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Under Evaluation</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{applications.filter(a => a.status === "In Progress" || a.status === "New" || !a.status).length}</h3>
          </div>
        </div>
      </div>

      {/* Workspace Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by applicant name, app no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">App ID</th>
                <th className="py-2.5 px-4">Applicant Name</th>
                <th className="py-2.5 px-4">Program</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">Loading applications...</td>
                </tr>
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">No applications found.</td>
                </tr>
              ) : (
                filteredApps.map((a: any) => (
                  <tr key={a.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {a.adm_no || `APP-${a.id}`}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {a.student_name || a.name || "Applicant"}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {a.course_name || a.course || "General"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-sky-50 text-sky-700 border border-sky-200">
                        {a.status || "In Progress"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedApp(a); setIsViewModalOpen(true); }}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteApp(a.id)}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Application"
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
      {isViewModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Application Info</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Application ID:</span>
                <span className="font-bold font-mono text-indigo-600">{selectedApp.adm_no || selectedApp.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Applicant:</span>
                <span className="font-bold text-slate-900">{selectedApp.student_name || selectedApp.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Course:</span>
                <span className="font-bold">{selectedApp.course_name || selectedApp.course}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Status:</span>
                <span className="font-bold text-sky-600">{selectedApp.status || 'In Progress'}</span>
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