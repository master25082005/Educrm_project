"use client";

import React from "react";
import MaterialForm from "../../components/MaterialForm";
import { MaterialDetails } from "../../types";

interface ClassOption {
  id: string;
  title: string;
}

interface EditMaterialClientProps {
  classes: ClassOption[];
  material: MaterialDetails;
}

export default function EditMaterialClient({
  classes,
  material
}: EditMaterialClientProps) {
  
  // Transform category names from details view format back to drop-down selection format
  let formType = "document";
  switch (material.materialType) {
    case "Presentation":
      formType = "presentation";
      break;
    case "Video":
      formType = "video";
      break;
    case "Worksheet":
      formType = "spreadsheet";
      break;
    case "Zip File":
      formType = "archive";
      break;
    case "Notes":
    default:
      formType = "document";
      break;
  }

  const initialValues = {
    id: material.id,
    title: material.title,
    description: material.description || "",
    classId: material.classId,
    materialType: formType,
    sourceType: (material.filePath ? "file" : "url") as "file" | "url",
    externalUrl: material.externalUrl || "",
    isDownloadable: material.isDownloadable,
    existingFile: material.filePath ? {
      fileName: material.fileName || "File Resource",
      fileSizeStr: material.fileSizeStr || "Unknown size",
      filePath: material.filePath
    } : null
  };

  return (
    <div className="w-full h-full max-w-4xl mx-auto py-2">
      <MaterialForm mode="edit" classes={classes} initialValues={initialValues} />
    </div>
  );
}
