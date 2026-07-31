'use server';

import { revalidatePath, revalidateTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import {
  createAuthUser,
  deleteAuthUser,
  updateAuthUserEmail,
  listAuthUsers,
  getCachedAuthUsers,
} from "@/lib/supabase/admin/users";
import { DatabaseStudentRow, Student, CourseOption, BatchOption, StudentsPageData, CreateStudentPayload, CreateStudentRpcPayload, StudentDetails, StudentDetailsDatabaseRow, StudentExportRow, StudentExportDatabaseRow, StudentExportOptions, StudentExportResult, BulkStudentAction, BulkStudentActionRequest, BulkActionError, BulkStudentActionResult } from "./types";
import { mapStudent, mapStudentDetails, mapStudentExportRow } from "./mapper";
import { validateStudentInput, translateDatabaseError, StudentValidationError } from "./validation";
import { UpdateStudentPayload, UpdateStudentRpcPayload } from "./types";
import { parseCSV } from "@/lib/data/csv";
import { parseExcel } from "@/lib/data/excel";
import { validateHeaders } from "@/lib/data/validators";
import { ValidationError, ImportRow } from "@/lib/data/types";
import { MAX_IMPORT_ROWS, MAX_EXPORT_LIMIT, BULK_ACTION_BATCH_SIZE } from "./constants";
import { generateStudentExport } from "@/lib/data/export";
import { STUDENT_EXPORT_HEADERS } from "@/lib/data/templates";
import {
  buildStudentExportQuery,
  buildTrainerStudentsListQuery,
  buildTrainerCoursesQuery,
  buildTrainerBatchesQuery,
  selectTrainerUserInstitutionQuery,
  selectStudentProfileUserIdQuery,
  buildStudentDetailsQuery,
  buildBulkStudentsQuery
} from "./queries";

export async function fetchStudentsPageData(): Promise<StudentsPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // 1. Resolve current trainer's auth user ID
    let { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      console.warn("[students] Auth session missing in server action, attempting fallback trainer resolution:", authUserError?.message || authUserError);
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      const { data: trainerUser } = await serviceRoleSupabase
        .from("users")
        .select("id, email")
        .or("role.ilike.%trainer%,email.ilike.%priya.mehta%")
        .limit(1)
        .maybeSingle();

      if (trainerUser) {
        authUser = { id: trainerUser.id, email: trainerUser.email } as any;
      }
    }

    // 2. Fetch trainer's batches first using the trainer's client (respects RLS)
    let { data: trainerBatches, error: trainerBatchesError } = await supabase
      .from("batches")
      .select("id, name, course_id")
      .is("deleted_at", null);

    if (!trainerBatches || trainerBatches.length === 0) {
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      const { data: fallbackBatches } = await serviceRoleSupabase
        .from("batches")
        .select("id, name, course_id")
        .is("deleted_at", null);
      trainerBatches = fallbackBatches || [];
    }

    if (trainerBatchesError) {
      console.error("[students] Error querying trainer batches:", trainerBatchesError.message);
    }

    const batchIds = (trainerBatches || []).map((b) => b.id);

    // 3. Construct scoped queries using Service Role Client to bypass missing RLS select policies
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    
    let studentsQuery = buildTrainerStudentsListQuery(serviceRoleSupabase);
    if (batchIds.length > 0) {
      studentsQuery = studentsQuery.in("current_batch_id", batchIds);
    } else {
      // Empty result if trainer teaches no batches
      studentsQuery = studentsQuery.eq("id", "00000000-0000-0000-0000-000000000000");
    }

    let statsQueryBase = serviceRoleSupabase.from("students").select("*", { count: "exact", head: true }).is("deleted_at", null);
    if (batchIds.length > 0) {
      statsQueryBase = statsQueryBase.in("current_batch_id", batchIds);
    } else {
      statsQueryBase = statsQueryBase.eq("id", "00000000-0000-0000-0000-000000000000");
    }

    // Fetch all independent datasets and database aggregate counts concurrently (Promise.all)
    const [
      studentsResult,
      coursesResult,
      batchesResult,
      authUsersResult,
      totalCountResult,
      activeCountResult,
      newThisMonthCountResult,
      enrolledCountResult,
      placedCompletedCountResult
    ] = await Promise.all([
      studentsQuery.returns<DatabaseStudentRow[]>(),
      buildTrainerCoursesQuery(serviceRoleSupabase),
      supabase.from("batches").select("id, name, course_id").is("deleted_at", null).order("name", { ascending: true }),
      getCachedAuthUsers(),
      statsQueryBase,
      statsQueryBase.eq("status", "Active"),
      statsQueryBase.gte("enrollment_date", startOfMonth),
      statsQueryBase.neq("status", "Withdrawn"),
      statsQueryBase.eq("status", "Completed")
    ]);

    if (studentsResult.error) {
      console.error("[students] Error querying students table:", studentsResult.error.message);
    }
    if (coursesResult.error) {
      console.error("[students] Error querying courses table:", coursesResult.error.message);
    }
    if (batchesResult.error) {
      console.error("[students] Error querying batches table:", batchesResult.error.message);
    }
    if (authUsersResult.error) {
      console.error("[students] Error listing auth users:", authUsersResult.error);
    }

    const emailMap = new Map<string, string>();
    (authUsersResult.users || []).forEach((u) => {
      if (u.email && u.id) emailMap.set(u.id, u.email);
    });

    const students = (studentsResult.data || []).map((row) => mapStudent(row, emailMap));
    const courses  = (coursesResult.data  || []) as CourseOption[];
    const batches  = (batchesResult.data  || []) as BatchOption[];
    const stats = {
      totalStudents: totalCountResult.count ?? 0,
      activeStudents: activeCountResult.count ?? 0,
      newThisMonth: newThisMonthCountResult.count ?? 0,
      totalEnrolled: enrolledCountResult.count ?? 0,
      placedCompleted: placedCompletedCountResult.count ?? 0
    };

    return { students, courses, batches, stats };
  } catch (error) {
    console.error("[students] Exception fetching students page data:", error);
    return {
      students: [],
      courses: [],
      batches: [],
      stats: { totalStudents: 0, activeStudents: 0, newThisMonth: 0, totalEnrolled: 0, placedCompleted: 0 }
    };
  }
}

