"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import {
  buildNoticesListQuery,
  buildNoticeKPIsQuery,
  buildNoticeDetailsQuery,
  buildNoticeAudienceQuery,
  insertNotice,
  insertNoticeAudience,
  buildNoticeFormOptionsQuery,
  fetchAllCoursesQuery,
  buildNoticeForEditQuery,
  updateNoticeQuery,
  getNoticeForDelete,
  getNoticeAttachments,
  getNoticeAudienceMappings,
  deleteNoticeAttachments,
  deleteNoticeAudienceMappings,
  softDeleteNotice
} from "./queries";
import {
  mapNoticeListItem,
  mapNoticeKPIs,
  mapNoticeDetails,
  mapNoticeForEdit
} from "./mapper";
import {
  validateNoticeFilters,
  validateNoticeId,
  validateCreateNoticeInput,
  validateNoticeFile,
  MAX_ATTACHMENTS
} from "./validation";
import {
  NoticeFilterOptions,
  NoticesListResult,
  NoticeKPIs,
  NoticeDetailsResult,
  CreateNoticeResult,
  NoticeFormOptionsResult,
  NoticeForEditResult,
  UpdateNoticeResult,
  DeleteNoticeResult
} from "./types";
import { normalizeName } from "@/lib/utils/string";

function translateNoticeError(error: any): string {
  if (!error) return "Unknown database error occurred.";
  if (error.code === "42501") return "Access denied. Insufficient permissions.";
  return error.message || "An unexpected system error occurred.";
}

function logStructuredError(label: string, error: any, queryContext?: Record<string, any>) {
  if (error && typeof error === "object") {
    console.error(`[Notice Board] ${label}:`, {
      message: error.message || "Unknown error",
      details: error.details || null,
      hint: error.hint || null,
      code: error.code || null,
      status: error.status || null,
      ...queryContext
    });
  } else {
    console.error(`[Notice Board] ${label}:`, error);
  }
}

export async function getTrainerNotices(
  options: NoticeFilterOptions = {}
): Promise<NoticesListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const sanitized = validateNoticeFilters(options);
    let query = buildNoticesListQuery(supabase, trainer.name);

    // Apply database-side search matching on title or content
    if (sanitized.search) {
      query = query.or(`title.ilike.%${sanitized.search}%,content.ilike.%${sanitized.search}%`);
    }

    // Apply status tab filters directly in Postgres
    const nowStr = new Date().toISOString();
    if (sanitized.tab === "Published") {
      query = query
        .or(`status.eq.Published,status.eq.published`)
        .lte("publish_date", nowStr);
    } else if (sanitized.tab === "Scheduled") {
      query = query
        .or(`status.eq.Scheduled,status.eq.scheduled`)
        .gt("publish_date", nowStr);
    } else if (sanitized.tab === "Archived") {
      query = query.or(`status.eq.Archived,status.eq.archived`);
    }

    // Apply offset range pagination limits
    const page = sanitized.page ?? 1;
    const limit = sanitized.limit ?? 6;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) throw error;

    const notices = (data ?? []).map(mapNoticeListItem);

    return {
      success: true,
      notices,
      totalCount: count ?? 0
    };
  } catch (err: any) {
    logStructuredError("Error in getTrainerNotices Server Action", err, { options });
    return {
      success: false,
      notices: [],
      totalCount: 0,
      error: translateNoticeError(err)
    };
  }
}

export async function getNoticeKPIs(): Promise<{
  success: boolean;
  data?: NoticeKPIs;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const { data, error } = await buildNoticeKPIsQuery(supabase, trainer.name);
    if (error) throw error;

    const kpis = mapNoticeKPIs(data ?? []);

    return {
      success: true,
      data: kpis
    };
  } catch (err: any) {
    logStructuredError("Error in getNoticeKPIs Server Action", err);
    return {
      success: false,
      error: translateNoticeError(err)
    };
  }
}

// ─── Phase 2: Notice Details ─────────────────────────────────────────────────

export async function getNoticeDetails(
  id: string
): Promise<NoticeDetailsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    // 1. Validate notice ID format before hitting the database
    if (!validateNoticeId(id)) {
      return { success: false, error: "Invalid notice ID format." };
    }

    // 2. Fetch notice row
    const { data: noticeRow, error: noticeErr } = await buildNoticeDetailsQuery(supabase, id);
    if (noticeErr || !noticeRow) {
      logStructuredError("Notice details fetch failure", noticeErr, { noticeId: id });
      return { success: false, error: "Notice not found or access denied." };
    }

    // 3. Explicit ownership check as defense-in-depth
    if (normalizeName(noticeRow.sender || "") !== normalizeName(trainer.name)) {
      return { success: false, error: "Access denied. You do not own this notice." };
    }

    // 4. Map to typed response
    const data = mapNoticeDetails(noticeRow, []);

    return { success: true, data };

  } catch (err: any) {
    logStructuredError("Error in getNoticeDetails Server Action", err, { noticeId: id });
    return {
      success: false,
      error: translateNoticeError(err)
    };
  }
}

