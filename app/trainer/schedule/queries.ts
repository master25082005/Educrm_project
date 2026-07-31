import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Queries all classes for schedule page.
 */
export function queryScheduleClasses(supabase: SupabaseClient) {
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
      created_at,
      updated_at,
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
    .order("starts_at", { ascending: true });
}

/**
 * Queries counts for schedule stats.
 */
export function queryScheduleStatsCounts(supabase: SupabaseClient, startOfMonth: string, endOfMonth: string, next7Days: string) {
  return Promise.all([
    // Total classes this month
    supabase
      .from("classes")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .gte("starts_at", startOfMonth)
      .lt("starts_at", endOfMonth),
    
    // Upcoming classes in next 7 days
    supabase
      .from("classes")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("status", "scheduled")
      .gte("starts_at", new Date().toISOString())
      .lt("starts_at", next7Days),
    
    // Completed classes this month
    supabase
      .from("classes")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("status", "completed")
      .gte("starts_at", startOfMonth)
      .lt("starts_at", endOfMonth),

    // Cancelled classes this month
    supabase
      .from("classes")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .eq("status", "cancelled")
      .gte("starts_at", startOfMonth)
      .lt("starts_at", endOfMonth)
  ]);
}
