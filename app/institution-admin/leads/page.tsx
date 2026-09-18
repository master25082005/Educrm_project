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
  FiRefreshCw
} from "react-icons/fi";
import { supabase } from "@/lib/supabase";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";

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

  const getLeadFields = (lead: any): DetailField[] => {
    if (!lead) return [];
    const fields: DetailField[] = [
      { label: "Lead Name", value: lead.name || lead.full_name },
      { label: "Email", value: lead.email },
      { label: "Phone", value: lead.phone },
      { label: "Course", value: lead.course || lead.program },
      { label: "Source", value: lead.source },
      { label: "Status", value: lead.status || "New" },
      { label: "Assigned To", value: lead.assigned_to || lead.counsellor },
      { label: "Created Date", value: lead.created_at ? new Date(lead.created_at).toLocaleString() : undefined },
    ];

    if (lead.follow_up || lead.next_followup || lead.followup_date) {
      fields.push({ label: "Follow-Up Info", value: lead.follow_up || lead.next_followup || lead.followup_date });
    }
    if (lead.branch || lead.branch_name) {
      fields.push({ label: "Branch", value: lead.branch || lead.branch_name });
    }
    if (lead.notes || lead.remarks) {
      fields.push({ label: "Notes", value: lead.notes || lead.remarks, fullWidth: true });
    }

    return fields.filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-inter text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 py-1">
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
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
          >
            <FiPlus className="w-4 h-4" />
            <span>Add Lead</span>
          </Link>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpiCards.map((card) => (
          <div key={card.id} className="bg-white border border-slate-300 rounded-xl p-3.5 flex items-start gap-3 hover:border-slate-400 transition">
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
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">Loading real-time leads from database...</td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">No matching leads found.</td>
                </tr>
              ) : (
                filteredLeads.map((item: any) => {
                  const leadName = item.name || item.full_name || "Unknown";
                  const initial = leadName.charAt(0).toUpperCase();

                  return (
                    <tr
                      key={item.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`View details for lead ${leadName}`}
                      onClick={() => { setSelectedLead(item); setIsViewModalOpen(true); }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedLead(item);
                          setIsViewModalOpen(true);
                        }
                      }}
                      className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                    >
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Lead Details Modal */}
      {selectedLead && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedLead(null); }}
          title="Lead Details"
          subtitle={`ID: ${selectedLead.id}`}
          badge={{
            text: selectedLead.status || "New",
            variant: selectedLead.status === "Converted" ? "success" : selectedLead.status === "In Progress" ? "warning" : "info"
          }}
          fields={getLeadFields(selectedLead)}
        />
      )}
    </div>
  );
}