// ─── Phase 3: Create Notice ─────────────────────────────────────────────────

export async function getNoticeFormOptions(): Promise<NoticeFormOptionsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const [batchesRes, coursesRes] = await Promise.all([
      buildNoticeFormOptionsQuery(supabase, trainer.name),
      fetchAllCoursesQuery(supabase)
    ]);

    if (batchesRes.error) {
      logStructuredError("Batches query error in getNoticeFormOptions", batchesRes.error);
    }
    if (coursesRes.error) {
      logStructuredError("Courses query error in getNoticeFormOptions", coursesRes.error);
    }

    const trainerBatches = (batchesRes.data ?? []).filter(
      (b) =>
        !b.instructor_name ||
        b.instructor_name.toLowerCase().includes(trainer.name.toLowerCase()) ||
        trainer.name.toLowerCase().includes((b.instructor_name || "").toLowerCase())
    );

    const batches = (trainerBatches.length > 0 ? trainerBatches : batchesRes.data ?? []).map(b => ({
      id: b.title || b.id,
      title: b.title || b.code || "Unnamed Batch"
    }));

    const courses = (coursesRes.data ?? []).map(c => ({
      id: c.name || c.id,
      title: c.name || "Unnamed Course"
    }));

    return { success: true, batches, courses };
  } catch (err: any) {
    logStructuredError("Error in getNoticeFormOptions Server Action", {
      message: err?.message || String(err),
      details: err?.details || null,
      hint: err?.hint || null,
      code: err?.code || null
    });
    return { success: false, batches: [], courses: [] };
  }
}

export async function createNotice(
  formData: FormData
): Promise<CreateNoticeResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    console.log("[Notice Publish] started");
    const trainer = await getTrainerOrThrow(supabase);
    console.log("[Notice Publish] trainer verified");

    // 2. Extract and validate form inputs
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string | null;
    const expiresAt = formData.get("expiresAt") as string | null;
    const audienceType = formData.get("audienceType") as string;
    const audienceIdsJson = formData.get("audienceIds") as string;

    let audienceIds: string[] = [];
    try {
      if (audienceIdsJson) audienceIds = JSON.parse(audienceIdsJson);
    } catch {
      audienceIds = [];
    }

    console.log("[Notice Publish] form parsed");

    const { errors, sanitized } = validateCreateNoticeInput({
      title,
      content,
      status,
      publishDate: publishDate ?? undefined,
      expiresAt: expiresAt ?? undefined,
      audienceType,
      audienceIds,
    });

    if (Object.keys(errors).length > 0) {
      console.log("[Notice Publish] validation failed", errors);
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    console.log("[Notice Publish] validation completed");

    // 3. Validate file attachments
    const files = formData.getAll("files") as File[];
    const validFiles = files.filter(f => f.name !== "" && f.size > 0);

    if (validFiles.length > MAX_ATTACHMENTS) {
      return {
        success: false,
        validationErrors: { files: `Maximum ${MAX_ATTACHMENTS} attachments allowed.` },
        message: "Too many attachments."
      };
    }

    const fileErrors: string[] = [];
    validFiles.forEach(file => {
      const err = validateNoticeFile(file);
      if (err) fileErrors.push(err);
    });

    if (fileErrors.length > 0) {
      return {
        success: false,
        validationErrors: { files: fileErrors.join(" ") },
        message: "File validation failed."
      };
    }

    // 4. Determine target audience
    let targetAudience = "All Students";
    if (sanitized!.audienceType !== "all" && audienceIds.length > 0) {
      targetAudience = audienceIds.join(", ");
    }

    // Derive proper DB status case
    let dbStatus = "Published";
    if (sanitized!.status === "draft") dbStatus = "Draft";
    else if (sanitized!.status === "archived") dbStatus = "Archived";
    else {
      // Check if scheduled for the future
      if (sanitized!.publishDate) {
        const now = new Date();
        if (new Date(sanitized!.publishDate) > now) {
          dbStatus = "Scheduled";
        }
      }
    }

    // 5. Generate storage ID (custom UUID for storage directory)
    const storageId = crypto.randomUUID();

    // 6. Upload attachments to storage: notices/{storageId}/{uuid}-{filename}
    for (const file of validFiles) {
      const fileUuid = crypto.randomUUID();
      const filePath = `notices/${storageId}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("notice-files")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        logStructuredError("Storage upload failed", uploadErr, { fileName: file.name });
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("notice-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload "${file.name}".` };
      }

      uploadedPaths.push(filePath);
    }

    // 7. Insert announcement row with type "Notice"
    const { data: inserted, error: insertErr } = await insertNotice(supabase, {
      title: sanitized!.title,
      content: sanitized!.content,
      type: "Notice",
      target_audience: targetAudience,
      status: dbStatus,
      publish_date: sanitized!.publishDate ? sanitized!.publishDate.split("T")[0] : new Date().toISOString().split("T")[0],
      publish_time: sanitized!.publishDate && sanitized!.publishDate.includes("T") ? sanitized!.publishDate.split("T")[1].substring(0, 5) : new Date().toTimeString().split(" ")[0].substring(0, 5),
      sender: trainer.name,
      pin_to_top: false,
      priority: "Standard",
      is_new: true
    });

    if (insertErr || !inserted) {
      logStructuredError("Notice DB insert failed", insertErr);
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("notice-files").remove(uploadedPaths);
      }
      return { success: false, message: "Failed to save notice: " + translateNoticeError(insertErr) };
    }

    console.log("[Notice Publish] notice inserted (id: " + inserted.id + ")");
    revalidatePath("/trainer/notice-board");
    console.log("[Notice Publish] completed");

    return {
      success: true,
      noticeId: String(inserted.id),
      redirectTo: "/trainer/notice-board"
    };

  } catch (err: unknown) {
    logStructuredError("Critical error in createNotice Server Action", err);
 
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from("notice-files").remove(uploadedPaths);
      } catch (rollbackErr) {
        logStructuredError("Storage rollback failed", rollbackErr);
      }
    }

    return {
      success: false,
      message: translateNoticeError(err as Record<string, unknown>)
    };
  }
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────

