"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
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

/**
 * Action: Fetches paginated announcements filtered by trainer name (sender)
 */
export async function getTrainerAnnouncements(
  options: AnnouncementsFilterOptions = {}
): Promise<AnnouncementsListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    const sanitized = validateAnnouncementsFilters(options);
    
    // Database filter on sender name (Performance - Task 8)
    const list = await container.announcementService.getAnnouncements({
      sender: trainer.name,
      status: sanitized.statusFilter && sanitized.statusFilter !== "All" ? sanitized.statusFilter : undefined
    });

    let filtered = list;

    // Apply keyword search in-memory
    if (sanitized.search) {
      const searchLower = sanitized.search.toLowerCase();
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(searchLower) || 
        a.content.toLowerCase().includes(searchLower)
      );
    }

    // Apply pagination range selection
    const page = sanitized.page ?? 1;
    const limit = sanitized.limit ?? 9;
    const from = (page - 1) * limit;
    const paginated = filtered.slice(from, from + limit);

    return {
      success: true,
      announcements: paginated,
      totalCount: filtered.length
    };
  } catch (err: any) {
    console.error("Error in getTrainerAnnouncements server action:", err);
    return {
      success: false,
      announcements: [],
      totalCount: 0,
      message: err.message || "An unexpected error occurred."
    };
  }
}

/**
 * Action: Fetches announcement KPIs dynamically
 */
export async function getAnnouncementKPIs(): Promise<AnnouncementKPIs> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.announcementService.getAnnouncementStats(trainer.name);
  } catch (err) {
    console.error("Error in getAnnouncementKPIs server action:", err);
    return { total: 0, published: 0, scheduled: 0, drafts: 0 };
  }
}

/**
 * Action: Fetches announcement details by ID, listing files directly from Storage
 */
export async function getAnnouncementDetails(
  id: string
): Promise<AnnouncementDetailsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    if (!id || !validateAnnouncementId(id)) {
      return { success: false, error: "Invalid announcement ID format." };
    }

    // Ownership check is enforced inside service layer (Task 4/7)
    const details = await container.announcementService.getAnnouncementDetails(id, trainer.name);
    if (!details) {
      return { success: false, error: "Announcement not found." };
    }

    // Retrieve file attachments from Supabase storage under bucket folder: announcements/{id}/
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
          .createSignedUrl(filePath, 3600); // 1 hour token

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
        }
      }
    }

    return {
      success: true,
      data: {
        ...details,
        attachments
      }
    };
  } catch (err: any) {
    console.error("Error in getAnnouncementDetails server action:", err);
    return {
      success: false,
      error: err.message || "An unexpected error occurred."
    };
  }
}

/**
 * Action: Load trainer dropdown filter/selection options
 */
export async function getTrainerAnnouncementsFormOptions() {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    // Fetch batches from database
    const { data: batches } = await supabase
      .from("batches")
      .select("id, title, code, instructor_name");

    const trainerBatches = (batches || []).filter(
      (b) =>
        !b.instructor_name ||
        b.instructor_name.toLowerCase().includes(trainer.name.toLowerCase()) ||
        trainer.name.toLowerCase().includes((b.instructor_name || "").toLowerCase())
    );

    // Fetch students for individual targets and courses
    const { data: students } = await supabase
      .from("students")
      .select("id, name, username, course, batch")
      .order("name", { ascending: true });

    // Fetch unique courses
    const uniqueCourses = Array.from(
      new Set(
        (students || [])
          .map((s) => s.course)
          .filter(Boolean)
      )
    );

    const formattedBatches = (trainerBatches.length > 0 ? trainerBatches : batches || []).map((b) => ({
      id: b.id,
      title: b.title || b.code || b.id,
    }));

    const formattedClasses = uniqueCourses.map((c) => ({
      id: c,
      title: c,
    }));

    const formattedStudents = (students || []).map((s) => ({
      id: s.username || String(s.id),
      title: `${s.name} (${s.username || s.course || "Student"})`,
    }));

    return {
      batches: formattedBatches,
      classes: formattedClasses,
      students: formattedStudents,
    };
  } catch (err) {
    console.error("Failed to load trainer form options:", err);
    return { classes: [], batches: [], students: [] };
  }
}

/**
 * Action: Create announcement
 */
export async function createAnnouncement(
  formData: FormData
): Promise<CreateAnnouncementResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string;
    const audienceType = formData.get("audienceType") as string;
    const audienceIdsJson = formData.get("audienceIds") as string;
    
    let audienceIds: string[] = [];
    try {
      if (audienceIdsJson) {
        audienceIds = JSON.parse(audienceIdsJson);
      }
    } catch (e) {}

    // Validation Check
    const { errors, sanitized } = validateCreateAnnouncementInput({
      title,
      content,
      type,
      status,
      publishDate,
      audienceType,
      audienceIds
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // Attachment validation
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

    // Upload files to Storage (private bucket 'announcement-files')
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
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("announcement-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload file "${file.name}" to storage.` };
      }

      uploadedPaths.push(filePath);
    }

    // Resolve target audience label string
    let targetAudience = "All Students";
    if (sanitized!.audienceType === "batches" && audienceIds.length > 0) {
      const { data: batches } = await supabase.from("batches").select("id, title, code").in("id", audienceIds);
      if (batches && batches.length > 0) {
        targetAudience = batches.map(b => b.title || b.code || b.id).join(", ");
      } else {
        targetAudience = audienceIds.join(", ");
      }
    } else if (sanitized!.audienceType === "classes" && audienceIds.length > 0) {
      targetAudience = audienceIds.join(", ");
    } else if (sanitized!.audienceType === "staff" && audienceIds.length > 0) {
      targetAudience = audienceIds.join(", ");
    } else if (sanitized!.audienceType === "individual" && audienceIds.length > 0) {
      targetAudience = audienceIds.join(", ");
    } else if (sanitized!.audienceType === "all") {
      targetAudience = "All Students";
    }

    // Create record using Service layer
    try {
      await container.announcementService.createAnnouncement({
        title: sanitized!.title,
        content: sanitized!.content,
        type: sanitized!.type,
        targetAudience,
        sender: trainer.name,
        priority: "Standard",
        pinToTop: false,
        publishDate: sanitized!.publishDate || null,
        status: sanitized!.status
      });
    } catch (dbErr: any) {
      // Compensating Transaction rollback of uploaded storage files
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      }
      throw dbErr;
    }

    revalidatePath("/trainer/announcements");
    return {
      success: true,
      announcementId,
      redirectTo: "/trainer/announcements?new=1"
    };

  } catch (err: any) {
    console.error("Critical error in createAnnouncement Server Action:", err);
    return {
      success: false,
      message: err.message || "Failed to create announcement."
    };
  }
}

