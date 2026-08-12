"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Megaphone,
  Send,
  Clock,
  FileEdit,
  Search,
  Plus,
  Eye,
  Trash,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AnnouncementItem, AnnouncementKPIs, AnnouncementStatusFilter } from "./types";
import { TYPE_METADATA } from "./constants";
import { getTrainerAnnouncements, deleteAnnouncement } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import DataTable from "@/components/ui/DataTable";
import ActionMenu from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/badge";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

interface AnnouncementsClientProps {
  initialData: AnnouncementItem[];
  initialTotal: number;
  initialKPIs: AnnouncementKPIs;
}

export default function AnnouncementsClient({
  initialData,
  initialTotal,
  initialKPIs,
}: AnnouncementsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(initialData);
  const [totalCount, setTotalCount] = useState(initialTotal);
  const [kpi, setKpi] = useState<AnnouncementKPIs>(initialKPIs);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Show success toast when arriving from announcement creation (?new=1 or ?created=1)
  useEffect(() => {
    if (searchParams.get("new") === "1" || searchParams.get("created") === "1") {
      setSuccessMessage("Announcement created successfully.");
      router.replace("/trainer/announcements");
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, router]);

  const [activeTab, setActiveTab] = useState<AnnouncementStatusFilter>("All");
  const [searchVal, setSearchVal] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const itemsPerPage = 9;

  // Debounce search keyword updates
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchVal);
      setCurrentPage(1);
    }, 450);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Fetch updated records on filter changes
  useEffect(() => {
    let active = true;
    const fetchAnnouncements = async () => {
      setIsLoading(true);
      try {
        const res = await getTrainerAnnouncements({
          search: searchTerm || undefined,
          statusFilter: activeTab,
          page: currentPage,
          limit: itemsPerPage,
        });
        if (active && res.success) {
          setAnnouncements(res.announcements);
          setTotalCount(res.totalCount);
        }
      } catch (err) {
        console.error("Filter fetch failure:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchAnnouncements();

    return () => {
      active = false;
    };
  }, [searchTerm, activeTab, currentPage]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteAnnouncement(deleteTarget.id);
      if (res.success) {
        setDeleteTarget(null);
        setAnnouncements((prev) => prev.filter((a) => a.id !== deleteTarget.id));
        setTotalCount((prev) => Math.max(0, prev - 1));
        setKpi((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
        router.refresh();
      } else {
        alert(res.message || "Failed to delete announcement.");
      }
    } catch (err) {
      console.error("Failed to delete announcement:", err);
      alert("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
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
      case "expired":
        return "expired";
      default:
        return "default";
    }
  };

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Success Alert Banner */}
      {successMessage && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between shadow-sm animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <span className="text-[13px] font-bold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-500 hover:text-emerald-700 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <PageHeader
        title="Announcements"
        description="View and manage all announcements and updates."
        actions={
          <Button
            variant="primary"
            onClick={() => router.push("/trainer/announcements/new")}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Announcement
          </Button>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 w-full flex-shrink-0">
        <KpiCard
          title="Total Announcements"
          value={kpi.total}
          icon={Megaphone}
          color="text-[#613AF5]"
          bgColor="bg-[#F5F2FF]"
        />
        <KpiCard
          title="Published"
          value={kpi.published}
          icon={Send}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <KpiCard
          title="Scheduled"
          value={kpi.scheduled}
          icon={Clock}
          color="text-[#F59E0B]"
          bgColor="bg-[#FFF4E5]"
        />
        <KpiCard
          title="Drafts"
          value={kpi.drafts}
          icon={FileEdit}
          color="text-rose-600"
          bgColor="bg-rose-50"
        />
      </div>

      {/* Main Grid Wrapper */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm flex flex-col overflow-hidden transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search announcements..."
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
              { name: "Drafts", key: "Drafts" },
              { name: "Expired", key: "Expired" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as AnnouncementStatusFilter);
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

        {/* Table data */}
        <DataTable
          isLoading={isLoading}
          hasData={announcements.length > 0}
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
                <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
                  <Megaphone className="w-7 h-7 text-[#613AF5]" />
                </div>
                
                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
                  No Announcements Found
                </h3>
                
                <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
                  Write an announcement to notify your students of schedule revisions, events or updates.
                </p>
                
                <Button
                  variant="primary"
                  onClick={() => router.push("/trainer/announcements/new")}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="shadow-sm hover:shadow-md transition-all duration-200 h-10 px-5 rounded-xl text-[11px] font-bold"
                >
                  Create Announcement
                </Button>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider select-none">
              <th scope="col" className="px-5 py-3 text-left align-middle font-inter" style={{ minWidth: "260px" }}>
                Announcement Details
              </th>
              <th scope="col" className="px-5 py-3 text-center align-middle font-inter" style={{ minWidth: "130px", width: "130px" }}>
                Category
              </th>
              <th scope="col" className="px-5 py-3 text-left align-middle font-inter" style={{ minWidth: "180px", width: "180px" }}>
                Target Audience
              </th>
              <th scope="col" className="px-5 py-3 text-left align-middle font-inter" style={{ minWidth: "160px", width: "160px" }}>
                Published On
              </th>
              <th scope="col" className="px-5 py-3 text-center align-middle font-inter" style={{ minWidth: "120px", width: "120px" }}>
                Status
              </th>
              <th scope="col" className="px-5 py-3 text-center align-middle font-inter" style={{ minWidth: "80px", width: "80px" }}>
                Views
              </th>
              <th scope="col" className="px-5 py-3 text-center align-middle font-inter" style={{ minWidth: "80px", width: "80px" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="text-[11px] font-bold text-slate-800 divide-y divide-[#F1F5F9]">
            {announcements.map((item) => {
              const typeMeta = TYPE_METADATA[item.type] || TYPE_METADATA.general;
              const Icon = typeMeta.icon;

              const actionItems = [
                {
                  label: "View details",
                  icon: Eye,
                  onClick: () => router.push(`/trainer/announcements/${item.id}`),
                },
                {
                  label: "Edit",
                  icon: FileEdit,
                  onClick: () => router.push(`/trainer/announcements/${item.id}/edit`),
                },
                {
                  label: "Delete",
                  icon: Trash,
                  onClick: () => setDeleteTarget({ id: item.id, title: item.title }),
                  variant: "danger" as const,
                },
              ];

              return (
                <tr
                  key={item.id}
                  onClick={() => router.push(`/trainer/announcements/${item.id}`)}
                  className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <td className="px-5 py-4 align-middle text-left max-w-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center flex-shrink-0">
                        <Megaphone className="w-4 h-4 text-[#613AF5]" />
                      </div>
                      <div className="flex flex-col gap-0.5 leading-snug min-w-0">
                        <span className="text-[12px] font-extrabold text-[#1E1B4B] truncate" title={item.title}>
                          {item.title}
                        </span>
                        <span className="text-[9.5px] text-slate-400 font-bold truncate">
                          {item.content ? item.content.replace(/<[^>]*>/g, "") : "No content"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 align-middle text-center">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold",
                        typeMeta.colorClass
                      )}
                    >
                      <Icon className="w-3 h-3" />
                      {typeMeta.label}
                    </span>
                  </td>

                  <td className="px-5 py-4 align-middle text-left">
                    <span className="text-slate-700 font-extrabold text-[11px] truncate block max-w-[200px]" title={item.audience}>
                      {item.audience}
                    </span>
                  </td>

                  <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                    <div className="space-y-0.5 text-slate-700">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                        {item.date}
                      </span>
                      <span className="text-[9.5px] text-slate-400 font-semibold block pl-5">
                        {item.time}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 align-middle text-center whitespace-nowrap">
                    <Badge variant={getBadgeVariant(item.status)}>{item.status}</Badge>
                  </td>

                  <td className="px-5 py-4 align-middle text-center text-slate-500 font-extrabold">
                    {item.views}
                  </td>

                  <td className="px-5 py-4 align-middle text-center" onClick={(e) => e.stopPropagation()}>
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
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          isLoading={isLoading}
        />
      </div>

      {/* Confirm deletion dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Announcement"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action will permanently delete the announcement record and files.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />
    </TrainerPageLayout>
  );
}
