"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildNoticesListQuery,
  buildNoticeKPIsQuery,
  buildNoticeDetailsQuery,
  buildNoticeAudienceQuery,
  insertNotice,
  insertNoticeAudience,
  buildNoticeFormOptionsQuery,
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, notices: [], totalCount: 0, error: "Unauthorized access." };
    }

    const sanitized = validateNoticeFilters(options);
    let query = buildNoticesListQuery(supabase, user.id);

    // Apply database-side search matching on title or content
    if (sanitized.search) {
      query = query.or(`title.ilike.%${sanitized.search}%,content.ilike.%${sanitized.search}%`);
    }

    // Apply status tab filters directly in Postgres
    const nowStr = new Date().toISOString();
    if (sanitized.tab === "Published") {
      query = query
        .eq("status", "published")
        .lte("published_at", nowStr)
        .or(`expires_at.gt.${nowStr},expires_at.is.null`);
    } else if (sanitized.tab === "Scheduled") {
      query = query
        .eq("status", "published")
        .gt("published_at", nowStr);
    } else if (sanitized.tab === "Archived") {
      query = query.or(`status.eq.archived,expires_at.lt.${nowStr}`);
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    const { data, error } = await buildNoticeKPIsQuery(supabase, user.id);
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    // 1. Validate UUID format before hitting the database
    if (!validateNoticeId(id)) {
      return { success: false, error: "Invalid notice ID format." };
    }

    // 2. Fetch notice row (RLS enforces created_by_user_id = auth.uid())
    const { data: noticeRow, error: noticeErr } = await buildNoticeDetailsQuery(supabase, id);
    if (noticeErr || !noticeRow) {
      logStructuredError("Notice details fetch failure", noticeErr, { noticeId: id });
      return { success: false, error: "Notice not found or access denied." };
    }

    // 3. Explicit ownership check as defence-in-depth
    //    (RLS already enforces this, but we surface a clear error message)
    if (noticeRow.created_by_user_id !== user.id) {
      return { success: false, error: "Access denied. You do not own this notice." };
    }

    // 4. Fetch audience rows (batch / course / department linkages)
    const { data: audienceRows, error: audienceErr } = await buildNoticeAudienceQuery(supabase, id);
    if (audienceErr) {
      // Non-fatal: log and continue with empty audience
      logStructuredError("Notice audience fetch failure", audienceErr, { noticeId: id });
    }

    // 5. Map to typed response
    //    attachments: [] — no attachment table exists in the notices schema
    const data = mapNoticeDetails(noticeRow, audienceRows ?? []);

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

/**
 * Loads available batches and courses scoped to the authenticated trainer
 * for display in the Create Notice form audience selectors.
 */
export async function getNoticeFormOptions(): Promise<NoticeFormOptionsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, batches: [], courses: [] };
    }

    const { data, error } = await buildNoticeFormOptionsQuery(supabase, user.id);
    if (error) throw error;

    const batches: { id: string; title: string }[] = [];
    const courses: { id: string; title: string }[] = [];
    const seenCourseIds = new Set<string>();

    for (const batch of (data ?? [])) {
      batches.push({ id: batch.id, title: batch.name });
      const courseRows = Array.isArray(batch.courses) ? batch.courses : (batch.courses ? [batch.courses] : []);
      for (const c of courseRows) {
        if (!seenCourseIds.has(c.id)) {
          courses.push({ id: c.id, title: c.name });
          seenCourseIds.add(c.id);
        }
      }
    }

    return { success: true, batches, courses };
  } catch (err) {
    logStructuredError("Error in getNoticeFormOptions Server Action", err);
    return { success: false, batches: [], courses: [] };
  }
}

/**
 * Creates a new notice.
 *
 * Execution order:
 *   1. Authenticate
 *   2. Validate form input
 *   3. Validate file attachments
 *   4. Resolve institution_id
 *   5. Generate notice UUID
 *   6. Upload files to storage (notices/{id}/)
 *   7. Insert notice row
 *   8. Insert audience mappings (skip if audienceType === "all")
 *   9. Return success
 *
 * Rollback strategy:
 *   - If the DB insert fails after files are uploaded, the uploaded files
 *     are removed from storage.
 *   - If audience insertion fails, the notice row is soft-deleted and
 *     uploaded files are removed.
 */
