import { MaterialsFilterOptions } from "./types";
import { validateUuid } from "@/lib/utils/validators";

export function validateMaterialsFilters(options: any): MaterialsFilterOptions {
  const sanitized: MaterialsFilterOptions = {};

  if (options.search && typeof options.search === "string") {
    sanitized.search = options.search.trim().slice(0, 100);
  }

  if (options.typeFilter && typeof options.typeFilter === "string") {
    sanitized.typeFilter = options.typeFilter.trim().slice(0, 50);
  }

  if (options.classId && typeof options.classId === "string") {
    if (validateUuid(options.classId)) {
      sanitized.classId = options.classId;
    }
  }

  const page = Number(options.page);
  sanitized.page = !isNaN(page) && page > 0 ? Math.floor(page) : 1;

  const limit = Number(options.limit);
  sanitized.limit = !isNaN(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 10;

  return sanitized;
}

export function translateMaterialsError(error: any): string {
  if (!error) return "An unknown error occurred.";
  return error.message || "A database error occurred.";
}

export function validateMaterialId(id: string): boolean {
  return validateUuid(id);
}

export interface CreateMaterialInput {
  title: string;
  description?: string;
  classId: string;
  materialType: "document" | "presentation" | "video" | "spreadsheet" | "archive";
  sourceType: "file" | "url";
  externalUrl?: string;
  isDownloadable: boolean;
}

export function validateCreateMaterialInput(input: any): { errors: Record<string, string>; sanitized?: CreateMaterialInput } {
  const errors: Record<string, string> = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 200) {
    errors.title = "Title cannot exceed 200 characters.";
  }

  const description = typeof input.description === "string" ? input.description.trim() : "";

  const classId = typeof input.classId === "string" ? input.classId.trim() : "";
  if (!classId) {
    errors.classId = "Class is required.";
  } else if (!validateUuid(classId)) {
    errors.classId = "Invalid class selection.";
  }

  const materialType = typeof input.materialType === "string" ? input.materialType.trim().toLowerCase() : "";
  const allowedTypes = ["document", "presentation", "video", "spreadsheet", "archive"];
  if (!materialType) {
    errors.materialType = "Material Type is required.";
  } else if (!allowedTypes.includes(materialType)) {
    errors.materialType = "Invalid material type.";
  }

  const sourceType = typeof input.sourceType === "string" ? input.sourceType.trim().toLowerCase() : "";
  if (sourceType !== "file" && sourceType !== "url") {
    errors.sourceType = "Invalid source type selection.";
  }

  let externalUrl = "";
  if (sourceType === "url") {
    externalUrl = typeof input.externalUrl === "string" ? input.externalUrl.trim() : "";
    if (!externalUrl) {
      errors.externalUrl = "External URL is required.";
    } else {
      try {
        const url = new URL(externalUrl);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          errors.externalUrl = "URL must use http or https protocol.";
        }
      } catch (e) {
        errors.externalUrl = "Please provide a valid URL format.";
      }
    }
  }

  const isDownloadable = input.isDownloadable === true || input.isDownloadable === "true";

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors,
    sanitized: {
      title,
      description: description || undefined,
      classId,
      materialType: materialType as any,
      sourceType: sourceType as any,
      externalUrl: sourceType === "url" ? externalUrl : undefined,
      isDownloadable
    }
  };
}
