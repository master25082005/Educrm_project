"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { 
  buildAnnouncementsListQuery, 
  buildAnnouncementsKPIsQuery,
  buildAnnouncementDetailsQuery,
  buildAnnouncementAudienceQuery,
  buildTrainerBatchesWithCoursesQuery,
  insertAnnouncement,
  insertAnnouncementAudience,
  updateAnnouncement,
  deleteAnnouncementAudienceAll,
  deleteAnnouncementAudienceRows,
  softDeleteAnnouncement
} from "./queries";
import { 
  mapAnnouncementListItem, 
  mapAnnouncementKPIs,
  mapAnnouncementDetails
} from "./mapper";
import { 
  validateAnnouncementsFilters, 
  validateAnnouncementId,
  validateCreateAnnouncementInput,
  validateAnnouncementFile
} from "./validation";
import { 
  AnnouncementsFilterOptions, 
  AnnouncementsListResult, 
  AnnouncementKPIs,
  AnnouncementDetailsResult,
  AnnouncementAttachment,
  CreateAnnouncementResult
} from "./types";

function translateAnnouncementsError(error: any): string {
  if (!error) return "Unknown database error occurred.";
  if (error.code === "42501") return "Access denied. Insufficient permissions.";
  return error.message || "An unexpected system error occurred.";
}

export async function getTrainerAnnouncements(
  options: AnnouncementsFilterOptions = {}
): Promise<AnnouncementsListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, announcements: [], totalCount: 0, message: "Unauthorized access." };
    }

    const sanitized = validateAnnouncementsFilters(options);
    let query = buildAnnouncementsListQuery(supabase, user.id);

    // Apply database-side search keyword checks
    if (sanitized.search) {
      query = query.or(`title.ilike.%${sanitized.search}%,content.ilike.%${sanitized.search}%`);
    }

    // Apply database-side status filter calculations
    const nowStr = new Date().toISOString();
    if (sanitized.statusFilter && sanitized.statusFilter !== "All") {
      switch (sanitized.statusFilter) {
        case "Drafts":
          query = query.eq("status", "draft");
          break;
        case "Published":
          query = query.eq("status", "published").or(`published_at.is.null,published_at.lte.${nowStr}`);
          break;
        case "Scheduled":
          query = query.eq("status", "published").gt("published_at", nowStr);
          break;
        case "Expired":
          query = query.not("expires_at", "is", null).lt("expires_at", nowStr);
          break;
      }
    }

    // Apply pagination range selection
    const page = sanitized.page ?? 1;
    const limit = sanitized.limit ?? 9;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) throw error;

    const announcements = (data ?? []).map(mapAnnouncementListItem);

    return {
      success: true,
      announcements,
      totalCount: count ?? 0
    };
  } catch (err: any) {
    console.error("Error in getTrainerAnnouncements server action:", err);
    return { 
      success: false, 
      announcements: [], 
      totalCount: 0, 
      message: translateAnnouncementsError(err) 
    };
  }
}

export async function getAnnouncementKPIs(): Promise<AnnouncementKPIs> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { total: 0, published: 0, scheduled: 0, drafts: 0 };
    }

    const { data, error } = await buildAnnouncementsKPIsQuery(supabase, user.id);
    if (error) throw error;

    return mapAnnouncementKPIs(data ?? []);
  } catch (err) {
    console.error("Error in getAnnouncementKPIs server action:", err);
    return { total: 0, published: 0, scheduled: 0, drafts: 0 };
  }
}

