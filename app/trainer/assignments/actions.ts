"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AssignmentFilterOptions, AssignmentListResult, DropdownFilters, AssignmentDetailsResult, CreateAssignmentResult, UpdateAssignmentResult, DeleteAssignmentResult } from "./types";
import { translateAssignmentError, validateAssignmentId, validateCreateAssignmentFields } from "./validation";
import { 
  buildAssignmentsQuery, 
  buildAssignmentKPIsQuery, 
  buildAssignmentFiltersQuery,
  buildAssignmentStatsQuery,
  buildAssignmentDetailsQuery,
  buildAssignmentAttachmentsQuery,
  buildAssignmentSubmissionSummaryQuery,
  buildAssignmentStudentListQuery,
  insertAssignment,
  insertAssignmentAttachments,
  verifyClassOwnership,
  updateAssignmentRow,
  deleteAssignmentAttachments
} from "./queries";

import { 
  mapAssignmentRow, 
  mapAssignmentKPIs, 
  mapAssignmentStats,
  mapEmptyState,
  mapAssignmentDetails,
  mapAssignmentAttachment,
  mapSubmissionRow,
  mapSubmissionSummary
} from "./mapper";

export async function getTrainerAssignments(
  options: AssignmentFilterOptions = {}
): Promise<AssignmentListResult & { submissionStats: { submitted: number; pending: number; total: number; submissionRate: number } }> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();


    if (authError || !user) {
      const mappedEmpty = mapEmptyState();
      return {
        ...mappedEmpty,
        submissionStats: { submitted: 0, pending: 0, total: 0, submissionRate: 0 }
      };
    }

    // 1. Fetch KPI items list
    const { data: kpiRaw, error: kpiErr } = await buildAssignmentKPIsQuery(supabase, user.id);
    if (kpiErr) throw kpiErr;

    const stats = mapAssignmentKPIs(kpiRaw ?? []);

    // 2. Fetch stats list (for donut chart)
    const { data: statsRaw, error: statsErr } = await buildAssignmentStatsQuery(supabase, user.id);
    if (statsErr) throw statsErr;

    const submissionStats = mapAssignmentStats(statsRaw ?? []);

    // 3. Fetch main query listing
    const { data: listRaw, error: listErr } = await buildAssignmentsQuery(supabase, user.id);
    if (listErr) throw listErr;

    let records = (listRaw ?? []).map((row: any) => mapAssignmentRow(row));

    // 4. Client-side Search and Filters application
    if (options.classFilter && options.classFilter !== "All Classes") {
      records = records.filter((r: any) => {
        const classData = Array.isArray((listRaw ?? []).find((l: any) => l.id === r.id)?.classes) 
          ? ((listRaw ?? []).find((l: any) => l.id === r.id)?.classes as any)[0] 
          : (listRaw ?? []).find((l: any) => l.id === r.id)?.classes;
        return classData?.id === options.classFilter;
      });
    }

    if (options.batchFilter && options.batchFilter !== "All Batches") {
      records = records.filter((r: any) => {
        const classData = Array.isArray((listRaw ?? []).find((l: any) => l.id === r.id)?.classes) 
          ? ((listRaw ?? []).find((l: any) => l.id === r.id)?.classes as any)[0] 
          : (listRaw ?? []).find((l: any) => l.id === r.id)?.classes;
        const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
        return batchData?.id === options.batchFilter;
      });
    }

    if (options.searchQuery) {
      const q = options.searchQuery.toLowerCase();
      records = records.filter((r: any) => 
        r.title.toLowerCase().includes(q) || 
        r.course.toLowerCase().includes(q) || 
        r.batch.toLowerCase().includes(q)
      );
    }

    if (options.statusFilter && options.statusFilter !== "All Assignments") {
      records = records.filter((r: any) => r.status === options.statusFilter);
    }

    const totalCount = records.length;

    // 5. Paginate records
    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 8;
    const startIndex = (page - 1) * pageSize;
    const paginatedRecords = records.slice(startIndex, startIndex + pageSize);

    return {
      records: paginatedRecords,
      stats,
      submissionStats,
      totalCount
    };
  } catch (error: any) {
    console.error("Error retrieving trainer assignments:", error);
    const mappedEmpty = mapEmptyState();
    return {
      ...mappedEmpty,
      submissionStats: { submitted: 0, pending: 0, total: 0, submissionRate: 0 }
    };
  }
}

