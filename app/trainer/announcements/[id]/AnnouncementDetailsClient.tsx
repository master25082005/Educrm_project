"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash,
  Download,
  File,
  Calendar,
  Clock,
  Users,
  Tag,
  AlertCircle,
  CheckCircle,
  BookOpen,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AnnouncementDetails } from "../types";
import { TYPE_METADATA, STATUS_STYLES } from "../constants";
import { deleteAnnouncement } from "../actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

interface AnnouncementDetailsClientProps {
  announcement: AnnouncementDetails;
}

export default function AnnouncementDetailsClient({
  announcement,
}: AnnouncementDetailsClientProps) {
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const typeMeta = TYPE_METADATA[announcement.type] || TYPE_METADATA.general;
  const Icon = typeMeta.icon;
  const statusColor = STATUS_STYLES[announcement.status] || "text-[#64748B]";

  // Derive status badge styling
  const statusBadge: Record<string, string> = {
    Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
    Scheduled: "bg-amber-50 text-amber-700 border-amber-200",
    Expired: "bg-rose-50 text-rose-600 border-rose-200",
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteAnnouncement(announcement.id);
      if (res.success) {
        setIsDeleteDialogOpen(false);
        router.push("/trainer/announcements");
        router.refresh();
      } else {
        alert(res.message || "Failed to delete announcement.");
      }
    } catch {
      alert("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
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
        <RowIcon className="w-3.5 h-3.5 text-[#5D2DF5]" />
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
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar text-[#1E293B] font-inter select-none bg-[#F8FAFC] p-4 lg:p-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">
              Announcement Details
            </h2>
            <p className="text-[11px] font-semibold text-[#64748B] mt-0.5">
              Full details of this announcement.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="px-3.5 py-2 bg-white border border-rose-200 text-rose-600 text-[11px] font-extrabold rounded-xl hover:bg-rose-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Trash className="w-3.5 h-3.5" />
            Delete
          </button>
          <Link
            href={`/trainer/announcements/${announcement.id}/edit`}
            className="px-3.5 py-2 bg-[#5D2DF5] text-white text-[11px] font-extrabold rounded-xl hover:bg-[#4b22ec] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-[#5D2DF5]/20"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto w-full space-y-5">

        {/* Title card */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 flex items-start gap-4 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md text-left">
          <div
            className={cn(
              "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0",
              typeMeta.colorClass
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={cn(
                  "text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-full border",
                  typeMeta.colorClass
                )}
              >
                {typeMeta.label}
              </span>
              <span
                className={cn(
                  "text-[9.5px] font-extrabold px-2.5 py-0.5 rounded-full border",
                  statusBadge[announcement.status] || "text-[#64748B]"
                )}
              >
                {announcement.status}
              </span>
            </div>
            <h3 className="text-[15px] font-extrabold text-[#1E1B4B] leading-snug break-words">
              {announcement.title}
            </h3>
          </div>
        </div>

        {/* Meta details grid */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <h4 className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider mb-3 text-left">
            Publication Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoRow
              icon={Calendar}
              label="Publish Date"
              value={announcement.publishedAt || "Not set"}
            />
            <InfoRow
              icon={Clock}
              label="Expiry Date"
              value={announcement.expiresAt || "No expiry"}
            />
            <InfoRow
              icon={Users}
              label="Audience"
              value={announcement.audience}
            />
            <InfoRow
              icon={Tag}
              label="Category"
              value={typeMeta.label}
            />
          </div>
        </div>

        {/* Audience detail */}
        {announcement.audienceType !== "all" && announcement.audienceIds.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md text-left">
            <h4 className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider mb-3">
              {announcement.audienceType === "batches" ? "Selected Batches" : "Selected Classes"}
            </h4>
            <div className="flex flex-wrap gap-2">
              {announcement.audienceIds.map((id, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F3E8FF] text-[#5D2DF5] rounded-lg text-[10.5px] font-extrabold border border-[#9333EA]/20"
                >
                  {announcement.audienceType === "batches" ? (
                    <Layers className="w-3 h-3" />
                  ) : (
                    <BookOpen className="w-3 h-3" />
                  )}
                  {id}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Message Body */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md text-left">
          <h4 className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider mb-3">
            Message
          </h4>
          <div
            className="text-[12.5px] font-medium text-[#1E293B] leading-relaxed whitespace-pre-wrap outline-none prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: announcement.content }}
          />
        </div>

        {/* Attachments */}
        {announcement.attachments.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md text-left">
            <h4 className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider mb-3">
              Attachments ({announcement.attachments.length})
            </h4>
            <div className="space-y-2">
              {announcement.attachments.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border border-[#e2e8f0] rounded-xl bg-[#F8FAFC] hover:border-[#5D2DF5] hover:bg-[#F3E8FF]/30 transition-all group"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <File className="w-4 h-4 text-[#5D2DF5] flex-shrink-0" />
                    <span
                      className="text-[11px] font-bold text-[#1E1B4B] truncate group-hover:text-[#5D2DF5] transition-colors"
                      title={file.name}
                    >
                      {file.name}
                    </span>
                    <span className="text-[9.5px] font-semibold text-[#94A3B8] flex-shrink-0">
                      {file.sizeStr}
                    </span>
                  </div>
                  <a
                    href={file.signedUrl}
                    download={file.name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg border border-[#e2e8f0] text-[#64748B] hover:text-[#5D2DF5] hover:border-[#5D2DF5] hover:bg-[#F3E8FF] transition-all cursor-pointer flex-shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Meta footer */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-5 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <h4 className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider mb-3 text-left">
            Record Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoRow
              icon={CheckCircle}
              label="Created"
              value={announcement.createdAt}
            />
            <InfoRow
              icon={CheckCircle}
              label="Last Updated"
              value={announcement.updatedAt}
            />
          </div>
        </div>

      </div>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        description={`Are you sure you want to delete "${announcement.title}"? This action will permanently delete the announcement and all its attachments. It cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
