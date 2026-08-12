"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Download,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  UserMinus,
  Search,
  BookOpen,
  AlertCircle,
  Tag,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AssignmentDetailsResult } from "../types";
import { STATUS_BADGES } from "../constants";
import { deleteAssignment } from "../actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/badge";
import SectionCard from "@/components/ui/SectionCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

interface AssignmentDetailsClientProps {
  initialData: AssignmentDetailsResult;
  assignmentId: string;
}

export default function AssignmentDetailsClient({
  initialData,
  assignmentId,
}: AssignmentDetailsClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteAssignment(assignmentId);
      if (!res.success) {
        setDeleteError(res.message || "Failed to delete assignment.");
        setIsDeleting(false);
      } else {
        setIsDeleteDialogOpen(false);
        router.push(res.redirectTo || "/trainer/assignments");
        router.refresh();
      }
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteError("An unexpected error occurred during deletion.");
      setIsDeleting(false);
    }
  };

  const { details, attachments, submissions, summary } = initialData;

  // Filter student submissions list
  let filteredSubmissions = submissions;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredSubmissions = filteredSubmissions.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q)
    );
  }

  if (statusFilter !== "All") {
    filteredSubmissions = filteredSubmissions.filter((s) => s.status === statusFilter);
  }

  const getStatusBadge = (statusStr: string) => {
    return STATUS_BADGES[statusStr] || "bg-slate-100 text-slate-600";
  };

  const getSubmissionStatusBadge = (status: string) => {
    switch (status) {
      case "Graded":
        return "bg-purple-50 text-purple-600 border border-purple-100";
      case "Submitted":
        return "bg-amber-50 text-amber-600 border border-amber-100";
      case "Pending":
      default:
        return "bg-slate-50 text-slate-400 border border-slate-100";
    }
  };

  const InfoRow = ({
    icon: RowIcon,
    label,
    value,
    className,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: React.ReactNode;
    className?: string;
  }) => (
    <div
      className={cn(
        "flex items-start gap-3 p-3.5 bg-[#F8FAFC] rounded-xl border border-[#e2e8f0]",
        className
      )}
    >
      <div className="w-7 h-7 rounded-lg bg-white border border-[#e2e8f0] flex items-center justify-center flex-shrink-0 mt-0.5">
        <RowIcon className="w-3.5 h-3.5 text-[#613AF5]" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="text-[9.5px] font-bold text-[#64748B] uppercase tracking-wider mb-0.5">
          {label}
        </div>
        <div className="text-[12px] font-extrabold text-[#1E1B4B] leading-snug break-words">
          {value || <span className="text-[#94A3B8] font-semibold">—</span>}
        </div>
      </div>
    </div>
  );

  return (
    <TrainerPageLayout scrollable={true} className="gap-6 pb-8 pr-2">
      {/* Header Row */}
      <PageHeader
        title={details.title}
        description="Assignment details and student submission roster."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/trainer/assignments/${assignmentId}/edit`)}
            >
              Edit Assignment
            </Button>
            <Button variant="danger" onClick={() => setIsDeleteDialogOpen(true)}>
              Delete
            </Button>
          </div>
        }
      />

      {deleteError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">Deletion Error</span>
            {deleteError}
          </div>
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Left Column: Details & Description */}
        <div className="lg:col-span-2 space-y-5 flex flex-col justify-between">
          <SectionCard
            title="General Information"
            subtitle="Assignment description and core attributes."
            className="h-full flex-1"
          >
            <div className="space-y-4">
              <div className="text-[12.5px] font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">
                {details.description || <em className="text-slate-400">No description provided.</em>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px] font-bold mt-5 border-t border-slate-100 pt-4">
                <InfoRow icon={Tag} label="Course" value={details.courseName} />
                <InfoRow icon={ClipboardList} label="Batch" value={details.batchName} />
                <InfoRow icon={BookOpen} label="Class" value={details.className} />
                <InfoRow icon={Award} label="Total Marks" value={details.totalMarks ?? "—"} />
                <InfoRow icon={Calendar} label="Due Date" value={`${details.dueDate} ${details.dueTime}`} />
                <InfoRow icon={Clock} label="Created" value={details.createdDate} />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right Column: Statistics & Attachments */}
        <div className="space-y-5 flex flex-col">
          {/* Submission Rate Widget */}
          <SectionCard title="Submission Rate" className="flex-grow">
            <div className="flex items-center gap-6">
              <div
                className="w-24 h-24 rounded-full relative flex items-center justify-center flex-shrink-0"
                style={{
                  background: `conic-gradient(#10B981 0% ${summary.submissionRate}%, #E2E8F0 ${summary.submissionRate}% 100%)`,
                }}
              >
                <div className="w-[72px] h-[72px] bg-white rounded-full flex flex-col items-center justify-center absolute shadow-inner">
                  <span className="text-[18px] font-black text-[#1E1B4B] leading-none mb-0.5">
                    {summary.submissionRate}%
                  </span>
                  <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-tight">Rate</span>
                </div>
              </div>
              <div className="flex-1 space-y-2 text-[11px] font-bold">
                <div className="flex justify-between">
                  <span className="text-slate-500">Submitted</span>
                  <span>
                    {summary.submitted} / {summary.totalStudents}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Graded</span>
                  <span>
                    {summary.graded} / {summary.submitted}
                  </span>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Attachments Section */}
          <SectionCard title={`Attachments (${attachments.length})`} className="flex-grow">
            <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar pr-1 flex-1">
              {attachments.length > 0 ? (
                attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-2 border border-slate-100 rounded-lg text-[11px] font-bold bg-slate-50/40 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="text-[#1E1B4B] block truncate" title={att.fileName}>
                          {att.fileName}
                        </span>
                        <span className="text-slate-400 font-semibold text-[9.5px]">
                          {att.fileSizeStr}
                        </span>
                      </div>
                    </div>
                    {att.downloadUrl && (
                      <a
                        href={att.downloadUrl}
                        download={att.fileName}
                        className="p-1 rounded-md text-slate-400 hover:text-[#613AF5] hover:bg-white border border-transparent hover:border-slate-150 transition-all shadow-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 font-semibold text-[11.5px] italic">
                  No attachments linked.
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      {/* KPI statistics cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-5 mb-5 w-full">
        <KpiCard title="Total Students" value={summary.totalStudents} icon={BookOpen} color="text-indigo-600" bgColor="bg-indigo-50" />
        <KpiCard title="Submitted" value={summary.submitted} icon={CheckCircle2} color="text-emerald-600" bgColor="bg-emerald-50" />
        <KpiCard title="Pending" value={summary.pending} icon={UserMinus} color="text-rose-500" bgColor="bg-rose-50" />
        <KpiCard title="Graded" value={summary.graded} icon={Award} color="text-purple-600" bgColor="bg-purple-50" />
      </div>

      {/* Student Submissions List Table */}
      <div className="bg-white border border-[#e2e8f0] shadow-sm rounded-2xl overflow-hidden mt-4">
        {/* Table Filters Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 bg-slate-50/50 border-b border-slate-100">
          <h4 className="text-[12px] font-black text-[#07104d] leading-none uppercase tracking-wider">
            Student Submissions
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none h-full text-[#94A3B8] w-3.5" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-48 pl-8 pr-3 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-semibold placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white transition-all h-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-extrabold text-[#1E1B4B] bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] h-9"
            >
              <option value="All">All Statuses</option>
              <option value="Graded">Graded</option>
              <option value="Submitted">Submitted</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Semantic Table List */}
        <DataTable hasData={filteredSubmissions.length > 0}>
          <thead>
            <tr className="bg-slate-50/30 border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[9px] font-bold">
              <th scope="col" className="py-3 pl-6 font-extrabold text-left">Student</th>
              <th scope="col" className="py-3 font-extrabold text-left">Roll Number</th>
              <th scope="col" className="py-3 font-extrabold text-left">Status</th>
              <th scope="col" className="py-3 font-extrabold text-left">Submitted At</th>
              <th scope="col" className="py-3 pr-6 text-center font-extrabold">Marks Obtained</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9] text-[11px] font-bold text-slate-800">
            {filteredSubmissions.map((sub, index) => (
              <tr key={index} className="hover:bg-slate-50/20 transition-colors">
                <td className="py-3 pl-6 text-left">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={sub.avatar}
                      alt={sub.studentName}
                      className="w-7 h-7 rounded-full object-cover border border-slate-100 flex-shrink-0"
                    />
                    <span className="text-[11.5px] font-bold text-[#1E1B4B]">{sub.studentName}</span>
                  </div>
                </td>
                <td className="py-3 text-left text-slate-600 font-semibold">{sub.rollNumber}</td>
                <td className="py-3 text-left">
                  <span
                    className={cn(
                      "inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border border-transparent",
                      getSubmissionStatusBadge(sub.status)
                    )}
                  >
                    {sub.status}
                  </span>
                </td>
                <td className="py-3 text-left text-slate-500 font-semibold">{sub.submittedAt}</td>
                <td className="py-3 pr-6 text-center">
                  <span
                    className={cn(
                      "text-[12.5px] font-extrabold",
                      sub.status === "Graded" ? "text-[#613AF5]" : "text-slate-400"
                    )}
                  >
                    {sub.marks}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>

      {/* Confirm Deletion Modal Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Assignment"
        description={`Are you sure you want to delete "${details.title}"? This will permanently delete all related attachment files from storage. This action cannot be undone.`}
        confirmLabel="Delete Assignment"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />
    </TrainerPageLayout>
  );
}