export async function getTrainerAssignmentFilters(): Promise<DropdownFilters> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { classes: [], batches: [] };
    }

    const { data, error } = await buildAssignmentFiltersQuery(supabase, user.id);
    if (error) throw error;

    const classesMap = new Map<string, string>();
    const batchesMap = new Map<string, string>();

    (data ?? []).forEach((row: any) => {
      if (row.id && row.title) {
        classesMap.set(row.id, row.title);
      }
      const batchData = Array.isArray(row.batches) ? row.batches[0] : row.batches;
      if (batchData?.id && batchData?.name) {
        batchesMap.set(batchData.id, batchData.name);
      }
    });

    const classes = Array.from(classesMap.entries()).map(([id, title]) => ({ id, title }));
    const batches = Array.from(batchesMap.entries()).map(([id, name]) => ({ id, name }));

    return { classes, batches };
  } catch (error) {
    console.error("Error retrieving trainer assignment dropdown filters:", error);
    return { classes: [], batches: [] };
  }
}

export async function getAssignmentDetails(
  assignmentId: string
): Promise<{ success: boolean; data?: AssignmentDetailsResult; error?: string }> {
  try {
    // 1. Authenticate trainer
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    // 2. Validate UUID format
    if (!validateAssignmentId(assignmentId)) {
      return { success: false, error: "Invalid assignment ID format." };
    }

    // 3. Fetch details using builder
    const { data: detailsRaw, error: detailsErr } = await buildAssignmentDetailsQuery(supabase, assignmentId);
    if (detailsErr || !detailsRaw) {
      console.error("Assignment details not found or error:", detailsErr);
      return { success: false, error: "Assignment not found." };
    }

    // 4. Verify trainer authorization on this assignment's batch
    const mappedDetails = mapAssignmentDetails(detailsRaw);
    const classData = Array.isArray(detailsRaw.classes) ? detailsRaw.classes[0] : detailsRaw.classes;
    const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
    const trainerUserId = batchData?.trainer_user_id;

    if (trainerUserId && trainerUserId !== user.id) {
      return { success: false, error: "Access denied. You do not teach this batch." };
    }

    const batchId = mappedDetails.batchId;
    if (!batchId) {
      return { success: false, error: "Batch allocation not found for this assignment." };
    }

    // 5. Fetch attachments and generate signed download links
    const { data: attachmentsRaw, error: attachmentsErr } = await buildAssignmentAttachmentsQuery(supabase, assignmentId);
    if (attachmentsErr) {
      console.error("Error retrieving assignment attachments:", attachmentsErr);
    }

    const attachmentsList = attachmentsRaw ?? [];
    const attachments = await Promise.all(
      attachmentsList.map(async (att: any) => {
        let downloadUrl = "";
        try {
          const { data: signData, error: signErr } = await supabase.storage
            .from("assignments")
            .createSignedUrl(att.file_path, 3600);
          
          if (!signErr && signData?.signedUrl) {
            downloadUrl = signData.signedUrl;
          }
        } catch (storageErr) {
          console.error("Storage signed link generation failed:", storageErr);
        }
        return mapAssignmentAttachment(att, downloadUrl);
      })
    );

    // 6. Fetch submission summary statistics
    const [studentsRes, submissionsRes, gradedRes] = await buildAssignmentSubmissionSummaryQuery(supabase, assignmentId, batchId);
    
    const totalStudents = studentsRes.count ?? 0;
    const submittedCount = submissionsRes.count ?? 0;
    const gradedCount = gradedRes.count ?? 0;
    
    const summary = mapSubmissionSummary(totalStudents, submittedCount, gradedCount);

    // 7. Fetch student LEFT JOIN list
    const { data: studentsRaw, error: studentListErr } = await buildAssignmentStudentListQuery(supabase, assignmentId, batchId);
    if (studentListErr) {
      console.error("Error retrieving student submissions list:", studentListErr);
    }

    const submissions = (studentsRaw ?? []).map((row: any) => mapSubmissionRow(row));

    return {
      success: true,
      data: {
        details: mappedDetails,
        attachments,
        submissions,
        summary
      }
    };
  } catch (err: any) {
    console.error("Critical error in getAssignmentDetails action:", err);
    return { success: false, error: translateAssignmentError(err) };
  }
}

