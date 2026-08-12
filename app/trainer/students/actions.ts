'use server';

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { StudentService } from "@/lib/services/StudentService";
import { BatchService } from "@/lib/services/BatchService";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { StudentMapper } from "@/lib/mappers/StudentMapper";
import { normalizeName } from "@/lib/utils/string";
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

function resolveCourseForBatch(
  b: { title?: string | null; code?: string | null },
  batchCourseMap: Map<string, string>
): string {
  if (b.title && batchCourseMap.has(b.title)) return batchCourseMap.get(b.title)!;
  if (b.code && batchCourseMap.has(b.code)) return batchCourseMap.get(b.code)!;
  const t = (b.title || "").toLowerCase();
  const c = (b.code || "").toLowerCase();
  if (t.includes("python") || c.includes("py")) return "Python Full Stack";
  if (t.includes("data science") || c.includes("ds")) return "Data Science";
  if (t.includes("java") || c.includes("fsd")) return "Java Full Stack";
  if (t.includes("react") || t.includes("frontend")) return "Frontend Development";
  return "General";
}

export async function fetchStudentsPageData(): Promise<StudentsPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    
    const studentRepo = new StudentRepository(supabase);
    const studentService = new StudentService(studentRepo);
    
    // Fetch all batches from the database
    const { data: allBatches, error: batchErr } = await supabase
      .from("batches")
      .select("*")
      .order("title", { ascending: true });
      
    if (batchErr) throw batchErr;
    const batchList = allBatches || [];
    
    // Fetch all students from the database
    const allStudents = await studentService.getStudents();
    
    // Build batch to course mapping from database records
    const batchCourseMap = new Map<string, string>();
    allStudents.forEach(s => {
      if (s.batch && s.course) {
        batchCourseMap.set(s.batch, s.course);
      }
    });

    // Build real course options and batch options linked together
    const uniqueCoursesSet = new Set<string>();
    const batches: BatchOption[] = batchList.map(b => {
      const courseName = resolveCourseForBatch(b, batchCourseMap);
      uniqueCoursesSet.add(courseName);
      return {
        id: b.id,
        name: b.title,
        code: b.code,
        course_id: courseName
      };
    });

    allStudents.forEach(s => {
      if (s.course) uniqueCoursesSet.add(s.course);
    });

    const courses: CourseOption[] = Array.from(uniqueCoursesSet)
      .sort()
      .map(c => ({ id: c, name: c }));

    // Filter students belonging to this trainer's batches
    const normalizedTrainer = normalizeName(trainer.name);
    const trainerBatches = batchList.filter(b => 
      normalizeName(b.instructor_name || "") === normalizedTrainer
    );

    const trainerBatchIdentifiers = new Set<string>();
    trainerBatches.forEach(b => {
      if (b.title) trainerBatchIdentifiers.add(b.title.toLowerCase());
      if (b.code) trainerBatchIdentifiers.add(b.code.toLowerCase());
      if (b.id) trainerBatchIdentifiers.add(b.id.toLowerCase());
    });

    let students: Student[] = [];
    if (trainerBatches.length > 0) {
      students = allStudents.filter(s => 
        s.batch && trainerBatchIdentifiers.has(s.batch.toLowerCase())
      ) as unknown as Student[];
    } else {
      students = allStudents as unknown as Student[];
    }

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

      const dateStr = s.date || s.enrollmentDate || s.admissionDate;
      if (dateStr) {
        try {
          const parsedDate = new Date(dateStr);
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
    await getTrainerOrThrow(supabase);
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Create auth user delegating to auth users helper (optional / best effort)
    try {
      const { error: createAuthError } = await createAuthUser(payload.email.trim());
      if (createAuthError && !createAuthError.message?.toLowerCase().includes("already exists")) {
        console.warn("Auth user creation notice:", createAuthError.message);
      }
    } catch (authErr) {
      console.warn("Auth user creation skipped:", authErr);
    }
    
    // Fetch batch details to resolve batch title and id and validate relationship
    let batchTitle = payload.batchId;
    let batchId = payload.batchId;

    const { data: batchData } = await supabase
      .from("batches")
      .select("id, title, code")
      .or(`id.eq.${payload.batchId},title.eq.${payload.batchId}`)
      .maybeSingle();
      
    if (batchData) {
      batchTitle = batchData.title;
      batchId = batchData.id;

      // Validate that the batch belongs to the specified course
      const expectedCourse = resolveCourseForBatch(batchData, new Map());
      if (
        payload.courseId &&
        expectedCourse !== "General" &&
        !payload.courseId.toLowerCase().includes(expectedCourse.toLowerCase()) &&
        !expectedCourse.toLowerCase().includes(payload.courseId.toLowerCase())
      ) {
        return {
          success: false,
          error: `Selected batch "${batchData.title}" does not belong to course "${payload.courseId}".`
        };
      }
    }

    // Format notes to include guardian details
    let notes = "";
    if (payload.guardianName && payload.guardianPhone) {
      notes = `Guardian: ${payload.guardianName.trim()} | Phone: ${payload.guardianPhone.trim()}`;
    } else if (payload.guardianName) {
      notes = `Guardian: ${payload.guardianName.trim()}`;
    } else if (payload.guardianPhone) {
      notes = `Phone: ${payload.guardianPhone.trim()}`;
    }
    
    // Register in the students table
    const uiStudent = await studentService.createStudent({
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      course: payload.courseId.trim(),
      batch: batchTitle,
      username: payload.rollNumber.trim(),
      gender: payload.gender || undefined,
      dob: payload.dateOfBirth || undefined,
      admissionDate: payload.admissionDate || undefined,
      notes: notes || undefined
    });
    
    // Register enrollment in enrolled_courses
    try {
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      await serviceRoleSupabase
        .from("enrolled_courses")
        .insert({
          student_id: payload.rollNumber.trim(),
          course_id: payload.courseId.trim(),
          batch_id: batchId,
          progress_percent: 0,
          modules_completed: 0,
          total_modules: 10
        });
    } catch (enrollErr) {
      console.warn("Enrollment record notice:", enrollErr);
    }
      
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
    await getTrainerOrThrow(supabase);
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Fetch student record by ID or username
    const numId = Number(studentId);
    let query = supabase.from("students").select("id, username, email");
    if (!isNaN(numId)) {
      query = query.eq("id", numId);
    } else {
      query = query.eq("username", studentId);
    }

    const { data: studentData, error: loadError } = await query.maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student record not found." };
    }
    
    // Fetch batch details to resolve batch title and id
    let batchTitle = payload.batchId;
    let batchId = payload.batchId;

    const { data: batchData } = await supabase
      .from("batches")
      .select("id, title, code")
      .or(`id.eq.${payload.batchId},title.eq.${payload.batchId}`)
      .maybeSingle();

    if (batchData) {
      batchTitle = batchData.title;
      batchId = batchData.id;

      // Validate that the batch belongs to the specified course
      const expectedCourse = resolveCourseForBatch(batchData, new Map());
      if (
        payload.courseId &&
        expectedCourse !== "General" &&
        !payload.courseId.toLowerCase().includes(expectedCourse.toLowerCase()) &&
        !expectedCourse.toLowerCase().includes(payload.courseId.toLowerCase())
      ) {
        return {
          success: false,
          error: `Selected batch "${batchData.title}" does not belong to course "${payload.courseId}".`
        };
      }
    }
    
    // If email changed, try updating auth email
    if (payload.originalEmail && payload.email) {
      const emailChanged = payload.email.trim().toLowerCase() !== payload.originalEmail.trim().toLowerCase();
      if (emailChanged) {
        try {
          const { data: userProfile } = await supabase
            .from("users")
            .select("id")
            .eq("email", studentData.email || payload.originalEmail)
            .maybeSingle();
            
          if (userProfile) {
            await updateAuthUserEmail(userProfile.id, payload.email.trim());
          }
        } catch (authErr) {
          console.warn("Auth email update notice:", authErr);
        }
      }
    }

    // Format notes with guardian info
    let notes = "";
    if (payload.guardianName && payload.guardianPhone) {
      notes = `Guardian: ${payload.guardianName.trim()} | Phone: ${payload.guardianPhone.trim()}`;
    } else if (payload.guardianName) {
      notes = `Guardian: ${payload.guardianName.trim()}`;
    } else if (payload.guardianPhone) {
      notes = `Phone: ${payload.guardianPhone.trim()}`;
    }
    
    function normalizeDBStatus(status?: string): "Active" | "Inactive" | "Suspended" {
      if (!status) return "Active";
      const s = status.trim().toLowerCase();
      if (s === "active") return "Active";
      if (s === "suspended") return "Suspended";
      return "Inactive";
    }

    // Update student columns
    await studentService.updateStudent(studentData.username, {
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      course: payload.courseId.trim(),
      batch: batchTitle,
      status: normalizeDBStatus(payload.status),
      gender: payload.gender || undefined,
      dob: payload.dateOfBirth || undefined,
      notes: notes || undefined,
      admissionDate: payload.admissionDate || undefined
    });
    
    // Upsert enrollment in enrolled_courses
    try {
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
            course_id: payload.courseId.trim(),
            batch_id: batchId
          })
          .eq("student_id", studentData.username);
      } else {
        await serviceRoleSupabase
          .from("enrolled_courses")
          .insert({
            student_id: studentData.username,
            course_id: payload.courseId.trim(),
            batch_id: batchId,
            progress_percent: 0,
            modules_completed: 0,
            total_modules: 10
          });
      }
    } catch (enrollErr) {
      console.warn("Enrollment update notice:", enrollErr);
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
    await getTrainerOrThrow(supabase);
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Resolve student username/roll first
    const numId = Number(studentId);
    let query = supabase.from("students").select("username");
    if (!isNaN(numId)) {
      query = query.eq("id", numId);
    } else {
      query = query.eq("username", studentId);
    }

    const { data: studentData, error: loadError } = await query.maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student not found." };
    }
    
    await studentService.deleteStudent(studentData.username);
    
    // Clean up enrollment in enrolled_courses
    try {
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      await serviceRoleSupabase
        .from("enrolled_courses")
        .delete()
        .eq("student_id", studentData.username);
    } catch {}
      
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
    await getTrainerOrThrow(supabase);
    
    // Fetch full student record from database
    const numId = Number(studentId);
    let query = supabase.from("students").select(`
      *,
      enrolled_courses (
        *,
        batches (*)
      )
    `);

    if (!isNaN(numId)) {
      query = query.eq("id", numId);
    } else {
      query = query.eq("username", studentId);
    }

    const { data: studentData, error: loadError } = await query.maybeSingle();
      
    if (loadError || !studentData) {
      return { success: false, error: "Student details not found." };
    }
    
    const uiDetails = StudentMapper.toUIStudentDetails(studentData);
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
    await getTrainerOrThrow(supabase);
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
    await getTrainerOrThrow(supabase);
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
    const rowCount = exportResult.content ? Math.max(0, exportResult.content.trim().split("\n").length - 1) : 0;
    
    const filename = `students-export-${new Date().toISOString().split("T")[0]}.${format}`;
    const durationMs = Date.now() - startTime;
    
    const metadata: StudentExportResult = {
      success: true,
      exportedRows: rowCount,
      totalRows: rowCount,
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
    return { success: false, error: error.message || "Failed to generate export file." };
  }
}