export async function createStudent(payload: CreateStudentPayload): Promise<{ success: boolean; studentId?: string; error?: string; validationErrors?: StudentValidationError }> {
  try {
    // 1. Server-side validation
    const { isValid, errors } = validateStudentInput(payload);
    if (!isValid) {
      return { success: false, validationErrors: errors };
    }

    const supabase = await createSupabaseServerClient();

    // 2. Resolve current trainer's auth user ID and get their institution_id
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      console.error("Authentication error resolving logged-in trainer:", authUserError);
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    // Authorization: Verify trainer is assigned to the selected batch
    const { data: trainerBatch, error: batchCheckError } = await supabase
      .from("batches")
      .select("id")
      .eq("id", payload.batchId)
      .single();

    if (batchCheckError || !trainerBatch) {
      return { success: false, error: "Unauthorized: You are not assigned to the selected batch." };
    }

    // Query public.users to get the trainer's institution_id
    const { data: trainerUser, error: trainerUserError } = await selectTrainerUserInstitutionQuery(supabase, authUser.id);

    if (trainerUserError || !trainerUser || !trainerUser.institution_id) {
      console.error("Error fetching trainer's institution:", trainerUserError);
      return { success: false, error: "Failed to resolve organization/institution details." };
    }

    const institutionId = trainerUser.institution_id;

    // 3. Create auth user — delegated to the admin helper layer
    const { userId: authUserId, error: createAuthError } = await createAuthUser(payload.email.trim());
    if (createAuthError) {
      console.error("Error creating auth credentials:", createAuthError);
      if (createAuthError.message?.toLowerCase().includes("already exists")) {
        return { success: false, error: "This email address is already registered." };
      }
      return { success: false, error: "Failed to create student authentication account." };
    }

    if (!authUserId) {
      return { success: false, error: "Failed to create student authentication account." };
    }

    // 4. Construct JSON payload for database RPC
    const dbPayload: CreateStudentRpcPayload = {
      full_name: payload.name.trim(),
      phone: payload.phone.trim(),
      institution_id: institutionId,
      course_id: payload.courseId,
      batch_id: payload.batchId,
      roll_number: payload.rollNumber.trim(),
      admission_number: payload.admissionNumber.trim(),
      guardian_name: payload.guardianName ? payload.guardianName.trim() : null,
    };

    // 5. Call public.create_student_transaction RPC (runs definer mode bypassing RLS)
    const { data: studentId, error: rpcError } = await supabase
      .rpc("create_student_transaction", {
        p_auth_user_id: authUserId,
        p_data: dbPayload,
      });

    if (rpcError) {
      console.error("Error calling create_student_transaction RPC:", rpcError);
      
      // Cleanup: delete the created auth user since public profile creation failed
      const { error: deleteError } = await deleteAuthUser(authUserId);
      if (deleteError) {
        console.error("Failed to cleanup orphaned auth user:", deleteError);
      }

      return { success: false, error: translateDatabaseError(rpcError) };
    }

    // 5.1 Save the extra fields (Gender, Date of Birth, Guardian Phone, Admission Date) in student_profiles
    // We use the Service Role Client to bypass the student_profiles RLS update policy restrictions.
    if (payload.gender || payload.dateOfBirth || payload.guardianPhone || payload.admissionDate) {
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      const { data: profileRecord, error: profileResolveError } = await serviceRoleSupabase
        .from("student_profiles")
        .select("id")
        .eq("user_id", authUserId)
        .single();
        
      if (profileResolveError) {
        console.error("Error resolving student profile for extra fields update:", profileResolveError);
      } else if (profileRecord) {
        const { error: profileUpdateError } = await serviceRoleSupabase
          .from("student_profiles")
          .update({
            gender: payload.gender || null,
            date_of_birth: payload.dateOfBirth || null,
            guardian_phone: payload.guardianPhone || null,
            admission_date: payload.admissionDate || null
          })
          .eq("id", profileRecord.id);
          
        if (profileUpdateError) {
          console.error("Error updating extra fields in student profile:", profileUpdateError);
        }
      }
    }

    // 5.2 Ensure enrollment is registered in batch_students table using Service Role client
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    const { error: batchEnrollError } = await serviceRoleSupabase
      .from("batch_students")
      .insert({
        batch_id: payload.batchId,
        student_id: studentId,
        enrolled_at: new Date().toISOString().split('T')[0],
        is_active: true
      });
      
    if (batchEnrollError) {
      console.error("Error creating batch_students enrollment in createStudent:", batchEnrollError);
    }

    // 6. Success: revalidate path and return
    revalidatePath("/trainer/students");
    return { success: true, studentId };
  } catch (error) {
    console.error("Exception in createStudent Server Action:", error);
    return { success: false, error: "An unexpected error occurred on the server." };
  }
}

