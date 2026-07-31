"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Trash2, 
  AlertCircle, 
  Save, 
  Link as LinkIcon,
  BookOpen,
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

  // Submission processing states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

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
    setIsSubmitting(true);
    setValidationErrors({});
    setGeneralError(null);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("classId", classId);
    formData.append("materialType", materialType);
    formData.append("sourceType", sourceType);
    formData.append("isDownloadable", String(isDownloadable));

    if (mode === "edit" && initialValues?.id) {
      formData.append("id", initialValues.id);
      formData.append("isExistingFileRemoved", String(isExistingFileRemoved));
    }

    if (sourceType === "url") {
      formData.append("externalUrl", externalUrl);
    } else if (sourceType === "file") {
      if (file) {
        formData.append("file", file);
      }
    }

    try {
      const result = mode === "create" 
        ? await createMaterial(formData)
        : await updateMaterial(formData);

      if (!result.success) {
        if (result.validationErrors) {
          setValidationErrors(result.validationErrors);
        } else {
          setGeneralError(result.message || `Failed to ${mode} learning material.`);
        }
      } else {
        router.push(result.redirectTo || "/trainer/materials");
        router.refresh();
      }
    } catch (err) {
      console.error("Submission error:", err);
      setGeneralError("An unexpected system error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageTitle = mode === "create" ? "Upload Material" : "Edit Material";

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none">
      
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-50 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-[#64748B] tracking-wider uppercase">
              <span>Materials</span>
              <span>&gt;</span>
              <span className="text-[#07104d]">{mode === "create" ? "Create" : "Edit"}</span>
            </div>
            <h2 className="text-[17px] font-extrabold text-[#07104d] tracking-tight mt-0.5">{pageTitle}</h2>
          </div>
        </div>
      </div>

      {generalError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">System Error</span>
            {generalError}
          </div>
        </div>
      )}

      {/* Main split form container */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Left Column: Metadata Inputs */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
            
            {/* Title field */}
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. Lecture 5: Advanced Database Normalization"
                className={cn(
                  "px-3.5 py-2 text-[12px] font-medium border rounded-lg bg-[#FAF9FF] outline-hidden focus:border-[#5D2DF5] focus:bg-white transition-all shadow-inner",
                  validationErrors.title ? "border-rose-300 focus:border-rose-500" : "border-slate-200"
                )}
                required
              />
              {validationErrors.title && (
                <span className="text-[10px] font-bold text-rose-500 mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {validationErrors.title}
                </span>
              )}
            </div>

            {/* Description field */}
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide notes or instructions for students..."
                rows={5}
                className="px-3.5 py-2.5 text-[12px] font-medium border border-slate-200 rounded-lg bg-[#FAF9FF] outline-hidden focus:border-[#5D2DF5] focus:bg-white transition-all shadow-inner resize-none font-sans"
              />
            </div>

            {/* Select class and Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              
              {/* Class Selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  Target Class *
                </label>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className={cn(
                    "px-3 py-2 text-[12px] font-bold border rounded-lg bg-[#FAF9FF] outline-hidden focus:border-[#5D2DF5] focus:bg-white transition-all cursor-pointer shadow-inner",
                    validationErrors.classId ? "border-rose-300 focus:border-rose-500" : "border-slate-200"
                  )}
                  required
                >
                  <option value="">-- Choose Class --</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                {validationErrors.classId && (
                  <span className="text-[10px] font-bold text-rose-500 mt-0.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {validationErrors.classId}
                  </span>
                )}
              </div>

              {/* Material Type Selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5 text-purple-500" />
                  Category / Type *
                </label>
                <select
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="px-3 py-2 text-[12px] font-bold border border-slate-200 rounded-lg bg-[#FAF9FF] outline-hidden focus:border-[#5D2DF5] focus:bg-white transition-all cursor-pointer shadow-inner"
                  required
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
        <div className="space-y-5 flex flex-col justify-between">
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex-1 flex flex-col justify-between">
            
            <div className="space-y-4">
              <h4 className="text-[13px] font-black text-[#07104d] uppercase tracking-wider mb-2 leading-none text-left">
                Resource Source
              </h4>

              {/* Source tabs */}
              <div className="flex border border-[#e2e8f0] rounded-xl overflow-hidden p-0.5 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setSourceType("file")}
                  className={cn(
                    "flex-1 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer",
                    sourceType === "file" 
                      ? "bg-white text-[#5D2DF5] shadow-xs" 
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
                      ? "bg-white text-[#5D2DF5] shadow-xs" 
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
                    <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-[#FAF9FF] text-[11px] font-bold">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        <div className="min-w-0 leading-tight text-left">
                          <span className="text-[#1E1B4B] block truncate max-w-[150px]" title={existingFile.fileName}>
                            {existingFile.fileName}
                          </span>
                          <span className="text-slate-400 font-semibold text-[9.5px]">{existingFile.fileSizeStr}</span>
                          <span className="inline-block mt-0.5 px-1 bg-indigo-50 text-indigo-600 rounded-[3px] text-[8px] font-bold border border-indigo-100 uppercase tracking-tight">Active</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeExistingFile}
                        className="p-1.5 rounded-lg border border-slate-150 text-slate-400 hover:text-rose-550 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : !file ? (
                    <label className={cn(
                      "flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-8 px-4 text-center cursor-pointer transition-all hover:bg-slate-50 bg-[#FAF9FF]/40",
                      validationErrors.file ? "border-rose-300 bg-rose-50/20" : "border-slate-200 hover:border-[#5D2DF5]"
                    )}>
                      <Upload className="w-8 h-8 text-indigo-500 stroke-[1.5] mb-2" />
                      <span className="text-[11.5px] font-extrabold text-slate-700">Choose File</span>
                      <span className="text-[9px] font-semibold text-slate-400 mt-1 uppercase tracking-tight">PDF, ZIP, Slides, Worksheet (Max 10MB)</span>
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-[#FAF9FF] text-[11px] font-bold">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-5 h-5 text-[#5D2DF5] flex-shrink-0" />
                        <div className="min-w-0 leading-tight text-left">
                          <span className="text-[#1E1B4B] block truncate max-w-[150px]" title={file.name}>
                            {file.name}
                          </span>
                          <span className="text-slate-400 font-semibold text-[9.5px]">{formatBytes(file.size)}</span>
                          <span className="inline-block mt-0.5 px-1 bg-emerald-50 text-emerald-600 rounded-[3px] text-[8px] font-bold border border-emerald-100 uppercase tracking-tight">New</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="p-1.5 rounded-lg border border-slate-150 text-slate-400 hover:text-rose-550 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {validationErrors.file && (
                    <span className="text-[10.5px] font-bold text-rose-500 mt-0.5 flex items-center gap-1 justify-center">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {validationErrors.file}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 pt-2 text-left">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <LinkIcon className="w-3.5 h-3.5 text-amber-500" />
                    External Resource Link
                  </label>
                  <input
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://example.com/slide-link"
                    className={cn(
                      "px-3 py-2 text-[12px] font-medium border rounded-lg bg-[#FAF9FF] outline-hidden focus:border-[#5D2DF5] focus:bg-white transition-all shadow-inner",
                      validationErrors.externalUrl ? "border-rose-300 focus:border-rose-500" : "border-slate-200"
                    )}
                    required={sourceType === "url"}
                  />
                  {validationErrors.externalUrl && (
                    <span className="text-[10px] font-bold text-rose-500 mt-0.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {validationErrors.externalUrl}
                    </span>
                  )}
                </div>
              )}

              {/* Download permission */}
              <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/20 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">
                    {isDownloadable ? <Eye className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div className="leading-tight">
                    <span className="text-[#1E1B4B] text-[11px] font-bold block">Allow Download</span>
                    <span className="text-slate-400 font-semibold text-[9px]">Students can download file</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isDownloadable}
                  onChange={(e) => setIsDownloadable(e.target.checked)}
                  className="w-4 h-4 text-[#5D2DF5] focus:ring-[#5D2DF5] rounded-md border-slate-300 cursor-pointer"
                />
              </div>

            </div>

            {/* Action Submit Buttons */}
            <div className="mt-8 border-t border-slate-50 pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 py-2 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-bold hover:bg-slate-55 hover:text-slate-900 transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-2 flex items-center justify-center gap-1.5 py-2 bg-[#5D2DF5] text-white rounded-lg text-[11px] font-bold hover:bg-[#4C24C9] transition-all disabled:opacity-50 shadow-md cursor-pointer text-center"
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