export async function performBulkStudentAction(
  request: BulkStudentActionRequest
): Promise<BulkStudentActionResult> {
  const { action, studentIds } = request;
  const startTime = Date.now();
  const errors: BulkActionError[] = [];
  let successfulCount = 0;
  
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    const studentService = new StudentService(new StudentRepository(supabase));
    
    // Resolve usernames from numerical IDs
    const { data: studentsData, error: loadError } = await supabase
      .from("students")
      .select("id, username")
      .in("id", studentIds.map(id => Number(id)).filter(id => !isNaN(id)));
      
    if (loadError || !studentsData) {
      return {
        success: false,
        action,
        totalSelected: studentIds.length,
        processed: studentIds.length,
        succeeded: 0,
        failed: studentIds.length,
        errors: [{ studentId: "system", message: "Failed to resolve student records." }],
        durationMs: Date.now() - startTime,
        completedAt: new Date().toISOString()
      };
    }
    
    const usernames = studentsData.map(s => s.username);
    
    if (action === "delete") {
      await studentService.bulkDelete(usernames);
      successfulCount = usernames.length;
    } else if (action === "activate") {
      await studentService.bulkUpdateStatus(usernames, "Active");
      successfulCount = usernames.length;
    } else if (action === "deactivate") {
      await studentService.bulkUpdateStatus(usernames, "Inactive");
      successfulCount = usernames.length;
    }
    
    revalidatePath("/trainer/students");
    return {
      success: true,
      action,
      totalSelected: studentIds.length,
      processed: studentIds.length,
      succeeded: successfulCount,
      failed: studentIds.length - successfulCount,
      errors,
      durationMs: Date.now() - startTime,
      completedAt: new Date().toISOString()
    };
  } catch (error: any) {
    console.error("Error executing bulk action:", error);
    return {
      success: false,
      action,
      totalSelected: studentIds.length,
      processed: studentIds.length,
      succeeded: 0,
      failed: studentIds.length,
      errors: [{ studentId: "system", message: error.message || "An unexpected error occurred." }],
      durationMs: Date.now() - startTime,
      completedAt: new Date().toISOString()
    };
  }
}