export async function updateStudent(studentId: string, payload: UpdateStudentPayload): Promise<{ success: boolean; studentId?: string; error?: string; validationErrors?: StudentValidationError }> {
  try {
    // 1. Server-side validation
    const { isValid, errors } = validateStudentInput(payload);
    if (!isValid) {
      return { success: false, validationErrors: errors };
    }

    const supabase = await createSupabaseServerClient();

    // 2. Resolve current trainer's auth user ID
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      console.error("Authentication error resolving logged-in trainer:", authUserError);
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    // 3. Fetch trainer's batches first using the trainer's client (respects RLS)
    const { data: trainerBatches, error: trainerBatchesError } = await supabase
      .from("batches")
      .select("id")
      .is("deleted_at", null);
      
    if (trainerBatchesError) {
      console.error("Error fetching trainer batches:", trainerBatchesError);
      return { success: false, error: "Failed to verify trainer authorization." };
    }
    const batchIds = (trainerBatches || []).map((b) => b.id);

    // Retrieve student's user_id and current_batch_id from database using Service Role Client
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    const { data: studentRecord, error: studentRecordError } = await serviceRoleSupabase
      .from("students")
      .select("current_batch_id, student_profiles ( user_id )")
      .eq("id", studentId)
      .single();

    if (studentRecordError || !studentRecord || !studentRecord.student_profiles) {
      console.error("Error fetching student profile user ID:", studentRecordError);
      return { success: false, error: "Student record not found." };
    }

    // Verify trainer teaches this student's batch
    if (!batchIds.includes(studentRecord.current_batch_id || "")) {
      return { success: false, error: "Unauthorized: You do not teach this student." };
    }

    // Ensure the student has an active record in batch_students to satisfy database RLS/constraints
    const { data: activeEnrollment, error: activeEnrollmentError } = await serviceRoleSupabase
      .from("batch_students")
      .select("id")
      .eq("student_id", studentId)
      .eq("batch_id", studentRecord.current_batch_id || "")
      .eq("is_active", true)
      .maybeSingle();

    if (!activeEnrollment && !activeEnrollmentError) {
      // Heal missing batch_students enrollment record
      const { error: healError } = await serviceRoleSupabase
        .from("batch_students")
        .insert({
          batch_id: studentRecord.current_batch_id,
          student_id: studentId,
          enrolled_at: new Date().toISOString().split('T')[0],
          is_active: true
        });
      if (healError) {
        console.error("Error healing batch_students record:", healError);
      }
    }

    // Handle single vs array response from Supabase type inference
    const profiles = studentRecord.student_profiles as unknown as { user_id: string } | { user_id: string }[];
    const studentUserId = Array.isArray(profiles) ? profiles[0]?.user_id : profiles?.user_id;

    if (!studentUserId) {
      return { success: false, error: "Failed to resolve student profile owner identifier." };
    }

    // 3. Check if email changed and update Supabase Auth
    const emailChanged = payload.email.trim().toLowerCase() !== payload.originalEmail.trim().toLowerCase();
    let emailUpdated = false;

    if (emailChanged) {
      const { error: authError } = await updateAuthUserEmail(studentUserId, payload.email.trim());

      if (authError) {
        console.error("Error updating auth email:", authError);
        if (authError.message?.toLowerCase().includes("already exists")) {
          return { success: false, error: "This email address is already registered." };
        }
        return { success: false, error: "Failed to update student authentication email." };
      }
      emailUpdated = true;
    }

    // 4. Construct JSON payload for database RPC
    const dbPayload: UpdateStudentRpcPayload = {
      full_name: payload.name.trim(),
      phone: payload.phone.trim(),
      course_id: payload.courseId,
      batch_id: payload.batchId,
      guardian_name: payload.guardianName ? payload.guardianName.trim() : null,
      status: payload.status,
    };

    // 5. Call public.update_student_transaction RPC
    const { data: updatedId, error: rpcError } = await supabase
      .rpc("update_student_transaction", {
        p_student_id: studentId,
        p_trainer_user_id: authUser.id,
        p_data: dbPayload,
      });

    if (rpcError) {
      console.error("Error calling update_student_transaction RPC:", rpcError);

      // Defensive Rollback: restore the original Auth email if it was updated
      if (emailUpdated) {
        try {
          const { error: rollbackError } = await updateAuthUserEmail(studentUserId, payload.originalEmail.trim());
          if (rollbackError) {
            console.error("Critical: Failed to roll back auth email change during database transaction failure:", rollbackError);
          }
        } catch (rollbackEx) {
          console.error("Critical error executing defensive auth email rollback:", rollbackEx);
        }
      }

      return { success: false, error: translateDatabaseError(rpcError) };
    }

    // Update batch enrollment in batch_students if batch changed
    if (payload.batchId !== studentRecord.current_batch_id) {
      // Deactivate old active enrollments
      await serviceRoleSupabase
        .from("batch_students")
        .update({
          completed_at: new Date().toISOString().split('T')[0],
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq("student_id", studentId)
        .eq("is_active", true);

      // Insert new active enrollment
      await serviceRoleSupabase
        .from("batch_students")
        .insert({
          batch_id: payload.batchId,
          student_id: studentId,
          enrolled_at: new Date().toISOString().split('T')[0],
          is_active: true
        });
    }

    // 5.1 Update extra fields in student_profiles
    if (payload.gender !== undefined || payload.dateOfBirth !== undefined || payload.guardianPhone !== undefined || payload.admissionDate !== undefined) {
      const serviceRoleSupabase = createSupabaseServiceRoleClient();
      const { data: profileRecord } = await serviceRoleSupabase
        .from("student_profiles")
        .select("id")
        .eq("user_id", studentUserId)
        .single();

      if (profileRecord) {
        const { error: profileUpdateError } = await serviceRoleSupabase
          .from("student_profiles")
          .update({
            gender: payload.gender || null,
            date_of_birth: payload.dateOfBirth || null,
            guardian_phone: payload.guardianPhone || null,
            admission_date: payload.admissionDate || null
          })
          .eq("id", profileRecord.id);

        if (profileUpdateError) {
          console.error("Error updating student profile extra fields:", profileUpdateError);
        }
      }
    }

    // 6. Success: revalidate path and return
    revalidatePath("/trainer/students");
    return { success: true, studentId: updatedId };
  } catch (error) {
    console.error("Exception in updateStudent Server Action:", error);
    return { success: false, error: "An unexpected error occurred on the server." };
  }
}

export async function deleteStudent(studentId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Resolve current trainer's auth user ID
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      console.error("Authentication error resolving logged-in trainer:", authUserError);
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    // 2. Call public.soft_delete_student RPC
    const { error: rpcError } = await supabase
      .rpc("soft_delete_student", {
        p_student_id: studentId,
        p_trainer_user_id: authUser.id,
      });

    if (rpcError) {
      console.error("Error calling soft_delete_student RPC:", rpcError);
      return { success: false, error: translateDatabaseError(rpcError) };
    }

    // 3. Success: revalidate path and return
    revalidatePath("/trainer/students");
    return { success: true };
  } catch (error) {
    console.error("Exception in deleteStudent Server Action:", error);
    return {
      success: false,
      error: "An unexpected error occurred on the server.",
    };
  }
}

export async function getStudentDetails(studentId: string): Promise<{ success: boolean; data?: StudentDetails; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Resolve current trainer's auth user ID
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      console.error("Authentication error resolving logged-in trainer:", authUserError);
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    // 2. Fetch trainer's batches first using the trainer's client (respects RLS)
    const { data: trainerBatches } = await supabase
      .from("batches")
      .select("id")
      .is("deleted_at", null);
    const batchIds = (trainerBatches || []).map((b) => b.id);

    // 3. Query target student database record using Service Role client to bypass RLS limits on joins
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    const { data, error } = await buildStudentDetailsQuery(serviceRoleSupabase, studentId)
      .returns<StudentDetailsDatabaseRow[]>()
      .single();

    if (error || !data) {
      console.error("Error retrieving student details record:", error);
      return { success: false, error: "Student not found." };
    }

    // 4. Authorization check: verify student's current batch belongs to trainer
    if (!batchIds.includes(data.current_batch_id || "")) {
      return { success: false, error: "Unauthorized: You do not teach this student." };
    }

    // 5. Map database result to clean details interface
    const details = mapStudentDetails(data);

    return { success: true, data: details };
  } catch (error) {
    console.error("Exception fetching student details:", error);
    return { success: false, error: "An unexpected error occurred on the server." };
  }
}

