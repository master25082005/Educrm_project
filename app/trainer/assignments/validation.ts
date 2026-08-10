import { validateUuid } from "@/lib/utils/validators";

export interface AssignmentValidationError {
  title?: string;
  due_at?: string;
}

export function validateAssignmentInput(data: {
  title: string;
  due_at: string;
}): AssignmentValidationError {
  const errors: AssignmentValidationError = {};
  
  if (!data.title || data.title.trim() === "") {
    errors.title = "Title is required";
  }
  
  if (!data.due_at) {
    errors.due_at = "Due date is required";
  }

  return errors;
}

export function translateAssignmentError(error: any): string {
  if (!error) return "An unknown error occurred.";
  const message = error.message || "";
  
  if (message.includes("violates foreign key constraint")) {
    return "The associated class was not found.";
  }
  if (message.includes("chk_assignment_marks")) {
    return "Total marks must be greater than or equal to 0.";
  }
  
  return message || "A database constraint violation occurred.";
}

export function validateAssignmentId(id: string): boolean {
  // ID format is `title-batchName`
  return typeof id === 'string' && id.includes('-');
}

export function validateCreateAssignmentFields(
  fields: {
    title: string;
    description: string | null;
    classId: string;
    batchId?: string;
    totalMarks: number | null;
    dueAt: string;
  },
  files?: { name: string; size: number; type: string }[]
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!fields.title || fields.title.trim() === "") {
    errors.title = "Title is required.";
  } else if (fields.title.length > 200) {
    errors.title = "Title cannot exceed 200 characters.";
  }

  if (!fields.classId || fields.classId.trim() === "") {
    errors.classId = "Class selection is required.";
  }

  if (fields.totalMarks !== null && fields.totalMarks !== undefined) {
    if (fields.totalMarks < 0) {
      errors.totalMarks = "Total marks must be greater than or equal to 0.";
    } else if (fields.totalMarks > 1000) {
      errors.totalMarks = "Total marks cannot exceed 1000.";
    }
  }

  if (!fields.dueAt) {
    errors.dueAt = "Due date is required.";
  } else {
    const dueObj = new Date(fields.dueAt);
    if (isNaN(dueObj.getTime())) {
      errors.dueAt = "Invalid due date format.";
    } else if (dueObj < new Date()) {
      errors.dueAt = "Due date must be in the future.";
    }
  }

  // Attachment validations
  if (files && files.length > 0) {
    if (files.length > 5) {
      errors.files = "Maximum of 5 attachments allowed.";
    }

    let totalSize = 0;
    const fileNames = new Set<string>();
    for (const file of files) {
      totalSize += file.size;
      if (file.size === 0) {
        errors.files = `File "${file.name}" is empty and cannot be uploaded.`;
        break;
      }
      if (file.size > 10 * 1024 * 1024) {
        errors.files = `File "${file.name}" exceeds the 10MB size limit.`;
        break;
      }

      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/zip",
        "application/x-zip-compressed"
      ];
      
      const ext = file.name.split('.').pop()?.toLowerCase();
      const allowedExts = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp", "zip"];

      if (!allowedTypes.includes(file.type) && (!ext || !allowedExts.includes(ext))) {
        errors.files = `File "${file.name}" has an unsupported format. Allowed formats: PDF, Word, Images, Zip.`;
        break;
      }

      if (fileNames.has(file.name)) {
        errors.files = `Duplicate filename "${file.name}" detected.`;
        break;
      }
      fileNames.add(file.name);
    }

    if (totalSize > 25 * 1024 * 1024 && !errors.files) {
      errors.files = "Total attachments size exceeds the 25MB combined limit.";
    }
  }

  return errors;
}
