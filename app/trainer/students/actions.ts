'use server';

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { StudentService } from "@/lib/services/StudentService";
import { BatchService } from "@/lib/services/BatchService";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { UIBatch } from "@/lib/types/ui.types";
import { 
  Student, 
  CourseOption, 
  BatchOption, 
  StudentsPageData, 
  CreateStudentPayload, 
  UpdateStudentPayload,
  StudentDetails, 
  StudentExportOptions, 
  StudentExportResult, 
  BulkStudentAction, 
  BulkStudentActionRequest, 
  BulkStudentActionResult,
  BulkActionError
} from "./types";
import { StudentValidationError, validateStudentInput } from "./validation";
import { ValidationError } from "@/lib/data/types";
import { createAuthUser, updateAuthUserEmail } from "@/lib/supabase/admin/users";

export async function fetchStudentsPageData(): Promise<StudentsPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    
    const batchRepo = new BatchRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    
    const studentService = new StudentService(new StudentRepository(supabase));
    const batchService = new BatchService(batchRepo, studentRepo);
    
    // Fetch trainer's batches (instructor name matches trainer.name)
    const uiBatches = await batchService.getTrainerBatches(trainer.name);
    const batchTitles = uiBatches.map((b: UIBatch) => b.title);
    
    // Fetch students in trainer's batches
    let students: Student[] = [];
    if (batchTitles.length > 0) {
      // Find students whose batch matches one of the trainer's batches
      const allStudents = await studentService.getStudents();
      students = allStudents.filter(s => batchTitles.includes(s.batch)) as unknown as Student[];
    }
    
    // Fetch unique courses list derived dynamically from students
    const uniqueCourses = await studentService.getUniqueCourses();
    const courses: CourseOption[] = uniqueCourses.map(c => ({ id: c, name: c }));
    
    // Build batchToCourseMap dynamically from existing students
    const batchToCourseMap = new Map<string, string>();
    students.forEach(s => {
      if (s.batch && s.course) {
        batchToCourseMap.set(s.batch, s.course);
      }
    });
    
    const batches: BatchOption[] = uiBatches.map((b: UIBatch) => ({
      id: b.id,
      name: b.title,
      course_id: batchToCourseMap.get(b.title) || b.title // fallback to title as course_id for filters linking
    }));
    
    // Calculate real stats in-memory scoped to the trainer's students
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    let activeStudents = 0;
    let completedStudents = 0;
    let newThisMonth = 0;

    students.forEach(s => {
      const statusLower = (s.status || "").toLowerCase();
      if (statusLower === "active") activeStudents++;
      else if (statusLower === "completed") completedStudents++;

      if (s.date) {
        try {
          const parsedDate = new Date(s.date);
          if (!isNaN(parsedDate.getTime())) {
            if (parsedDate.getFullYear() === currentYear && parsedDate.getMonth() === currentMonth) {
              newThisMonth++;
            }
          }
        } catch {}
      }
    });

    const stats = {
      totalStudents: students.length,
      activeStudents,
      newThisMonth,
      totalEnrolled: activeStudents + completedStudents,
      placedCompleted: completedStudents
    };
    
    return {
      students,
      courses,
      batches,
      stats
    };
  } catch (error) {
    console.error("[students action] Exception fetching students page data:", error);
    return {
      students: [],
      courses: [],
      batches: [],
      stats: { totalStudents: 0, activeStudents: 0, newThisMonth: 0, totalEnrolled: 0, placedCompleted: 0 }
    };
  }
}