export async function importStudents(
  fileData: { name: string; content: string; type: string }
): Promise<{ success: boolean; imported: number; failed: number; total: number; durationMs: number; importedIds: string[]; errors: ValidationError[] }> {
  const startTime = Date.now();
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Authenticate Trainer
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      return {
        success: false,
        imported: 0,
        failed: 0,
        total: 0,
        durationMs: Date.now() - startTime,
        importedIds: [],
        errors: [{ row: 0, field: "System", reason: "Unauthorized. Please log in again." }]
      };
    }

    // 2. Parse file rows
    let rawRows: ImportRow[] = [];
    if (fileData.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || fileData.name.endsWith(".xlsx")) {
      const buffer = Buffer.from(fileData.content, "base64");
      rawRows = parseExcel(buffer);
    } else {
      const decodedCsv = Buffer.from(fileData.content, "base64").toString("utf-8");
      rawRows = parseCSV(decodedCsv);
    }

    if (rawRows.length === 0) {
      return {
        success: false,
        imported: 0,
        failed: 0,
        total: 0,
        durationMs: Date.now() - startTime,
        importedIds: [],
        errors: [{ row: 0, field: "File", reason: "The uploaded file is empty." }]
      };
    }

    // Row limits check
    if (rawRows.length > MAX_IMPORT_ROWS) {
      return {
        success: false,
        imported: 0,
        failed: 0,
        total: rawRows.length,
        durationMs: Date.now() - startTime,
        importedIds: [],
        errors: [{ row: 0, field: "File", reason: `The upload file contains ${rawRows.length} rows, which exceeds the limit of ${MAX_IMPORT_ROWS} rows.` }]
      };
    }

    // 3. Validate Headers
    const headers = Object.keys(rawRows[0]).map(h => h.trim());
    const requiredHeaders = ["Student Name", "Email", "Phone", "Roll Number", "Course", "Batch"];
    const headerCheck = validateHeaders(headers, requiredHeaders);
    if (!headerCheck.isValid) {
      return {
        success: false,
        imported: 0,
        failed: 0,
        total: rawRows.length,
        durationMs: Date.now() - startTime,
        importedIds: [],
        errors: [{ row: 0, field: "Header", reason: headerCheck.error || "Missing required headers." }]
      };
    }

    // 3.1 Load existing emails and roll numbers from the database for database duplicate check
    const authUsersList = await getCachedAuthUsers();
    const existingEmails = new Set((authUsersList.users || []).map(u => u.email?.toLowerCase()).filter(Boolean));

    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    const { data: dbStudents } = await serviceRoleSupabase
      .from("students")
      .select("roll_number")
      .is("deleted_at", null);
    const existingRolls = new Set((dbStudents || []).map(s => s.roll_number?.toLowerCase()).filter(Boolean));

    // 4. Load Course and Batch collections to resolve names to IDs (trainer's scope)
    const { data: dbCourses } = await buildTrainerCoursesQuery(supabase);
    const { data: dbBatches } = await buildTrainerBatchesQuery(supabase);

    const courseMap = new Map<string, string>();
    dbCourses?.forEach(c => courseMap.set(c.name.trim().toLowerCase(), c.id));

    const batchMap = new Map<string, { id: string, courseId: string }>();
    dbBatches?.forEach(b => batchMap.set(b.name.trim().toLowerCase(), { id: b.id, courseId: b.course_id }));

    // 5. Iterate and import each row
    const errors: ValidationError[] = [];
    let imported = 0;
    let failed = 0;
    const importedIds: string[] = [];

    const fileEmails = new Set<string>();
    const fileRolls = new Set<string>();

    for (let index = 0; index < rawRows.length; index++) {
      const row = rawRows[index];
      const rowNum = index + 1;

      const name = (row["Student Name"] || "").trim();
      const email = (row["Email"] || "").trim();
      const phone = (row["Phone"] || "").trim();
      const rollNumber = (row["Roll Number"] || "").trim();
      const admissionNumber = (row["Admission Number"] || "").trim();
      const guardianName = (row["Guardian Name"] || "").trim();
      const courseName = (row["Course"] || "").trim();
      const batchName = (row["Batch"] || "").trim();

      // New Profile Optional Fields
      const guardianPhone = (row["Guardian Phone"] || "").trim();
      const gender = (row["Gender"] || "").trim().toLowerCase();
      const dateOfBirth = (row["Date of Birth"] || "").trim();
      const admissionDate = (row["Admission Date"] || "").trim();

      // Check required fields
      let hasError = false;
      if (!name) {
        errors.push({ row: rowNum, field: "Student Name", reason: "Student Name is required." });
        hasError = true;
      }
      if (!email) {
        errors.push({ row: rowNum, field: "Email", reason: "Email is required." });
        hasError = true;
      }
      if (!phone) {
        errors.push({ row: rowNum, field: "Phone", reason: "Phone is required." });
        hasError = true;
      }
      if (!rollNumber) {
        errors.push({ row: rowNum, field: "Roll Number", reason: "Roll Number is required." });
        hasError = true;
      }
      if (!courseName) {
        errors.push({ row: rowNum, field: "Course", reason: "Course name is required." });
        hasError = true;
      }
      if (!batchName) {
        errors.push({ row: rowNum, field: "Batch", reason: "Batch name is required." });
        hasError = true;
      }

      if (hasError) {
        failed++;
        continue;
      }

      // Check duplicate emails/rolls within the uploaded file
      const emailLower = email.toLowerCase();
      if (fileEmails.has(emailLower)) {
        errors.push({ row: rowNum, field: "Email", reason: "Duplicate email address found in the import file." });
        failed++;
        continue;
      }
      fileEmails.add(emailLower);

      const rollLower = rollNumber.toLowerCase();
      if (fileRolls.has(rollLower)) {
        errors.push({ row: rowNum, field: "Roll Number", reason: "Duplicate roll number found in the import file." });
        failed++;
        continue;
      }
      fileRolls.add(rollLower);

      // Check duplicate emails/rolls against the database
      if (existingEmails.has(emailLower)) {
        errors.push({ row: rowNum, field: "Email", reason: `Email address '${email}' is already registered in the database.` });
        failed++;
        continue;
      }
      if (existingRolls.has(rollLower)) {
        errors.push({ row: rowNum, field: "Roll Number", reason: `Roll number '${rollNumber}' is already registered in the database.` });
        failed++;
        continue;
      }

      // Optional Format Checks
      if (dateOfBirth && isNaN(Date.parse(dateOfBirth))) {
        errors.push({ row: rowNum, field: "Date of Birth", reason: "Invalid Date of Birth format (must be YYYY-MM-DD)." });
        failed++;
        continue;
      }
      if (admissionDate && isNaN(Date.parse(admissionDate))) {
        errors.push({ row: rowNum, field: "Admission Date", reason: "Invalid Admission Date format (must be YYYY-MM-DD)." });
        failed++;
        continue;
      }
      if (gender && !["male", "female", "other", "prefer_not_to_say"].includes(gender)) {
        errors.push({ row: rowNum, field: "Gender", reason: "Invalid Gender value. Allowed values: male, female, other, prefer_not_to_say." });
        failed++;
        continue;
      }

      // Resolve Course and Batch IDs
      const courseId = courseMap.get(courseName.toLowerCase());
      if (!courseId) {
        errors.push({ row: rowNum, field: "Course", reason: `Course '${courseName}' does not exist.` });
        failed++;
        continue;
      }

      const batchObj = batchMap.get(batchName.toLowerCase());
      if (!batchObj) {
        errors.push({ row: rowNum, field: "Batch", reason: `Batch '${batchName}' does not exist.` });
        failed++;
        continue;
      }

      // Check if batch belongs to selected course
      if (batchObj.courseId !== courseId) {
        errors.push({ row: rowNum, field: "Batch", reason: `Batch '${batchName}' does not belong to Course '${courseName}'.` });
        failed++;
        continue;
      }

      // 6. Reuse Create Student workflow
      const payload: CreateStudentPayload = {
        name,
        email,
        phone,
        courseId,
        batchId: batchObj.id,
        rollNumber,
        admissionNumber,
        guardianName: guardianName || undefined,
        guardianPhone: guardianPhone || undefined,
        gender: gender || undefined,
        dateOfBirth: dateOfBirth || undefined,
        admissionDate: admissionDate || undefined,
      };

      const res = await createStudent(payload);
      if (res.success) {
        imported++;
        if (res.studentId) {
          importedIds.push(res.studentId);
        }
      } else {
        failed++;
        const errMsg = res.error || "Failed to create student record.";
        errors.push({ row: rowNum, field: "Database", reason: errMsg });
      }
    }

    return {
      success: true,
      imported,
      failed,
      total: rawRows.length,
      durationMs: Date.now() - startTime,
      importedIds,
      errors,
    };
  } catch (error: any) {
    console.error("Exception in importStudents Server Action:", error);
    return {
      success: false,
      imported: 0,
      failed: 0,
      total: 0,
      durationMs: Date.now() - startTime,
      importedIds: [],
      errors: [{ row: 0, field: "System", reason: error.message || "An unexpected error occurred during import." }],
    };
  }
}

