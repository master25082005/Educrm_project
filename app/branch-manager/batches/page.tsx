"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Layers,
  CheckCircle2,
  Users,
  FileText,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";

interface Batch {
  id: string;
  name: string;
  code: string;
  course: string;
  trainer: string;
  branch: string;
  startDate: string;
  endDate: string;
  students: number;
  maxSeats: number;
  status: string;
  rawRecord?: any;
}

export default function BranchManagerBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Read-Only Modal State
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("batches")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching batches:", error.message || error);
      }

      if (data && data.length > 0) {
        setBatches(
          data.map((b: any, idx: number) => ({
            id: b.id || `BTC-${idx + 1}`,
            name: b.name || b.batch_name || "Batch",
            code: b.code || b.batch_code || `BTC-${idx + 101}`,
            course: b.course || b.course_name || "General",
            trainer: b.trainer || b.trainer_name || "Unassigned",
            branch: b.branch || b.branch_name || "Main Branch",
            startDate: b.start_date || (b.created_at ? new Date(b.created_at).toLocaleDateString() : ""),
            endDate: b.end_date || "Ongoing",
            students: b.students_count || b.students || 0,
            maxSeats: b.max_seats || 30,
            status: b.status || "Active",
            rawRecord: b
          }))
        );
      } else {
        setBatches([]);
      }
    } catch (err: any) {
      console.error("Fetch batches exception:", err?.message || err);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
    const channel = supabase
      .channel("bm-batches-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () => fetchBatches())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.code.toLowerCase().includes(search.toLowerCase()) ||
        b.course.toLowerCase().includes(search.toLowerCase()) ||
        b.trainer.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        b.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [batches, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const statsSummary = useMemo(() => {
    const total = filteredBatches.length;
    const active = filteredBatches.filter((b) => b.status === "Active").length;
    const completed = filteredBatches.filter((b) => b.status === "Completed").length;
    const upcoming = filteredBatches.filter((b) => b.status === "Upcoming").length;
    return { total, active, completed, upcoming };
  }, [filteredBatches]);

  const totalPages = Math.ceil(filteredBatches.length / rowsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredBatches.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredBatches, currentPage, rowsPerPage]);

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Upcoming":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Completed":
        return "bg-slate-100 text-slate-700 border-slate-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getBatchFields = (b: Batch): DetailField[] => {
    if (!b) return [];
    return [
      { label: "Batch Name", value: b.name },
      { label: "Batch Code", value: b.code },
      { label: "Course", value: b.course },
      { label: "Assigned Trainer", value: b.trainer },
      { label: "Branch", value: b.branch },
      { label: "Start Date", value: b.startDate },
      { label: "End Date", value: b.endDate },
      { label: "Enrolled Students", value: `${b.students} Students` },
      { label: "Seat Capacity", value: `${b.maxSeats} Seats` },
      { label: "Batch Status", value: b.status }
    ].filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans">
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
              <span className="text-[10px] font-bold text-[#64748B]">Batches</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Batches Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Monitor active and upcoming class batches for your branch.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Batches</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.active}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Batches</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.upcoming}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Upcoming</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center border border-slate-200 flex-shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.completed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Completed</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by batch name, code, course or trainer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "all", label: "All Statuses" },
                  { value: "active", label: "Active" },
                  { value: "upcoming", label: "Upcoming" },
                  { value: "completed", label: "Completed" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredBatches.length} Batches
            </div>
          </div>
        </div>

        {/* Table Card (Clickable Rows) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading batches from Supabase...
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No batches found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Batch Code</th>
                    <th className="py-3 px-4">Batch Name</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Trainer</th>
                    <th className="py-3 px-4">Schedule / Dates</th>
                    <th className="py-3 px-4">Students</th>
                    <th className="py-3 px-4 rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedData.map((b) => (
                    <tr
                      key={b.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`View details for batch ${b.name}`}
                      onClick={() => { setSelectedBatch(b); setIsViewModalOpen(true); }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedBatch(b);
                          setIsViewModalOpen(true);
                        }
                      }}
                      className="hover:bg-slate-50 transition-colors duration-150 cursor-pointer focus:outline-none focus:bg-slate-50"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#613AF5]">{b.code}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">{b.name}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{b.course}</td>
                      <td className="py-3 px-4 text-slate-700 font-semibold">{b.trainer}</td>
                      <td className="py-3 px-4 text-slate-500 font-medium">{b.startDate} {b.endDate ? `- ${b.endDate}` : ""}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{b.students} / {b.maxSeats}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedData.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredBatches.length)} of {filteredBatches.length} batches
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

      {/* Read-Only Batch Details Modal */}
      {selectedBatch && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedBatch(null); }}
          title="Batch Details"
          subtitle={`Code: ${selectedBatch.code}`}
          badge={{
            text: selectedBatch.status,
            variant: selectedBatch.status === "Active" ? "success" : "info"
          }}
          fields={getBatchFields(selectedBatch)}
        />
      )}
    </div>
  );
}