export async function createAssignment(
  formData: FormData
): Promise<CreateAssignmentResult> {
  let createdAssignmentId: string | undefined = undefined;
  const uploadedPaths: string[] = [];

  try {
    // 1. Authenticate trainer
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Parse FormData fields
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const classId = formData.get("classId") as string;
    const totalMarksStr = formData.get("totalMarks");
    const dueAt = formData.get("dueAt") as string;
    const files = formData.getAll("files") as File[];

    const totalMarks = totalMarksStr ? Number(totalMarksStr) : null;
    const filesList = files.filter(f => f.name !== "" && f.size > 0);

    const fields = { title, description, classId, totalMarks, dueAt };

    // 3. Perform input validation checks
    const filesValidationMeta = filesList.map(f => ({ name: f.name, size: f.size, type: f.type }));
    const validationErrors = validateCreateAssignmentFields(fields, filesValidationMeta);

    if (Object.keys(validationErrors).length > 0) {
      return { success: false, validationErrors, message: "Input validation failed." };
    }

    // 4. Verify trainer teaches the selected class
    const { data: classAuth, error: authCheckErr } = await verifyClassOwnership(supabase, classId, user.id);
    if (authCheckErr || !classAuth) {
      return { success: false, message: "Access denied. You do not teach this class." };
    }

    // 5. Insert Assignment database row
    const { data: asnData, error: asnErr } = await insertAssignment(supabase, {
      class_id: classId,
      title,
      description: description || null,
      total_marks: totalMarks,
      due_at: dueAt,
      status: 'published'
    });

    if (asnErr || !asnData) {
      console.error("Assignment insertion failed:", asnErr);
      return { success: false, message: "Failed to save assignment record: " + translateAssignmentError(asnErr) };
    }

    createdAssignmentId = asnData.id;

    // 6. Upload attachment files
    const attachmentRows: any[] = [];
    let uploadFailed = false;
    let uploadErrorMessage = "";

    for (const file of filesList) {
      const uniqueId = crypto.randomUUID();
      const storagePath = `assignments/${createdAssignmentId}/${uniqueId}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("assignment-files")
        .upload(storagePath, file, {
          contentType: file.type || undefined,
          duplex: 'half'
        });

      if (uploadErr) {
        console.error("Supabase Storage upload error:", file.name, uploadErr);
        uploadFailed = true;
        uploadErrorMessage = `Failed to upload file attachment: ${file.name}`;
        break;
      }

      uploadedPaths.push(storagePath);
      attachmentRows.push({
        assignment_id: createdAssignmentId,
        file_name: file.name,
        file_path: storagePath,
        mime_type: file.type || null,
        file_size: file.size
      });
    }

    // Explicit Rollback if uploads failed
    if (uploadFailed && createdAssignmentId) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("assignment-files").remove(uploadedPaths);
      }
      await supabase.from("assignments").delete().eq("id", createdAssignmentId);
      return { success: false, message: uploadErrorMessage };
    }

    // 7. Insert attachments metadata
    if (attachmentRows.length > 0 && createdAssignmentId) {
      const { error: attachDbErr } = await insertAssignmentAttachments(supabase, attachmentRows);
      if (attachDbErr) {
        console.error("Database error inserting attachments meta:", attachDbErr);
        // Rollback uploads and row
        await supabase.storage.from("assignment-files").remove(uploadedPaths);
        await supabase.from("assignments").delete().eq("id", createdAssignmentId);
        return { success: false, message: "Failed to save attachments metadata to the database." };
      }
    }

    return {
      success: true,
      assignmentId: createdAssignmentId,
      message: "Assignment created successfully."
    };

  } catch (err: any) {
    console.error("Exception in createAssignment server action:", err);

    // Dynamic rollback for exception failures
    const supabase = await createSupabaseServerClient();
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("assignment-files").remove(uploadedPaths);
    }
    if (createdAssignmentId) {
      await supabase.from("assignments").delete().eq("id", createdAssignmentId);
    }

    return { success: false, message: translateAssignmentError(err) };
  }
}

export async function updateAssignment(
  formData: FormData
): Promise<UpdateAssignmentResult> {
  const uploadedPaths: string[] = [];
  let originalMetadata: any = null;
  let assignmentId = "";

  try {
    // 1. Authenticate trainer
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Parse FormData fields
    assignmentId = formData.get("id") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const classId = formData.get("classId") as string;
    const totalMarksStr = formData.get("totalMarks");
    const dueAt = formData.get("dueAt") as string;
    const removedAttachmentIdsStr = formData.get("removedAttachmentIds");
    const files = formData.getAll("files") as File[];

    const totalMarks = totalMarksStr ? Number(totalMarksStr) : null;
    const filesList = files.filter(f => f.name !== "" && f.size > 0);
    const removedAttachmentIds = removedAttachmentIdsStr 
      ? (JSON.parse(removedAttachmentIdsStr as string) as string[]) 
      : [];

    const fields = { title, description, classId, totalMarks, dueAt };

    // 3. Perform validation checks
    const filesValidationMeta = filesList.map(f => ({ name: f.name, size: f.size, type: f.type }));
    const validationErrors = validateCreateAssignmentFields(fields, filesValidationMeta);

    if (Object.keys(validationErrors).length > 0) {
      return { success: false, validationErrors, message: "Input validation failed." };
    }

    if (!assignmentId || !validateAssignmentId(assignmentId)) {
      return { success: false, message: "Invalid assignment ID format." };
    }

    // 4. Retrieve original data to verify ownership and backup metadata
    const { data: originalData, error: originalErr } = await buildAssignmentDetailsQuery(supabase, assignmentId);
    if (originalErr || !originalData) {
      console.error("Assignment details not found:", originalErr);
      return { success: false, message: "Assignment not found." };
    }

    const classData = Array.isArray(originalData.classes) ? originalData.classes[0] : originalData.classes;
    const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
    const trainerUserId = batchData?.trainer_user_id;

    if (trainerUserId && trainerUserId !== user.id) {
      return { success: false, message: "Access denied. You do not own this assignment." };
    }

    // Backup metadata for potential compensating cleanup revert
    originalMetadata = {
      class_id: originalData.class_id,
      title: originalData.title,
      description: originalData.description,
      total_marks: originalData.total_marks,
      due_at: originalData.due_at
    };

    // 5. Verify ownership if class is changing
    if (classId !== originalData.class_id) {
      const { data: classAuth, error: authCheckErr } = await verifyClassOwnership(supabase, classId, user.id);
      if (authCheckErr || !classAuth) {
        return { success: false, message: "Access denied. You do not teach the target class." };
      }
    }

    // 6. Gather paths of attachments marked for deletion
    const { data: attachmentsRaw } = await buildAssignmentAttachmentsQuery(supabase, assignmentId);
    const originalAttachments = attachmentsRaw ?? [];
    const pathsToDelete = originalAttachments
      .filter((att: any) => removedAttachmentIds.includes(att.id))
      .map((att: any) => att.file_path);

    // 7. Update Assignment database row metadata
    const { error: updateErr } = await updateAssignmentRow(supabase, assignmentId, {
      class_id: classId,
      title,
      description: description || null,
      total_marks: totalMarks,
      due_at: dueAt
    });

    if (updateErr) {
      console.error("Failed to update assignment metadata:", updateErr);
      return { success: false, message: "Failed to save metadata changes." };
    }

    // 8. Delete removed attachments (Database records & Storage files)
    if (removedAttachmentIds.length > 0) {
      const { error: deleteDbErr } = await deleteAssignmentAttachments(supabase, removedAttachmentIds);
      if (deleteDbErr) {
        console.error("Database deletion of attachments metadata failed:", deleteDbErr);
      } else if (pathsToDelete.length > 0) {
        await supabase.storage.from("assignment-files").remove(pathsToDelete);
      }
    }

    // 9. Upload new files
    const newAttachmentRows: any[] = [];
    let uploadFailed = false;
    let uploadErrorMessage = "";

    for (const file of filesList) {
      const uniqueId = crypto.randomUUID();
      const storagePath = `assignments/${assignmentId}/${uniqueId}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("assignment-files")
        .upload(storagePath, file, {
          contentType: file.type || undefined,
          duplex: 'half'
        });

      if (uploadErr) {
        console.error("Supabase Storage upload error during edit:", file.name, uploadErr);
        uploadFailed = true;
        uploadErrorMessage = `Failed to upload file attachment: ${file.name}`;
        break;
      }

      uploadedPaths.push(storagePath);
      newAttachmentRows.push({
        assignment_id: assignmentId,
        file_name: file.name,
        file_path: storagePath,
        mime_type: file.type || null,
        file_size: file.size
      });
    }

    // Trigger Compensating Cleanup on upload failures
    if (uploadFailed) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("assignment-files").remove(uploadedPaths);
      }
      if (originalMetadata) {
        await supabase.from("assignments").update(originalMetadata).eq("id", assignmentId);
      }
      return { success: false, message: uploadErrorMessage };
    }

    // 10. Insert new attachment database records
    if (newAttachmentRows.length > 0) {
      const { error: attachDbErr } = await insertAssignmentAttachments(supabase, newAttachmentRows);
      if (attachDbErr) {
        console.error("Database error inserting new attachments:", attachDbErr);
        // Compensating Cleanup
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("assignment-files").remove(uploadedPaths);
        }
        if (originalMetadata) {
          await supabase.from("assignments").update(originalMetadata).eq("id", assignmentId);
        }
        return { success: false, message: "Failed to save new attachment metadata." };
      }
    }

    return {
      success: true,
      message: "Assignment updated successfully."
    };

  } catch (err: any) {
    console.error("Exception in updateAssignment server action:", err);
    
    // Compensating Cleanup
    const supabase = await createSupabaseServerClient();
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("assignment-files").remove(uploadedPaths);
    }
    if (originalMetadata && assignmentId) {
      await supabase.from("assignments").update(originalMetadata).eq("id", assignmentId);
    }

    return { success: false, message: translateAssignmentError(err) };
  }
}

