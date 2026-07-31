import { MaterialItem, MaterialDetails } from "./types";

export function mapMaterialRow(row: any): MaterialItem {
  // Safe resolution of nested batch and course references
  const classData = Array.isArray(row.classes) ? row.classes[0] : row.classes;
  const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
  const courseData = Array.isArray(batchData?.courses) ? batchData.courses[0] : batchData?.courses;

  const course = courseData?.name ?? "General";
  const batch = batchData?.name ?? "All Batches";
  
  // Format Type name & colors matching mock UI colors
  const rawType = row.material_type;
  let type = "Notes";
  let iconColor = "text-red-500";
  let bgColor = "bg-red-100";

  switch (rawType) {
    case "presentation":
      type = "Presentation";
      iconColor = "text-orange-500";
      bgColor = "bg-orange-100";
      break;
    case "video":
      type = "Video";
      iconColor = "text-purple-500";
      bgColor = "bg-purple-100";
      break;
    case "spreadsheet":
      type = "Worksheet";
      iconColor = "text-green-500";
      bgColor = "bg-green-100";
      break;
    case "archive":
      type = "Zip File";
      iconColor = "text-yellow-500";
      bgColor = "bg-yellow-100";
      break;
    case "document":
    default:
      type = "Notes";
      iconColor = "text-blue-500";
      bgColor = "bg-blue-100";
      break;
  }

  // Format file size
  const sizeInBytes = Number(row.file_size || 0);
  let sizeStr = "0 Bytes";
  if (sizeInBytes >= 1024 * 1024) {
    sizeStr = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
  } else if (sizeInBytes >= 1024) {
    sizeStr = `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  // Format date
  const createdDate = row.created_at
    ? new Date(row.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "—";

  return {
    id: row.id,
    name: row.title || row.file_name || "Untitled Material",
    size: sizeStr,
    course,
    batch,
    type,
    date: createdDate,
    downloads: 0,
    iconColor,
    bgColor,
    filePath: row.file_path || null
  };
}

export function mapClassFilter(row: any) {
  return {
    id: row.id,
    title: row.title ?? "Untitled Class"
  };
}

export function mapMaterialDetails(row: any): MaterialDetails {
  const classData = Array.isArray(row.classes) ? row.classes[0] : row.classes;
  const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
  const courseData = Array.isArray(batchData?.courses) ? batchData.courses[0] : batchData?.courses;

  const courseName = courseData?.name ?? "General";
  const batchName = batchData?.name ?? "All Batches";
  const className = classData?.title ?? "Untitled Class";

  const rawType = row.material_type;
  let materialType = "Notes";
  switch (rawType) {
    case "presentation":
      materialType = "Presentation";
      break;
    case "video":
      materialType = "Video";
      break;
    case "spreadsheet":
      materialType = "Worksheet";
      break;
    case "archive":
      materialType = "Zip File";
      break;
    case "document":
    default:
      materialType = "Notes";
      break;
  }

  const sizeInBytes = Number(row.file_size || 0);
  let fileSizeStr = null;
  if (row.file_path) {
    if (sizeInBytes >= 1024 * 1024) {
      fileSizeStr = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
    } else if (sizeInBytes >= 1024) {
      fileSizeStr = `${(sizeInBytes / 1024).toFixed(1)} KB`;
    } else {
      fileSizeStr = `${sizeInBytes} Bytes`;
    }
  }

  const createdDate = row.created_at
    ? new Date(row.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "—";

  return {
    id: row.id,
    classId: row.class_id,
    title: row.title || row.file_name || "Untitled Material",
    description: row.description || null,
    materialType,
    fileName: row.file_name || null,
    filePath: row.file_path || null,
    fileSizeStr,
    externalUrl: row.external_url || null,
    isDownloadable: !!row.is_downloadable,
    createdAt: createdDate,
    courseName,
    batchName,
    className,
    downloadsCount: 0
  };
}
