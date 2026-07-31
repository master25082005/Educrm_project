"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  Plus,
  Eye,
  Trash2,
  UserPlus,
  Users,
  CheckCircle,
  XCircle,
  ClipboardCheck,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedAdmission, setSelectedAdmission] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("admissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Error fetching admissions from Supabase:", error);
      } else if (data) {
        setAdmissions(data);
      }
    } catch (e) {
      console.warn("Fetch admissions error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmissions();

    const channel = supabase
      .channel("inst-admin-admissions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "admissions" },
        () => fetchAdmissions()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteAdmission = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this admission record?")) return;
    try {
      await supabase.from("admissions").delete().eq("id", id);
      fetchAdmissions();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  const handleExport = () => {
    if (admissions.length === 0) return alert("No admissions to export.");
    const content = admissions.map(a =>
      `Admission No: ${a.adm_no || a.id}\nStudent Name: ${a.student_name || a.name || 'N/A'}\nCourse: ${a.course_name || a.course || 'N/A'}\nBatch: ${a.batch || 'N/A'}\nStatus: ${a.status || 'Confirmed'}\nDate: ${a.created_at || 'N/A'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "admissions_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredAdmissions = admissions.filter((adm: any) => {
    const name = (adm.student_name || adm.name || "").toLowerCase();
    const admNo = (adm.adm_no || String(adm.id) || "").toLowerCase();
    const course = (adm.course_name || adm.course || "").toLowerCase();

    const matchesSearch = name.includes(searchTerm.toLowerCase()) || admNo.includes(searchTerm.toLowerCase()) || course.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || adm.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAdm = admissions.length;
  const confirmedAdm = admissions.filter(a => a.status === "Confirmed" || a.status === "Admitted" || !a.status).length;
  const cancelledAdm = admissions.filter(a => a.status === "Cancelled").length;
  const completedAdm = admissions.filter(a => a.status === "Completed").length;

  const kpiData = [
    { label: "Total Admissions", value: totalAdm, subtext: "All Time", icon: Users, color: "bg-indigo-50 text-indigo-600" },
    { label: "Confirmed", value: confirmedAdm, subtext: "Enrolled", icon: UserPlus, color: "bg-emerald-50 text-emerald-600" },
    { label: "Cancelled", value: cancelledAdm, subtext: `${totalAdm > 0 ? ((cancelledAdm / totalAdm) * 100).toFixed(1) : 0}%`, icon: XCircle, color: "bg-rose-50 text-rose-600" },
    { label: "Completed", value: completedAdm, subtext: "Graduated", icon: ClipboardCheck, color: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Admissions Management</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage and track student enrollment in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchAdmissions()}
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
            href="/institution-admin/admissions/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Admission</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiData.map((kpi, idx) => {
          const IconComponent = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <IconComponent className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{kpi.value}</h3>
                <p className="text-[10px] text-slate-400 font-semibold">{kpi.subtext}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by student name, adm no..."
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
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Admission No</th>
                <th className="py-2.5 px-4">Student Name</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Batch</th>
                <th className="py-2.5 px-4">Fee Status</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">Loading real-time admissions...</td>
                </tr>
              ) : filteredAdmissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">No admission records found.</td>
                </tr>
              ) : (
                filteredAdmissions.map((adm: any) => (
                  <tr key={adm.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {adm.adm_no || `ADM-${adm.id}`}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {adm.student_name || adm.name || "Student"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">
                      {adm.course_name || adm.course || "General"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">
                      {adm.batch || "Morning"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {adm.fee_status || "Paid"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {adm.status || "Confirmed"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedAdmission(adm); setIsViewModalOpen(true); }}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAdmission(adm.id)}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Admission"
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
      {isViewModalOpen && selectedAdmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Admission Details</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Admission No:</span>
                <span className="font-bold font-mono text-indigo-600">{selectedAdmission.adm_no || selectedAdmission.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Student Name:</span>
                <span className="font-bold text-slate-900">{selectedAdmission.student_name || selectedAdmission.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Course:</span>
                <span className="font-bold">{selectedAdmission.course_name || selectedAdmission.course}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Batch:</span>
                <span className="font-bold">{selectedAdmission.batch || 'Default'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Status:</span>
                <span className="font-bold text-emerald-600">{selectedAdmission.status || 'Confirmed'}</span>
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