export async function getAnnouncementDetails(
  id: string
): Promise<AnnouncementDetailsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    if (!validateAnnouncementId(id)) {
      return { success: false, error: "Invalid announcement ID format." };
    }

    // 1. Fetch Announcement Details
    const { data: details, error: detailsErr } = await buildAnnouncementDetailsQuery(supabase, id);
    if (detailsErr || !details) {
      console.error("Announcement details fetch failure:", detailsErr);
      return { success: false, error: "Announcement not found." };
    }

    // 2. Ownership verification
    if (details.created_by_user_id !== user.id) {
      return { success: false, error: "Access denied. You do not own this announcement." };
    }

    // 3. Retrieve target audience mappings
    const { data: audienceRows, error: audienceErr } = await buildAnnouncementAudienceQuery(supabase, id);
    if (audienceErr) {
      console.error("Announcement audience query failure:", audienceErr);
    }

    // 4. Retrieve attachment files from Storage folder: announcements/{id}/
    const attachments: AnnouncementAttachment[] = [];
    const { data: storageFiles, error: storageErr } = await supabase.storage
      .from("announcement-files")
      .list(`announcements/${id}`);

    if (!storageErr && storageFiles) {
      for (const file of storageFiles) {
        if (file.name === ".emptyFolderPlaceholder") continue;

        const filePath = `announcements/${id}/${file.name}`;
        const { data: signedData, error: signedErr } = await supabase.storage
          .from("announcement-files")
          .createSignedUrl(filePath, 3600); // 1 hour token expiration

        if (!signedErr && signedData?.signedUrl) {
          const sizeInBytes = file.metadata?.size || 0;
          let sizeStr = `${sizeInBytes} Bytes`;
          if (sizeInBytes >= 1024 * 1024) {
            sizeStr = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
          } else if (sizeInBytes >= 1024) {
            sizeStr = `${(sizeInBytes / 1024).toFixed(1)} KB`;
          }

          attachments.push({
            name: file.name,
            sizeStr,
            signedUrl: signedData.signedUrl
          });
        } else {
          console.error("Failed to generate signed download token:", filePath, signedErr);
        }
      }
    } else if (storageErr) {
      console.error("Failed to list files from announcement storage bucket:", storageErr);
    }

    const mapped = mapAnnouncementDetails(details, audienceRows || [], attachments);

    return {
      success: true,
      data: mapped
    };

  } catch (err: any) {
    console.error("Error in getAnnouncementDetails server action:", err);
    return {
      success: false,
      error: translateAnnouncementsError(err)
    };
  }
}

export async function getTrainerAnnouncementsFormOptions() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { classes: [], batches: [] };
    }

    const { data: batchesRaw, error: batchesErr } = await buildTrainerBatchesWithCoursesQuery(supabase, user.id);
    if (batchesErr) throw batchesErr;

    const batchesMap = new Map();
    const coursesMap = new Map();

    (batchesRaw || []).forEach((b: any) => {
      batchesMap.set(b.id, { id: b.id, title: b.name });
      if (b.courses) {
        coursesMap.set(b.courses.id, { id: b.courses.id, title: b.courses.name });
      }
    });

    return {
      batches: Array.from(batchesMap.values()),
      classes: Array.from(coursesMap.values())
    };
  } catch (err) {
    console.error("Failed to load trainer form options:", err);
    return { classes: [], batches: [] };
  }
}

