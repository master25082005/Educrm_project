import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Builds the query to select the trainer's user record.
 */
export function buildTrainerProfileQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("users")
    .select(`
      id,
      name,
      phone,
      avatar,
      created_at,
      status,
      department,
      role
    `)
    .eq("id", userId)
    .maybeSingle();
}

/**
 * Builds a mock query to select user settings (since the table doesn't exist in ERP, we return null).
 */
export function buildUserSettingsQuery(supabase: SupabaseClient, userId: string) {
  // Return a mock result to align with parallel execution flow
  return Promise.resolve({ data: null, error: null });
}

/**
 * Updates the user's basic profile details in the users table.
 */
export function updateTrainerUserQuery(
  supabase: SupabaseClient,
  userId: string,
  data: { name: string; phone: string | null }
) {
  return supabase
    .from("users")
    .update(data)
    .eq("id", userId);
}

/**
 * Mock update for trainer profile.
 */
export function updateTrainerProfileQuery(
  supabase: SupabaseClient,
  userId: string,
  data: any
) {
  return Promise.resolve({ data: null, error: null });
}

/**
 * Mock update for user settings.
 */
export function updateUserSettingsQuery(
  supabase: SupabaseClient,
  userId: string,
  data: any
) {
  return Promise.resolve({ data: null, error: null });
}

/**
 * Updates the profile photo storage path reference (avatar column) in the users table.
 */
export function updateProfilePhotoPathQuery(
  supabase: SupabaseClient,
  userId: string,
  photoPath: string | null
) {
  return supabase
    .from("users")
    .update({ avatar: photoPath })
    .eq("id", userId);
}

/**
 * Selects only the user's profile photo storage path.
 */
export function selectProfilePhotoPathQuery(
  supabase: SupabaseClient,
  userId: string
) {
  return supabase
    .from("users")
    .select("avatar")
    .eq("id", userId)
    .maybeSingle();
}
