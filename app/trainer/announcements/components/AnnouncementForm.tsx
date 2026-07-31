"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  ChevronDown, 
  Plus, 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Link as LinkIcon, 
  Image as ImageIcon, 
  CloudUpload, 
  Users, 
  Check, 
  Send, 
  Calendar, 
  BookOpen, 
  X, 
  File,
  AlertCircle,
  Clock,
  Save
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createAnnouncement, updateAnnouncementAction } from "../actions";

interface OptionItem {
  id: string;
  title: string;
}

interface ExistingAttachment {
  name: string;
  sizeStr: string;
}

interface AnnouncementFormProps {
  mode: "create" | "edit";
  classes: OptionItem[];
  batches: OptionItem[];
  initialValues?: {
    id: string;
    title: string;
    content: string;
    type: string;
    status: string;
    publishDate?: string;
    expiryDate?: string;
    audienceType: "all" | "batches" | "classes" | "staff" | "individual";
    audienceIds: string[];
    existingAttachments?: ExistingAttachment[];
  };
}

export default function AnnouncementForm({
  mode,
  classes,
  batches,
  initialValues
}: AnnouncementFormProps) {
  const router = useRouter();

  // Inputs state
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [announcementType, setAnnouncementType] = useState(initialValues?.type ?? "general");
  const [status, setStatus] = useState(initialValues?.status ?? "published");
  const [publishDate, setPublishDate] = useState(initialValues?.publishDate ? initialValues.publishDate.substring(0, 16) : "");
  const [expiryDate, setExpiryDate] = useState(initialValues?.expiryDate ? initialValues.expiryDate.substring(0, 16) : "");
  const [audienceType, setAudienceType] = useState<"all" | "batches" | "classes">(
    initialValues?.audienceType === "classes" ? "classes" :
    initialValues?.audienceType === "batches" ? "batches" : "all"
  );
  
  // Dynamic audience targets rows
  const [audienceIds, setAudienceIds] = useState<string[]>(
    initialValues?.audienceIds && initialValues.audienceIds.length > 0
      ? initialValues.audienceIds
      : [""]
  );

  // Formatting state
  const [selectedFormat, setSelectedFormat] = useState("Paragraph");
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [charCount, setCharCount] = useState(0);

  // Files state
  const [attachments, setAttachments] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<ExistingAttachment[]>(
    initialValues?.existingAttachments || []
  );
  const [removedAttachmentNames, setRemovedAttachmentNames] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Prefill editor content
  useEffect(() => {
    if (editorRef.current && initialValues?.content) {
      editorRef.current.innerHTML = initialValues.content;
      setCharCount(editorRef.current.innerText.length);
    }
  }, [initialValues]);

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

  // Files upload handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const invalidFiles: string[] = [];

      selectedFiles.forEach(file => {
        if (file.size > 20 * 1024 * 1024) {
          invalidFiles.push(`"${file.name}" exceeds 20MB limit.`);
        }
      });

      if (invalidFiles.length > 0) {
        setValidationErrors(prev => ({ ...prev, files: invalidFiles.join(" ") }));
        return;
      }

      setAttachments(prev => [...prev, ...selectedFiles]);
      setValidationErrors(prev => {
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
      setAttachments(prev => [...prev, ...droppedFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (name: string) => {
    setExistingAttachments(prev => prev.filter(x => x.name !== name));
    setRemovedAttachmentNames(prev => [...prev, name]);
  };

  // Add more target recipient inputs
  const addAudienceRow = () => {
    setAudienceIds(prev => [...prev, ""]);
  };

  const removeAudienceRow = (index: number) => {
    setAudienceIds(prev => prev.filter((_, i) => i !== index));
  };

  const handleAudienceChange = (index: number, val: string) => {
    setAudienceIds(prev => prev.map((item, i) => i === index ? val : item));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);

    const textContent = editorRef.current?.innerHTML || "";

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", textContent);
    formData.append("type", announcementType);
    formData.append("status", status);
    if (publishDate) formData.append("publishDate", new Date(publishDate).toISOString());
    if (expiryDate) formData.append("expiryDate", new Date(expiryDate).toISOString());
    formData.append("audienceType", audienceType);
    
    // Filter out empty options
    const filteredAudienceIds = audienceIds.filter(id => id !== "");
    formData.append("audienceIds", JSON.stringify(filteredAudienceIds));

    if (mode === "edit" && initialValues?.id) {
      formData.append("id", initialValues.id);
      formData.append("removedAttachmentNames", JSON.stringify(removedAttachmentNames));
    }

    // Append attachments
    attachments.forEach(file => {
      formData.append("files", file);
    });

    try {
      const result = mode === "create"
        ? await createAnnouncement(formData)
        : await updateAnnouncementAction(formData);

      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || `Failed to ${mode} announcement.`);
        }
      } else {
        router.push(result.redirectTo || "/trainer/announcements");
        router.refresh();
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setGeneralError("An unexpected system error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formTitle = mode === "create" ? "New Announcement" : "Edit Announcement";

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none bg-[#F8FAFC] p-4 lg:p-6 pb-20 overflow-y-auto no-scrollbar">
      
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-55 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">{formTitle}</h2>
            <p className="text-[12px] font-medium text-[#64748B] mt-0.5">
              {mode === "create" ? "Create and send a new announcement." : "Modify your existing announcement."}
            </p>
          </div>
        </div>
      </div>

      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700 text-left max-w-3xl mx-auto w-full">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">System Blocker</span>
            {generalError}
          </div>
        </div>
      )}

      {/* Main split form container */}
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto w-full grid grid-cols-1 gap-6">
        
        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          <div className="p-5 border-b border-[#e2e8f0] text-left">
            <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">Announcement Details</h2>
          </div>
          
          <div className="p-6 space-y-6 text-left">
            
            {/* Title */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">Title *</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => {
                  if (e.target.value.length <= 150) {
                    setTitle(e.target.value);
                  }
                }}
                placeholder="E.g. Class Rescheduled: Python Programming Lab"
                className={cn(
                  "w-full px-4 py-2.5 bg-white border rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#5D2DF5] focus:border-[#5D2DF5]",
                  validationErrors.title ? "border-rose-300 focus:ring-rose-500" : "border-[#e2e8f0]"
                )}
                required
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] font-bold text-[#94A3B8]">{title.length} / 150 characters</span>
                {validationErrors.title && (
                  <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.title}
                  </span>
                )}
              </div>
            </div>

            {/* Type and Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Announcement Category *</label>
                <select
                  value={announcementType}
                  onChange={(e) => setAnnouncementType(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-bold text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                >
                  <option value="general">General Notice</option>
                  <option value="academic">Class Update</option>
                  <option value="event">Event</option>
                  <option value="emergency">Emergency / Alert</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Status *</label>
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

            {/* Dates range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Publish Date (Optional)</label>
                <input 
                  type="datetime-local"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Expiry Date (Optional)</label>
                <input 
                  type="datetime-local"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5]"
                />
              </div>
            </div>

            {/* Audience targets selector */}
            <div className="space-y-3">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">Target Audience *</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setAudienceType("all")}
                  className={cn(
                    "p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors h-[76px] cursor-pointer",
                    audienceType === "all" 
                      ? "bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]"
                      : "bg-white border-[#e2e8f0] text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold text-[#1E1B4B]">All Students</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAudienceType("batches");
                    setAudienceIds([""]);
                  }}
                  className={cn(
                    "p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors h-[76px] cursor-pointer",
                    audienceType === "batches" 
                      ? "bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]"
                      : "bg-white border-[#e2e8f0] text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <Clock className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold text-[#1E1B4B]">Select Batches</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAudienceType("classes");
                    setAudienceIds([""]);
                  }}
                  className={cn(
                    "p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors h-[76px] cursor-pointer",
                    audienceType === "classes" 
                      ? "bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]"
                      : "bg-white border-[#e2e8f0] text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold text-[#1E1B4B]">Select Classes</span>
                </button>
              </div>

              {/* Recipient select rows list */}
              {audienceType !== "all" && (
                <div className="space-y-2 mt-4">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Choose Targeted {audienceType === "batches" ? "Batches" : "Classes"} *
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
                        {audienceType === "batches"
                          ? batches.map(b => <option key={b.id} value={b.id}>{b.title}</option>)
                          : classes.map(c => <option key={c.id} value={c.id}>{c.title}</option>)
                        }
                      </select>
                      {audienceIds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAudienceRow(index)}
                          className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-550 hover:bg-rose-50 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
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

            {/* Rich text body editor */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">Message Body Content *</label>
              <div className="border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">
                
                {/* Formatting Toolbar */}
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
                        {["Paragraph", "Heading 1", "Heading 2"].map(option => (
                          <div 
                            key={option}
                            className="px-4 py-2 text-[12px] font-semibold text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                            onClick={() => { 
                              setSelectedFormat(option); 
                              setIsFormatDropdownOpen(false); 
                              if (option === "Heading 1") handleFormat("formatBlock", "<h1>");
                              else if (option === "Heading 2") handleFormat("formatBlock", "<h2>");
                              else handleFormat("formatBlock", "<p>");
                            }}
                          >
                            {option}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                  <button type="button" onClick={() => handleFormat("bold")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Bold className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("italic")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Italic className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("underline")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Underline className="w-4 h-4" /></button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                  <button type="button" onClick={() => handleFormat("insertUnorderedList")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><List className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("insertOrderedList")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><ListOrdered className="w-4 h-4" /></button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                  <button type="button" onClick={() => handleFormat("justifyLeft")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignLeft className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("justifyCenter")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignCenter className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleFormat("justifyRight")} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignRight className="w-4 h-4" /></button>
                  <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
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
                ></div>
                <div className="p-2 border-t border-[#e2e8f0] flex justify-between items-center bg-[#F8FAFC]">
                  <span className="text-[10px] font-bold text-[#94A3B8]">{charCount} / 2000 characters</span>
                  {validationErrors.content && (
                    <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.content}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Attachments list and Drop area */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#1E1B4B] block">File Attachments</label>
              
              <div 
                className="border-2 border-dashed border-[#CBD5E1] rounded-2xl p-6 flex flex-col items-center justify-center bg-[#F8FAFC] hover:bg-slate-50 hover:border-[#5D2DF5]/50 transition-colors cursor-pointer group max-w-lg mx-auto w-full"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                  <CloudUpload className="w-5 h-5 text-[#5D2DF5]" />
                </div>
                <p className="text-[12px] font-bold text-[#1E1B4B] mb-1">Drag and drop files here or click to browse</p>
                <p className="text-[9px] font-semibold text-[#94A3B8] uppercase tracking-wide">PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (Max 20MB)</p>
              </div>

              {validationErrors.files && (
                <span className="text-[10.5px] font-bold text-rose-500 mt-0.5 flex items-center gap-1 justify-center">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {validationErrors.files}
                </span>
              )}

              {/* Existing file list */}
              {existingAttachments.length > 0 && (
                <div className="space-y-2 mt-2">
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Existing Attachments</h4>
                  <div className="flex flex-wrap gap-2">
                    {existingAttachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-xs transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
                        <File className="w-4 h-4 text-indigo-500" />
                        <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">{file.name}</span>
                        <span className="text-[9.5px] text-slate-400 font-semibold">{file.sizeStr}</span>
                        <button 
                          type="button" 
                          onClick={() => removeExistingAttachment(file.name)} 
                          className="w-5 h-5 rounded-full hover:bg-[#FEF2F2] hover:text-[#EF4444] text-[#94A3B8] flex items-center justify-center transition-colors ml-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Newly added file list */}
              {attachments.length > 0 && (
                <div className="space-y-2 mt-2">
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">New Attachments</h4>
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
                        <File className="w-4 h-4 text-[#5D2DF5]" />
                        <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">{file.name}</span>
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

          {/* Form Footer Action Buttons */}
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
              {isSubmitting ? "Saving..." : status === "draft" ? "Save Draft" : "Save Changes"}
            </button>
          </div>

        </div>

      </form>
    </div>
  );
}
