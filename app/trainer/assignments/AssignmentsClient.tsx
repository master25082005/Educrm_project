"use client";

import React, { useState, useEffect, useTransition, useCallback } from "react";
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
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import ListCard from "@/components/ui/ListCard";

interface AssignmentsClientProps {
  initialRecords: AssignmentItem[];
  initialStats: AssignmentKPIMetrics;
  initialSubmissionStats: { submitted: number; pending: number; total: number; submissionRate: number };
  initialTotalCount: number;
  filtersList: DropdownFilters;
}

const AssignmentSkeleton = () => (
  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5 animate-pulse relative">
    <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-slate-200" />
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-4.5 bg-slate-100 rounded w-[180px] animate-pulse" />
      </div>
      <div className="h-5 bg-slate-100 rounded w-16 animate-pulse" />
    </div>
    <div className="h-3.5 bg-slate-100 rounded w-2/3 ml-11 animate-pulse" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 ml-11">
      <div className="h-3 bg-slate-100 rounded w-28 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-20 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-16 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-14 animate-pulse" />
    </div>
  </div>
);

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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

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
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6 flex-shrink-0">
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

      {/* Main Roster Grid Container */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5]/40 hover:shadow-md">
        {/* Toolbar controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 flex-shrink-0 p-4 border-b border-[#E2E8F0] bg-white">
          <div className="relative w-full sm:max-w-xs select-none">
            <input
              type="text"
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs bg-white select-none transition"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
            <select
              value={filterClass}
              aria-label="Filter by class"
              onChange={(e) => {
                setFilterClass(e.target.value);
                setCurrentPage(1);
              }}
              className="text-[11px] h-10 w-full sm:w-[150px] font-semibold border border-[#E2E8F0] rounded-xl px-3 bg-white text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs cursor-pointer transition"
            >
              <option value="All Classes">All Classes</option>
              {filtersList.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              value={filterBatch}
              aria-label="Filter by batch"
              onChange={(e) => {
                setFilterBatch(e.target.value);
                setCurrentPage(1);
              }}
              className="text-[11px] h-10 w-full sm:w-[150px] font-semibold border border-[#E2E8F0] rounded-xl px-3 bg-white text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs cursor-pointer transition"
            >
              <option value="All Batches">All Batches</option>
              {filtersList.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex-shrink-0 flex items-center gap-5 border-b border-[#E2E8F0] px-6 pt-2.5 bg-slate-50/10 overflow-x-auto whitespace-nowrap no-scrollbar">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
              className={cn(
                "text-[11px] font-extrabold pb-2.5 transition-colors border-b-[3px] relative cursor-pointer flex items-center gap-1.5",
                activeTab === tab
                  ? "text-[#613AF5] border-[#613AF5]"
                  : "text-[#64748B] border-transparent hover:text-[#613AF5]"
              )}
            >
              <span>{tab}</span>
              <span className={cn(
                "px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none transition-colors",
                activeTab === tab 
                  ? "bg-indigo-50 text-[#613AF5]" 
                  : "bg-slate-100 text-slate-500 hover:text-[#613AF5]"
              )}>
                {counts[tab] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {/* Scrollable list container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar relative min-h-[220px]">
          {showSkeleton ? (
            <div className="space-y-3">
              {Array.from({ length: pageSize }).map((_, idx) => (
                <AssignmentSkeleton key={idx} />
              ))}
            </div>
          ) : records.length > 0 ? (
            records.map((asn) => {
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
                <ListCard
                  key={asn.id}
                  onClick={() => router.push(`/trainer/assignments/${asn.id}`)}
                  className="hover:border-[#613AF5]/60 hover:shadow-md hover:-translate-y-0.5 hover:bg-white p-5 bg-white border border-[#E2E8F0] transition-all duration-300"
                  icon={
                    <div className="w-8 h-8 rounded-lg bg-[#F5F2FF] flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[#613AF5]" />
                    </div>
                  }
                  title={
                    <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight truncate leading-tight flex items-center gap-1.5">
                      {asn.title}
                    </h3>
                  }
                  leftBadge={
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                      {asn.type}
                    </span>
                  }
                  subtitle={`Course: ${asn.course}`}
                  columns={[
                    {
                      label: "Batch",
                      content: <span className="text-[#613AF5] font-bold">{asn.batch}</span>,
                      widthClass: "w-[150px]"
                    },
                    {
                      label: "Due Date",
                      content: (
                        <div className="space-y-0.5 text-slate-700">
                          <span className="flex items-center gap-1.5 whitespace-nowrap">
                            <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                            {asn.dueDate}
                          </span>
                          <span className="flex items-center gap-1.5 text-[9.5px] text-slate-400 font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                            {asn.dueTime || "11:59 PM"}
                          </span>
                        </div>
                      ),
                      widthClass: "w-[160px]"
                    },
                    {
                      label: "Submissions",
                      content: (
                        <div className="flex flex-col justify-center leading-tight">
                          <span className="text-[11.5px] font-extrabold text-[#1E1B4B] mb-0.5">
                            {asn.submissions} / {asn.totalStudents}
                          </span>
                          <span className="text-[9.5px] text-slate-400 font-bold">{asn.subPct}%</span>
                        </div>
                      ),
                      widthClass: "w-24"
                    },
                    {
                      label: "Status",
                      content: <Badge variant={getBadgeVariant(asn.status)}>{asn.status}</Badge>,
                      widthClass: "w-20"
                    }
                  ]}
                  actions={<ActionMenu items={actionItems} align="end" side="bottom" />}
                />
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[#E2E8F0] rounded-2xl w-full h-[400px] shadow-sm select-none">
              <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-slate-400 stroke-[1.5]" />
              </div>
              <h3 className="text-[15px] font-extrabold text-[#1E1B4B] mb-1.5 leading-none">
                No Assignments Found
              </h3>
              <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed mb-6">
                There are no assignments matching the selected filters.
              </p>
              <Button
                variant="primary"
                onClick={() => router.push("/trainer/assignments/create")}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="shadow-sm hover:shadow-md transition-all duration-200"
              >
                New Assignment
              </Button>
            </div>
          )}
        </div>

        {/* Table Pagination */}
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
