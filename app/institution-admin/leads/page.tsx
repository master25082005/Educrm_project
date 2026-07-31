"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FiSearch,
  FiDownload,
  FiUser,
  FiPhone,
  FiMail,
  FiCalendar,
  FiPlus,
  FiTrash2,
  FiEye,
  FiRefreshCw
} from "react-icons/fi";
import { supabase } from "@/lib/supabase";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetch error for leads:", error);
      } else if (data) {
        setLeads(data);
      }
    } catch (err) {
      console.warn("Fetch leads exception:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();

    const channel = supabase
      .channel("inst-admin-leads-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        () => fetchLeads()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteLead = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    try {
      await supabase.from("leads").delete().eq("id", id);
      fetchLeads();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  const handleExportLeads = () => {
    if (leads.length === 0) return alert("No leads to export.");
    const content = leads.map(l =>
      `Name: ${l.name || l.full_name}\nEmail: ${l.email || 'N/A'}\nPhone: ${l.phone || 'N/A'}\nCourse: ${l.course || 'N/A'}\nSource: ${l.source || 'N/A'}\nStatus: ${l.status || 'New'}\nCreated At: ${l.created_at || 'N/A'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "leads_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Leads
  const filteredLeads = leads.filter((item: any) => {
    const matchesSearch =
      (item.name || item.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.phone || "").includes(searchTerm) ||
      (item.course || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Dynamic KPI Cards from live data
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === "New" || !l.status).length;
  const contacted = leads.filter(l => l.status === "Contacted").length;
  const inProgress = leads.filter(l => l.status === "In Progress" || l.status === "Follow Up").length;
  const converted = leads.filter(l => l.status === "Converted" || l.status === "Admitted").length;

  const kpiCards = [
    { id: 1, title: "Total Leads", value: totalLeads, sub: "All time", iconBg: "bg-indigo-50", iconColor: "text-indigo-600" },
    { id: 2, title: "New Leads", value: newLeads, sub: "Fresh entries", iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { id: 3, title: "Contacted", value: contacted, sub: `${totalLeads > 0 ? ((contacted / totalLeads) * 100).toFixed(1) : 0}% of total`, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
    { id: 4, title: "In Progress", value: inProgress, sub: `${totalLeads > 0 ? ((inProgress / totalLeads) * 100).toFixed(1) : 0}% of total`, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
    { id: 5, title: "Converted", value: converted, sub: `${totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : 0}% of total`, iconBg: "bg-pink-50", iconColor: "text-pink-600" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "New": return "bg-blue-50 text-blue-700 border-blue-200";
      case "Contacted": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "In Progress": return "bg-amber-50 text-amber-700 border-amber-200";
      case "Converted": return "bg-pink-50 text-pink-700 border-pink-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-5 text-slate-800 font-inter text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="font-sora font-extrabold text-2xl text-slate-900 tracking-tight">Leads Pipeline</h1>
          <p className="text-slate-500 font-medium text-xs mt-0.5">Manage and track all lead acquisitions in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchLeads()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={handleExportLeads}
            className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            <FiDownload className="w-3.5 h-3.5 text-slate-600" />
            <span>Export</span>
          </button>
          <Link
            href="/institution-admin/leads/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <FiPlus className="w-4 h-4" />
            <span>Add Lead</span>
          </Link>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpiCards.map((card) => (
          <div key={card.id} className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-start gap-3 shadow-sm hover:border-slate-300 transition">
            <div className={`p-2.5 rounded-lg ${card.iconBg} ${card.iconColor} shrink-0`}>
              <FiUser className="w-4 h-4" />
            </div>
            <div>
              <p className="text-slate-400 font-bold uppercase text-[9px]">{card.title}</p>
              <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{card.value}</h3>
              <p className="text-[10px] text-slate-400 font-semibold">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by name, phone, course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="In Progress">In Progress</option>
              <option value="Converted">Converted</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Lead Name</th>
                <th className="py-2.5 px-4">Contact Details</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Source</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Assigned To</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">Loading real-time leads from database...</td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">No matching leads found.</td>
                </tr>
              ) : (
                filteredLeads.map((item: any) => {
                  const leadName = item.name || item.full_name || "Unknown";
                  const initial = leadName.charAt(0).toUpperCase();

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      <td className="py-2.5 px-4 font-bold text-slate-900 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-xs">
                          {initial}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{leadName}</p>
                          <p className="text-[10px] text-slate-400 font-normal">{item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Today'}</p>
                        </div>
                      </td>

                      <td className="py-2.5 px-4 font-medium text-slate-600">
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <FiPhone className="w-3 h-3 text-slate-400" />
                          <span>{item.phone || "N/A"}</span>
                        </div>
                        {item.email && (
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mt-0.5">
                            <FiMail className="w-3 h-3" />
                            <span>{item.email}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 px-4 font-semibold text-slate-700">
                        {item.course || item.program || "General"}
                      </td>

                      <td className="py-2.5 px-4 font-medium text-slate-500">
                        {item.source || "Direct"}
                      </td>

                      <td className="py-2.5 px-4">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${getStatusBadge(item.status || "New")}`}>
                          {item.status || "New"}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 font-medium text-slate-600">
                        {item.assigned_to || item.counsellor || "Unassigned"}
                      </td>

                      <td className="py-2.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => { setSelectedLead(item); setIsViewModalOpen(true); }}
                          className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                          title="View Details"
                        >
                          <FiEye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteLead(item.id)}
                          className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                          title="Delete Lead"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Lead Modal */}
      {isViewModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Lead Information</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Full Name:</span>
                <span className="font-bold text-slate-900">{selectedLead.name || selectedLead.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Phone:</span>
                <span className="font-bold">{selectedLead.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Email:</span>
                <span className="font-bold">{selectedLead.email || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Interested Course:</span>
                <span className="font-bold">{selectedLead.course || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Source:</span>
                <span className="font-bold">{selectedLead.source || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Current Status:</span>
                <span className="font-bold text-indigo-600">{selectedLead.status || 'New'}</span>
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