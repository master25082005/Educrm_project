"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { AssignmentRepository } from "@/lib/repositories/AssignmentRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { AssignmentService } from "@/lib/services/AssignmentService";
import { ClassRepository } from "@/lib/repositories/ClassRepository";
import { ClassService } from "@/lib/services/ClassService";
import type { 
  AssignmentFilterOptions, 
  AssignmentListResult, 
  DropdownFilters, 
  AssignmentDetailsResult, 
  CreateAssignmentResult, 
  UpdateAssignmentResult, 
  DeleteAssignmentResult 
} from "./types";
import { validateCreateAssignmentFields } from "./validation";

function getServices(supabase: any) {
  const assignmentRepo = new AssignmentRepository(supabase);
  const studentRepo = new StudentRepository(supabase);
  const batchRepo = new BatchRepository(supabase);
  const assignmentService = new AssignmentService(assignmentRepo, studentRepo, batchRepo);
  return { assignmentService, batchRepo };
}


export async function getTrainerAssignments(
  options: AssignmentFilterOptions = {}
): Promise<AssignmentListResult & { submissionStats: { submitted: number; pending: number; total: number; submissionRate: number } }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { assignmentService } = getServices(supabase);
    
    const { records, stats, totalCount } = await assignmentService.getTrainerAssignments(user.name);
    const serviceStats = await assignmentService.getAssignmentStats(user.name);

    let filteredRecords = records;

    if (options.batchFilter && options.batchFilter !== "All Batches") {
      filteredRecords = filteredRecords.filter(r => r.batch === options.batchFilter);
    }
    if (options.classFilter && options.classFilter !== "All Classes") {
      filteredRecords = filteredRecords.filter(r => r.course === options.classFilter);
    }
    if (options.statusFilter && options.statusFilter !== "All Assignments") {
      filteredRecords = filteredRecords.filter(r => r.status === options.statusFilter);
    }
    if (options.searchQuery) {
      const q = options.searchQuery.toLowerCase();
      filteredRecords = filteredRecords.filter(r => 
        r.title.toLowerCase().includes(q) || 
        r.course.toLowerCase().includes(q) || 
        r.batch.toLowerCase().includes(q)
      );
    }

    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 8;
    const startIndex = (page - 1) * pageSize;
    const paginatedRecords = filteredRecords.slice(startIndex, startIndex + pageSize);

    return {
      records: paginatedRecords,
      stats,
      submissionStats: {
        submitted: serviceStats.submitted,
        pending: serviceStats.pending,
        total: serviceStats.totalAssigned,
        submissionRate: serviceStats.completionRate
      },
      totalCount: filteredRecords.length
    };
  } catch (error) {
    console.error("Error retrieving trainer assignments:", error);
    return {
      records: [],
      stats: { total: 0, active: 0, upcoming: 0, submitted: 0, graded: 0, overdue: 0 },
      submissionStats: { submitted: 0, pending: 0, total: 0, submissionRate: 0 },
      totalCount: 0
    };
  }
}

export async function getTrainerAssignmentFilters(): Promise<DropdownFilters> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { batchRepo } = getServices(supabase);
    const batchesRes = await batchRepo.findTrainerBatches(user.name);
    
    const classRepo = new ClassRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const classService = new ClassService(classRepo, studentRepo);
    const uiClasses = await classService.getTrainerClasses(user.name);

    // Only allow completed classes for assignment creation
    const completedClasses = uiClasses.filter((c) => c.status === "Completed");

    const classesList = completedClasses.map((c) => ({
      id: c.id,
      title: `${c.topic} - Batch: ${c.batchName} (${c.batchCode}) - ${c.date} · ${c.time}`
    }));

    const batchesMap = new Map<string, string>();
    (batchesRes.data || []).forEach(b => {
      batchesMap.set(b.id, b.title);
    });

    return {
      classes: classesList,
      batches: Array.from(batchesMap.entries()).map(([id, name]) => ({ id, name }))
    };
  } catch (error) {
    console.error("Error getTrainerAssignmentFilters:", error);
    return { classes: [], batches: [] };
  }
}

export async function getAssignmentDetails(
  assignmentId: string
): Promise<{ success: boolean; data?: AssignmentDetailsResult; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { assignmentService } = getServices(supabase);

    const detailsResult = await assignmentService.getAssignmentDetails(assignmentId, user.name);

    return { success: true, data: detailsResult };
  } catch (error: any) {
    console.error("Error fetching assignment details:", error);
    return { success: false, error: error.message };
  }
}