export async function createAnnouncement(
  formData: FormData
): Promise<CreateAnnouncementResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Resolve institution
    const { data: trainerUser, error: trainerUserErr } = await supabase
      .from("users")
      .select("institution_id")
      .eq("id", user.id)
      .single();

    if (trainerUserErr || !trainerUser || !trainerUser.institution_id) {
      console.error("Failed to resolve trainer's institution:", trainerUserErr);
      return { success: false, message: "Failed to resolve organization/institution details." };
    }

    // 3. Extract inputs
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string;
    const expiryDate = formData.get("expiryDate") as string;
    const audienceType = formData.get("audienceType") as string;
    const audienceIdsJson = formData.get("audienceIds") as string;
    
    let audienceIds: string[] = [];
    try {
      if (audienceIdsJson) {
        audienceIds = JSON.parse(audienceIdsJson);
      }
    } catch (e) {
      console.error("Audience parse error:", e);
    }

    // 4. Validate inputs schema
    const { errors, sanitized } = validateCreateAnnouncementInput({
      title,
      content,
      type,
      status,
      publishDate,
      expiryDate,
      audienceType,
      audienceIds
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // 5. Validate file attachments
    const files = formData.getAll("files") as File[];
    const fileValidationErrors: string[] = [];
    
    files.forEach(file => {
      if (file.name !== "" && file.size > 0) {
        const fileErr = validateAnnouncementFile(file);
        if (fileErr) fileValidationErrors.push(fileErr);
      }
    });

    if (fileValidationErrors.length > 0) {
      return { 
        success: false, 
        validationErrors: { files: fileValidationErrors.join(" ") }, 
        message: "File validation failed." 
      };
    }

    const announcementId = crypto.randomUUID();

    // 6. Upload files to Storage under folder: announcements/{id}/
    for (const file of files) {
      if (file.name === "" || file.size === 0) continue;

      const fileUuid = crypto.randomUUID();
      const filePath = `announcements/${announcementId}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("announcement-files")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        console.error("Storage upload failed for announcement file:", file.name, uploadErr);
        // Compensating rollback for already uploaded files
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("announcement-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload file "${file.name}" to storage.` };
      }

      uploadedPaths.push(filePath);
    }

    // 7. Insert Announcement row into Postgres
    const announcementRow = {
      id: announcementId,
      institution_id: trainerUser.institution_id,
      created_by_user_id: user.id,
      title: sanitized!.title,
      content: sanitized!.content,
      announcement_type: sanitized!.type,
      status: sanitized!.status,
      published_at: sanitized!.publishDate || null,
      expires_at: sanitized!.expiryDate || null
    };

    const { error: insertErr } = await insertAnnouncement(supabase, announcementRow);
    if (insertErr) {
      console.error("Database insert failed for announcement:", insertErr);
      // Rollback uploads
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      }
      return { 
        success: false, 
        message: "Failed to create announcement record: " + translateAnnouncementsError(insertErr) 
      };
    }

    // 8. Insert Audience targets if audience is not "all"
    if (sanitized!.audienceType !== "all") {
      const audienceRows = sanitized!.audienceIds.map(audId => ({
        announcement_id: announcementId,
        batch_id: sanitized!.audienceType === "batches" ? audId : null,
        course_id: sanitized!.audienceType === "classes" ? audId : null,
        department_id: null
      }));

      const { error: audienceInsertErr } = await insertAnnouncementAudience(supabase, audienceRows);
      if (audienceInsertErr) {
        console.error("Audience insertion failed for announcement:", audienceInsertErr);
        
        // Rollback Storage files
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("announcement-files").remove(uploadedPaths);
        }
        
        // Rollback Announcement DB row
        await supabase.from("announcements").delete().eq("id", announcementId);

        // Specific RLS error reporting
        if (audienceInsertErr.code === "42501") {
          return {
            success: false,
            message: "Failed to target specific audience batches/classes: The database does not grant permission to insert announcement audiences. Please ask the administrator to define INSERT RLS policies on public.announcement_audience."
          };
        }

        return {
          success: false,
          message: "Failed to link targeted audience: " + translateAnnouncementsError(audienceInsertErr)
        };
      }
    }

    return {
      success: true,
      announcementId,
      redirectTo: "/trainer/announcements"
    };

  } catch (err: any) {
    console.error("Critical error in createAnnouncement Server Action:", err);
    
    // Safety rollbacks
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      } catch (rollbackErr) {
        console.error("Rollback failed to remove files:", rollbackErr);
      }
    }

    return {
      success: false,
      message: translateAnnouncementsError(err)
    };
  }
}

