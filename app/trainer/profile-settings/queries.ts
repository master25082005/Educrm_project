import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Builds the query to select the trainer's user record, profile record, and department details.
 */
export function buildTrainerProfileQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("users")
    .select(`
      id,
      full_name,
      phone,
      profile_photo_path,
      created_at,
      status,
      departments (
        name
      ),
      trainer_profiles (
        employee_id,
        designation,
        qualification,
        specialization,
        career_start_date,
        gender,
        date_of_birth,
        bio
      )
    `)
    .eq("id", userId)
    .maybeSingle();
}

/**
 * Builds the query to select the user settings/preferences.
 */
export function buildUserSettingsQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("user_settings")
    .select(`
      theme,
      timezone,
      language,
      dashboard_preference,
      email_notifications,
      sms_notifications,
      desktop_notifications
    `)
    .eq("user_id", userId)
    .maybeSingle();
}

/**
 * Updates the user's basic profile details in users table.
 */
export function updateTrainerUserQuery(
  supabase: SupabaseClient,
  userId: string,
  data: { full_name: string; phone: string | null }
) {
  return supabase
    .from("users")
    .update(data)
    .eq("id", userId);
}

/**
 * Updates the trainer-specific profile details.
 */
export function updateTrainerProfileQuery(
  supabase: SupabaseClient,
  userId: string,
  data: {
    designation: string | null;
    qualification: string | null;
    specialization: string | null;
    employee_id: string;
    gender: any;
    date_of_birth: string | null;
    bio: string | null;
  }
) {
  return supabase
    .from("trainer_profiles")
    .update(data)
    .eq("user_id", userId);
}

/**
 * Updates the trainer's user settings/preferences.
 */
export function updateUserSettingsQuery(
  supabase: SupabaseClient,
  userId: string,
  data: {
    theme: any;
    timezone: string;
    language: string;
    dashboard_preference: string;
    email_notifications: boolean;
    sms_notifications: boolean;
    desktop_notifications: boolean;
  }
) {
  return supabase
    .from("user_settings")
    .update(data)
    .eq("user_id", userId);
}

/**
 * Updates the profile photo storage path reference in the users table.
 */
export function updateProfilePhotoPathQuery(
  supabase: SupabaseClient,
  userId: string,
  photoPath: string | null
) {
  return supabase
    .from("users")
    .update({ profile_photo_path: photoPath })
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
    .select("profile_photo_path")
    .eq("id", userId)
    .maybeSingle();
}
