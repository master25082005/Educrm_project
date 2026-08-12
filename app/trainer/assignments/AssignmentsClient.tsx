"use client";

import React, { useState, useEffect, useTransition, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Clock,
  CheckSquare,
  Eye,
  Trash2,
  FileCheck,
  Calendar,
  Plus,
  Search,
  Filter,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AssignmentItem, AssignmentKPIMetrics, DropdownFilters } from "./types";
import { STATUS_TABS } from "./constants";
import { getTrainerAssignments, deleteAssignment } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import ActionMenu from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/badge";
import Pagination from "@/components/ui/Pagination";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UniversalFilterCard, { FilterDropdown } from "@/components/ui/UniversalFilterCard";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import DataTable from "@/components/ui/DataTable";

interface AssignmentsClientProps {
  initialRecords: AssignmentItem[];
  initialStats: AssignmentKPIMetrics;
  initialSubmissionStats: { submitted: number; pending: number; total: number; submissionRate: number };
  initialTotalCount: number;
  filtersList: DropdownFilters;
}

export default function AssignmentsClient({
  initialRecords,
  initialStats,
  initialSubmissionStats,
  initialTotalCount,
  filtersList,
}: AssignmentsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("All Assignments");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState("All Classes");
  const [filterBatch, setFilterBatch] = useState("All Batches");
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false);
  const [isBatchDropdownOpen, setIsBatchDropdownOpen] = useState(false);
  const classDropdownRef = useRef<HTMLDivElement>(null);
  const batchDropdownRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (classDropdownRef.current && !classDropdownRef.current.contains(e.target as Node)) {
        setIsClassDropdownOpen(false);
      }
      if (batchDropdownRef.current && !batchDropdownRef.current.contains(e.target as Node)) {
        setIsBatchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsClassDropdownOpen(false);
        setIsBatchDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [records, setRecords] = useState<AssignmentItem[]>(initialRecords);
  const [stats, setStats] = useState<AssignmentKPIMetrics>(initialStats);
  const [submissionStats, setSubmissionStats] = useState(initialSubmissionStats);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteAssignment(deleteTarget.id);
      if (res.success) {
        setDeleteTarget(null);
        setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setTotalCount((prev) => Math.max(0, prev - 1));
        setStats((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
        showToast("Assignment deleted successfully!");
        router.refresh();
      } else {
        setDeleteError(res.message || "Failed to delete assignment.");
      }
    } catch (err: any) {
      setDeleteError(err.message || "An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    startTransition(async () => {
      try {
        const result = await getTrainerAssignments({
          page: currentPage,
          pageSize,
          searchQuery,
          statusFilter: activeTab,
          classFilter: filterClass,
          batchFilter: filterBatch,
        });
        setRecords(result.records);
        setStats(result.stats);
        setSubmissionStats(result.submissionStats);
        setTotalCount(result.totalCount);
      } catch (err) {
        console.error("Failed to fetch trainer assignments:", err);
      } finally {
        setIsLoading(false);
      }
    });
  }, [activeTab, searchQuery, filterClass, filterBatch, currentPage, pageSize]);

  const getBadgeVariant = (statusStr: string) => {
    switch (statusStr.toLowerCase()) {
      case "active":
        return "active";
      case "draft":
        return "draft";
      case "scheduled":
        return "scheduled";
      case "overdue":
        return "overdue";
      default:
        return "default";
    }
  };

  const counts: Record<string, number> = {
    "All Assignments": stats.total || 0,
    "Active": stats.active || 0,
    "Upcoming": stats.upcoming || 0,
    "Submitted": stats.submitted || 0,
    "Graded": stats.graded || 0,
    "Overdue": stats.overdue || 0,
  };

  const showSkeleton = isLoading || isPending;

  return (
    <TrainerPageLayout scrollable={false}>
      {/* Header section */}
      <PageHeader
        title="Assignments"
        description="View, query and check student assignments register grids."
        actions={
          <Button
            variant="primary"
            onClick={() => router.push("/trainer/assignments/create")}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="shadow-sm hover:shadow-md transition-all duration-200"
          >
            New Assignment
          </Button>
        }
      />

      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 w-full flex-shrink-0">
        <KpiCard
          title="Total Assignments"
          value={stats.total}
          icon={FileText}
          color="text-[#613AF5]"
          bgColor="bg-[#F5F2FF]"
        />
        <KpiCard
          title="Active Assignments"
          value={stats.active}
          icon={FileCheck}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <KpiCard
          title="Submission Rate"
          value={`${submissionStats.submissionRate || 0}%`}
          icon={CheckSquare}
          color="text-[#F59E0B]"
          bgColor="bg-[#FFF4E5]"
        />
        <KpiCard
          title="Overdue Tasks"
          value={stats.overdue}
          icon={Clock}
          color="text-rose-600"
          bgColor="bg-rose-50"
        />
      </div>

      {/* ── Unified Filter Card ─────────────────────────────────────── */}
      <UniversalFilterCard
        tabs={STATUS_TABS.map((tab) => ({ id: tab, label: tab }))}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search assignments..."
        searchValue={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        searchAriaLabel="Search assignments"
        filters={
          <>
            {/* Class Dropdown */}
            <FilterDropdown
              label="All Classes"
              value={filterClass}
              options={[
                { id: "All Classes", label: "All Classes" },
                ...filtersList.classes.map((c) => ({
                  id: c.id,
                  label: c.title,
                })),
              ]}
              onChange={(id) => {
                setFilterClass(id);
                setCurrentPage(1);
              }}
              ariaLabel="Filter by class"
            />

            {/* Batch Dropdown */}
            <FilterDropdown
              label="All Batches"
              value={filterBatch}
              options={[
                { id: "All Batches", label: "All Batches" },
                ...filtersList.batches.map((b) => ({
                  id: b.name,
                  label: b.name,
                })),
              ]}
              onChange={(name) => {
                setFilterBatch(name);
                setCurrentPage(1);
              }}
              ariaLabel="Filter by batch"
            />
          </>
        }
        count={totalCount}
        countLabel="Assignments"
      />
      {/* ── End Unified Filter Card ────────────────────────────────────── */}

      {/* ── Table & Pagination Container Card ─────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden flex flex-col">
        <DataTable
          isLoading={showSkeleton}
          hasData={records.length > 0}
          className="flex-grow"
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
                <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
                  <FileText className="w-7 h-7 text-[#613AF5]" />
                </div>
                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
                  No Assignments Found
                </h3>
                <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
                  There are no assignments matching the selected filters.
                </p>
                <Button
                  variant="primary"
                  onClick={() => router.push("/trainer/assignments/create")}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="shadow-sm hover:shadow-md transition-all duration-200 h-10 px-5 rounded-xl text-[11px] font-bold"
                >
                  New Assignment
                </Button>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider select-none">
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "260px" }}>
                Assignment / Session
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "140px", width: "140px" }}>
                Batch
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "170px", width: "170px" }}>
                Due Date
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "110px", width: "110px" }}>
                Submissions
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "120px", width: "120px" }}>
                Status
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "80px", width: "80px" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="text-[11px] font-bold text-slate-800 divide-y divide-[#F1F5F9]">
            {records.map((asn) => {
              const actionItems = [
                {
                  label: "View Details",
                  icon: Eye,
                  onClick: () => router.push(`/trainer/assignments/${asn.id}`),
                },
                {
                  label: "Delete",
                  icon: Trash2,
                  onClick: () => setDeleteTarget({ id: asn.id, title: asn.title }),
                  variant: "danger" as const,
                },
              ];

              return (
                <tr
                  key={asn.id}
                  onClick={() => router.push(`/trainer/assignments/${asn.id}`)}
                  className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  {/* Assignment / Session */}
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-bold text-[10px] flex-shrink-0 select-none">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                          {asn.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[9px] font-bold text-[#64748B]">Course: {asn.course}</span>
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                            {asn.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Batch */}
                  <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                    <span className="text-[#613AF5] font-bold text-[10.5px]">{asn.batch}</span>
                  </td>

                  {/* Due Date */}
                  <td className="px-5 py-4 align-middle text-left">
                    <div className="space-y-0.5 text-slate-700">
                      <span className="flex items-center gap-1.5 text-[10.5px] font-bold whitespace-nowrap">
                        <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                        {asn.dueDate}
                      </span>
                      <span className="flex items-center gap-1.5 text-[9.5px] text-slate-400 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                        {asn.dueTime || "11:59 PM"}
                      </span>
                    </div>
                  </td>

                  {/* Submissions */}
                  <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                    <div className="flex flex-col justify-center leading-tight">
                      <span className="text-[11.5px] font-extrabold text-[#1E1B4B]">
                        {asn.submissions} / {asn.totalStudents}
                      </span>
                      <span className="text-[9.5px] text-slate-400 font-bold">{asn.subPct}%</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 align-middle text-center whitespace-nowrap">
                    <Badge variant={getBadgeVariant(asn.status)}>{asn.status}</Badge>
                  </td>

                  {/* Actions */}
                  <td
                    className="px-5 py-4 align-middle text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionMenu items={actionItems} align="end" side="bottom" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalCount={totalCount}
          itemsPerPage={pageSize}
          onPageChange={setCurrentPage}
          isLoading={isLoading}
        />
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Assignment"
        description={`Are you sure you want to delete ${deleteTarget?.title}? This action removes the assignment record and all associated student submissions.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />

      {/* Toast Alert */}
      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4.5 py-3 bg-[#0F172A] text-white rounded-xl shadow-xl text-xs font-bold animate-in fade-in slide-in-from-bottom-5 duration-200"
          role="status"
          aria-live="polite"
        >
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
    </TrainerPageLayout>
  );
}
