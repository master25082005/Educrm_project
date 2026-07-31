import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Builds the query to select the trainer's user record and designation.
 */
export function buildTrainerAccountUserQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("users")
    .select(`
      full_name,
      phone,
      status,
      created_at,
      trainer_profiles (
        designation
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
      desktop_notifications,
      in_app_notifications,
      remember_me,
      login_alerts,
      auto_logout_minutes,
      profile_visibility,
      contact_permission
    `)
    .eq("user_id", userId)
    .maybeSingle();
}

/**
 * Builds the query to select the user's active/unrevoked sessions.
 */
export function buildUserSessionsQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("user_sessions")
    .select(`
      id,
      auth_session_id,
      device_type,
      device_name,
      browser,
      operating_system,
      ip_address,
      location,
      last_active_at
    `)
    .eq("user_id", userId)
    .eq("is_revoked", false)
    .order("last_active_at", { ascending: false });
}

/**
 * Updates settings record for the user inside user_settings table.
 */
export function updateUserSettingsQuery(
  supabase: SupabaseClient,
  userId: string,
  data: {
    auto_logout_minutes: number | null;
    remember_me: boolean;
    login_alerts: boolean;
    email_notifications: boolean;
    sms_notifications: boolean;
    in_app_notifications: boolean;
    profile_visibility: string;
    contact_permission: string;
  }
) {
  return supabase
    .from("user_settings")
    .update(data)
    .eq("user_id", userId);
}

/**
 * Revokes all active sessions for a user, preserving the current session.
 */
export function revokeOtherSessionsQuery(
  supabase: SupabaseClient,
  userId: string,
  currentAuthSessionId: string
) {
  return supabase
    .from("user_sessions")
    .update({ is_revoked: true })
    .eq("user_id", userId)
    .eq("is_revoked", false)
    .neq("auth_session_id", currentAuthSessionId);
}

/**
 * Checks if there is already a pending export request for the user.
 */
export function selectPendingExportRequestQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("account_export_requests")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "pending")
    .maybeSingle();
}

/**
 * Inserts a new export request.
 */
export function insertExportRequestQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("account_export_requests")
    .insert({
      user_id: userId,
      status: "pending",
      export_options: {},
    });
}

/**
 * Checks if there is already a pending deletion request for the user.
 */
export function selectPendingDeletionRequestQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("account_deletion_requests")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "pending")
    .maybeSingle();
}

/**
 * Inserts a new account deletion request.
 */
export function insertDeletionRequestQuery(
  supabase: SupabaseClient,
  userId: string,
  reason?: string
) {
  return supabase
    .from("account_deletion_requests")
    .insert({
      user_id: userId,
      status: "pending",
      reason: reason || null,
      scheduled_for: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    });
}