export async function createStudent(payload: CreateStudentPayload): Promise<{
  success: boolean;
  studentId?: string;
  error?: string;
  validationErrors?: StudentValidationError;
}> {
  try {
    const { isValid, errors } = validateStudentInput(payload);
    if (!isValid) {
      return { success: false, validationErrors: errors };
    }
    
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Create auth user delegating to auth users helper
    const { userId: authUserId, error: createAuthError } = await createAuthUser(payload.email.trim());
    if (createAuthError) {
      console.error("Error creating auth user:", createAuthError);
      if (createAuthError.message?.toLowerCase().includes("already exists")) {
        return { success: false, error: "This email address is already registered." };
      }
      return { success: false, error: "Failed to create student authentication account." };
    }
    
    if (!authUserId) {
      return { success: false, error: "Failed to create student authentication account." };
    }
    
    // Fetch batch details to resolve batch name
    const { data: batchData } = await supabase
      .from("batches")
      .select("title")
      .eq("id", payload.batchId)
      .maybeSingle();
      
    const batchName = batchData?.title || payload.batchId;
    
    // Register in the students table
    const uiStudent = await studentService.createStudent({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      course: payload.courseId,
      batch: batchName,
      username: payload.rollNumber,
      gender: payload.gender || undefined,
      dob: payload.dateOfBirth || undefined,
      admissionDate: payload.admissionDate || undefined,
      notes: payload.guardianName ? `Guardian: ${payload.guardianName}` : undefined
    });
    
    // Register enrollment in enrolled_courses (using service role to bypass policies if needed)
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    await serviceRoleSupabase
      .from("enrolled_courses")
      .insert({
        student_id: payload.rollNumber,
        course_id: payload.courseId,
        batch_id: payload.batchId,
        progress_percent: 0,
        modules_completed: 0,
        total_modules: 10
      });
      
    revalidatePath("/trainer/students");
    return { success: true, studentId: String(uiStudent.id) };
  } catch (error: any) {
    console.error("Error creating student:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function updateStudent(studentId: string, payload: UpdateStudentPayload): Promise<{
  success: boolean;
  studentId?: string;
  error?: string;
  validationErrors?: StudentValidationError;
}> {
  try {
    const { isValid, errors } = validateStudentInput(payload);
    if (!isValid) {
      return { success: false, validationErrors: errors };
    }
    
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Fetch student profile using username/roll to resolve email link
    const { data: studentData, error: loadError } = await supabase
      .from("students")
      .select("username, email")
      .eq("id", studentId)
      .maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student record not found." };
    }
    
    // Fetch batch details to resolve batch name
    const { data: batchData } = await supabase
      .from("batches")
      .select("title")
      .eq("id", payload.batchId)
      .maybeSingle();
    const batchName = batchData?.title || payload.batchId;
    
    // If email changed, we update auth email
    const { data: userProfile } = await supabase
      .from("users")
      .select("id")
      .eq("email", studentData.email || "")
      .maybeSingle();
      
    const emailChanged = payload.email.trim().toLowerCase() !== payload.originalEmail.trim().toLowerCase();
    if (emailChanged && userProfile) {
      const { error: authError } = await updateAuthUserEmail(userProfile.id, payload.email.trim());
      if (authError) {
        console.error("Error updating auth email:", authError);
        if (authError.message?.toLowerCase().includes("already exists")) {
          return { success: false, error: "This email address is already registered." };
        }
        return { success: false, error: "Failed to update student authentication email." };
      }
    }
    
    // Update student columns
    await studentService.updateStudent(studentData.username, {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      course: payload.courseId,
      batch: batchName,
      status: payload.status,
      gender: payload.gender || undefined,
      dob: payload.dateOfBirth || undefined,
      notes: payload.guardianName ? `Guardian: ${payload.guardianName}` : undefined,
      admissionDate: payload.admissionDate || undefined
    });
    
    // Upsert enrollment in enrolled_courses
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    const { data: existingEnroll } = await serviceRoleSupabase
      .from("enrolled_courses")
      .select("id")
      .eq("student_id", studentData.username)
      .maybeSingle();
      
    if (existingEnroll) {
      await serviceRoleSupabase
        .from("enrolled_courses")
        .update({
          course_id: payload.courseId,
          batch_id: payload.batchId
        })
        .eq("student_id", studentData.username);
    } else {
      await serviceRoleSupabase
        .from("enrolled_courses")
        .insert({
          student_id: studentData.username,
          course_id: payload.courseId,
          batch_id: payload.batchId,
          progress_percent: 0,
          modules_completed: 0,
          total_modules: 10
        });
    }
    
    revalidatePath("/trainer/students");
    return { success: true, studentId };
  } catch (error: any) {
    console.error("Error updating student:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function deleteStudent(studentId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Resolve student username/roll first
    const { data: studentData, error: loadError } = await supabase
      .from("students")
      .select("username")
      .eq("id", studentId)
      .maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student not found." };
    }
    
    await studentService.deleteStudent(studentData.username);
    
    // Clean up enrollment in enrolled_courses
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    await serviceRoleSupabase
      .from("enrolled_courses")
      .delete()
      .eq("student_id", studentData.username);
      
    revalidatePath("/trainer/students");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting student:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function getStudentDetails(studentId: string): Promise<{
  success: boolean;
  data?: StudentDetails;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Fetch student username/roll
    const { data: studentData, error: loadError } = await supabase
      .from("students")
      .select("username")
      .eq("id", studentId)
      .maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student not found." };
    }
    
    const uiDetails = await studentService.getStudentDetails(studentData.username);
    if (!uiDetails) {
      return { success: false, error: "Student details not found." };
    }
    
    return { success: true, data: uiDetails as unknown as StudentDetails };
  } catch (error: any) {
    console.error("Error fetching student details:", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

export async function importStudents(
  fileData: { name: string; content: string; type: string }
): Promise<{
  success: boolean;
  imported: number;
  failed: number;
  total: number;
  durationMs: number;
  importedIds: string[];
  errors: ValidationError[];
}> {
  const startTime = Date.now();
  try {
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Parse file content
    const decodedCsv = Buffer.from(fileData.content, "base64").toString("utf-8");
    const result = await studentService.importFromCSV(decodedCsv);
    
    revalidatePath("/trainer/students");
    return {
      success: true,
      imported: result.successCount,
      failed: result.errors.length,
      total: result.successCount + result.errors.length,
      durationMs: Date.now() - startTime,
      importedIds: [],
      errors: result.errors.map((e, index) => ({
        row: index + 1,
        field: "CSV Row",
        reason: e
      }))
    };
  } catch (error: any) {
    console.error("Error importing students:", error);
    return {
      success: false,
      imported: 0,
      failed: 0,
      total: 0,
      durationMs: Date.now() - startTime,
      importedIds: [],
      errors: [{ row: 0, field: "System", reason: error.message || "An unexpected error occurred." }]
    };
  }
}

export async function exportStudents(
  options: StudentExportOptions
): Promise<{
  success: boolean;
  data?: string;
  metadata?: StudentExportResult;
  error?: string;
}> {
  const startTime = Date.now();
  try {
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    const format = options.format || "csv";
    
    let filters: { course?: string; status?: string } | undefined = undefined;
    if (options.mode === "current") {
      filters = {
        course: options.selectedCourse && options.selectedCourse !== "All" ? options.selectedCourse : undefined,
        status: options.selectedStatus && options.selectedStatus !== "All" ? options.selectedStatus : undefined
      };
    }
    
    const exportResult = await studentService.exportToCSV(filters, format);
    
    const filename = `students-export-${new Date().toISOString().split("T")[0]}.${format}`;
    const durationMs = Date.now() - startTime;
    
    const metadata: StudentExportResult = {
      success: true,
      exportedRows: 0,
      totalRows: 0,
      format,
      filename,
      generatedAt: new Date().toISOString(),
      durationMs,
      filtersApplied: filters !== undefined,
      exportMode: options.mode
    };
    
    return {
      success: true,
      data: exportResult.content,
      metadata
    };
  } catch (error: any) {
    console.error("Error exporting students:", error);
    return { success: false, error: error.message || "An unexpected error occurred during export." };
  }
}

export async function performBulkStudentAction(
  request: BulkStudentActionRequest
): Promise<BulkStudentActionResult> {
  const startTime = Date.now();
  try {
    const supabase = await createSupabaseServerClient();
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Fetch usernames for the bulk action ids
    const { data: studentsData, error: loadError } = await supabase
      .from("students")
      .select("username")
      .in("id", request.studentIds);
      
    if (loadError || !studentsData) {
      throw new Error("Failed to load students for bulk action.");
    }
    
    const usernames = studentsData.map(s => s.username);
    let succeeded = request.studentIds.length;
    
    if (request.action === "delete") {
      await studentService.bulkDelete(usernames);
      
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      await serviceRoleSupabase
        .from("enrolled_courses")
        .delete()
        .in("student_id", usernames);
    } else {
      const status = request.action === "activate" ? "Active" : "Inactive";
      await studentService.bulkUpdateStatus(usernames, status);
    }
    
    revalidatePath("/trainer/students");
    return {
      success: true,
      action: request.action,
      totalSelected: request.studentIds.length,
      processed: request.studentIds.length,
      succeeded,
      failed: 0,
      durationMs: Date.now() - startTime,
      completedAt: new Date().toISOString(),
      errors: []
    };
  } catch (error: any) {
    console.error("Error performing bulk action:", error);
    return {
      success: false,
      action: request.action,
      totalSelected: request.studentIds.length,
      processed: 0,
      succeeded: 0,
      failed: request.studentIds.length,
      durationMs: Date.now() - startTime,
      completedAt: new Date().toISOString(),
      errors: request.studentIds.map(id => ({
        studentId: id,
        message: error.message || "Failed to perform bulk action."
      }))
    };
  }
}