export async function createNotice(
  formData: FormData
): Promise<CreateNoticeResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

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
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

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

    // 4. Resolve institution_id
    const { data: trainerUser, error: trainerErr } = await supabase
      .from("users")
      .select("institution_id")
      .eq("id", user.id)
      .single();

    if (trainerErr || !trainerUser?.institution_id) {
      logStructuredError("Failed to resolve institution", trainerErr, { userId: user.id });
      return { success: false, message: "Failed to resolve institution details." };
    }

    // 5. Generate notice UUID (before storage upload so path is deterministic)
    const noticeId = crypto.randomUUID();

    // 6. Upload attachments to storage: notices/{noticeId}/{uuid}-{filename}
    for (const file of validFiles) {
      const fileUuid = crypto.randomUUID();
      const filePath = `notices/${noticeId}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("notice-files")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        logStructuredError("Storage upload failed", uploadErr, { fileName: file.name });
        // Compensating rollback for files already uploaded in this run
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("notice-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload "${file.name}".` };
      }

      uploadedPaths.push(filePath);
    }

    // 7. Insert notice row
    const { error: insertErr } = await insertNotice(supabase, {
      id: noticeId,
      institution_id: trainerUser.institution_id,
      created_by_user_id: user.id,
      title: sanitized!.title,
      content: sanitized!.content,
      status: sanitized!.status,
      published_at: sanitized!.publishDate ?? null,
      expires_at: sanitized!.expiresAt ?? null,
    });

    if (insertErr) {
      logStructuredError("Notice DB insert failed", insertErr, { noticeId });
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("notice-files").remove(uploadedPaths);
      }
      return { success: false, message: "Failed to save notice: " + translateNoticeError(insertErr) };
    }

    // 8. Insert audience mappings
    //    "all" = no rows; absence of rows represents the global audience.
    if (sanitized!.audienceType !== "all" && sanitized!.audienceIds.length > 0) {
      const audienceRows = sanitized!.audienceIds.map(targetId => ({
        notice_id: noticeId,
        batch_id: sanitized!.audienceType === "batches" ? targetId : null,
        course_id: sanitized!.audienceType === "courses" ? targetId : null,
        department_id: null,
      }));

      const { error: audienceErr } = await insertNoticeAudience(supabase, audienceRows);

      if (audienceErr) {
        logStructuredError("Audience insert failed", audienceErr, { noticeId });

        // Rollback: remove uploaded files
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("notice-files").remove(uploadedPaths);
        }
        // Rollback: soft-delete the notice row
        await supabase
          .from("notices")
          .update({ deleted_at: new Date().toISOString() })
          .eq("id", noticeId);

        if (audienceErr.code === "42501") {
          return {
            success: false,
            message:
              "Audience mapping failed: The database does not permit INSERT on notice_audience. " +
              "Please ask the administrator to define INSERT RLS policies on public.notice_audience."
          };
        }

        return {
          success: false,
          message: "Failed to save audience targets: " + translateNoticeError(audienceErr)
        };
      }
    }

    return {
      success: true,
      noticeId,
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

/**
 * Loads a single notice pre-formatted for the edit form.
 * RLS enforces created_by_user_id = auth.uid().
 */
export async function getNoticeForEdit(id: string): Promise<NoticeForEditResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return { success: false, error: "Unauthorized access." };

    if (!validateNoticeId(id)) {
      return { success: false, error: "Invalid notice ID format." };
    }

    const { data: row, error: noticeErr } = await buildNoticeForEditQuery(supabase, id);
    if (noticeErr || !row) {
      return { success: false, error: "Notice not found or access denied." };
    }

    if (row.created_by_user_id !== user.id) {
      return { success: false, error: "Access denied. You do not own this notice." };
    }

    return { success: true, data: mapNoticeForEdit(row) };
  } catch (err: unknown) {
    logStructuredError("Error in getNoticeForEdit", err, { noticeId: id });
    return { success: false, error: translateNoticeError(err as Record<string, unknown>) };
  }
}

/**
 * Updates an existing notice.
 *
 * Execution order:
 *   1. Authenticate
 *   2. Validate UUID
 *   3. Validate form input
 *   4. Validate new file attachments
 *   5. Verify ownership
 *   6. Update notice row
 *   7. Upload new attachments to storage: notices/{id}/{uuid}-{filename}
 *   8. Return success
 *
 * Rollback: if upload fails mid-way, already-uploaded files are removed.
 * Note: the notices schema has no attachment metadata table, so only the
 * storage objects are managed — no metadata rows are inserted or deleted.
 */