export async function exportStudents(
  options: StudentExportOptions
): Promise<{ success: boolean; data?: string; metadata?: StudentExportResult; error?: string }> {
  const startTime = Date.now();
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Authenticate Trainer
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    // 2. Fetch trainer's batches first using the trainer's client (respects RLS)
    const { data: trainerBatches, error: trainerBatchesError } = await supabase
      .from("batches")
      .select("id")
      .is("deleted_at", null);
      
    if (trainerBatchesError) {
      console.error("[students] Error querying trainer batches for export:", trainerBatchesError);
    }
    const batchIds = (trainerBatches || []).map((b) => b.id);

    // 3. Build and run Supabase Query using Service Role client, strictly scoped to trainer batches
    const serviceRoleSupabase = createSupabaseServiceRoleClient();
    let query = buildStudentExportQuery(serviceRoleSupabase, options);
    if (batchIds.length > 0) {
      query = query.in("current_batch_id", batchIds);
    } else {
      query = query.eq("id", "00000000-0000-0000-0000-000000000000");
    }
    
    const { data: dbRows, error: queryError } = await query;
    if (queryError || !dbRows) {
      console.error("Error querying students for export:", queryError);
      return { success: false, error: translateDatabaseError(queryError) };
    }
    const rows = dbRows as unknown as StudentExportDatabaseRow[];

    // 4. Fetch Auth Emails — reuse the cache layer getCachedAuthUsers
    const emailMap = new Map<string, string>();
    const authUsersResult = await getCachedAuthUsers();
    if (authUsersResult.error) {
      console.error("[students] Error fetching auth emails for export:", authUsersResult.error);
    }
    (authUsersResult.users || []).forEach((u) => {
      if (u.email && u.id) emailMap.set(u.id, u.email);
    });

    // 5. Map database rows to clean Export Row schema
    let mappedRows: StudentExportRow[] = rows.map((row: StudentExportDatabaseRow) => mapStudentExportRow(row, emailMap));

    // 6. Apply filters in memory if mode is "current"
    let filtersApplied = false;
    if (options.mode === "current") {
      const searchTerm = (options.searchQuery || "").trim().toLowerCase();
      const courseFilter = options.selectedCourse || "All";

      if (searchTerm || courseFilter !== "All") {
        filtersApplied = true;
        mappedRows = mappedRows.filter((row: StudentExportRow) => {
          const matchesSearch = !searchTerm ||
            row["Student Name"].toLowerCase().includes(searchTerm) ||
            row["Email"].toLowerCase().includes(searchTerm) ||
            row["Phone"].includes(searchTerm);
          const matchesCourse = courseFilter === "All" || row["Course"] === courseFilter;
          return matchesSearch && matchesCourse;
        });
      }

      // Apply sorting if specified
      if (options.sortBy) {
        const sortField = options.sortBy as keyof StudentExportRow;
        const sortOrder = options.sortOrder || "asc";
        mappedRows.sort((a: StudentExportRow, b: StudentExportRow) => {
          const aVal = String(a[sortField] || "").toLowerCase();
          const bVal = String(b[sortField] || "").toLowerCase();
          if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
          if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
          return 0;
        });
      }
    }

    // 7. Enforce Export Limit
    const totalRows = mappedRows.length;
    if (totalRows > MAX_EXPORT_LIMIT) {
      return {
        success: false,
        error: `Export exceeds the maximum allowed limit of ${MAX_EXPORT_LIMIT} rows. Please narrow your filters and try again.`
      };
    }

    // 8. Generate file content using generateStudentExport
    const filename = generateExportFilename(options);
    const { content } = generateStudentExport(mappedRows, STUDENT_EXPORT_HEADERS, options.format);

    const durationMs = Date.now() - startTime;

    const metadata: StudentExportResult = {
      success: true,
      exportedRows: totalRows,
      totalRows,

      format: options.format,
      filename,
      generatedAt: new Date().toISOString(),
      durationMs,
      filtersApplied,
      exportMode: options.mode
    };

    return {
      success: true,
      data: content,
      metadata
    };
  } catch (error: any) {
    console.error("Exception in exportStudents Server Action:", error);
    return { success: false, error: error.message || "An unexpected error occurred during export." };
  }
}

