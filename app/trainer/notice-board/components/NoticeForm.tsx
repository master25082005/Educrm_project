"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  CloudUpload,
  Users,
  Clock,
  BookOpen,
  Plus,
  X,
  File,
  AlertCircle,
  Save,
  Send,
  ChevronDown,
  Lock
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createNotice, updateNotice } from "../actions";
import { FormOption, NoticeAudienceType, NoticeForEdit } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

interface NoticeFormCreateProps {
  mode: "create";
  batches: FormOption[];
  courses: FormOption[];
  initialValues?: never;
}

interface NoticeFormEditProps {
  mode: "edit";
  batches: FormOption[];
  courses: FormOption[];
  initialValues: NoticeForEdit;
}

type NoticeFormProps = NoticeFormCreateProps | NoticeFormEditProps;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Convert an ISO string or null into a value accepted by datetime-local inputs. */
function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  // datetime-local requires "YYYY-MM-DDTHH:mm" (16 chars)
  return iso.substring(0, 16);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function NoticeForm({ mode, batches, courses, initialValues }: NoticeFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";

  // Form fields — seeded from initialValues when editing
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    initialValues?.status === "draft" ? "draft" : "published"
  );
  const [publishDate, setPublishDate] = useState(toDatetimeLocal(initialValues?.publishedAt));
  const [expiresAt, setExpiresAt] = useState(toDatetimeLocal(initialValues?.expiresAt));

  // Audience — create mode allows selection; edit mode shows read-only label
  const [audienceType, setAudienceType] = useState<NoticeAudienceType>("all");
  const [audienceIds, setAudienceIds] = useState<string[]>([""]);

  // Rich text editor
  const editorRef = useRef<HTMLDivElement>(null);
  const [charCount, setCharCount] = useState(0);
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState("Paragraph");

  // Attachments — new files only (no existing file table in schema)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<File[]>([]);

  // Submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Pre-populate rich text editor when editing
  useEffect(() => {
    if (editorRef.current && initialValues?.content) {
      editorRef.current.innerHTML = initialValues.content;
      setCharCount(editorRef.current.innerText.length);
    }
  }, [initialValues?.content]);

  const updateCharCount = () => {
    if (editorRef.current) {
      setCharCount(editorRef.current.innerText.length);
    }
  };

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateCharCount();
  };

  // File handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const oversized = selected.filter(f => f.size > 20 * 1024 * 1024);
    if (oversized.length > 0) {
      setValidationErrors(prev => ({
        ...prev,
        files: oversized.map(f => `"${f.name}" exceeds 20MB.`).join(" ")
      }));
      return;
    }
    setAttachments(prev => [...prev, ...selected]);
    setValidationErrors(prev => { const c = { ...prev }; delete c.files; return c; });
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    setAttachments(prev => [...prev, ...dropped]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Audience rows (create mode only)
  const addAudienceRow = () => setAudienceIds(prev => [...prev, ""]);
  const removeAudienceRow = (index: number) =>
    setAudienceIds(prev => prev.filter((_, i) => i !== index));
  const handleAudienceChange = (index: number, val: string) =>
    setAudienceIds(prev => prev.map((item, i) => (i === index ? val : item)));

  // Form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent duplicate clicks
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);

    const content = editorRef.current?.innerHTML || "";
    const fd = new FormData();
    fd.append("title", title);
    fd.append("content", content);
    fd.append("status", status);
    
    if (publishDate) {
      try {
        const d = new Date(publishDate);
        if (!isNaN(d.getTime())) {
          fd.append("publishDate", d.toISOString());
        }
      } catch {}
    }
    
    if (expiresAt) {
      try {
        const d = new Date(expiresAt);
        if (!isNaN(d.getTime())) {
          fd.append("expiresAt", d.toISOString());
        }
      } catch {}
    }

    attachments.forEach(file => fd.append("files", file));

    if (isEdit) {
      fd.append("id", initialValues.id);
      // Audience not sent — not editable in edit mode
    } else {
      fd.append("audienceType", audienceType);
      fd.append("audienceIds", JSON.stringify(audienceIds.filter(id => id !== "")));
    }

    try {
      const result = isEdit
        ? await updateNotice(fd)
        : await createNotice(fd);

      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || `Failed to ${isEdit ? "update" : "create"} notice.`);
        }
        setIsSubmitting(false);
      } else {
        router.push(result.redirectTo || "/trainer/notice-board");
      }
    } catch (err: any) {
      console.error("Submission failed:", err);
      setGeneralError(err?.message || "An unexpected error occurred during submission.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none bg-[#F8FAFC] p-4 lg:p-6 pb-20 overflow-y-auto no-scrollbar">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] hover:border-[#5D2DF5] hover:shadow-md transition-all duration-300 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">
              {isEdit ? "Edit Notice" : "New Notice"}
            </h2>
            <p className="text-[12px] font-medium text-[#64748B] mt-0.5">
              {isEdit
                ? "Update the details of this notice."
                : "Create and publish a new notice for your students."}
            </p>
          </div>
        </div>
      </div>

      {/* General error banner */}
      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700 text-left max-w-3xl mx-auto w-full">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">Error</span>
            {generalError}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto w-full grid grid-cols-1 gap-6">
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">

          <div className="p-5 border-b border-[#e2e8f0] text-left">
            <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">Notice Details</h2>
          </div>

          <div className="p-6 space-y-6 text-left">

            {/* Title */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => { if (e.target.value.length <= 255) setTitle(e.target.value); }}
                placeholder="E.g. Class Rescheduled — Python Programming Lab"
                className={cn(
                  "w-full px-4 py-2.5 bg-white border rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#5D2DF5] focus:border-[#5D2DF5]",
                  validationErrors.title ? "border-rose-300 focus:ring-rose-500" : "border-[#e2e8f0]"
                )}
                required
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] font-bold text-[#94A3B8]">{title.length} / 255 characters</span>
                {validationErrors.title && (
                  <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.title}
                  </span>
                )}
              </div>
            </div>

            {/* Status + Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-bold text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Publish Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
                {validationErrors.publishDate && (
                  <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.publishDate}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Expiry Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
                {validationErrors.expiresAt && (
                  <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.expiresAt}
                  </span>
                )}
              </div>
            </div>

            {/* Audience */}
            {isEdit ? (
              // Edit mode — read-only audience display
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-[12px] font-bold text-[#1E1B4B] block">Target Audience</label>
                  <span className="flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                    <Lock className="w-2.5 h-2.5" /> Read-only
                  </span>
                </div>
                <div className="px-4 py-3 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#475569]">
                  {initialValues.audienceLabel}
                </div>
                <p className="text-[10px] font-medium text-[#94A3B8]">
                  Audience targeting cannot be changed after a notice is created. The database stores structured relationships that cannot be safely reverse-mapped from display text.
                </p>
              </div>
            ) : (
              // Create mode — interactive audience selector
              <div className="space-y-3">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Target Audience *</label>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    { key: "all",     label: "All Students", icon: Users },
                    { key: "batches", label: "Select Batches", icon: Clock },
                    { key: "courses", label: "Select Courses", icon: BookOpen }
                  ] as const).map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => { setAudienceType(key); if (key !== "all") setAudienceIds([""]); }}
                      className={cn(
                        "p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors h-[76px] cursor-pointer",
                        audienceType === key
                          ? "bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]"
                          : "bg-white border-[#e2e8f0] text-slate-500 hover:bg-slate-50"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[10px] font-extrabold text-[#1E1B4B]">{label}</span>
                    </button>
                  ))}
                </div>

                {audienceType !== "all" && (
                  <div className="space-y-2 mt-4">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Choose {audienceType === "batches" ? "Batches" : "Courses"} *
                    </label>
                    {audienceIds.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <select
                          value={item}
                          onChange={(e) => handleAudienceChange(index, e.target.value)}
                          className="flex-1 px-4 py-2 bg-[#FAF9FF] border border-[#e2e8f0] rounded-xl text-[12px] font-bold text-[#1E1B4B]"
                          required
                        >
                          <option value="">-- Choose target --</option>
                          {(audienceType === "batches" ? batches : courses).map(opt => (
                            <option key={opt.id} value={opt.id}>{opt.title}</option>
                          ))}
                        </select>
                        {audienceIds.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeAudienceRow(index)}
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    {validationErrors.audienceIds && (
                      <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.audienceIds}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={addAudienceRow}
                      className="mt-2 text-[#5D2DF5] hover:text-[#4b22ec] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Another Recipient
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Rich text editor */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">Notice Content *</label>
              <div className="border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">

                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#e2e8f0] bg-[#F8FAFC]">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsFormatDropdownOpen(!isFormatDropdownOpen)}
                      className="appearance-none pl-3 pr-8 py-1.5 bg-transparent text-[12px] font-semibold text-[#1E1B4B] focus:outline-none cursor-pointer hover:bg-slate-200 rounded-lg transition-colors w-full text-left"
                    >
                      {selectedFormat}
                    </button>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B] pointer-events-none" />
                    {isFormatDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-10 py-1">
                        {["Paragraph", "Heading 1", "Heading 2"].map(opt => (
                          <div
                            key={opt}
                            className="px-4 py-2 text-[12px] font-semibold text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer"
                            onClick={() => {
                              setSelectedFormat(opt);
                              setIsFormatDropdownOpen(false);
                              if (opt === "Heading 1") handleFormat("formatBlock", "<h1>");
                              else if (opt === "Heading 2") handleFormat("formatBlock", "<h2>");
                              else handleFormat("formatBlock", "<p>");
                            }}
                          >
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button type="button" onClick={() => handleFormat("bold")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Bold className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("italic")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Italic className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("underline")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Underline className="w-4 h-4" /></button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button type="button" onClick={() => handleFormat("insertUnorderedList")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><List className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("insertOrderedList")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><ListOrdered className="w-4 h-4" /></button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1" />
                  <button type="button" onClick={() => handleFormat("justifyLeft")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignLeft className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("justifyCenter")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignCenter className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("justifyRight")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignRight className="w-4 h-4" /></button>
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

                {/* Editable content area */}
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={updateCharCount}
                  className="w-full p-4 text-[12px] font-medium text-[#1E1B4B] focus:outline-none min-h-[150px] overflow-y-auto whitespace-pre-wrap"
                  style={{ outline: "none" }}
                />

                <div className="p-2 border-t border-[#e2e8f0] flex justify-between items-center bg-[#F8FAFC]">
                  <span className="text-[10px] font-bold text-[#94A3B8]">{charCount} characters</span>
                  {validationErrors.content && (
                    <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.content}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Attachments */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">
                {isEdit ? "Add Attachments" : "File Attachments"}
              </label>

              {isEdit && (
                <p className="text-[10px] font-medium text-[#94A3B8]">
                  The notices schema does not store attachment metadata. New files uploaded here will be saved to storage but will not appear as listed attachments on this notice.
                </p>
              )}

              <div
                className="border-2 border-dashed border-[#CBD5E1] rounded-2xl p-6 flex flex-col items-center justify-center bg-[#F8FAFC] hover:bg-slate-50 hover:border-[#5D2DF5]/50 transition-colors cursor-pointer group max-w-lg mx-auto w-full"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <input
                  type="file"
                  multiple
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                />
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                  <CloudUpload className="w-5 h-5 text-[#5D2DF5]" />
                </div>
                <p className="text-[12px] font-bold text-[#1E1B4B] mb-1">Drag and drop files here or click to browse</p>
                <p className="text-[9px] font-semibold text-[#94A3B8] uppercase tracking-wide">PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (Max 20MB)</p>
              </div>

              {validationErrors.files && (
                <span className="text-[10.5px] font-bold text-rose-500 mt-0.5 flex items-center gap-1 justify-center">
                  <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.files}
                </span>
              )}

              {attachments.length > 0 && (
                <div className="space-y-2 mt-2">
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                    {isEdit ? "New Files to Upload" : "Attachments"}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-sm hover:border-[#5D2DF5] hover:shadow-md transition-all duration-200"
                      >
                        <File className="w-4 h-4 text-[#5D2DF5]" />
                        <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">{file.name}</span>
                        <span className="text-[9.5px] text-slate-400 font-semibold">
                          {file.size >= 1024 * 1024
                            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                            : `${(file.size / 1024).toFixed(1)} KB`}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="w-5 h-5 rounded-full hover:bg-[#FEF2F2] hover:text-[#EF4444] text-[#94A3B8] flex items-center justify-center transition-colors ml-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Footer */}
          <div className="p-4 lg:p-6 border-t border-[#e2e8f0] bg-[#FAF9FF] flex justify-end gap-3">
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
              {status === "draft" ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              {isSubmitting
                ? "Saving..."
                : isEdit
                  ? status === "draft" ? "Save Draft" : "Save Changes"
                  : status === "draft" ? "Save Draft" : "Publish Notice"}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