export async function getNoticeForEdit(id: string): Promise<NoticeForEditResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    if (!validateNoticeId(id)) {
      return { success: false, error: "Invalid notice ID format." };
    }

    const { data: row, error: noticeErr } = await buildNoticeForEditQuery(supabase, id);
    if (noticeErr || !row) {
      return { success: false, error: "Notice not found or access denied." };
    }

    if (normalizeName(row.sender || "") !== normalizeName(trainer.name)) {
      return { success: false, error: "Access denied. You do not own this notice." };
    }

    return { success: true, data: mapNoticeForEdit(row) };
  } catch (err: unknown) {
    logStructuredError("Error in getNoticeForEdit", err, { noticeId: id });
    return { success: false, error: translateNoticeError(err as Record<string, unknown>) };
  }
}

export async function updateNotice(
  formData: FormData
): Promise<UpdateNoticeResult> {
  const newlyUploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();
  const id = formData.get("id") as string;

  try {
    const trainer = await getTrainerOrThrow(supabase);

    if (!validateNoticeId(id)) {
      return { success: false, message: "Invalid notice ID." };
    }

    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string | null;
    const expiresAt = formData.get("expiresAt") as string | null;

    const { errors, sanitized } = validateCreateNoticeInput({
      title,
      content,
      status,
      publishDate: publishDate ?? undefined,
      expiresAt: expiresAt ?? undefined,
      audienceType: "all",
      audienceIds: [],
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // Validate new file attachments
    const files = formData.getAll("files") as File[];
    const validFiles = files.filter(f => f.name !== "" && f.size > 0);

    if (validFiles.length > MAX_ATTACHMENTS) {
      return {
        success: false,
        validationErrors: { files: `Maximum ${MAX_ATTACHMENTS} attachments allowed.` },
        message: "Too many attachments."
      };
    }

    const fileErrors: string[] = [];
    validFiles.forEach(file => {
      const err = validateNoticeFile(file);
      if (err) fileErrors.push(err);
    });
    if (fileErrors.length > 0) {
      return {
        success: false,
        validationErrors: { files: fileErrors.join(" ") },
        message: "File validation failed."
      };
    }

    // Verify ownership
    const { data: existingNotice, error: fetchErr } = await supabase
      .from("announcements")
      .select("id, sender")
      .eq("id", /^\d+$/.test(id) ? parseInt(id, 10) : id)
      .single();

    if (fetchErr || !existingNotice) {
      return { success: false, message: "Notice not found or access denied." };
    }
    if (normalizeName(existingNotice.sender || "") !== normalizeName(trainer.name)) {
      return { success: false, message: "Access denied. You do not own this notice." };
    }

    // Derive DB status case
    let dbStatus = "Published";
    if (sanitized!.status === "draft") dbStatus = "Draft";
    else if (sanitized!.status === "archived") dbStatus = "Archived";
    else {
      if (sanitized!.publishDate) {
        const now = new Date();
        if (new Date(sanitized!.publishDate) > now) {
          dbStatus = "Scheduled";
        }
      }
    }

    // Update notice row
    const { error: updateErr } = await updateNoticeQuery(supabase, id, {
      title: sanitized!.title,
      content: sanitized!.content,
      status: dbStatus,
      publish_date: sanitized!.publishDate ? sanitized!.publishDate.split("T")[0] : new Date().toISOString().split("T")[0],
      publish_time: sanitized!.publishDate && sanitized!.publishDate.includes("T") ? sanitized!.publishDate.split("T")[1].substring(0, 5) : new Date().toTimeString().split(" ")[0].substring(0, 5),
    });

    if (updateErr) {
      logStructuredError("Notice update failed", updateErr, { noticeId: id });
      return { success: false, message: "Failed to update notice: " + translateNoticeError(updateErr) };
    }

    // Upload new attachments to notices/{id}/
    for (const file of validFiles) {
      const fileUuid = crypto.randomUUID();
      const filePath = `notices/${id}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("notice-files")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        logStructuredError("Storage upload failed during edit", uploadErr, { fileName: file.name, noticeId: id });
        if (newlyUploadedPaths.length > 0) {
          await supabase.storage.from("notice-files").remove(newlyUploadedPaths);
        }
        return { success: false, message: `Failed to upload "${file.name}".` };
      }

      newlyUploadedPaths.push(filePath);
    }

    revalidatePath("/trainer/notice-board");
    return {
      success: true,
      noticeId: id,
      redirectTo: "/trainer/notice-board"
    };

  } catch (err: unknown) {
    logStructuredError("Critical error in updateNotice Server Action", err, { noticeId: id });
 
    if (newlyUploadedPaths.length > 0) {
      try {
        await supabase.storage.from("notice-files").remove(newlyUploadedPaths);
      } catch (rollbackErr) {
        logStructuredError("Storage rollback failed", rollbackErr, { noticeId: id });
      }
    }

    return {
      success: false,
      message: translateNoticeError(err as Record<string, unknown>)
    };
  }
}

// ─── Phase 5: Delete Notice ─────────────────────────────────────────────────

export async function deleteNotice(noticeId: string): Promise<DeleteNoticeResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    if (!validateNoticeId(noticeId)) {
      return { success: false, message: "Invalid notice ID format." };
    }

    // Verify Ownership / Existence
    const { data: notice, error: fetchErr } = await getNoticeForDelete(supabase, noticeId);
    if (fetchErr || !notice) {
      return { success: false, message: "Notice not found or access denied." };
    }
    if (normalizeName(notice.sender || "") !== normalizeName(trainer.name)) {
      return { success: false, message: "Access denied. You do not own this notice." };
    }

    // Delete Storage Files
    const folderPath = `notices/${noticeId}`;
    const { data: storageFiles } = await supabase.storage
      .from("notice-files")
      .list(folderPath);

    if (storageFiles && storageFiles.length > 0) {
      const pathsToDelete = storageFiles.map(file => `${folderPath}/${file.name}`);
      await supabase.storage.from("notice-files").remove(pathsToDelete);
    }

    // Perform Delete
    const { error: deleteErr } = await softDeleteNotice(supabase, noticeId);
    if (deleteErr) {
      logStructuredError("Failed to delete notice row", deleteErr, { noticeId });
      return {
        success: false,
        message: "Failed to delete notice: " + translateNoticeError(deleteErr)
      };
    }

    revalidatePath("/trainer/notice-board");
    return {
      success: true,
      redirectTo: "/trainer/notice-board"
    };

  } catch (err: unknown) {
    logStructuredError("Critical error in deleteNotice Server Action", err, { noticeId });
    return {
      success: false,
      message: translateNoticeError(err as Record<string, unknown>)
    };
  }
}

export async function getNoticeAttachmentCount(noticeId: string): Promise<number> {
  try {
    const supabase = await createSupabaseServerClient();
    const folderPath = `notices/${noticeId}`;
    const { data, error } = await supabase.storage
      .from("notice-files")
      .list(folderPath);

    if (error || !data) return 0;
    return data.length;
  } catch (err) {
    logStructuredError("Failed to list files for count", err, { noticeId });
    return 0;
  }
}
