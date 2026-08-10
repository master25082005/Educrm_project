"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Trash2, 
  AlertCircle, 
  Plus, 
  Save, 
  CheckCircle2 
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createAssignment, updateAssignment } from "../actions";

interface ClassOption {
  id: string;
  title: string;
}

interface ExistingAttachment {
  id: string;
  fileName: string;
  fileSizeStr: string;
  downloadUrl?: string;
}

interface AssignmentFormProps {
  mode: "create" | "edit";
  classes: ClassOption[];
  initialValues?: {
    id: string;
    title: string;
    description: string;
    classId: string;
    totalMarks: string;
    dueDate: string;
    dueTime: string;
    attachments: ExistingAttachment[];
  };
}

export default function AssignmentForm({
  mode,
  classes,
  initialValues
}: AssignmentFormProps) {
  const router = useRouter();

  // Form states pre-filled if editing
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [classId, setClassId] = useState(initialValues?.classId ?? "");
  const [totalMarks, setTotalMarks] = useState(initialValues?.totalMarks ?? "");
  
  // Format dates cleanly if editing
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? "");
  const [dueTime, setDueTime] = useState(initialValues?.dueTime ?? "23:59");

  // Attachment states
  const [existingAttachments, setExistingAttachments] = useState<ExistingAttachment[]>(
    initialValues?.attachments ?? []
  );
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Orchestrator submission processing states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Keyboard navigation: Close page / Go back on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        router.push(mode === "create" ? "/trainer/assignments" : `/trainer/assignments/${initialValues?.id}`);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, initialValues, router]);

  const addFiles = (files: File[]) => {
    const totalCurrentCount = existingAttachments.length + newFiles.length;
    if (totalCurrentCount + files.length > 5) {
      setValidationErrors(prev => ({ ...prev, files: "Maximum of 5 attachments allowed." }));
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];

    files.forEach(file => {
      if (file.size === 0) {
        errors.push(`File "${file.name}" is empty (0 bytes).`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        errors.push(`File "${file.name}" exceeds the 10MB size limit.`);
        return;
      }
      if (
        newFiles.some(f => f.name === file.name) ||
        existingAttachments.some(f => f.fileName === file.name)
      ) {
        errors.push(`File "${file.name}" is already added.`);
        return;
      }
      validFiles.push(file);
    });

    if (errors.length > 0) {
      setValidationErrors(prev => ({ ...prev, files: errors[0] }));
    } else {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy.files;
        return copy;
      });
    }

    setNewFiles(prev => [...prev, ...validFiles]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    addFiles(Array.from(e.target.files));
  };

  const removeExistingFile = (id: string) => {
    setExistingAttachments(prev => prev.filter(att => att.id !== id));
    setRemovedAttachmentIds(prev => [...prev, id]);
  };

  const removeNewFile = (index: number) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
    setValidationErrors(prev => {
      const copy = { ...prev };
      delete copy.files;
      return copy;
    });
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);
    setSuccessMessage(null);

    // Client-side fields checking
    const errors: Record<string, string> = {};
    if (!title || title.trim() === "") {
      errors.title = "Title is required.";
    }
    if (!classId || classId.trim() === "") {
      errors.classId = "Class selection is required.";
    }
    if (!dueDate || dueDate.trim() === "") {
      errors.dueAt = "Due date is required.";
    }
    if (!dueTime || dueTime.trim() === "") {
      errors.dueTime = "Due time is required.";
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setIsSubmitting(false);
      return;
    }

    let dueAt = "";
    if (dueDate && dueTime) {
      dueAt = new Date(`${dueDate}T${dueTime}`).toISOString();
    }

    const formData = new FormData();
    if (mode === "edit" && initialValues?.id) {
      formData.append("id", initialValues.id);
      formData.append("removedAttachmentIds", JSON.stringify(removedAttachmentIds));
    }
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("classId", classId);
    formData.append("totalMarks", totalMarks);
    formData.append("dueAt", dueAt);

    newFiles.forEach(file => {
      formData.append("files", file);
    });

    try {
      const result = mode === "create" 
        ? await createAssignment(formData)
        : await updateAssignment(initialValues?.id!, formData);

      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || `Failed to ${mode} assignment.`);
        }
      } else {
        setSuccessMessage(`Assignment successfully ${mode === "create" ? "published" : "updated"}!`);
        setTimeout(() => {
          router.push(mode === "create" ? "/trainer/assignments" : `/trainer/assignments/${initialValues?.id}`);
          router.refresh();
        }, 1200);
      }
    } catch (err) {
      console.error(`Error submitting assignment form:`, err);
      setGeneralError("An unexpected error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none max-w-4xl mx-auto">
      {/* Header Area */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <button 
          type="button"
          aria-label="Back to assignments list"
          onClick={() => router.push(mode === "create" ? "/trainer/assignments" : `/trainer/assignments/${initialValues?.id}`)}
          className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-55 transition-all duration-200 hover:border-[#613AF5]/40 hover:shadow-xs cursor-pointer flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <div>
          <div className="flex items-center gap-1.5 text-[8.5px] font-black text-slate-400 tracking-wider uppercase">
            <span>Assignments</span>
            <span>&gt;</span>
            <span className="text-[#1E1B4B]">{mode === "create" ? "Create New" : "Edit"}</span>
          </div>
          <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight mt-0.5 leading-none">
            {mode === "create" ? "Create Assignment" : "Edit Assignment"}
          </h2>
        </div>
      </div>

      {/* General error message banner */}
      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700 flex-shrink-0">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">Submission Error</span>
            {generalError}
          </div>
        </div>
      )}

      {/* Success banner */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3 text-emerald-700 flex-shrink-0">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-emerald-900 mb-0.5">Success</span>
            {successMessage}
          </div>
        </div>
      )}

      {/* Form Area */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch flex-grow min-h-0">
        
        {/* Left column fields */}
        <div className="md:col-span-2 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-[#613AF5]/40 transition-all duration-300">
          <div className="space-y-4.5">
            {/* Title */}
            <div>
              <label htmlFor="assignment-title" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                Assignment Title
              </label>
              <input
                id="assignment-title"
                type="text"
                placeholder="Enter title (e.g. Midterm Programming Quiz)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                className={cn(
                  "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-all",
                  validationErrors.title 
                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                    : "border-[#E2E8F0]"
                )}
              />
              {validationErrors.title && (
                <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">{validationErrors.title}</span>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="assignment-desc" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                Description (Optional)
              </label>
              <textarea
                id="assignment-desc"
                placeholder="Enter task details, instructions, grading rubric, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="block w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition leading-relaxed"
              />
            </div>

            {/* Class and Marks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="assignment-class" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                  Target Class
                </label>
                <select
                  id="assignment-class"
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className={cn(
                    "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition",
                    validationErrors.classId 
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                      : "border-[#E2E8F0]"
                  )}
                >
                  <option value="">Select a class...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                {validationErrors.classId && (
                  <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">{validationErrors.classId}</span>
                )}
              </div>

              <div>
                <label htmlFor="assignment-marks" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                  Total Marks (Optional)
                </label>
                <input
                  id="assignment-marks"
                  type="number"
                  placeholder="e.g. 100"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  min="0"
                  max="1000"
                  className={cn(
                    "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition",
                    validationErrors.totalMarks 
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                      : "border-[#E2E8F0]"
                  )}
                />
                {validationErrors.totalMarks && (
                  <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">{validationErrors.totalMarks}</span>
                )}
              </div>
            </div>

            {/* Due date and time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="assignment-duedate" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                  Due Date
                </label>
                <input
                  id="assignment-duedate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={cn(
                    "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition",
                    validationErrors.dueAt 
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                      : "border-[#E2E8F0]"
                  )}
                />
                {validationErrors.dueAt && (
                  <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">{validationErrors.dueAt}</span>
                )}
              </div>

              <div>
                <label htmlFor="assignment-duetime" className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                  Due Time
                </label>
                <input
                  id="assignment-duetime"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className={cn(
                    "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition",
                    validationErrors.dueTime 
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                      : "border-[#E2E8F0]"
                  )}
                />
                {validationErrors.dueTime && (
                  <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">{validationErrors.dueTime}</span>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 mt-6 border-t border-slate-100 pt-4 flex-shrink-0">
            <button
              type="button"
              onClick={() => router.push(mode === "create" ? "/trainer/assignments" : `/trainer/assignments/${initialValues?.id}`)}
              className="h-10 px-4.5 rounded-xl border border-[#E2E8F0] text-slate-700 bg-white text-[11px] font-bold hover:bg-slate-50 transition shadow-xs cursor-pointer flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-4.5 bg-[#613AF5] text-white rounded-xl text-[11px] font-bold hover:bg-[#4f2de8] disabled:opacity-50 disabled:cursor-not-allowed transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : mode === "create" ? (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  Publish Assignment
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column file attachment widgets */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-[#613AF5]/40 transition-all duration-300 h-full">
          <div className="h-full flex flex-col justify-between">
            <div className="flex-1 flex flex-col">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2.5">
                Attachments ({existingAttachments.length + newFiles.length} / 5)
              </label>

              {/* Dropzone file picker */}
              <div 
                className={cn(
                  "relative border-2 border-dashed rounded-xl p-5 text-center transition-all bg-slate-50/20 group flex flex-col items-center justify-center min-h-[140px] select-none cursor-pointer",
                  isDragging 
                    ? "border-[#613AF5] bg-[#613AF5]/5 shadow-xs" 
                    : "border-slate-200 hover:border-[#613AF5]/60 hover:bg-[#FAF9FF]"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (!e.dataTransfer.files) return;
                  addFiles(Array.from(e.dataTransfer.files));
                }}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-8 h-8 text-slate-400 group-hover:text-[#613AF5] transition-colors mb-2" />
                <p className="text-[11px] font-bold text-slate-600">Drag files or click to upload</p>
                <p className="text-[9.5px] text-slate-400 font-semibold mt-1">
                  Max 10MB per file. Combined max 25MB.
                </p>
              </div>

              {validationErrors.files && (
                <span className="text-[9.5px] font-bold text-rose-500 mt-2 block leading-none">{validationErrors.files}</span>
              )}

              {/* Existing and new attachment list items */}
              <div className="space-y-2 mt-4 overflow-y-auto no-scrollbar flex-1 max-h-[240px] pr-1">
                
                {/* Existing ones */}
                {existingAttachments.map(att => (
                  <div 
                    key={att.id} 
                    className="flex items-center justify-between p-2.5 border border-[#E2E8F0] rounded-xl text-[10.5px] font-semibold bg-slate-50/40 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="text-[#1E293B] block truncate font-bold" title={att.fileName}>
                          {att.fileName}
                        </span>
                        <span className="text-slate-400 font-semibold text-[9.5px]">
                          {att.fileSizeStr} (Existing)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove existing file ${att.fileName}`}
                      onClick={() => removeExistingFile(att.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* New ones */}
                {newFiles.map((file, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-2.5 border border-emerald-100 rounded-xl text-[10.5px] font-semibold bg-emerald-50/15 hover:bg-emerald-50/25 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="text-[#1E293B] block truncate font-bold" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-emerald-600 font-semibold text-[9.5px]">
                          {formatBytes(file.size)} (New)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove new file ${file.name}`}
                      onClick={() => removeNewFile(idx)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {existingAttachments.length === 0 && newFiles.length === 0 && (
                  <div className="text-center py-8 text-slate-400 font-semibold text-[11px] italic">
                    No attachments selected.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}
