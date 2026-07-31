"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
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
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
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
  const { batches, courses } = initialData;

  // Filter States
  const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Cancelled">("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All Courses");

  // Modal & Dropdown States
  const [viewingBatch, setViewingBatch] = useState<Batch | null>(null);
  const [viewingStudents, setViewingStudents] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);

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



  // Filtering Batches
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

      // Course Filter
      if (selectedCourse !== "All Courses" && b.course !== selectedCourse) return false;

      return true;
    });
  }, [batches, activeTab, searchTerm, selectedCourse]);

  const getBorderColorClass = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("python")) return "bg-purple-500";
    if (n.includes("structures")) return "bg-emerald-500";
    if (n.includes("development")) return "bg-blue-500";
    if (n.includes("learning")) return "bg-amber-500";
    if (n.includes("science")) return "bg-pink-500";
    if (n.includes("database")) return "bg-slate-400";
    return "bg-[#613AF5]";
  };

  const getProgressBarColorClass = (status: string, name: string) => {
    if (status === "Cancelled") return "bg-slate-200";
    if (status === "Completed") return "bg-emerald-500";
    const n = name.toLowerCase();
    if (n.includes("learning")) return "bg-amber-500";
    if (n.includes("structures")) return "bg-blue-500";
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

  const renderBatchIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("python") || n.includes("development")) {
      return (
        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 2C8.75 2 8.35 2.15 7.15 3.35C5.95 4.55 5.95 5.2 5.95 7.7H10.1V8.35H4.4C2.9 8.35 2.15 9.1 2.15 10.6C2.15 12.4 2.15 13.4 2.15 14.6C2.15 15.9 3.15 16.9 4.4 16.9H5.9V15.15C5.9 12.85 7.8 10.95 10.1 10.95H14.25V7.6C14.25 5.05 13.85 4.65 12.35 3.35C11.1 2.1 10.75 2 12 2Z"
              fill="#3572A5"
            />
            <path
              d="M12 22C15.25 22 15.65 21.85 16.85 20.65C18.05 19.45 18.05 18.8 18.05 16.3H13.9V15.65H19.6C21.1 15.65 21.85 14.9 21.85 13.4C21.85 11.6 21.85 10.6 21.85 9.4C21.85 8.1 20.85 7.1 19.6 7.1H18.1V8.85C18.1 11.15 16.2 13.05 13.9 13.05H9.75V16.4C9.75 18.95 10.15 19.35 11.65 20.65C12.9 21.9 13.25 22 12 22Z"
              fill="#F9D13E"
            />
            <circle cx="9.2" cy="5.8" r="0.65" fill="white" />
            <circle cx="14.8" cy="18.2" r="0.65" fill="black" />
          </svg>
        </div>
      );
    }
    if (n.includes("structures") || n.includes("data")) {
      return (
        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M4 6C4 4.34315 7.58172 3 12 3C16.4183 3 20 4.34315 20 6M4 6C4 7.65685 7.58172 9 12 9C16.4183 9 20 7.65685 20 6M4 6V11C4 12.6569 7.58172 14 12 14C16.4183 14 20 12.6569 20 11V6M4 11V16C4 17.6569 7.58172 19 12 19C16.4183 19 20 17.6569 20 16V11"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z"
            stroke="#64748B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9 11L11 13L15 9" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  };

  return (
    <TrainerPageLayout scrollable={false}>
      {/* Header Title Section */}
      <PageHeader title="My Batches" description="Manage and monitor all your batches in one place." />

      {/* Grid container */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden select-none transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Tabs Row */}
        <div className="flex items-center border-b border-[#E2E8F0] flex-shrink-0 select-none px-6 pt-3.5 bg-slate-50/10 overflow-x-auto no-scrollbar">
          <div className="flex gap-6 w-max">
            {(["All", "Active", "Upcoming", "Completed", "Cancelled"] as const).map((tab) => {
              const label = tab === "All" ? "All Batches" : tab;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-3 text-[11px] font-extrabold transition-all relative border-b-[3px] border-transparent cursor-pointer",
                    isActive ? "text-[#613AF5] border-[#613AF5]" : "text-[#64748B] hover:text-[#1E1B4B]"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0 p-4 border-b border-[#e2e8f0] bg-white">
          <div className="relative w-full sm:max-w-xs select-none">
            <input
              type="text"
              placeholder="Search batches..."
              className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs bg-white select-none transition-all duration-300 hover:border-[#613AF5]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          </div>

          {/* Course Filter Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold text-[#64748B]">Course:</span>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="text-[11px] h-10 font-extrabold border border-[#E2E8F0] rounded-xl px-3.5 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer"
            >
              <option value="All Courses">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cards List Container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar">
          {filteredBatches.length > 0 ? (
            filteredBatches.map((batch) => {
              const actionItems = [
                {
                  label: "View Details",
                  icon: Eye,
                  onClick: () => handleViewDetails(batch),
                },
              ];

              return (
                <div
                  key={batch.id}
                  className="relative bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl py-3.5 px-4 flex items-center justify-between shadow-xs transition-all duration-200"
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl ${getBorderColorClass(batch.name)}`} />

                  {/* Batch Identity Detail */}
                  <div className="flex items-center w-[280px] xl:w-[340px] flex-shrink-0 pr-3">
                    {renderBatchIcon(batch.name)}

                    <div className="ml-3 min-w-0 space-y-1 text-left">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight leading-none">
                          {batch.name}
                        </h3>
                      </div>

                      <p className="text-[10px] font-semibold text-[#64748B]">
                        Code: <span className="text-[#475569]">{batch.code}</span> &nbsp;•&nbsp; {batch.course}
                      </p>

                      <div className="flex flex-col gap-1 text-[9px] font-semibold text-[#64748B]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {batch.startDate} – {batch.endDate} &nbsp;•&nbsp; {batch.days}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {batch.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Info Columns & Status pill */}
                  <div className="flex-1 flex items-center justify-between text-left pl-4">
                    {/* Students count */}
                    <div className="w-14">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Students</span>
                      <p className="text-[12px] font-extrabold text-[#1E1B4B] leading-none">
                        {batch.studentsEnrolled} <span className="text-[#94A3B8] font-semibold">/ {batch.studentsCapacity}</span>
                      </p>
                    </div>

                    {/* Attendance Average */}
                    <div className="w-24">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Attendance Avg.</span>
                      <div className="flex items-center gap-1 leading-none">
                        <span className="text-[12px] font-extrabold text-[#1E1B4B]">{batch.attendanceAvg}%</span>
                        {batch.attendanceTrendDirection === "up" && (
                          <span className="text-[7.5px] font-black text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded flex items-center leading-none">
                            {batch.attendanceTrend}
                          </span>
                        )}
                        {batch.attendanceTrendDirection === "down" && (
                          <span className="text-[7.5px] font-black text-rose-600 bg-rose-50 px-1 py-0.5 rounded flex items-center leading-none">
                            {batch.attendanceTrend}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-28">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Progress</span>
                      <span className="text-[11.5px] font-extrabold text-[#1E1B4B] block leading-none">{batch.progress}%</span>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div
                          className={`h-full ${getProgressBarColorClass(batch.status, batch.name)}`}
                          style={{ width: `${batch.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Status Badging */}
                    <div className="w-16 text-center">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Status</span>
                      <Badge variant={getStatusBadgeVariant(batch.status)}>{batch.status}</Badge>
                    </div>

                    {/* Actions ellipsis */}
                    <div className="flex items-center">
                      <ActionMenu items={actionItems} align="end" side="bottom" />
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="No Batches Found"
              description="There are no batches matching your criteria."
              icon={BookOpen}
            />
          )}
        </div>
      </div>

      {/* Viewing details Modal */}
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
