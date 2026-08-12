import { AnnouncementsFilterOptions, AnnouncementStatusFilter, AnnouncementType } from "./types";
import { validateUuid } from "@/lib/utils/validators";

export function validateAnnouncementsFilters(options: any): AnnouncementsFilterOptions {
  const search = typeof options.search === "string" ? options.search.trim() : undefined;
  
  let statusFilter: AnnouncementStatusFilter = "All";
  const validStatuses: AnnouncementStatusFilter[] = [
    "All",
    "Published",
    "Scheduled",
    "Drafts",
    "Expired"
  ];
  if (options.statusFilter && validStatuses.includes(options.statusFilter as any)) {
    statusFilter = options.statusFilter as AnnouncementStatusFilter;
  }

  const page = Number(options.page || 1);
  const limit = Number(options.limit || 9);

  return {
    search,
    statusFilter,
    page: isNaN(page) || page < 1 ? 1 : page,
    limit: isNaN(limit) || limit < 1 ? 9 : limit
  };
}

export function validateAnnouncementId(id: any): boolean {
  if (id === null || id === undefined) return false;
  const str = String(id).trim();
  if (!str) return false;

  // Accept positive integer/numeric IDs (e.g., "1", "4", "1000")
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    return Number.isSafeInteger(num) && num > 0;
  }

  // Also accept UUID strings if UUIDs are used
  return validateUuid(str);
}

interface CreateAnnouncementInput {
  title: string;
  content: string;
  type: string;
  status: string;
  publishDate?: string;
  expiryDate?: string;
  audienceType: string;
  audienceIds: string[];
}

export function validateCreateAnnouncementInput(input: CreateAnnouncementInput) {
  const errors: Record<string, string> = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 150) {
    errors.title = "Title cannot exceed 150 characters.";
  }

  const content = typeof input.content === "string" ? input.content.trim() : "";
  if (!content) {
    errors.content = "Message content is required.";
  }

  const allowedTypes = ["general", "academic", "event", "emergency"];
  const type = input.type || "general";
  if (!allowedTypes.includes(type)) {
    errors.type = "Invalid announcement type selected.";
  }

  const allowedStatuses = ["draft", "published"];
  const status = input.status || "draft";
  if (!allowedStatuses.includes(status)) {
    errors.status = "Invalid status selection.";
  }

  let publishDateParsed: string | undefined = undefined;
  if (input.publishDate) {
    const d = new Date(input.publishDate);
    if (isNaN(d.getTime())) {
      errors.publishDate = "Invalid publish date format.";
    } else {
      publishDateParsed = d.toISOString();
    }
  }

  let expiryDateParsed: string | undefined = undefined;
  if (input.expiryDate) {
    const d = new Date(input.expiryDate);
    if (isNaN(d.getTime())) {
      errors.expiryDate = "Invalid expiry date format.";
    } else {
      expiryDateParsed = d.toISOString();
    }
  }

  if (publishDateParsed && expiryDateParsed && new Date(expiryDateParsed) <= new Date(publishDateParsed)) {
    errors.expiryDate = "Expiry date must be after the publish date.";
  }

  const allowedAudienceTypes = ["all", "batches", "classes", "staff", "individual"];
  if (!allowedAudienceTypes.includes(input.audienceType)) {
    errors.audienceType = "Invalid audience type selection.";
  }

  if (input.audienceType !== "all" && (!input.audienceIds || input.audienceIds.length === 0)) {
    errors.audienceType = "At least one target recipient must be selected.";
  }

  return {
    errors,
    sanitized: Object.keys(errors).length === 0 ? {
      title,
      content,
      type: type as AnnouncementType,
      status: status as "draft" | "published",
      publishDate: publishDateParsed,
      expiryDate: expiryDateParsed,
      audienceType: input.audienceType as "all" | "batches" | "classes" | "staff" | "individual",
      audienceIds: input.audienceIds || []
    } : null
  };
}

export function validateAnnouncementFile(file: File) {
  const allowedExtensions = [
    "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "png", "jpg", "jpeg"
  ];
  const extension = file.name.split(".").pop()?.toLowerCase();
  
  if (!extension || !allowedExtensions.includes(extension)) {
    return `File "${file.name}" has an unsupported extension.`;
  }

  if (file.size > 20 * 1024 * 1024) {
    return `File "${file.name}" exceeds the maximum size limit of 20MB.`;
  }

  return null;
}
