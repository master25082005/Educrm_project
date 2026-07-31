"use client";

import React, { useState, useEffect, useTransition } from "react";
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
import EmptyState from "@/components/ui/EmptyState";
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
  const [, startTransition] = useTransition();

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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
      setIsLoading(false);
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

  const getKPITrend = (rateVal: number) => {
    return {
      value: `${rateVal}% Rate`,
      isPositive: rateVal >= 75,
    };
  };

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
          value={`${submissionStats.submissionRate}%`}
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
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Toolbar controls */}
        <div className="flex-shrink-0 flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-3 bg-white border-b border-[#e2e8f0]">
          <div className="flex flex-wrap items-center gap-3 w-full">
            {/* Search Input */}
            <div className="relative w-full lg:w-64">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none h-full text-slate-400 w-4" />
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="block w-full pl-9 pr-3 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-semibold placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white transition-all h-10"
              />
            </div>

            {/* Class Filter */}
            <select
              value={filterClass}
              onChange={(e) => {
                setFilterClass(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-extrabold text-[#1E1B4B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer h-10 min-w-[130px]"
            >
              <option value="All Classes">All Classes</option>
              {filtersList.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            {/* Batch Filter */}
            <select
              value={filterBatch}
              onChange={(e) => {
                setFilterBatch(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-extrabold text-[#1E1B4B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer h-10 min-w-[130px]"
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
        <div className="flex-shrink-0 flex items-center gap-6 border-b border-[#e2e8f0] px-6 pt-2.5 bg-slate-50/10 overflow-x-auto whitespace-nowrap no-scrollbar">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
              className={cn(
                "text-[11px] font-extrabold pb-2.5 transition-colors border-b-[3px] relative cursor-pointer",
                activeTab === tab
                  ? "text-[#613AF5] border-[#613AF5]"
                  : "text-[#64748B] border-transparent hover:text-[#613AF5]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Scrollable list container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar relative min-h-[200px]">
          {isLoading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-40 transition-opacity duration-200">
              <div className="w-7 h-7 border-3 border-[#613AF5]/20 border-t-[#613AF5] rounded-full animate-spin" />
            </div>
          )}

          {records.length > 0 ? (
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
                  icon={
                    <div className="w-8 h-8 rounded-lg bg-[#F5F2FF] flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[#613AF5]" />
                    </div>
                  }
                  title={
                    <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight truncate leading-tight flex items-center gap-1.5">
                      <span>📄</span> {asn.title}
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
            <EmptyState
              title="No Assignments Found"
              description="There are no assignments matching the filters selected. Create one now."
              icon={FileText}
              actionLabel="New Assignment"
              onActionClick={() => router.push("/trainer/assignments/create")}
            />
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
    </TrainerPageLayout>
  );
}
