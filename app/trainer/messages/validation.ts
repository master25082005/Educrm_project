import { MessagesFilterOptions } from "./types";
import { validateUuid } from "@/lib/utils/validators";

export function validateMessagesFilters(options: any): MessagesFilterOptions {
  const search = typeof options.search === "string" ? options.search.trim() : undefined;
  
  let tab: "All" | "Unread" | "Starred" = "All";
  if (options.tab === "Unread" || options.tab === "Starred") {
    tab = options.tab;
  }

  const page = Number(options.page || 1);
  const limit = Number(options.limit || 10);

  return {
    search: search !== "" ? search : undefined,
    tab,
    page: isNaN(page) || page < 1 ? 1 : page,
    limit: isNaN(limit) || limit < 1 ? 10 : limit
  };
}

export function validateConversationId(id: any): boolean {
  return validateUuid(id);
}

// File limits configuration
export const FILE_LIMITS = {
  maxFileSize: 20 * 1024 * 1024, // 20MB
  maxTotalSize: 100 * 1024 * 1024, // 100MB
  maxCount: 5,
  allowedMimeTypes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp"
  ]
};

export interface ConversationInput {
  recipientType: "students" | "staff" | "individual";
  recipientIds: string[];
  subject: string;
  content: string;
}

export function validateConversationInput(input: ConversationInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!["students", "staff", "individual"].includes(input.recipientType)) {
    errors.recipientType = "Invalid recipient classification selected.";
  }

  if (!Array.isArray(input.recipientIds) || input.recipientIds.length === 0) {
    errors.recipients = "At least one target recipient must be selected.";
  } else {
    const invalidIds = input.recipientIds.some(id => !validateUuid(id));
    if (invalidIds) {
      errors.recipients = "One or more selected recipients contain invalid ID formats.";
    }
  }

  const subjectTrimmed = (input.subject || "").trim();
  if (!subjectTrimmed) {
    errors.subject = "Subject title is required.";
  } else if (subjectTrimmed.length > 150) {
    errors.subject = "Subject title cannot exceed 150 characters.";
  }

  const contentTrimmed = (input.content || "").trim();
  if (!contentTrimmed) {
    errors.content = "Message body content is required.";
  }

  return errors;
}

export function validateMessageAttachments(files: File[]): string | null {
  if (files.length > FILE_LIMITS.maxCount) {
    return `You can upload a maximum of ${FILE_LIMITS.maxCount} files.`;
  }

  let totalSize = 0;
  for (const file of files) {
    if (file.size > FILE_LIMITS.maxFileSize) {
      return `File '${file.name}' exceeds the maximum allowed file size of 20MB.`;
    }
    if (file.type && !FILE_LIMITS.allowedMimeTypes.includes(file.type)) {
      // Allow minor extension fallbacks if mime type is unclassified by browser
      const ext = file.name.split(".").pop()?.toLowerCase();
      const validExtensions = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "png", "jpg", "jpeg", "webp"];
      if (!ext || !validExtensions.includes(ext)) {
        return `File type for '${file.name}' is not supported.`;
      }
    }
    totalSize += file.size;
  }

  if (totalSize > FILE_LIMITS.maxTotalSize) {
    return "Total size of all attachments exceeds 100MB limit.";
  }

  return null;
}