/**
 * Action: Update announcement details
 */
export async function updateAnnouncementAction(
  formData: FormData
): Promise<CreateAnnouncementResult> {
  const uploadedPaths: string[] = [];
  const supabase = await createSupabaseServerClient();

  try {
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const status = formData.get("status") as string;
    const publishDate = formData.get("publishDate") as string;
    const audienceType = formData.get("audienceType") as string;
    const audienceIdsJson = formData.get("audienceIds") as string;
    const removedAttachmentNamesJson = formData.get("removedAttachmentNames") as string;

    if (!id || !validateAnnouncementId(id)) {
      return { success: false, message: "Invalid announcement ID format." };
    }

    let audienceIds: string[] = [];
    try {
      if (audienceIdsJson) audienceIds = JSON.parse(audienceIdsJson);
    } catch (e) {}

    let removedAttachmentNames: string[] = [];
    try {
      if (removedAttachmentNamesJson) removedAttachmentNames = JSON.parse(removedAttachmentNamesJson);
    } catch (e) {}

    // Verify ownership inside service layer
    const existing = await container.announcementService.getAnnouncementDetails(id, trainer.name);
    if (!existing) {
      return { success: false, message: "Announcement not found." };
    }

    // Input Validation
    const { errors, sanitized } = validateCreateAnnouncementInput({
      title,
      content,
      type,
      status,
      publishDate,
      audienceType,
      audienceIds
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // Validate new file uploads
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

    // Remove deleted attachments
    if (removedAttachmentNames.length > 0) {
      const pathsToDelete = removedAttachmentNames.map(name => `announcements/${id}/${name}`);
      await supabase.storage.from("announcement-files").remove(pathsToDelete);
    }

    // Upload new files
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
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("announcement-files").remove(uploadedPaths);
        }
        return { success: false, message: `Failed to upload file "${file.name}" to storage.` };
      }

      uploadedPaths.push(filePath);
    }

    // Resolve target audience label string
    let targetAudience = existing.audience || "All Students";
    if (sanitized!.audienceType === "batches" && audienceIds.length > 0) {
      const { data: batches } = await supabase.from("batches").select("name").in("id", audienceIds);
      if (batches && batches.length > 0) {
        targetAudience = batches.map(b => b.name).join(", ");
      }
    } else if (sanitized!.audienceType === "classes" && audienceIds.length > 0) {
      const { data: courses } = await supabase.from("courses").select("name").in("id", audienceIds);
      if (courses && courses.length > 0) {
        targetAudience = courses.map(c => c.name).join(", ");
      }
    } else if (sanitized!.audienceType === "all") {
      targetAudience = "All Students";
    }

    // Perform database update
    try {
      await container.announcementService.updateAnnouncement(id, {
        title: sanitized!.title,
        content: sanitized!.content,
        type: sanitized!.type,
        targetAudience,
        publishDate: sanitized!.publishDate || null,
        status: sanitized!.status
      });
    } catch (dbErr: any) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("announcement-files").remove(uploadedPaths);
      }
      throw dbErr;
    }

    return {
      success: true,
      announcementId: id,
      redirectTo: "/trainer/announcements"
    };

  } catch (err: any) {
    console.error("Critical error in updateAnnouncement Server Action:", err);
    return {
      success: false,
      message: err.message || "Failed to update announcement."
    };
  }
}

/**
 * Action: Delete announcement and clean up files
 */
export async function deleteAnnouncement(
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    if (!id || !validateAnnouncementId(id)) {
      return { success: false, message: "Invalid announcement ID format." };
    }

    // Check ownership inside service layer
    const existing = await container.announcementService.getAnnouncementDetails(id, trainer.name);
    if (!existing) {
      return { success: false, message: "Announcement not found." };
    }

    // List storage files in announcements/{id}/
    const { data: storageFiles } = await supabase.storage
      .from("announcement-files")
      .list(`announcements/${id}`);

    const filesToDelete = (storageFiles || [])
      .filter(f => f.name !== ".emptyFolderPlaceholder")
      .map(f => `announcements/${id}/${f.name}`);

    // Remove files from storage
    if (filesToDelete.length > 0) {
      await supabase.storage.from("announcement-files").remove(filesToDelete);
    }

    // Perform hard delete in DB (Task 6/Soft delete confirmation)
    await container.announcementService.deleteAnnouncement(id);

    return { success: true };
  } catch (err: any) {
    console.error("Critical error in deleteAnnouncement server action:", err);
    return {
      success: false,
      message: err.message || "Failed to delete announcement."
    };
  }
}
