import { NoticeFilterOptions, NoticeStatusFilter } from "./types";
import { validateUuid } from "@/lib/utils/validators";

export function validateNoticeFilters(options: any): NoticeFilterOptions {
  const search = typeof options.search === "string" ? options.search.trim() : undefined;
  
  let tab: NoticeStatusFilter = "All";
  if (["All", "Published", "Scheduled", "Archived"].includes(options.tab)) {
    tab = options.tab as NoticeStatusFilter;
  }

  const page = Number(options.page || 1);
  const limit = Number(options.limit || 6); // Mock default itemsPerPage is 6

  return {
    search: search !== "" ? search : undefined,
    tab,
    page: isNaN(page) || page < 1 ? 1 : page,
    limit: isNaN(limit) || limit < 1 ? 6 : limit
  };
}

// ─── Phase 2: Notice Details ─────────────────────────────────────────────────

/**
 * Returns true if the given string is a well-formed UUID v4.
 * Used to reject obviously invalid notice IDs before hitting the database.
 */
export function validateNoticeId(id: unknown): id is string {
  if (typeof id === "string" && /^\d+$/.test(id)) return true;
  return validateUuid(id);
}

// ─── Phase 3: Create Notice ───────────────────────────────────────────────────

const MAX_TITLE_LENGTH = 255; // matches notices.title VARCHAR(255)
const MAX_CONTENT_LENGTH = 50_000;
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_ATTACHMENTS = 10;
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "png", "jpg", "jpeg"];

interface CreateNoticeRawInput {
  title: string;
  content: string;
  status: string;
  publishDate?: string;
  expiresAt?: string;
  audienceType: string;
  audienceIds: string[];
}

export function validateCreateNoticeInput(input: CreateNoticeRawInput): {
  errors: Record<string, string>;
  sanitized: {
    title: string;
    content: string;
    status: "draft" | "published" | "archived";
    publishDate: string | undefined;
    expiresAt: string | undefined;
    audienceType: "all" | "batches" | "courses";
    audienceIds: string[];
  } | null;
} {
  const errors: Record<string, string> = {};

  // Title
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title cannot exceed ${MAX_TITLE_LENGTH} characters.`;
  }

  // Content
  const content = typeof input.content === "string" ? input.content.trim() : "";
  if (!content) {
    errors.content = "Notice content is required.";
  } else if (content.length > MAX_CONTENT_LENGTH) {
    errors.content = "Content is too long.";
  }

  // Status
  const allowedStatuses = ["draft", "published", "archived"] as const;
  const status = input.status as typeof allowedStatuses[number];
  if (!allowedStatuses.includes(status)) {
    errors.status = "Invalid status value.";
  }

  // Publish date
  let publishDateParsed: string | undefined;
  if (input.publishDate) {
    const d = new Date(input.publishDate);
    if (isNaN(d.getTime())) {
      errors.publishDate = "Invalid publish date format.";
    } else {
      publishDateParsed = d.toISOString();
    }
  }

  // Expiry date
  let expiresAtParsed: string | undefined;
  if (input.expiresAt) {
    const d = new Date(input.expiresAt);
    if (isNaN(d.getTime())) {
      errors.expiresAt = "Invalid expiry date format.";
    } else {
      expiresAtParsed = d.toISOString();
    }
  }

  // Expiry must be after publish
  if (publishDateParsed && expiresAtParsed && new Date(expiresAtParsed) <= new Date(publishDateParsed)) {
    errors.expiresAt = "Expiry date must be after the publish date.";
  }

  // Audience type
  const allowedAudienceTypes = ["all", "batches", "courses"] as const;
  const audienceType = input.audienceType as typeof allowedAudienceTypes[number];
  if (!allowedAudienceTypes.includes(audienceType)) {
    errors.audienceType = "Invalid audience type.";
  }

  // Audience IDs required when not "all"
  if (audienceType !== "all" && (!input.audienceIds || input.audienceIds.length === 0)) {
    errors.audienceIds = "At least one target must be selected.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, sanitized: null };
  }

  return {
    errors,
    sanitized: {
      title,
      content,
      status,
      publishDate: publishDateParsed,
      expiresAt: expiresAtParsed,
      audienceType,
      audienceIds: input.audienceIds || [],
    }
  };
}

/**
 * Returns an error string if the file fails validation, or null if it passes.
 */
export function validateNoticeFile(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return `"${file.name}" has an unsupported file type.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 20MB size limit.`;
  }
  return null;
}

export { MAX_ATTACHMENTS };
