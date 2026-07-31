"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Megaphone,
  Clock,
  Search,
  Eye,
  Pencil,
  FileText,
  Send,
  Briefcase,
  Trash2,
  Download,
  X,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { NoticeListItem, NoticeKPIs, NoticeStatusFilter, NoticeDetails } from "./types";
import { CATEGORY_STYLES, DEFAULT_CATEGORY_STYLE } from "./constants";
import { getTrainerNotices, getNoticeKPIs, getNoticeDetails, deleteNotice, getNoticeAttachmentCount } from "./actions";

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

interface NoticeBoardClientProps {
  initialNotices: NoticeListItem[];
  initialTotalCount: number;
  initialKPIs: NoticeKPIs;
}

export default function NoticeBoardClient({
  initialNotices,
  initialTotalCount,
  initialKPIs,
}: NoticeBoardClientProps) {
  const router = useRouter();

  const [noticesList, setNoticesList] = useState<NoticeListItem[]>(initialNotices);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [kpis, setKpis] = useState<NoticeKPIs>(initialKPIs);

  const [activeTab, setActiveTab] = useState<NoticeStatusFilter>("All");
  const [searchVal, setSearchVal] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [viewNoticeData, setViewNoticeData] = useState<NoticeDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const [deleteNoticeData, setDeleteNoticeData] = useState<{
    id: string;
    title: string;
    status: string;
    audience: string;
    attachmentCount: number;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const itemsPerPage = 6;

  // Debounce search inputs
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchVal);
      setCurrentPage(1);
    }, 450);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Fetch notices and counts from database
  useEffect(() => {
    let active = true;
    const fetchNotices = async () => {
      setIsLoading(true);
      try {
        const res = await getTrainerNotices({
          search: searchTerm || undefined,
          tab: activeTab,
          page: currentPage,
          limit: itemsPerPage,
        });
        if (active && res.success) {
          setNoticesList(res.notices);
          setTotalCount(res.totalCount);
        }

        // Keep KPIs refreshed
        const kpiRes = await getNoticeKPIs();
        if (active && kpiRes.success && kpiRes.data) {
          setKpis(kpiRes.data);
        }
      } catch (err) {
        console.error("Failed to load notice entries:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchNotices();

    return () => {
      active = false;
    };
  }, [searchTerm, activeTab, currentPage]);

  const handleOpenDeleteDialog = async (id: string, title: string, status: string, audience: string) => {
    setIsLoadingDetails(true);
    try {
      const count = await getNoticeAttachmentCount(id);
      setDeleteNoticeData({
        id,
        title,
        status,
        audience,
        attachmentCount: count,
      });
    } catch (err) {
      console.error("Failed to load attachment count:", err);
      setDeleteNoticeData({
        id,
        title,
        status,
        audience,
        attachmentCount: 0,
      });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const confirmDeleteNotice = async () => {
    if (!deleteNoticeData) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteNotice(deleteNoticeData.id);
      if (result.success) {
        setNoticesList((prev) => prev.filter((n) => n.id !== deleteNoticeData.id));
        setTotalCount((prev) => Math.max(0, prev - 1));
        const kpiRes = await getNoticeKPIs();
        if (kpiRes.success && kpiRes.data) {
          setKpis(kpiRes.data);
        }
        setDeleteNoticeData(null);
      } else {
        setDeleteError(result.message || "Failed to delete notice.");
      }
    } catch (err) {
      console.error("Delete notice failure:", err);
      setDeleteError("An unexpected error occurred while deleting the notice.");
    } finally {
      setIsDeleting(false);
    }
  };

  const openViewModal = async (noticeId: string) => {
    setIsLoadingDetails(true);
    try {
      const res = await getNoticeDetails(noticeId);
      if (res.success && res.data) {
        setViewNoticeData(res.data);
      } else {
        console.error("Failed to load notice details:", res.error);
      }
    } catch (err) {
      console.error("Unexpected error loading notice details:", err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const getBadgeVariant = (statusStr: string) => {
    switch (statusStr.toLowerCase()) {
      case "published":
        return "published";
      case "draft":
        return "draft";
      case "scheduled":
        return "scheduled";
      case "archived":
        return "inactive";
      default:
        return "default";
    }
  };

  return (
    <TrainerPageLayout scrollable={false}>
      {/* Header section */}
      <PageHeader
        title="Notice Board"
        description="View all important notices and updates."
        actions={
          <Button
            variant="primary"
            onClick={() => router.push("/trainer/notice-board/create")}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Notice
          </Button>
        }
      />

      {/* Top KPI Cards row */}
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 flex-shrink-0 mb-6">
        <KpiCard title="Total Notices" value={kpis.total} icon={FileText} color="text-[#613AF5]" bgColor="bg-[#F5F2FF]" />
        <KpiCard title="Published" value={kpis.published} icon={Send} color="text-emerald-600" bgColor="bg-emerald-50" />
        <KpiCard title="Scheduled" value={kpis.scheduled} icon={Clock} color="text-[#F59E0B]" bgColor="bg-[#FFF4E5]" />
        <KpiCard title="Archived" value={kpis.archived} icon={Briefcase} color="text-rose-600" bgColor="bg-rose-50" />
      </div>

      {/* Grid container */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Search Toolbar */}
        <div className="p-4 border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search notices..."
              className="w-full pl-9 pr-4 py-2 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl text-[11.5px] font-semibold text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-all h-10"
            />
          </div>
        </div>

        {/* Tab Filters */}
        <div className="px-6 border-b border-[#e2e8f0] overflow-x-auto no-scrollbar bg-slate-50/10 flex-shrink-0">
          <div className="flex items-center gap-6 flex-nowrap w-max">
            {[
              { name: "All", key: "All" },
              { name: "Published", key: "Published" },
              { name: "Scheduled", key: "Scheduled" },
              { name: "Archived", key: "Archived" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as NoticeStatusFilter);
                  setCurrentPage(1);
                }}
                className={cn(
                  "py-3.5 text-[11px] font-extrabold relative transition-colors cursor-pointer border-b-[3px] border-transparent",
                  activeTab === tab.key ? "text-[#613AF5] border-[#613AF5]" : "text-[#64748B] hover:text-[#1E1B4B]"
                )}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable list container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar relative min-h-[200px]">
          {isLoading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-40 transition-opacity duration-200">
              <div className="w-7 h-7 border-3 border-[#613AF5]/20 border-t-[#613AF5] rounded-full animate-spin" />
            </div>
          )}

          {noticesList.length > 0 ? (
            noticesList.map((item) => {
              const categoryStyle = (item.category && CATEGORY_STYLES[item.category as keyof typeof CATEGORY_STYLES]) || DEFAULT_CATEGORY_STYLE;

              const actionItems = [
                {
                  label: "View Details",
                  icon: Eye,
                  onClick: () => openViewModal(item.id),
                },
                {
                  label: "Edit Notice",
                  icon: Pencil,
                  onClick: () => router.push(`/trainer/notice-board/${item.id}/edit`),
                },
                {
                  label: "Delete",
                  icon: Trash2,
                  onClick: () => handleOpenDeleteDialog(item.id, item.title, item.status, item.audience),
                  variant: "danger" as const,
                },
              ];

              return (
                <ListCard
                  key={item.id}
                  onClick={() => openViewModal(item.id)}
                  icon={
                    <div className="w-8 h-8 rounded-lg bg-[#F5F2FF] flex items-center justify-center">
                      <Megaphone className="w-4 h-4 text-[#613AF5]" />
                    </div>
                  }
                  title={
                    <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight leading-tight truncate">
                      {item.title}
                    </h3>
                  }
                  leftBadge={
                    <span
                      className={cn(
                        "inline-flex px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none border uppercase tracking-wider",
                        categoryStyle.badgeClass || "bg-indigo-50 text-indigo-700 border-indigo-100"
                      )}
                    >
                      {item.category || "General"}
                    </span>
                  }
                  subtitle={item.description ? item.description.replace(/<[^>]*>/g, "") : ""}
                  columns={[
                    {
                      label: "Target Audience",
                      content: <span className="text-slate-600 font-bold">{item.audience}</span>,
                      widthClass: "w-[160px]"
                    },
                    {
                      label: "Date Published",
                      content: (
                        <div className="space-y-0.5 text-slate-700">
                          <span className="flex items-center gap-1.5 whitespace-nowrap">
                            <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                            {item.date}
                          </span>
                          <span className="flex items-center gap-1.5 text-[9.5px] text-slate-400 font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                            {item.time}
                          </span>
                        </div>
                      ),
                      widthClass: "w-[160px]"
                    },
                    {
                      label: "Status",
                      content: <Badge variant={getBadgeVariant(item.status)}>{item.status}</Badge>,
                      widthClass: "w-20"
                    }
                  ]}
                  actions={<ActionMenu items={actionItems} align="end" side="bottom" />}
                />
              );
            })
          ) : (
            <EmptyState
              title="No Notices Found"
              description="Write a notice to inform your students about course milestones or general news updates."
              icon={Megaphone}
              actionLabel="Create Notice"
              onActionClick={() => router.push("/trainer/notice-board/create")}
            />
          )}
        </div>

        {/* Pagination Footer */}
        <Pagination
          currentPage={currentPage}
          totalCount={totalCount}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          isLoading={isLoading}
        />
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteNoticeData !== null}
        onClose={() => setDeleteNoticeData(null)}
        onConfirm={confirmDeleteNotice}
        title="Delete Notice"
        description={`Are you sure you want to delete "${deleteNoticeData?.title}"? ${
          deleteNoticeData && deleteNoticeData.attachmentCount > 0
            ? `This notice has ${deleteNoticeData.attachmentCount} associated attachments which will also be permanently deleted.`
            : "This action cannot be undone."
        }`}
        confirmLabel="Delete Notice"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />

      {/* Notice View Details Dialog */}
      {viewNoticeData && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#F8FAFC] flex-shrink-0">
              <h3 className="text-[14px] font-extrabold text-[#1E1B4B]">Notice Profile</h3>
              <button
                type="button"
                onClick={() => setViewNoticeData(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar space-y-5 flex-grow text-left">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border",
                      (viewNoticeData.category && CATEGORY_STYLES[viewNoticeData.category as keyof typeof CATEGORY_STYLES] || DEFAULT_CATEGORY_STYLE).badgeClass
                    )}
                  >
                    {viewNoticeData.category || "General"}
                  </span>
                  <Badge variant={getBadgeVariant(viewNoticeData.status)}>{viewNoticeData.status}</Badge>
                </div>

                <h4 className="text-[18px] font-extrabold text-[#1E1B4B] tracking-tight">
                  {viewNoticeData.title}
                </h4>

                <div className="text-[12.5px] text-slate-600 leading-relaxed whitespace-pre-wrap border-t border-slate-100 pt-4 font-medium">
                  {viewNoticeData.content}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3 flex-shrink-0">
              <Button variant="outline" onClick={() => setViewNoticeData(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  router.push(`/trainer/notice-board/${viewNoticeData.id}/edit`);
                  setViewNoticeData(null);
                }}
                leftIcon={<Pencil className="w-3.5 h-3.5" />}
              >
                Edit Notice
              </Button>
            </div>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}
