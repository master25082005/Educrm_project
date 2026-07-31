import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Queries current trainer user profile by email or user ID.
 */
export async function queryTrainerUser(supabase: SupabaseClient, userIdOrEmail?: string) {
  if (!userIdOrEmail) return { data: null, error: null };

  const isEmail = userIdOrEmail.includes("@");
  let query = supabase.from("users").select("*");

  if (isEmail) {
    query = query.eq("email", userIdOrEmail.toLowerCase().trim());
  } else {
    query = query.eq("id", userIdOrEmail);
  }

  return query.maybeSingle();
}

/**
 * Queries active & total batches from public.batches.
 */
export async function queryBatches(supabase: SupabaseClient) {
  return supabase
    .from("batches")
    .select("*")
    .order("created_at", { ascending: false });
}

/**
 * Queries active & total students from public.students.
 */
export async function queryStudents(supabase: SupabaseClient) {
  return supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });
}

/**
 * Queries attendance records from public.attendance_records.
 */
export async function queryAttendanceRecords(supabase: SupabaseClient) {
  return supabase
    .from("attendance_records")
    .select("*")
    .order("created_at", { ascending: false });
}

/**
 * Queries assignments from public.assignments.
 */
export async function queryAssignments(supabase: SupabaseClient) {
  return supabase
    .from("assignments")
    .select("*")
    .order("created_at", { ascending: false });
}

/**
 * Queries announcements from public.announcements.
 */
export async function queryAnnouncements(supabase: SupabaseClient, limit = 10) {
  return supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
}

/**
 * Queries student feedback from public.feedback.
 */
export async function queryFeedback(supabase: SupabaseClient, limit = 10) {
  return supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
}

/**
 * Queries study materials count from public.study_materials.
 */
export async function queryStudyMaterials(supabase: SupabaseClient) {
  return supabase
    .from("study_materials")
    .select("*")
    .order("created_at", { ascending: false });
}