export async function updateNotice(
  formData: FormData
): Promise<UpdateNoticeResult> {
  const newlyUploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();
  const id = formData.get("id") as string;

  try {
    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return { success: false, message: "Unauthorized access." };

    // 2. Validate UUID
    if (!validateNoticeId(id)) {
      return { success: false, message: "Invalid notice ID." };
    }

    // 3. Validate form input (reuse create validators)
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
      // Audience is not editable in edit mode; pass "all" as a neutral value
      audienceType: "all",
      audienceIds: [],
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // 4. Validate new file attachments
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

    // 5. Verify ownership (defence-in-depth on top of RLS)
    const { data: existingNotice, error: fetchErr } = await supabase
      .from("notices")
      .select("id, created_by_user_id")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (fetchErr || !existingNotice) {
      return { success: false, message: "Notice not found or access denied." };
    }
    if (existingNotice.created_by_user_id !== user.id) {
      return { success: false, message: "Access denied. You do not own this notice." };
    }

    // 6. Update notice row
    const { error: updateErr } = await updateNoticeQuery(supabase, id, {
      title: sanitized!.title,
      content: sanitized!.content,
      status: sanitized!.status,
      published_at: sanitized!.publishDate ?? null,
      expires_at: sanitized!.expiresAt ?? null,
      updated_at: new Date().toISOString(),
    });

    if (updateErr) {
      logStructuredError("Notice update failed", updateErr, { noticeId: id });
      return { success: false, message: "Failed to update notice: " + translateNoticeError(updateErr) };
    }

    // 7. Upload new attachments: notices/{id}/{uuid}-{filename}
    //    Note: existing storage files are left untouched (no remove/re-upload).
    //    The notices schema has no attachment metadata table, so no rows are managed.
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
        // Compensating rollback for this run
        if (newlyUploadedPaths.length > 0) {
          await supabase.storage.from("notice-files").remove(newlyUploadedPaths);
        }
        return { success: false, message: `Failed to upload "${file.name}".` };
      }

      newlyUploadedPaths.push(filePath);
    }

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

/**
 * Secures and performs deletion of notices by soft-deleting the notice record,
 * deleting any audience mappings, and clean up files under storage notices/{id}/ path.
 */
export async function deleteNotice(noticeId: string): Promise<DeleteNoticeResult> {
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Authenticate Trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Validate UUID
    if (!validateNoticeId(noticeId)) {
      return { success: false, message: "Invalid notice ID format." };
    }

    // 3. Verify Ownership / Existence
    const { data: notice, error: fetchErr } = await getNoticeForDelete(supabase, noticeId);
    if (fetchErr || !notice) {
      return { success: false, message: "Notice not found or access denied." };
    }
    if (notice.created_by_user_id !== user.id) {
      return { success: false, message: "Access denied. You do not own this notice." };
    }

    // 4. Retrieve Attachments (Storage list)
    const folderPath = `notices/${noticeId}`;
    const { data: storageFiles, error: listError } = await supabase.storage
      .from("notice-files")
      .list(folderPath);

    if (listError) {
      logStructuredError("Failed to list storage files for cleanup", listError, { noticeId });
      return {
        success: false,
        message: "Failed to list files from storage: " + listError.message
      };
    }

    // 5. Delete Storage Files
    if (storageFiles && storageFiles.length > 0) {
      const pathsToDelete = storageFiles.map(file => `${folderPath}/${file.name}`);
      const { error: storageDeleteErr } = await supabase.storage
        .from("notice-files")
        .remove(pathsToDelete);

      if (storageDeleteErr) {
        logStructuredError("Failed to delete storage files during notice deletion", storageDeleteErr, { noticeId });
        return {
          success: false,
          message: "Failed to delete files from storage: " + storageDeleteErr.message
        };
      }
    }

    // 6. Delete Attachment Metadata (No-op in schema, calls query builder dummy)
    const { error: metaDeleteErr } = await deleteNoticeAttachments(supabase, noticeId);
    if (metaDeleteErr) {
      logStructuredError("Failed to delete notice attachment metadata", metaDeleteErr, { noticeId });
      return {
        success: false,
        message: "Failed to clear attachment metadata: " + translateNoticeError(metaDeleteErr)
      };
    }

    // 7. Delete Audience Mappings
    const { error: audienceDeleteErr } = await deleteNoticeAudienceMappings(supabase, noticeId);
    if (audienceDeleteErr) {
      logStructuredError("Failed to delete notice audience mappings", audienceDeleteErr, { noticeId });
      if (audienceDeleteErr.code === "42501") {
        return {
          success: false,
          message: "Audience deletion failed: The database does not permit DELETE on notice_audience. Please ask the administrator to define RLS DELETE policies."
        };
      }
      return {
        success: false,
        message: "Failed to delete audience mappings: " + translateNoticeError(audienceDeleteErr)
      };
    }

    // 8. Soft Delete Notice
    const { error: softDeleteErr } = await softDeleteNotice(supabase, noticeId);
    if (softDeleteErr) {
      logStructuredError("Failed to soft delete notice row", softDeleteErr, { noticeId });
      return {
        success: false,
        message: "Failed to soft delete notice: " + translateNoticeError(softDeleteErr)
      };
    }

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

/**
 * Lists files in notice storage bucket for the notice to return the count of files.
 */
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


