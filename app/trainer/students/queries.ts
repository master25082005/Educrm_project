/**
 * @deprecated This file is deprecated. Please use StudentRepository or StudentService instead.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { StudentExportOptions } from "./types";

/**
 * @deprecated Use StudentService.exportToCSV instead.
 * Builds the database query to fetch students for export.
 */
export function buildStudentExportQuery(supabase: SupabaseClient, options: StudentExportOptions) {
  let query = supabase
    .from("students")
    .select(`
      roll_number,
      admission_number,
      status,
      enrollment_date,
      courses (
        name
      ),
      batches (
        name
      ),
      student_profiles (
        guardian_name,
        guardian_phone,
        admission_date,
        gender,
        date_of_birth,
        users (
          id,
          full_name,
          phone,
          institutions (
            name
          )
        )
      )
    `)
    .is("deleted_at", null);

  if (options.mode === "selected" && options.selectedIds && options.selectedIds.length > 0) {
    query = query.in("id", options.selectedIds);
  }

  return query;
}

/**
 * Builds the query to fetch the master student records list.
 */
export function buildTrainerStudentsListQuery(supabase: SupabaseClient) {
  return supabase
    .from("students")
    .select(`
      id,
      course_id,
      current_batch_id,
      roll_number,
      status,
      enrollment_date,
      courses (
        name
      ),
      batches (
        name
      ),
      student_profiles (
        guardian_phone,
        admission_date,
        gender,
        date_of_birth,
        users (
          id,
          full_name,
          phone,
          profile_photo_path,
          institutions (
            name
          )
        )
      )
    `)
    .is("deleted_at", null);
}

/**
 * Builds the query to retrieve the active list of courses.
 */
export function buildTrainerCoursesQuery(supabase: SupabaseClient) {
  return supabase
    .from("courses")
    .select("id, name")
    .is("deleted_at", null)
    .order("name", { ascending: true });
}

/**
 * Builds the query to retrieve the active list of batches.
 */
export function buildTrainerBatchesQuery(supabase: SupabaseClient) {
  return supabase
    .from("batches")
    .select("id, name, course_id")
    .is("deleted_at", null)
    .order("name", { ascending: true });
}

/**
 * Selects the institution_id of a trainer from their user profile.
 */
export function selectTrainerUserInstitutionQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("users")
    .select("institution_id")
    .eq("id", userId)
    .single();
}

/**
 * Selects the profile user_id linked to a student record.
 */
export function selectStudentProfileUserIdQuery(supabase: SupabaseClient, studentId: string) {
  return supabase
    .from("students")
    .select("student_profiles ( user_id )")
    .eq("id", studentId)
    .single();
}

/**
 * Builds the detailed database query for a single student.
 */
export function buildStudentDetailsQuery(supabase: SupabaseClient, studentId: string) {
  return supabase
    .from("students")
    .select(`
      id,
      roll_number,
      admission_number,
      status,
      enrollment_date,
      created_at,
      updated_at,
      course_id,
      current_batch_id,
      courses (
        id,
        name
      ),
      batches (
        id,
        name
      ),
      student_profiles (
        id,
        guardian_name,
        guardian_phone,
        admission_date,
        gender,
        date_of_birth,
        created_at,
        updated_at,
        users (
          id,
          full_name,
          phone,
          profile_photo_path,
          institutions (
            id,
            name
          )
        )
      )
    `)
    .eq("id", studentId)
    .is("deleted_at", null);
}

/**
 * Builds a database query to select detailed profiles of bulk student records.
 */
export function buildBulkStudentsQuery(supabase: SupabaseClient, studentIds: string[]) {
  return supabase
    .from("students")
    .select(`
      id,
      course_id,
      current_batch_id,
      roll_number,
      admission_number,
      status,
      enrollment_date,
      student_profiles (
        guardian_name,
        users (
          id,
          full_name,
          phone
        )
      )
    `)
    .in("id", studentIds)
    .is("deleted_at", null);
}