export async function deleteAssignment(
  assignmentId: string
): Promise<DeleteAssignmentResult> {
  try {
    // 1. Validate UUID assignment ID
    if (!assignmentId || !validateAssignmentId(assignmentId)) {
      return { success: false, message: "Invalid assignment ID format." };
    }

    // 2. Authenticate Trainer session
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 3. Verify Trainer Ownership
    const { data: originalData, error: originalErr } = await buildAssignmentDetailsQuery(supabase, assignmentId);
    if (originalErr || !originalData) {
      console.error("Assignment details not found for delete:", originalErr);
      return { success: false, message: "Assignment not found." };
    }

    const classData = Array.isArray(originalData.classes) ? originalData.classes[0] : originalData.classes;
    const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
    const trainerUserId = batchData?.trainer_user_id;

    if (trainerUserId && trainerUserId !== user.id) {
      return { success: false, message: "Access denied. You do not own this assignment." };
    }

    // 4. Fetch Attachment Metadata
    const { data: attachmentsRaw, error: fetchAttachErr } = await buildAssignmentAttachmentsQuery(supabase, assignmentId);
    if (fetchAttachErr) {
      console.error("Failed to query attachments for deletion:", fetchAttachErr);
      return { success: false, message: "Failed to retrieve assignment attachments." };
    }

    const originalAttachments = attachmentsRaw ?? [];
    const filePaths = originalAttachments.map((att: any) => att.file_path);

    // 5. Delete Storage Objects (Abort on partial failures)
    if (filePaths.length > 0) {
      const { data: removeData, error: removeErr } = await supabase.storage
        .from("assignment-files")
        .remove(filePaths);

      if (removeErr || !removeData || removeData.length !== filePaths.length) {
        console.error("Storage deletion failed or was incomplete:", removeErr, removeData);
        return { 
          success: false, 
          message: "Storage deletion failed or was incomplete. Deletion aborted to prevent orphaned files." 
        };
      }
    }

    // 6. Delete Attachment Records
    if (originalAttachments.length > 0) {
      const { error: deleteDbErr } = await deleteAssignmentAttachments(
        supabase, 
        originalAttachments.map((att: any) => att.id)
      );

      if (deleteDbErr) {
        console.error("Database deletion of attachment metadata failed:", deleteDbErr);
        return { 
          success: false, 
          message: "Failed to delete attachment metadata records from database. Deletion aborted." 
        };
      }
    }

    // 7. Soft Delete Assignment (Update deleted_at field)
    const { error: softDeleteErr } = await supabase
      .from("assignments")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", assignmentId);

    if (softDeleteErr) {
      console.error("Failed to soft-delete assignment row:", softDeleteErr);
      return { success: false, message: "Failed to complete assignment deletion." };
    }

    // 8. Return Success with Redirect location
    return {
      success: true,
      redirectTo: "/trainer/assignments",
      message: "Assignment successfully deleted."
    };

  } catch (err: any) {
    console.error("Exception in deleteAssignment server action:", err);
    return { success: false, message: translateAssignmentError(err) };
  }
}