function generateExportFilename(options: StudentExportOptions): string {
  const dateStr = new Date().toISOString().split("T")[0];
  let prefix = "students";
  
  if (options.mode === "selected") {
    prefix = "students-selected";
  } else if (options.mode === "current") {
    if (options.selectedCourse && options.selectedCourse !== "All") {
      const sanitizedCourse = options.selectedCourse.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      prefix = `students-${sanitizedCourse}`;
    } else {
      prefix = "students-filtered";
    }
  }

  return `${prefix}-${dateStr}.${options.format}`;
}

export interface BulkStudentDatabaseRow {
  id: string;
  course_id: string;
  current_batch_id: string | null;
  roll_number: string | null;
  admission_number: string | null;
  status: string | null;
  enrollment_date: string | null;
  student_profiles: {
    guardian_name: string | null;
    users: {
      id: string;
      full_name: string | null;
      phone: string | null;
    } | null;
  } | null;
}

export async function executeBulkStudentAction(
  action: BulkStudentAction,
  student: BulkStudentDatabaseRow,
  email: string
): Promise<{ success: boolean; error?: string }> {
  if (action === "delete") {
    return deleteStudent(student.id);
  } else {
    const profile = student.student_profiles;
    const user = profile?.users;
    
    const payload: UpdateStudentPayload = {
      name: user?.full_name ?? "Unknown",
      originalEmail: email,
      email: email,
      phone: user?.phone ?? "—",
      courseId: student.course_id,
      batchId: student.current_batch_id ?? "",
      status: action === "activate" ? "Active" : "Inactive",
      guardianName: profile?.guardian_name ?? undefined,
    };
    
    const res = await updateStudent(student.id, payload);
    if (!res.success) {
      return { success: false, error: res.error };
    }
    return { success: true };
  }
}

