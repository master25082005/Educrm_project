import type { DBStudyMaterial } from "../types/database.types";
import { StorageMetadataService } from "../storage/StorageMetadataService";
import type { MaterialItem, MaterialDetails } from "../../app/trainer/materials/types";

export class MaterialMapper {
  static toMaterialItem(record: DBStudyMaterial & { url?: string }): MaterialItem {
    const ext = record.file_name ? StorageMetadataService.getExtension(record.file_name) : (record.external_url ? "link" : "other");
    let typeLabel = record.type || ext.toUpperCase();
    if (record.external_url) typeLabel = "URL";
    
    // Assign UI colors based on file type
    let iconColor = "text-slate-500";
    let bgColor = "bg-slate-100";
    
    if (record.external_url) {
      iconColor = "text-amber-500";
      bgColor = "bg-amber-55";
    } else if (ext === "pdf") {
      iconColor = "text-rose-600";
      bgColor = "bg-rose-100";
    } else if (ext === "doc" || ext === "docx") {
      iconColor = "text-blue-600";
      bgColor = "bg-blue-100";
    } else if (ext === "xls" || ext === "xlsx" || ext === "csv") {
      iconColor = "text-emerald-600";
      bgColor = "bg-emerald-100";
    } else if (ext === "ppt" || ext === "pptx") {
      iconColor = "text-orange-600";
      bgColor = "bg-orange-100";
    } else if (["mp4", "avi", "mov", "webm"].includes(ext)) {
      iconColor = "text-purple-600";
      bgColor = "bg-purple-100";
    } else if (["zip", "rar"].includes(ext)) {
      iconColor = "text-amber-600";
      bgColor = "bg-amber-100";
    }

    const dateStr = record.upload_date 
      ? new Date(record.upload_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "—";

    return {
      id: record.id.toString(),
      name: record.title || "Untitled Material",
      size: record.external_url ? "Link" : StorageMetadataService.formatFileSize(record.size || 0),
      course: record.course || "General",
      batch: record.batch || "All Batches",
      type: typeLabel,
      date: dateStr,
      downloads: 0, // In real scenario, tie to an analytics/download table
      iconColor,
      bgColor,
      filePath: record.external_url || record.url || null
    };
  }

  static toMaterialDetails(record: DBStudyMaterial & { url?: string }): MaterialDetails {
    const className = record.course && record.batch ? `${record.course} - ${record.batch}` : "General";
    
    return {
      id: record.id.toString(),
      classId: record.batch || "",
      title: record.title,
      description: record.subject || null, // Assuming subject serves as description
      materialType: record.type || "Document",
      fileName: record.file_name || null,
      filePath: record.path || null,
      fileSizeStr: record.external_url ? "Link" : StorageMetadataService.formatFileSize(record.size || 0),
      externalUrl: record.external_url || null,
      isDownloadable: record.is_downloadable ?? true,
      createdAt: record.created_at,
      courseName: record.course || "General",
      batchName: record.batch || "All Batches",
      className,
      downloadsCount: 0,
      signedUrl: record.external_url || record.url || null
    };
  }
}
