"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  ChevronDown,
  Calendar,
  Clock,
  Users,
  Eye,
  X,
  BookOpen,
} from "lucide-react";
import { Batch, Student, BatchesPageData } from "./types";
import { fetchBatchStudentsDetails } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UniversalFilterCard, { FilterDropdown } from "@/components/ui/UniversalFilterCard";
import Pagination from "@/components/ui/Pagination";
import DataTable from "@/components/ui/DataTable";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

interface BatchesClientProps {
  initialData: BatchesPageData;
}

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const getAvatarBgColor = (name: string) => {
  const colors = [
    "bg-[#F5F2FF] text-[#613AF5] border-[#613AF5]/20",
    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bg-blue-50 text-blue-700 border-blue-200",
    "bg-amber-50 text-amber-700 border-amber-200",
    "bg-rose-50 text-rose-700 border-rose-200",
  ];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return colors[sum % colors.length];
};

export default function BatchesClient({ initialData }: BatchesClientProps) {
  const router = useRouter();
  const batches = initialData?.batches || [];
  const courses = initialData?.courses || [];

  // Filter States
  const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Cancelled">("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const courseDropdownRef = useRef<HTMLDivElement>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  // Modal States
  const [viewingBatch, setViewingBatch] = useState<Batch | null>(null);
  const [viewingStudents, setViewingStudents] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);

  // Click outside listener for course dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (courseDropdownRef.current && !courseDropdownRef.current.contains(e.target as Node)) {
        setIsCourseDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Escape key handler to close modal & dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewingBatch(null);
        setIsCourseDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, selectedCourseId]);

  // Load students dynamically when viewing details
  const handleViewDetails = async (batch: Batch) => {
    setViewingBatch(batch);
    setIsLoadingStudents(true);
    setViewingStudents([]);
    try {
      const students = await fetchBatchStudentsDetails(batch.id);
      setViewingStudents(students);
    } catch (err) {
      console.error("Error loading batch students:", err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  // Derive all unique courses with consistent IDs from server courses and trainer batches
  const courseOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();

    (courses || []).forEach((c) => {
      if (c?.name && c.name !== "All Courses") {
        const id = c.id || c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        map.set(id, { id, name: c.name });
      }
    });

    (batches || []).forEach((b) => {
      if (b?.course && b.course !== "No Course" && b.course !== "All Courses") {
        const id = b.courseId || b.course.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        if (!map.has(id)) {
          map.set(id, { id, name: b.course });
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [courses, batches]);

  // Filtering Batches using ID comparison
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      // Tab Filtering
      if (activeTab === "Active" && b.status !== "Live") return false;
      if (activeTab === "Upcoming" && b.status !== "Upcoming") return false;
      if (activeTab === "Completed" && b.status !== "Completed") return false;
      if (activeTab === "Cancelled" && b.status !== "Cancelled") return false;

      // Search Filter
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (!b.name.toLowerCase().includes(q) && !b.code.toLowerCase().includes(q)) return false;
      }

      // Course ID Filter
      if (selectedCourseId !== "all") {
        const batchCourseId = b.courseId || b.course.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        if (batchCourseId !== selectedCourseId) return false;
      }

      return true;
    });
  }, [batches, activeTab, searchTerm, selectedCourseId]);

  // Client-side paginated batches
  const paginatedBatches = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredBatches.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredBatches, currentPage]);

  const getProgressBarColorClass = (status: string) => {
    if (status === "Cancelled") return "bg-slate-200";
    if (status === "Completed") return "bg-emerald-500";
    return "bg-[#613AF5]";
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Live":
        return "active";
      case "Upcoming":
        return "scheduled";
      case "Completed":
        return "completed";
      case "Cancelled":
        return "cancelled";
      default:
        return "default";
    }
  };

  const selectedOption = courseOptions.find((c) => c.id === selectedCourseId);
  const selectedCourseLabel = selectedCourseId === "all" ? "Course" : (selectedOption ? selectedOption.name : "Course");

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* ── 1. Page Header ─────────────────────────────────────────────── */}
      <PageHeader
        title="My Batches"
        description="Manage and monitor all your batches in one place."
      />

      {/* ── 2. Unified Filter Card ─────────────────────────────────────── */}
      <UniversalFilterCard
        tabs={[
          { id: "all", label: "All Batches" },
          { id: "active", label: "Active" },
          { id: "upcoming", label: "Upcoming" },
          { id: "completed", label: "Completed" },
          { id: "cancelled", label: "Cancelled" },
        ]}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab as any);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search batches..."
        searchValue={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchAriaLabel="Search batches"
        filters={
          <FilterDropdown
            label="All Courses"
            value={selectedCourseId}
            options={[
              { id: "all", label: "All Courses" },
              ...courseOptions.map((c) => ({
                id: c.id,
                label: c.name,
              })),
            ]}
            onChange={(id) => {
              setSelectedCourseId(id);
              setCurrentPage(1);
            }}
            ariaLabel="Filter by course"
          />
        }
        count={filteredBatches.length}
        countLabel="Batches"
      />
      {/* ── End Unified Filter Card ────────────────────────────────────── */}

      {/* ── 3. Table & Pagination Card Section ─────────────────────────── */}
      <div className="flex flex-col flex-grow w-full">
        <DataTable
          hasData={paginatedBatches.length > 0}
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
                <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
                  <BookOpen className="w-7 h-7 text-[#613AF5]" />
                </div>

                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
                  No Batches Found
                </h3>

                <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
                  There are currently no batches matching your selected filters.
                </p>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] select-none">
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "260px" }}
              >
                BATCH / COURSE
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "180px", width: "180px" }}
              >
                SCHEDULE
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "100px", width: "100px" }}
              >
                STUDENTS
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "150px", width: "150px" }}
              >
                PROGRESS
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "110px", width: "110px" }}
              >
                ATTENDANCE
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "100px", width: "100px" }}
              >
                STATUS
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-center align-middle"
                style={{ minWidth: "80px", width: "80px" }}
              >
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody className="text-[11px] font-bold text-slate-800 divide-y divide-[#F1F5F9]">
            {paginatedBatches.map((batch) => {
              const actionItems = [
                {
                  label: "View Details",
                  icon: Eye,
                  onClick: () => handleViewDetails(batch),
                },
              ];

              return (
                <tr
                  key={batch.id}
                  className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                  onClick={() => handleViewDetails(batch)}
                >
                  {/* BATCH / COURSE */}
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-black text-[10px] flex-shrink-0 select-none">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                          {batch.name}
                        </div>
                        <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-0.5">
                          Code: {batch.code} &nbsp;•&nbsp; {batch.course}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* SCHEDULE */}
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#1E1B4B]">
                        <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                        {batch.startDate} – {batch.endDate}
                      </span>
                      <span className="flex items-center gap-1.5 text-[9px] font-bold text-[#64748B]">
                        <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                        {batch.time} &nbsp;•&nbsp; {batch.days}
                      </span>
                    </div>
                  </td>

                  {/* STUDENTS */}
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <span className="text-[10.5px] font-extrabold text-[#1E1B4B]">
                      {batch.studentsEnrolled}{" "}
                      <span className="text-[#94A3B8] font-semibold">/ {batch.studentsCapacity}</span>
                    </span>
                  </td>

                  {/* PROGRESS */}
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <div className="w-[140px]">
                      <span className="text-[10.5px] font-extrabold text-[#1E1B4B] block mb-1">
                        {batch.progress}%
                      </span>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={cn("h-full transition-all duration-500", getProgressBarColorClass(batch.status))}
                          style={{ width: `${batch.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* ATTENDANCE */}
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10.5px] font-extrabold text-[#1E1B4B]">
                        {batch.attendanceAvg}%
                      </span>
                      {batch.attendanceTrendDirection === "up" && (
                        <span className="text-[7.5px] font-black text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded leading-none">
                          {batch.attendanceTrend}
                        </span>
                      )}
                      {batch.attendanceTrendDirection === "down" && (
                        <span className="text-[7.5px] font-black text-rose-600 bg-rose-50 px-1 py-0.5 rounded leading-none">
                          {batch.attendanceTrend}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <Badge variant={getStatusBadgeVariant(batch.status)}>{batch.status}</Badge>
                  </td>

                  {/* ACTIONS */}
                  <td
                    className="px-5 py-4 whitespace-nowrap align-middle text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionMenu items={actionItems} align="end" side="bottom" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>

        {/* Pagination matching My Classes */}
        <Pagination
          currentPage={currentPage}
          totalCount={filteredBatches.length}
          itemsPerPage={PAGE_SIZE}
          onPageChange={(newPage) => setCurrentPage(newPage)}
        />
      </div>

      {/* ── 4. View Details Modal ───────────────────────────────────────── */}
      {viewingBatch && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[420px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setViewingBatch(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-1 text-left">
              {viewingBatch.name}
            </h3>
            <span className="text-[10px] font-extrabold text-[#64748B] block mb-5 text-left">
              Code: {viewingBatch.code}
            </span>

            <div className="space-y-4 text-[11px] font-bold text-[#475569] text-left">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Course</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.course}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Branch / Mode</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.branch}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Timings</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.time}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Days</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.days}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Start Date</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.startDate}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">End Date</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.endDate}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Students Enrolled</span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewingBatch.studentsEnrolled} / {viewingBatch.studentsCapacity}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Attendance Avg.</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingBatch.attendanceAvg}%</span>
                </div>
              </div>
            </div>

            {/* Enrolled Students List */}
            <div className="mt-6 border-t border-[#F1F5F9] pt-4 text-left">
              <h4 className="text-[9.5px] font-extrabold text-[#94A3B8] uppercase tracking-wider mb-3">
                Enrolled Students ({viewingBatch.studentsEnrolled})
              </h4>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 no-scrollbar">
                {isLoadingStudents ? (
                  <div className="py-6 text-center text-slate-400 text-[11px] font-medium flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 bg-[#613AF5] rounded-full animate-ping flex-shrink-0"></span>
                    Loading enrolled students...
                  </div>
                ) : viewingStudents.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 text-[11px] font-medium">
                    No active students enrolled.
                  </div>
                ) : (
                  viewingStudents.map((student) => (
                    <div
                      key={student.id}
                      className="grid grid-cols-12 gap-2 items-center p-2 hover:bg-slate-50 rounded-xl border border-[#F1F5F9] transition"
                    >
                      {/* Student Info Column */}
                      <div className="col-span-6 flex items-center gap-2 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold border flex-shrink-0 ${getAvatarBgColor(
                            student.name
                          )}`}
                        >
                          {getInitials(student.name)}
                        </div>
                        <div className="leading-none min-w-0">
                          <span className="text-[11px] font-bold text-[#1E1B4B] block truncate">{student.name}</span>
                        </div>
                      </div>

                      {/* Attendance Column */}
                      <div className="col-span-3 text-right leading-none pr-1">
                        <span className="text-[8px] font-bold text-[#64748B] block mb-0.5">Attendance</span>
                        <span className="text-[10px] font-extrabold text-[#1E1B4B]">{student.attendance}%</span>
                      </div>

                      {/* Performance Badge Column */}
                      <div className="col-span-3 flex justify-end">
                        <span
                          className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[8.5px] font-extrabold leading-none w-[80px] h-[22px] text-center border ${
                            student.performance === "Excellent"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : student.performance === "Good"
                              ? "bg-blue-50 text-blue-700 border-blue-100"
                              : student.performance === "Average"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}
                        >
                          {student.performance}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6 pt-3 border-t border-[#F1F5F9]">
              <Button variant="outline" onClick={() => setViewingBatch(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}