export async function createAssignment(
  formData: FormData,
  attachments: { fileName: string; filePath: string; mimeType: string | null; fileSize: number }[] = []
): Promise<CreateAssignmentResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    const { assignmentService } = getServices(supabase);

    const title = formData.get("title")?.toString() || "";
    const description = formData.get("description")?.toString() || "";
    const classId = formData.get("classId")?.toString() || "";
    const dueAt = formData.get("dueAt")?.toString() || "";
    const totalMarks = formData.get("totalMarks")?.toString();
    const isDraftStr = formData.get("isDraft")?.toString() === "true";

    if (!classId) {
      return { success: false, message: "Target Class is required." };
    }

    // Resolve class details securely on the server
    const classRepo = new ClassRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const classService = new ClassService(classRepo, studentRepo);
    const uiClasses = await classService.getTrainerClasses(user.name);

    const matchedClass = uiClasses.find((c) => c.id === classId);
    if (!matchedClass) {
      return { success: false, message: "Unauthorized or invalid class selection." };
    }

    if (matchedClass.status !== "Completed") {
      return { success: false, message: "Only completed classes can be selected for assignments." };
    }

    const batchName = matchedClass.batchName;
    const courseName = matchedClass.courseName || "Default Course";

    // Reconstruct fields for validation
    const fields = { 
      title, 
      description, 
      classId, 
      batchId: batchName, 
      dueAt, 
      totalMarks: totalMarks ? Number(totalMarks) : null 
    };
    const validationErrors = validateCreateAssignmentFields(fields);
    if (Object.keys(validationErrors).length > 0) {
      return { success: false, validationErrors, message: "Please fix the validation errors." };
    }

    const payload = {
      title,
      description,
      status: 'Pending',
      due_date: dueAt ? dueAt.split("T")[0] : null,
      due_time: dueAt && dueAt.includes("T") ? dueAt.split("T")[1] : null,
      max_marks: totalMarks ? Number(totalMarks) : 0
    };

    const createdId = await assignmentService.createAssignmentForBatch(batchName, courseName, title, payload);

    return { success: true, assignmentId: createdId, message: "Assignment created successfully." };
  } catch (error: any) {
    console.error("Assignment creation error:", error);
    let message = error.message || "Failed to create assignment.";
    if (message.includes("violates check constraint") || message.includes("check constraint")) {
      message = "Unable to publish assignment. Please try again.";
    }
    return { success: false, message };
  }
}

export async function updateAssignment(
  assignmentId: string,
  formData: FormData
): Promise<UpdateAssignmentResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    const { assignmentService } = getServices(supabase);

    const { title: titleOriginal, batchName } = await assignmentService.resolveAssignmentParams(assignmentId, user.name);

    const title = formData.get("title")?.toString() || "";
    const description = formData.get("description")?.toString() || "";
    const dueAt = formData.get("dueAt")?.toString() || "";
    const totalMarks = formData.get("totalMarks")?.toString();

    const payload = {
      title,
      description,
      due_date: dueAt ? dueAt.split("T")[0] : null,
      due_time: dueAt && dueAt.includes("T") ? dueAt.split("T")[1] : null,
      max_marks: totalMarks ? Number(totalMarks) : 0
    };

    await assignmentService.updateAssignmentInfo(titleOriginal, batchName, payload);

    return { success: true, message: "Assignment updated successfully." };
  } catch (error: any) {
    console.error("Assignment update error:", error);
    let message = error.message || "Failed to update assignment.";
    if (message.includes("violates check constraint") || message.includes("check constraint")) {
      message = "Unable to update assignment. Please try again.";
    }
    return { success: false, message };
  }
}

export async function deleteAssignment(
  assignmentId: string
): Promise<DeleteAssignmentResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    const { assignmentService } = getServices(supabase);

    const { title, batchName } = await assignmentService.resolveAssignmentParams(assignmentId, user.name);

    await assignmentService.deleteAssignment(title, batchName);

    return { success: true, message: "Assignment deleted successfully.", redirectTo: "/trainer/assignments" };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to delete assignment." };
  }
}

export async function gradeSubmissionAction(
  assignmentId: string,
  studentId: string,
  marks: number,
  feedback: string
): Promise<{ success: boolean; message: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    const { assignmentService } = getServices(supabase);

    const { title, batchName } = await assignmentService.resolveAssignmentParams(assignmentId, user.name);

    await assignmentService.gradeSubmission(title, batchName, studentId, marks, feedback);

    return { success: true, message: "Submission graded successfully." };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to grade submission." };
  }
}
