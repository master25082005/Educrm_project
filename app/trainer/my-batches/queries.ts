import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Fetches batches assigned to the trainer.
 */
export function queryTrainerBatches(supabase: SupabaseClient) {
  return supabase
    .from("batches")
    .select(`
      id,
      name,
      code,
      mode,
      status,
      start_date,
      end_date,
      max_students,
      courses (
        id,
        name
      )
    `)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
}

/**
 * Fetches active courses for filters.
 */
export function queryCourses(supabase: SupabaseClient) {
  return supabase
    .from("courses")
    .select("id, name")
    .is("deleted_at", null)
    .order("name", { ascending: true });
}

/**
 * Fetches enrolled students count for a batch.
 */
export function queryBatchStudentsCount(supabase: SupabaseClient, batchId: string) {
  return supabase
    .from("batch_students")
    .select("id", { count: "exact", head: true })
    .eq("batch_id", batchId)
    .eq("is_active", true);
}

/**
 * Fetches class schedule and status details for a batch.
 */
export function queryBatchClasses(supabase: SupabaseClient, batchId: string) {
  return supabase
    .from("classes")
    .select("id, status, starts_at, ends_at")
    .eq("batch_id", batchId)
    .is("deleted_at", null)
    .order("starts_at", { ascending: true });
}

/**
 * Fetches attendance records for a batch.
 */
export function queryBatchAttendance(supabase: SupabaseClient, batchId: string) {
  return supabase
    .from("attendance")
    .select("status, class_id, classes!inner(batch_id)")
    .eq("classes.batch_id", batchId);
}

/**
 * Fetches students details in a batch for the detail modal view.
 */
export function queryStudentsForBatchDetail(supabase: SupabaseClient, batchId: string) {
  return supabase
    .from("batch_students")
    .select(`
      student_id,
      students (
        id,
        roll_number,
        student_profiles (
          users (
            full_name
          )
        ),
        attendance (
          status,
          class_id
        )
      )
    `)
    .eq("batch_id", batchId)
    .eq("is_active", true);
}
