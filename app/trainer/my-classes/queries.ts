import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Queries all classes visible to the logged-in trainer under RLS.
 */
export function queryMyClasses(supabase: SupabaseClient) {
  return supabase
    .from("classes")
    .select(`
      id,
      title,
      description,
      starts_at,
      ends_at,
      mode,
      status,
      meeting_url,
      batches (
        id,
        name,
        code,
        max_students,
        courses (
          name
        )
      )
    `)
    .is("deleted_at", null)
    .order("starts_at", { ascending: false });
}

/**
 * Queries batches assigned to the trainer for the selection dropdown in CRUD forms.
 */
export function queryTrainerBatchesForSelect(supabase: SupabaseClient) {
  return supabase
    .from("batches")
    .select(`
      id,
      name,
      code,
      max_students,
      courses (
        name
      )
    `)
    .is("deleted_at", null)
    .in("status", ["active", "upcoming", "planned"])
    .order("name", { ascending: true });
}

/**
 * Queries the count of enrolled students in a batch.
 */
export function queryEnrolledCount(supabase: SupabaseClient, batchId: string) {
  return supabase
    .from("batch_students")
    .select("id", { count: "exact", head: true })
    .eq("batch_id", batchId)
    .eq("is_active", true);
}
