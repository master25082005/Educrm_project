"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Trash2, 
  AlertCircle, 
  Save, 
  Link as LinkIcon,
  Eye,
  Lock,
  Layers,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createMaterial, updateMaterial } from "../actions";

interface ClassOption {
  id: string;
  title: string;
}

interface ExistingFile {
  fileName: string;
  fileSizeStr: string;
  filePath: string;
}

interface MaterialFormProps {
  mode: "create" | "edit";
  classes: ClassOption[];
  initialValues?: {
    id: string;
    title: string;
    description: string;
    classId: string;
    materialType: string;
    sourceType: "file" | "url";
    externalUrl: string;
    isDownloadable: boolean;
    existingFile?: ExistingFile | null;
  };
}

export default function MaterialForm({ 
  mode, 
  classes, 
  initialValues 
}: MaterialFormProps) {
  const router = useRouter();

  // Form inputs pre-filled if editing
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [classId, setClassId] = useState(initialValues?.classId ?? "");
  const [materialType, setMaterialType] = useState(initialValues?.materialType ?? "document");
  const [sourceType, setSourceType] = useState<"file" | "url">(initialValues?.sourceType ?? "file");
  const [externalUrl, setExternalUrl] = useState(initialValues?.externalUrl ?? "");
  const [isDownloadable, setIsDownloadable] = useState(initialValues?.isDownloadable ?? true);
  
  // File attachments state
  const [file, setFile] = useState<File | null>(null);
  const [existingFile, setExistingFile] = useState<ExistingFile | null>(initialValues?.existingFile ?? null);
  const [isExistingFileRemoved, setIsExistingFileRemoved] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Submission processing states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false); // Hard guard: prevents double-click races before React re-render
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Keyboard navigation: Go back on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        router.back();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFile = e.target.files[0];

    if (selectedFile.size === 0) {
      setValidationErrors(prev => ({ ...prev, file: "Selected file is empty." }));
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setValidationErrors(prev => ({ ...prev, file: "File exceeds 10MB size limit." }));
      return;
    }

    setFile(selectedFile);
    setValidationErrors(prev => {
      const copy = { ...prev };
      delete copy.file;
      return copy;
    });
  };

  const removeFile = () => {
    setFile(null);
    setValidationErrors(prev => {
      const copy = { ...prev };
      delete copy.file;
      return copy;
    });
  };

  const removeExistingFile = () => {
    setExistingFile(null);
    setIsExistingFileRemoved(true);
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

    // Hard duplicate-submission guard (ref-based, immune to React batching)
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);

    // Unique request ID for correlating client + server perf logs
    const requestId = Math.random().toString(36).slice(2, 9);
    const t0 = performance.now();
    console.log(`[Material Perf] requestId=${requestId} submission started`);

    // Client-side fields checking
    const errors: Record<string, string> = {};
    if (!title || title.trim() === "") {
      errors.title = "Title is required.";
    }
    if (!classId || classId.trim() === "") {
      errors.classId = "Class selection is required.";
    }
    if (sourceType === "url") {
      if (!externalUrl || externalUrl.trim() === "") {
        errors.externalUrl = "External URL is required.";
      } else {
        try {
          new URL(externalUrl);
        } catch (e) {
          errors.externalUrl = "Please provide a valid URL format.";
        }
      }
    } else if (sourceType === "file") {
      if (!file && !existingFile) {
        errors.file = "Please upload a resource file.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
      return;
    }

    const formData = new FormData();
    formData.append("requestId", requestId); // server-side log correlation
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("classId", classId);
    formData.append("materialType", materialType);
    formData.append("sourceType", sourceType);
    formData.append("isDownloadable", String(isDownloadable));

    if (mode === "edit" && initialValues?.id) {
      formData.append("id", initialValues.id);
      formData.append("isExistingFileRemoved", String(isExistingFileRemoved));
    }

    if (sourceType === "url") {
      formData.append("externalUrl", externalUrl.trim());
    } else if (sourceType === "file") {
      if (file) {
        formData.append("file", file);
      }
    }

    console.log(`[Material Perf] requestId=${requestId} form data built: ${Math.round(performance.now() - t0)}ms`);

    let navigating = false;
    try {
      const result = mode === "create" 
        ? await createMaterial(formData)
        : await updateMaterial(initialValues?.id!, formData);

      const tActionDone = Math.round(performance.now() - t0);
      console.log(`[Material Perf] requestId=${requestId} server action completed: ${tActionDone}ms (success=${result.success})`);

      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || `Failed to ${mode} material.`);
        }
      } else {
        // On success: push with ?created=1 so MaterialsClient shows the toast.
        // Do NOT call router.refresh() — the destination page already fetches fresh
        // data on the server during its own render.
        navigating = true;
        const destination = mode === "create"
          ? "/trainer/materials?created=1"
          : (result.redirectTo || "/trainer/materials");
        console.log(`[Material Perf] requestId=${requestId} navigating: ${destination}`);
        router.push(destination);
      }
    } catch (err) {
      console.error("Submission error:", err);
      setGeneralError("An unexpected system error occurred during submission.");
    } finally {
      // Only re-enable submission if we are NOT navigating away.
      // If navigating, the component will unmount — no state update needed.
      if (!navigating) {
        setIsSubmitting(false);
        isSubmittingRef.current = false;
      }
    }
  };

  const pageTitle = mode === "create" ? "Upload Material" : "Edit Material";

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none">
      
      {/* Header Row */}
      <div className="flex items-center gap-4 flex-shrink-0">
        <button 
          type="button"
          aria-label="Go back"
          onClick={() => router.back()}
          className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-55 transition-all duration-200 hover:border-[#613AF5]/40 hover:shadow-xs cursor-pointer flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <div>
          <div className="flex items-center gap-1.5 text-[8.5px] font-black text-slate-400 tracking-wider uppercase">
            <span>Materials</span>
            <span>&gt;</span>
            <span className="text-[#1E1B4B]">{mode === "create" ? "Create" : "Edit"}</span>
          </div>
          <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight mt-0.5 leading-none">{pageTitle}</h2>
        </div>
      </div>

      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700 flex-shrink-0">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">System Error</span>
            {generalError}
          </div>
        </div>
      )}

      {/* Main split form container */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch flex-grow min-h-0">
        
        {/* Left Column: Metadata Inputs */}
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-[#613AF5]/40 transition-all duration-300">
          <div className="space-y-4.5">
            
            {/* Title field */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="material-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Title *</label>
              <input
                id="material-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. Lecture 5: Advanced Database Normalization"
                className={cn(
                  "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-all",
                  validationErrors.title 
                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                    : "border-[#E2E8F0]"
                )}
              />
              {validationErrors.title && (
                <span className="text-[9.5px] font-bold text-rose-500 mt-1 block leading-none">
                  {validationErrors.title}
                </span>
              )}
            </div>

            {/* Description field */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="material-desc" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
              <textarea
                id="material-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide notes or instructions for students..."
                rows={5}
                className="block w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition leading-relaxed resize-none"
              />
            </div>

            {/* Select class and Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              
              {/* Class Selection */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="material-class" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  Target Class *
                </label>
                <select
                  id="material-class"
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className={cn(
                    "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition",
                    validationErrors.classId 
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                      : "border-[#E2E8F0]"
                  )}
                >
                  <option value="">-- Choose Class --</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                {validationErrors.classId && (
                  <span className="text-[9.5px] font-bold text-rose-500 mt-1 block leading-none">
                    {validationErrors.classId}
                  </span>
                )}
              </div>

              {/* Material Type Selection */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="material-type" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5 text-purple-500" />
                  Category / Type *
                </label>
                <select
                  id="material-type"
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="block w-full h-10 px-3 border border-[#E2E8F0] rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition"
                >
                  <option value="document">Notes / Documents</option>
                  <option value="presentation">Presentation (Slides)</option>
                  <option value="video">Lecture Video</option>
                  <option value="spreadsheet">Worksheet / Excel</option>
                  <option value="archive">Zip File / Code Bundle</option>
                </select>
              </div>

            </div>

          </div>
        </div>

        {/* Right Column: Attachment upload source + actions */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-[#613AF5]/40 transition-all duration-300 h-full">
          <div className="h-full flex flex-col justify-between">
            
            <div className="space-y-4 flex-grow flex flex-col">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 leading-none text-left">
                Resource Source
              </h4>

              {/* Source tabs */}
              <div className="flex border border-[#E2E8F0] rounded-xl overflow-hidden p-0.5 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setSourceType("file")}
                  className={cn(
                    "flex-1 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer",
                    sourceType === "file" 
                      ? "bg-white text-[#613AF5] shadow-xs" 
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  File Upload
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType("url")}
                  className={cn(
                    "flex-1 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer",
                    sourceType === "url" 
                      ? "bg-white text-[#613AF5] shadow-xs" 
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  External URL
                </button>
              </div>

              {/* Toggle panels */}
              {sourceType === "file" ? (
                <div className="space-y-4 pt-2">
                  
                  {/* Display existing file if any */}
                  {existingFile ? (
                    <div className="flex items-center justify-between p-2.5 border border-[#E2E8F0] rounded-xl text-[10.5px] font-semibold bg-slate-50/40">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        <div className="min-w-0 leading-tight text-left">
                          <span className="text-[#1E293B] block truncate max-w-[150px] font-bold" title={existingFile.fileName}>
                            {existingFile.fileName}
                          </span>
                          <span className="text-slate-400 font-semibold text-[9.5px]">{existingFile.fileSizeStr}</span>
                          <span className="inline-block mt-0.5 px-1 bg-indigo-50 text-indigo-600 rounded-[3px] text-[8px] font-bold border border-indigo-100 uppercase tracking-tight">Active</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeExistingFile}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : !file ? (
                    <div 
                      className={cn(
                        "relative border-2 border-dashed rounded-xl p-5 text-center transition-all bg-slate-50/20 group flex flex-col items-center justify-center min-h-[140px] select-none cursor-pointer",
                        isDragging 
                          ? "border-[#613AF5] bg-[#613AF5]/5 shadow-xs" 
                          : validationErrors.file 
                          ? "border-rose-300 bg-rose-50/10 hover:border-[#613AF5]" 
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
                        if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
                        setFile(e.dataTransfer.files[0]);
                        setValidationErrors(prev => {
                          const copy = { ...prev };
                          delete copy.file;
                          return copy;
                        });
                      }}
                    >
                      <Upload className="w-8 h-8 text-indigo-500 stroke-[1.5] mb-2 group-hover:text-[#613AF5]" />
                      <span className="text-[11px] font-bold text-slate-600">Drag file or click to upload</span>
                      <span className="text-[9px] font-semibold text-slate-400 mt-1 uppercase tracking-tight">PDF, ZIP, Slides, Video (Max 10MB)</span>
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-2.5 border border-[#E2E8F0] rounded-xl text-[10.5px] font-semibold bg-slate-50/40">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-5 h-5 text-[#613AF5] flex-shrink-0" />
                        <div className="min-w-0 leading-tight text-left">
                          <span className="text-[#1E293B] block truncate max-w-[150px] font-bold" title={file.name}>
                            {file.name}
                          </span>
                          <span className="text-slate-400 font-semibold text-[9.5px]">{formatBytes(file.size)}</span>
                          <span className="inline-block mt-0.5 px-1 bg-emerald-50 text-emerald-600 rounded-[3px] text-[8px] font-bold border border-emerald-100 uppercase tracking-tight">New</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {validationErrors.file && (
                    <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none text-center">
                      {validationErrors.file}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 pt-2 text-left">
                  <label htmlFor="material-url" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <LinkIcon className="w-3.5 h-3.5 text-amber-500" />
                    External Resource Link
                  </label>
                  <input
                    id="material-url"
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://example.com/slide-link"
                    className={cn(
                      "block w-full h-10 px-3 border rounded-xl text-[11px] font-semibold text-[#1E293B] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-all",
                      validationErrors.externalUrl 
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" 
                        : "border-[#E2E8F0]"
                    )}
                    required={sourceType === "url"}
                  />
                  {validationErrors.externalUrl && (
                    <span className="text-[9.5px] font-bold text-rose-500 mt-1.5 block leading-none">
                      {validationErrors.externalUrl}
                    </span>
                  )}
                </div>
              )}

              {/* Download permission */}
              <div className="flex items-center justify-between p-2.5 border border-[#E2E8F0] rounded-xl bg-slate-50/20 text-left mt-4 select-none">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">
                    {isDownloadable ? <Eye className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div className="leading-tight">
                    <span className="text-[#1E293B] text-[11px] font-bold block">Allow Download</span>
                    <span className="text-slate-400 font-semibold text-[9px]">Students can download file</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isDownloadable}
                  onChange={(e) => setIsDownloadable(e.target.checked)}
                  className="w-4 h-4 text-[#613AF5] focus:ring-[#613AF5] rounded-md border-slate-300 cursor-pointer"
                />
              </div>

            </div>

            {/* Action Submit Buttons */}
            <div className="mt-8 border-t border-slate-100 pt-4 flex gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 h-10 border border-[#E2E8F0] text-slate-700 bg-white rounded-xl text-[11px] font-bold hover:bg-slate-50 transition cursor-pointer text-center flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-2 h-10 flex items-center justify-center gap-1.5 bg-[#613AF5] text-white rounded-xl text-[11px] font-bold hover:bg-[#4f2de8] transition disabled:opacity-50 shadow-xs cursor-pointer text-center"
              >
                <Save className="w-3.5 h-3.5" />
                {isSubmitting ? "Saving..." : "Save Material"}
              </button>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
}
