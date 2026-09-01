"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Layers,
  UserCheck,
  CheckCircle2,
  Users,
  FileText,
  ChevronRight,
  ChevronLeft,
  Filter,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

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
  status: "Active" | "Completed" | "Upcoming";
}

export default function BranchManagerBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Filters State
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [trainerFilter, setTrainerFilter] = useState("all");

  const [tempStatusFilter, setTempStatusFilter] = useState("all");
  const [tempCourseFilter, setTempCourseFilter] = useState("all");
  const [tempTrainerFilter, setTempTrainerFilter] = useState("all");
  const [showFilterPanel, setShowFilterPanel] = useState(false);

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

      if (error) console.warn("Fetch batches notice:", error);

      if (data && data.length > 0) {
        setBatches(
          data.map((b: any, idx: number) => ({
            id: b.id || `BTC-${idx + 1}`,
            name: b.name || b.batch_name || "Batch Name",
            code: b.code || b.batch_code || `BTC-${idx + 101}`,
            course: b.course || "Full Stack Web Development",
            trainer: b.trainer || b.trainer_name || "Priya Mehta",
            branch: b.branch || "New Delhi Branch",
            startDate: b.start_date || "2026-08-01",
            endDate: b.end_date || "2026-11-30",
            students: b.students_count || b.students || 0,
            maxSeats: b.max_seats || 30,
            status: b.status || "Active"
          }))
        );
      } else {
        setBatches([
          {
            id: "BTC-101",
            name: "Full Stack Web Dev - Batch 4",
            code: "FSWD-B4",
            course: "Full Stack Web Development",
            trainer: "Priya Mehta",
            branch: "New Delhi Branch",
            startDate: "2026-08-01",
            endDate: "2026-11-30",
            students: 24,
            maxSeats: 30,
            status: "Active"
          },
          {
            id: "BTC-102",
            name: "Data Science & AI - Batch 2",
            code: "DSAI-B2",
            course: "Data Science & AI",
            trainer: "Kavita Joshi",
            branch: "New Delhi Branch",
            startDate: "2026-08-15",
            endDate: "2026-12-15",
            students: 18,
            maxSeats: 25,
            status: "Upcoming"
          },
          {
            id: "BTC-103",
            name: "UI/UX Masterclass - Batch 1",
            code: "UIUX-B1",
            course: "UI/UX Design",
            trainer: "Donia Patel",
            branch: "New Delhi Branch",
            startDate: "2026-05-01",
            endDate: "2026-07-31",
            students: 20,
            maxSeats: 20,
            status: "Completed"
          }
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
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

  // Filtered Batches Calculation
  const filtered = useMemo(() => {
    return batches.filter((b) => {
      // 1. Search Query
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesSearch =
          b.name.toLowerCase().includes(searchLower) ||
          b.code.toLowerCase().includes(searchLower) ||
          b.course.toLowerCase().includes(searchLower) ||
          b.trainer.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // 2. Status Filter
      if (statusFilter !== "all" && b.status !== statusFilter) return false;

      // 3. Course Filter
      if (courseFilter !== "all" && b.course !== courseFilter) return false;

      // 4. Trainer Filter
      if (trainerFilter !== "all" && b.trainer !== trainerFilter) return false;

      return true;
    });
  }, [batches, search, statusFilter, courseFilter, trainerFilter]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, courseFilter, trainerFilter]);

  // Dynamic KPI Calculations
  const statsSummary = useMemo(() => {
    const total = batches.length;
    const active = batches.filter((b) => b.status === "Active").length;
    const completed = batches.filter((b) => b.status === "Completed").length;
    const totalStudents = batches.reduce((sum, b) => sum + (b.students || 0), 0);

    return {
      total,
      active,
      completed,
      totalStudents
    };
  }, [batches]);

  // Pagination details
  const totalPages = Math.ceil(filtered.length / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedBatches = filtered.slice(startIndex, startIndex + rowsPerPage);

  // Unique options for filter popover
  const courseOptions = useMemo(() => {
    const courses = Array.from(new Set(batches.map(b => b.course)));
    return [{ value: "all", label: "All Courses" }, ...courses.map(c => ({ value: c, label: c }))];
  }, [batches]);

  const trainerOptions = useMemo(() => {
    const trainers = Array.from(new Set(batches.map(b => b.trainer)));
    return [{ value: "all", label: "All Trainers" }, ...trainers.map(t => ({ value: t, label: t }))];
  }, [batches]);

  const getStatusBadgeStyle = (status: Batch["status"]) => {
    switch (status) {
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Upcoming":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Completed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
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
              Branch Batches Overview
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Real-time directory of student batches created by Admission Managers and assigned Trainers.
            </p>
          </div>
        </div>

        {/* ── 2. KPI Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Batches</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.active}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Batches</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.completed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Completed Batches</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.totalStudents}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Students</span>
            </div>
          </div>
        </div>

        {/* ── 3. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search batches by name, code, course, trainer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempStatusFilter(statusFilter);
                    setTempCourseFilter(courseFilter);
                    setTempTrainerFilter(trainerFilter);
                  }
                  setShowFilterPanel(!showFilterPanel);
                }}
                className={`h-9 px-3 border rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                  showFilterPanel
                    ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20"
                    : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
                }`}
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
              </button>

              {/* Filter Popover Dropdown */}
              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">
                    Filter Batches
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Status
                    </label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "all", label: "All Statuses" },
                        { value: "Active", label: "Active" },
                        { value: "Upcoming", label: "Upcoming" },
                        { value: "Completed", label: "Completed" }
                      ]}
                      size="sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Course
                    </label>
                    <EduSelect
                      value={tempCourseFilter}
                      onChange={(val) => setTempCourseFilter(val)}
                      placeholder="All Courses"
                      options={courseOptions}
                      size="sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Assigned Trainer
                    </label>
                    <EduSelect
                      value={tempTrainerFilter}
                      onChange={(val) => setTempTrainerFilter(val)}
                      placeholder="All Trainers"
                      options={trainerOptions}
                      size="sm"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempStatusFilter("all");
                        setTempCourseFilter("all");
                        setTempTrainerFilter("all");
                        setStatusFilter("all");
                        setCourseFilter("all");
                        setTrainerFilter("all");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter(tempStatusFilter);
                        setCourseFilter(tempCourseFilter);
                        setTrainerFilter(tempTrainerFilter);
                        setShowFilterPanel(false);
                      }}
                      className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Batches
            </div>
          </div>
        </div>

        {/* ── 4. Batches Table Card (Content-driven height) ──────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading batches from database...
            </div>
          ) : paginatedBatches.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              {search || statusFilter !== "all" || courseFilter !== "all" || trainerFilter !== "all"
                ? "No batches match your filters."
                : "No batches found."}
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Batch Name</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Assigned Trainer</th>
                    <th className="py-3 px-4 text-center">Students</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedBatches.map((b) => (
                    <tr key={b.code} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4 font-bold text-slate-800">{b.name}</td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#613AF5]">{b.code}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{b.course}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-[11px] font-semibold border border-indigo-200">
                          <UserCheck className="h-3 w-3 text-indigo-500" />
                          {b.trainer}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-900">
                        {b.students} / {b.maxSeats}
                      </td>
                      <td className="py-3 px-4 text-center">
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
          {!loading && paginatedBatches.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filtered.length)} of {filtered.length} batches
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
    </div>
  );
}