export async function updateAnnouncementAction(
  formData: FormData
): Promise<CreateAnnouncementResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Extract inputs
    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string;
    const expiryDate = formData.get("expiryDate") as string;
    const audienceType = formData.get("audienceType") as string;
    const audienceIdsJson = formData.get("audienceIds") as string;
    const removedAttachmentNamesJson = formData.get("removedAttachmentNames") as string;

    if (!id || !validateAnnouncementId(id)) {
      return { success: false, message: "Invalid announcement ID format." };
    }

    let audienceIds: string[] = [];
    try {
      if (audienceIdsJson) {
        audienceIds = JSON.parse(audienceIdsJson);
      }
    } catch (e) {
      console.error("Audience parse error:", e);
    }

    let removedAttachmentNames: string[] = [];
    try {
      if (removedAttachmentNamesJson) {
        removedAttachmentNames = JSON.parse(removedAttachmentNamesJson);
      }
    } catch (e) {
      console.error("Removed attachments parse error:", e);
    }

    // 3. Validate inputs
    const { errors, sanitized } = validateCreateAnnouncementInput({
      title,
      content,
      type,
      status,
      publishDate,
      expiryDate,
      audienceType,
      audienceIds
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // 4. Fetch details to verify ownership
    const { data: currentDetails, error: detailsErr } = await buildAnnouncementDetailsQuery(supabase, id);
    if (detailsErr || !currentDetails) {
      console.error("Failed to load details for editing:", detailsErr);
      return { success: false, message: "Announcement not found." };
    }

    if (currentDetails.created_by_user_id !== user.id) {
      return { success: false, message: "Access denied. You do not own this announcement." };
    }

    // 5. Validate new file uploads
    const files = formData.getAll("files") as File[];
    const fileValidationErrors: string[] = [];
    
    files.forEach(file => {
      if (file.name !== "" && file.size > 0) {
        const fileErr = validateAnnouncementFile(file);
        if (fileErr) fileValidationErrors.push(fileErr);
      }
    });

    if (fileValidationErrors.length > 0) {
      return { 
        success: false, 
        validationErrors: { files: fileValidationErrors.join(" ") }, 
        message: "File validation failed." 
      };
    }

    // 6. Delete removed files from Storage
    if (removedAttachmentNames.length > 0) {
      const pathsToDelete = removedAttachmentNames.map(name => `announcements/${id}/${name}`);
      const { error: removeErr } = await supabase.storage
        .from("announcement-files")
        .remove(pathsToDelete);
      if (removeErr) {
        console.error("Failed to delete attachments from storage:", removeErr);
      }
    }

    // 7. Upload new files
    for (const file of files) {
      if (file.name === "" || file.size === 0) continue;

      const fileUuid = crypto.randomUUID();
      const filePath = `announcements/${id}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("announcement-files")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        console.error("Storage upload failed during edit:", file.name, uploadErr);
        // Compensating rollback: delete files uploaded during this run
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("announcement-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload file "${file.name}" to storage.` };
      }

      uploadedPaths.push(filePath);
    }

    // 8. Update database details metadata row
    const announcementRow = {
      title: sanitized!.title,
      content: sanitized!.content,
      announcement_type: sanitized!.type,
      status: sanitized!.status,
      published_at: sanitized!.publishDate || null,
      expires_at: sanitized!.expiryDate || null,
      updated_at: new Date().toISOString()
    };

    const { error: updateErr } = await updateAnnouncement(supabase, id, announcementRow);
    if (updateErr) {
      console.error("Failed to update database record during edit:", updateErr);
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      }
      return { success: false, message: "Failed to update database: " + translateAnnouncementsError(updateErr) };
    }

    // 9. Update audience mappings
    // Load current links
    const { data: currentAudience } = await buildAnnouncementAudienceQuery(supabase, id);
    const existingAudience = currentAudience || [];

    if (sanitized!.audienceType === "all") {
      // Clear all existing target rows
      if (existingAudience.length > 0) {
        const { error: clearErr } = await deleteAnnouncementAudienceAll(supabase, id);
        if (clearErr) {
          console.error("Failed to clear audience links during edit:", clearErr);
          if (clearErr.code === "42501") {
            return {
              success: false,
              message: "Failed to clear audience: The database does not grant permission to delete announcement audiences. Please ask the administrator to define DELETE RLS policies on public.announcement_audience."
            };
          }
        }
      }
    } else {
      const targetIds = sanitized!.audienceIds;
      
      // Determine what to delete
      const toDelete = existingAudience.filter((item: any) => {
        const itemTarget = item.batch_id || item.course_id || "";
        return !targetIds.includes(itemTarget);
      });

      // Determine what to insert
      const toInsert = targetIds.filter((targetId: string) => {
        return !existingAudience.some((item: any) => item.batch_id === targetId || item.course_id === targetId);
      });

      // Execute deletes
      if (toDelete.length > 0) {
        const idsToRemove = toDelete.map((x: any) => x.batch_id || x.course_id || "").filter((x: string) => x !== "");
        if (idsToRemove.length > 0) {
          const { error: delErr } = await deleteAnnouncementAudienceRows(supabase, id, idsToRemove);
          if (delErr) {
            console.error("Failed to delete audience rows during edit:", delErr);
            if (delErr.code === "42501") {
              return {
                success: false,
                message: "Failed to update audience targets: The database does not grant permission to delete announcement audiences. Please ask the administrator to define DELETE RLS policies on public.announcement_audience."
              };
            }
          }
        }
      }

      // Execute inserts
      if (toInsert.length > 0) {
        const audienceRows = toInsert.map(audId => ({
          announcement_id: id,
          batch_id: sanitized!.audienceType === "batches" ? audId : null,
          course_id: sanitized!.audienceType === "classes" ? audId : null,
          department_id: null
        }));

        const { error: insErr } = await insertAnnouncementAudience(supabase, audienceRows);
        if (insErr) {
          console.error("Failed to insert new audience rows during edit:", insErr);
          if (insErr.code === "42501") {
            return {
              success: false,
              message: "Failed to update audience targets: The database does not grant permission to insert announcement audiences. Please ask the administrator to define INSERT RLS policies on public.announcement_audience."
            };
          }
        }
      }
    }

    return {
      success: true,
      announcementId: id,
      redirectTo: "/trainer/announcements"
    };

  } catch (err: any) {
    console.error("Critical error in updateAnnouncement Server Action:", err);
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      } catch (rollbackErr) {
        console.error("Rollback failed during edit:", rollbackErr);
      }
    }
    return {
      success: false,
      message: translateAnnouncementsError(err)
    };
  }
}