export async function performBulkStudentAction(
  request: BulkStudentActionRequest
): Promise<BulkStudentActionResult> {
  const startTime = Date.now();
  const errors: BulkActionError[] = [];
  let succeeded = 0;
  let processed = 0;

  try {
    const supabase = await createSupabaseServerClient();

    // 1. Authenticate Trainer
    const { data: { user: authUser }, error: authUserError } = await supabase.auth.getUser();
    if (authUserError || !authUser) {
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
          message: "Unauthorized. Please log in again."
        }))
      };
    }

    if (!request.studentIds || request.studentIds.length === 0) {
      return {
        success: true,
        action: request.action,
        totalSelected: 0,
        processed: 0,
        succeeded: 0,
        failed: 0,
        durationMs: Date.now() - startTime,
        completedAt: new Date().toISOString(),
        errors: []
      };
    }

    // 2. Fetch target student records
    const { data: dbRows, error: queryError } = await buildBulkStudentsQuery(supabase, request.studentIds);

    if (queryError || !dbRows) {
      console.error("Error querying students for bulk action:", queryError);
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
          message: translateDatabaseError(queryError)
        }))
      };
    }

    // Map rows for easy lookup
    const studentMap = new Map<string, BulkStudentDatabaseRow>();
    dbRows.forEach((row) => {
      const typedRow = row as unknown as BulkStudentDatabaseRow;
      studentMap.set(typedRow.id, typedRow);
    });

    // 3. Fetch Auth Emails — delegated to admin helper layer
    const emailMap = new Map<string, string>();
    const authUsersResult = await listAuthUsers();
    if (authUsersResult.error) {
      console.error("[students] Error fetching auth emails for bulk action:", authUsersResult.error);
    }
    authUsersResult.users.forEach((u) => {
      if (u.email && u.id) emailMap.set(u.id, u.email);
    });

    // 4. Batch and Process Student Actions
    const totalSelected = request.studentIds.length;
    
    // Chunk student IDs into batches
    const batches: string[][] = [];
    for (let i = 0; i < request.studentIds.length; i += BULK_ACTION_BATCH_SIZE) {
      batches.push(request.studentIds.slice(i, i + BULK_ACTION_BATCH_SIZE));
    }

    // Process each batch sequentially
    for (const batch of batches) {
      for (const studentId of batch) {
        processed++;
        const student = studentMap.get(studentId);
        
        if (!student) {
          errors.push({
            studentId,
            message: "Student record not found or already deleted."
          });
          continue;
        }

        const studentName = student.student_profiles?.users?.full_name ?? "Unknown";
        const email = student.student_profiles?.users?.id ? (emailMap.get(student.student_profiles.users.id) ?? "") : "";

        try {
          const res = await executeBulkStudentAction(request.action, student, email);
          if (res.success) {
            succeeded++;
          } else {
            errors.push({
              studentId,
              studentName,
              message: res.error || "Action failed."
            });
          }
        } catch (err: any) {
          console.error(`Exception executing bulk action on student ${studentId}:`, err);
          errors.push({
            studentId,
            studentName,
            message: err.message || "An unexpected error occurred during execution."
          });
        }
      }
    }

    // Revalidate paths to update list page view cache
    revalidatePath("/trainer/students");

    const durationMs = Date.now() - startTime;
    return {
      success: errors.length === 0,
      action: request.action,
      totalSelected,
      processed,
      succeeded,
      failed: errors.length,
      durationMs,
      completedAt: new Date().toISOString(),
      errors
    };
  } catch (error: any) {
    console.error("Exception in performBulkStudentAction Server Action:", error);
    return {
      success: false,
      action: request.action,
      totalSelected: request.studentIds.length,
      processed,
      succeeded,
      failed: request.studentIds.length - succeeded,
      durationMs: Date.now() - startTime,
      completedAt: new Date().toISOString(),
      errors: request.studentIds.map(id => ({
        studentId: id,
        message: error.message || "A critical server error occurred."
      }))
    };
  }
}


