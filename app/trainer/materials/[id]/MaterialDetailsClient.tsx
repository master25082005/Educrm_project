"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Link as LinkIcon, 
  Calendar, 
  BookOpen, 
  Users, 
  MonitorPlay,
  FileMinus,
  Lock,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { MaterialDetails } from "../types";
import { deleteMaterial } from "../actions";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

interface MaterialDetailsClientProps {
  initialData: MaterialDetails;
  materialId: string;
}

export default function MaterialDetailsClient({
  initialData,
  materialId
}: MaterialDetailsClientProps) {
  const router = useRouter();
  const material = initialData;

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteMaterial(materialId);
      if (!res.success) {
        setDeleteError(res.error || "Failed to delete material.");
        setIsDeleting(false);
      } else {
        setIsDeleteDialogOpen(false);
        router.push(res.redirectTo || "/trainer/materials");
        router.refresh();
      }
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteError("An unexpected error occurred during deletion.");
      setIsDeleting(false);
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "Video":
        return MonitorPlay;
      case "Worksheet":
        return FileText;
      case "Zip File":
        return FileText;
      case "Notes":
      case "Presentation":
      case "Document":
      default:
        return FileText;
    }
  };

  const IconComponent = getMaterialIcon(material.materialType);

  return (
    <div className="flex flex-col h-full w-full gap-6 text-[#1E293B] font-inter select-none">
      
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-50 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-[#64748B] tracking-wider uppercase">
              <span>Materials</span>
              <span>&gt;</span>
              <span className="text-[#07104d]">Details</span>
            </div>
            <h2 className="text-[17px] font-extrabold text-[#07104d] tracking-tight mt-0.5">Material Details</h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push(`/trainer/materials/${material.id}/edit`)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-[10.5px] font-bold hover:bg-slate-50 hover:text-[#5D2DF5] hover:border-[#5D2DF5] transition-all shadow-xs cursor-pointer"
          >
            Edit Material
          </button>
          
          <button
            onClick={() => setIsDeleteDialogOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-600 text-white rounded-lg text-[10.5px] font-bold hover:bg-rose-700 transition-all shadow-xs cursor-pointer animate-in fade-in duration-300"
          >
            Delete
          </button>
        </div>
      </div>

      {deleteError && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 text-rose-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 mt-0.5" />
          <div className="text-[11.5px] font-bold">
            <span className="block font-black text-rose-900 mb-0.5">Deletion Error</span>
            {deleteError}
          </div>
        </div>
      )}

      {/* Main Metadata split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        
        {/* Left Column: Material Info */}
        <div className="lg:col-span-2 space-y-5 flex flex-col">
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex-1 flex flex-col justify-between hover:border-[#5D2DF5] transition-all duration-300">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-[17px] font-black text-slate-800 tracking-tight leading-snug">
                  {material.title}
                </h3>
                <span className="px-3 py-1 rounded-full text-[9px] font-bold bg-blue-50 border border-blue-100 text-blue-700 whitespace-nowrap uppercase tracking-wider">
                  {material.materialType}
                </span>
              </div>

              <div className="text-[12.5px] font-medium text-slate-500 mt-4 border-t border-slate-50 pt-3 leading-relaxed whitespace-pre-wrap font-sans text-left">
                {material.description || <em className="text-slate-400">No description provided.</em>}
              </div>
            </div>

            {/* Course Batch Class tags */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px] font-bold mt-5 border-t border-slate-100 pt-4 text-left">
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5 uppercase text-[9px] tracking-wider">Course</span>
                <span className="text-[#1E1B4B] flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  {material.courseName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5 uppercase text-[9px] tracking-wider">Batch</span>
                <span className="text-[#1E1B4B] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-purple-500" />
                  {material.batchName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5 uppercase text-[9px] tracking-wider">Class</span>
                <span className="text-[#1E1B4B] flex items-center gap-1">
                  <MonitorPlay className="w-3.5 h-3.5 text-emerald-500" />
                  {material.className}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5 uppercase text-[9px] tracking-wider">Created On</span>
                <span className="text-[#1E1B4B] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  {material.createdAt}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold mb-0.5 uppercase text-[9px] tracking-wider">Download Permission</span>
                <span className={cn(
                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border mt-0.5",
                  material.isDownloadable 
                    ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                    : "bg-rose-50 border-rose-100 text-rose-700"
                )}>
                  {material.isDownloadable ? "Allowed" : "Disabled"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Resource Attachment Source */}
        <div className="space-y-5 flex flex-col justify-between">
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex-1 flex flex-col justify-between hover:border-[#5D2DF5] transition-all duration-300">
            <div>
              <h4 className="text-[13px] font-black text-[#07104d] uppercase tracking-wider mb-4 leading-none text-left">
                Resource Source
              </h4>
              
              {material.filePath ? (
                <div className="flex flex-col gap-4 mt-6 text-left">
                  <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl bg-slate-50/40">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 flex-shrink-0">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-[#1E1B4B] text-[12px] font-black block truncate" title={material.fileName || "File Resource"}>
                        {material.fileName || "File Resource"}
                      </span>
                      <span className="text-slate-400 font-semibold text-[10px]">{material.fileSizeStr || "Unknown size"}</span>
                    </div>
                  </div>
                </div>
              ) : material.externalUrl ? (
                <div className="flex flex-col gap-4 mt-6 text-left">
                  <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl bg-slate-50/40">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 flex-shrink-0">
                      <LinkIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 leading-tight flex-1">
                      <span className="text-[#1E1B4B] text-[12px] font-black block">External Link</span>
                      <span className="text-slate-400 font-semibold text-[9.5px] truncate block max-w-[200px]" title={material.externalUrl}>
                        {material.externalUrl}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
                  <FileMinus className="w-10 h-10 stroke-[1.5]" />
                  <span className="text-[10px] font-bold">No attachment or URL link provided.</span>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="mt-8 border-t border-slate-50 pt-4">
              {material.filePath ? (
                material.isDownloadable ? (
                  material.signedUrl ? (
                    <a
                      href={material.signedUrl}
                      download={material.fileName || "material-file"}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#5D2DF5] text-white rounded-lg text-[11px] font-bold hover:bg-[#4C24C9] transition-all shadow-md cursor-pointer text-center"
                    >
                      <Download className="w-4 h-4" />
                      Download Material File
                    </a>
                  ) : (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg text-[11px] font-bold cursor-not-allowed"
                    >
                      Signed Link Expired or Stale
                    </button>
                  )
                ) : (
                  <div className="flex items-center justify-center gap-2 py-2.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-[11px] font-bold">
                    <Lock className="w-4 h-4 text-rose-500" />
                    Downloads Disabled by Owner
                  </div>
                )
              ) : material.externalUrl ? (
                <a
                  href={material.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500 text-white rounded-lg text-[11px] font-bold hover:bg-amber-600 transition-all shadow-md cursor-pointer text-center"
                >
                  <LinkIcon className="w-4 h-4" />
                  Visit External Link
                </a>
              ) : null}
            </div>

          </div>
        </div>

      </div>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Material"
        description={`Are you sure you want to delete "${material.title}"? This will permanently remove the resource and its associated file attachment.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