export async function deleteAnnouncement(
  id: string
): Promise<{ success: boolean; message?: string }> {
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    if (!id || !validateAnnouncementId(id)) {
      return { success: false, message: "Invalid announcement ID format." };
    }

    // 2. Fetch details to verify ownership
    const { data: details, error: detailsErr } = await buildAnnouncementDetailsQuery(supabase, id);
    if (detailsErr || !details) {
      console.error("Failed to load details for deletion:", detailsErr);
      return { success: false, message: "Announcement not found." };
    }

    if (details.created_by_user_id !== user.id) {
      return { success: false, message: "Access denied. You do not own this announcement." };
    }

    // 3. Retrieve storage files list in folder announcements/{id}/
    const { data: storageFiles, error: listErr } = await supabase.storage
      .from("announcement-files")
      .list(`announcements/${id}`);

    if (listErr) {
      console.error("Failed to list files for deletion:", listErr);
    }

    // 4. Delete files from Storage
    const filesToDelete = (storageFiles || [])
      .filter(f => f.name !== ".emptyFolderPlaceholder")
      .map(f => `announcements/${id}/${f.name}`);

    if (filesToDelete.length > 0) {
      const { error: removeErr } = await supabase.storage
        .from("announcement-files")
        .remove(filesToDelete);

      if (removeErr) {
        console.error("Storage delete failed during announcement deletion:", removeErr);
        return { success: false, message: "Failed to delete announcement files: " + removeErr.message };
      }
    }

    // 5. Delete audience mapping rows
    const { error: audienceDelErr } = await deleteAnnouncementAudienceAll(supabase, id);
    if (audienceDelErr) {
      console.error("Failed to clear audience links during deletion:", audienceDelErr);
      if (audienceDelErr.code === "42501") {
        return {
          success: false,
          message: "Failed to delete audience mappings: The database does not grant permission to delete announcement audiences. Please ask the administrator to define DELETE RLS policies on public.announcement_audience."
        };
      }
      return { success: false, message: "Failed to delete audience links: " + translateAnnouncementsError(audienceDelErr) };
    }

    // 6. Soft delete the announcement row in Postgres
    const { error: softDelErr } = await softDeleteAnnouncement(supabase, id);
    if (softDelErr) {
      console.error("Failed to soft delete database announcement row:", softDelErr);
      return { success: false, message: "Failed to delete database record: " + translateAnnouncementsError(softDelErr) };
    }

    return { success: true };

  } catch (err: any) {
    console.error("Critical error in deleteAnnouncement server action:", err);
    return {
      success: false,
      message: translateAnnouncementsError(err)
    };
  }
}
