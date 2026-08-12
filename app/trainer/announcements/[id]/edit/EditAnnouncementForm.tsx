"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  ChevronDown,
  CloudUpload,
  Users,
  Layers,
  BookOpen,
  Send,
  Save,
  File,
  X,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { updateAnnouncementAction } from "../../actions";
import { AnnouncementDetails, AnnouncementType } from "../../types";
import { TYPE_METADATA } from "../../constants";

interface ExistingAttachment {
  name: string;
  sizeStr: string;
}

interface EditAnnouncementFormProps {
  announcement: AnnouncementDetails;
}

function toSafeInputDateTime(val?: string | null): string {
  if (!val) return "";
  const str = String(val).trim();
  if (!str) return "";

  // Direct match for format "YYYY-MM-DD HH:mm" or "YYYY-MM-DDTHH:mm"
  const directMatch = str.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})/);
  if (directMatch) {
    return `${directMatch[1]}T${directMatch[2]}`;
  }
  const dateOnlyMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (dateOnlyMatch) {
    return `${dateOnlyMatch[1]}T00:00`;
  }

  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

export default function EditAnnouncementForm({
  announcement,
}: EditAnnouncementFormProps) {
  const router = useRouter();

  // Map raw status back to form values
  const initialStatus =
    announcement.status === "Draft" ? "draft" : "published";

  // Editable fields
  const [title, setTitle] = useState(announcement.title);
  const [announcementType, setAnnouncementType] = useState<AnnouncementType>(announcement.type);
  const [status, setStatus] = useState(initialStatus);
  const [publishDate, setPublishDate] = useState(toSafeInputDateTime(announcement.publishedAt));
  const [expiryDate, setExpiryDate] = useState(toSafeInputDateTime(announcement.expiresAt));

  // Rich text editor
  const [selectedFormat, setSelectedFormat] = useState("Paragraph");
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);

  // File state
  const [attachments, setAttachments] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    ExistingAttachment[]
  >(
    announcement.attachments.map((att) => ({
      name: att.name,
      sizeStr: att.sizeStr,
    }))
  );
  const [removedAttachmentNames, setRemovedAttachmentNames] = useState<
    string[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Prefill editor content
  useEffect(() => {
    if (editorRef.current && announcement.content) {
      editorRef.current.innerHTML = announcement.content;
      setCharCount(editorRef.current.innerText.length);
    }
  }, [announcement.content]);

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateCharCount();
  };

  const updateCharCount = () => {
    if (editorRef.current) {
      setCharCount(editorRef.current.innerText.length);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const invalidFiles: string[] = [];

      selectedFiles.forEach((file) => {
        if (file.size > 20 * 1024 * 1024) {
          invalidFiles.push(`"${file.name}" exceeds 20MB limit.`);
        }
      });

      if (invalidFiles.length > 0) {
        setValidationErrors((prev) => ({
          ...prev,
          files: invalidFiles.join(" "),
        }));
        return;
      }

      setAttachments((prev) => [...prev, ...selectedFiles]);
      setValidationErrors((prev) => {
        const copy = { ...prev };
        delete copy.files;
        return copy;
      });
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setAttachments((prev) => [...prev, ...droppedFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (name: string) => {
    setExistingAttachments((prev) => prev.filter((x) => x.name !== name));
    setRemovedAttachmentNames((prev) => [...prev, name]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);

    const textContent = editorRef.current?.innerHTML || "";
    const formData = new FormData();
    formData.append("id", announcement.id);
    formData.append("title", title);
    formData.append("content", textContent);
    formData.append("type", announcementType);
    formData.append("status", status);
    if (publishDate) {
      try {
        formData.append("publishDate", new Date(publishDate).toISOString());
      } catch {
        formData.append("publishDate", publishDate);
      }
    }
    if (expiryDate) {
      try {
        formData.append("expiryDate", new Date(expiryDate).toISOString());
      } catch {
        formData.append("expiryDate", expiryDate);
      }
    }

    // Preserve the existing audience — pass through unchanged
    formData.append("audienceType", announcement.audienceType);
    formData.append(
      "audienceIds",
      JSON.stringify(announcement.audienceIds)
    );
    formData.append(
      "removedAttachmentNames",
      JSON.stringify(removedAttachmentNames)
    );

    attachments.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const result = await updateAnnouncementAction(formData);
      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || "Failed to update announcement.");
        }
      } else {
        router.push(result.redirectTo || "/trainer/announcements");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setGeneralError("An unexpected system error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeMeta = TYPE_METADATA[announcement.type] || TYPE_METADATA.general;

  // Audience label helper
  const audienceLabel = () => {
    if (announcement.audienceType === "all") return "All Students";
    if (announcement.audienceType === "batches") return "Selected Batches";
    if (announcement.audienceType === "classes") return "Selected Classes";
    return announcement.audience;
  };

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar text-[#1E293B] font-inter select-none bg-[#F8FAFC] p-4 lg:p-6 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-left">
          <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">
            Edit Announcement
          </h2>
          <p className="text-[11px] font-medium text-[#64748B] mt-0.5">
            Modify your existing announcement.
          </p>
        </div>
      </div>

      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700 text-left max-w-3xl mx-auto w-full mb-5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">
              Error
            </span>
            {generalError}
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto w-full space-y-5"
      >
        {/* ── Announcement Details card ── */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <div className="p-5 border-b border-[#e2e8f0] text-left">
            <h3 className="text-[14px] font-extrabold text-[#1E1B4B]">
              Announcement Details
            </h3>
          </div>

          <div className="p-5 space-y-5 text-left">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  if (e.target.value.length <= 150) setTitle(e.target.value);
                }}
                placeholder="E.g. Class Rescheduled: Python Programming Lab"
                className={cn(
                  "w-full px-4 py-2.5 bg-white border rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#5D2DF5] focus:border-[#5D2DF5]",
                  validationErrors.title
                    ? "border-rose-300"
                    : "border-[#e2e8f0]"
                )}
                required
              />
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[#94A3B8]">
                  {title.length} / 150 characters
                </span>
                {validationErrors.title && (
                  <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {validationErrors.title}
                  </span>
                )}
              </div>
            </div>

            {/* Category + Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Category *
                </label>
                <select
                  value={announcementType}
                  onChange={(e) => setAnnouncementType(e.target.value as AnnouncementType)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-bold text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                >
                  <option value="general">General Notice</option>
                  <option value="academic">Class Update</option>
                  <option value="event">Event</option>
                  <option value="emergency">Emergency / Alert</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Status *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-bold text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Publish Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Expiry Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
              </div>
            </div>

            {/* Message Body */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">
                Message Body *
              </label>
              <div className="border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#e2e8f0] bg-[#F8FAFC]">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setIsFormatDropdownOpen(!isFormatDropdownOpen)
                      }
                      className="appearance-none pl-3 pr-8 py-1.5 bg-transparent text-[12px] font-semibold text-[#1E1B4B] focus:outline-none cursor-pointer hover:bg-slate-200 rounded-lg transition-colors w-full text-left"
                    >
                      {selectedFormat}
                    </button>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B] pointer-events-none" />
                    {isFormatDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-10 py-1">
                        {["Paragraph", "Heading 1", "Heading 2"].map(
                          (option) => (
                            <div
                              key={option}
                              className="px-4 py-2 text-[12px] font-semibold text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                              onClick={() => {
                                setSelectedFormat(option);
                                setIsFormatDropdownOpen(false);
                                if (option === "Heading 1")
                                  handleFormat("formatBlock", "<h1>");
                                else if (option === "Heading 2")
                                  handleFormat("formatBlock", "<h2>");
                                else handleFormat("formatBlock", "<p>");
                              }}
                            >
                              {option}
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button
                    type="button"
                    onClick={() => handleFormat("bold")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat("italic")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat("underline")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <Underline className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button
                    type="button"
                    onClick={() => handleFormat("insertUnorderedList")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat("insertOrderedList")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <ListOrdered className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button
                    type="button"
                    onClick={() => handleFormat("justifyLeft")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat("justifyCenter")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat("justifyRight")}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <AlignRight className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button
                    type="button"
                    onClick={() => {
                      const url = prompt("Enter link URL:");
                      if (url) handleFormat("createLink", url);
                    }}
                    className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  onInput={updateCharCount}
                  className="w-full p-4 text-[12px] font-medium text-[#1E1B4B] focus:outline-none min-h-[150px] overflow-y-auto whitespace-pre-wrap outline-none"
                  style={{ outline: "none" }}
                />

                <div className="p-2 border-t border-[#e2e8f0] flex justify-between items-center bg-[#F8FAFC]">
                  <span className="text-[10px] font-bold text-[#94A3B8]">
                    {charCount} / 2000 characters
                  </span>
                  {validationErrors.content && (
                    <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {validationErrors.content}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Audience (read-only) ── */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <div className="p-5 border-b border-[#e2e8f0] text-left flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-extrabold text-[#1E1B4B]">
                Audience
              </h3>
              <p className="text-[10.5px] font-semibold text-[#64748B] mt-0.5">
                Audience cannot be changed after creation.
              </p>
            </div>
            <span className="text-[9.5px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
              Read-only
            </span>
          </div>
          <div className="p-5 space-y-3 text-left">
            <div className="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-xl border border-[#e2e8f0]">
              <div className="w-8 h-8 rounded-lg bg-[#F3E8FF] flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-[#5D2DF5]" />
              </div>
              <div>
                <div className="text-[9.5px] font-bold text-[#64748B] uppercase tracking-wider">
                  Audience
                </div>
                <div className="text-[12px] font-extrabold text-[#1E1B4B]">
                  {audienceLabel()}
                </div>
              </div>
            </div>

            {announcement.audienceType !== "all" &&
              announcement.audienceIds.length > 0 && (
                <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#e2e8f0]">
                  <div className="text-[9.5px] font-bold text-[#64748B] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    {announcement.audienceType === "batches" ? (
                      <Layers className="w-3.5 h-3.5 text-[#5D2DF5]" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5 text-[#5D2DF5]" />
                    )}
                    {announcement.audienceType === "batches"
                      ? "Batches"
                      : "Classes"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {announcement.audienceIds.map((id, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-0.5 bg-[#F3E8FF] text-[#5D2DF5] rounded-lg text-[10.5px] font-extrabold border border-[#9333EA]/20"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* ── Attachments ── */}
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <div className="p-5 border-b border-[#e2e8f0] text-left">
            <h3 className="text-[14px] font-extrabold text-[#1E1B4B]">
              Attachments
            </h3>
          </div>
          <div className="p-5 space-y-3 text-left">
            {/* Existing attachments */}
            {existingAttachments.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                  Current Attachments
                </h4>
                {existingAttachments.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 border border-[#e2e8f0] rounded-xl bg-[#F8FAFC] hover:border-[#5D2DF5] transition-all group"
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
                    <button
                      type="button"
                      onClick={() => removeExistingAttachment(file.name)}
                      className="flex items-center gap-1 text-[9.5px] font-extrabold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2 py-1 rounded-lg border border-rose-100 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* New attachments preview */}
            {attachments.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                  New Attachments
                </h4>
                {attachments.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 border border-[#e2e8f0] rounded-xl bg-[#F8FAFC] hover:border-[#5D2DF5] transition-all group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <File className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span className="text-[11px] font-bold text-[#1E1B4B] truncate group-hover:text-[#5D2DF5] transition-colors">
                        {file.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      className="flex items-center gap-1 text-[9.5px] font-extrabold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2 py-1 rounded-lg border border-rose-100 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload zone (compact) */}
            <div>
              <input
                type="file"
                multiple
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed border-[#CBD5E1] rounded-xl text-[11px] font-bold text-[#64748B] hover:border-[#5D2DF5] hover:text-[#5D2DF5] hover:bg-[#F3E8FF]/30 transition-all cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                Add Attachment
              </button>
              {validationErrors.files && (
                <span className="text-[10.5px] font-bold text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {validationErrors.files}
                </span>
              )}
              <p className="text-[9.5px] font-semibold text-[#94A3B8] mt-1.5 text-center">
                PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG · Max 20MB
              </p>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 bg-white border border-[#e2e8f0] text-[#1E1B4B] text-[11px] font-extrabold rounded-xl hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#5D2DF5] hover:bg-[#4b22ec] text-white text-[12px] font-extrabold shadow-sm shadow-[#5D2DF5]/20 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {status === "draft" ? (
              <Save className="w-4 h-4" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isSubmitting
              ? "Saving..."
              : status === "draft"
              ? "Save Draft"
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
