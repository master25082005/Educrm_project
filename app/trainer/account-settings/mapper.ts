import {
  AUTO_LOGOUT_MAP_DB_TO_UI,
  AUTO_LOGOUT_MAP_UI_TO_DB,
  VISIBILITY_MAP_DB_TO_UI,
  VISIBILITY_MAP_UI_TO_DB,
  CONTACT_MAP_DB_TO_UI,
  CONTACT_MAP_UI_TO_DB,
} from "./constants";
import type { AccountSettingsData, ConnectedDevice, UpdatePreferencesPayload } from "./types";

/**
 * Maps PostgreSQL database records to the UI AccountSettingsData structure.
 */
export function mapAccountSettingsToUI(
  userRow: any,
  settingsRow: any,
  sessionsRows: any[],
  email: string
): AccountSettingsData {
  // Format Joined Date (created_at on users)
  let joinedOn = "Jan 15, 2024";
  if (userRow?.created_at) {
    try {
      const d = new Date(userRow.created_at);
      if (!isNaN(d.getTime())) {
        joinedOn = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
    } catch (e) {
      console.error("Error parsing user created_at date:", e);
    }
  }

  // Designation / Role Name
  const profile = Array.isArray(userRow?.trainer_profiles)
    ? userRow.trainer_profiles[0]
    : userRow?.trainer_profiles || {};
  const roleName = profile?.designation || "Trainer";

  // Auto Logout mapping
  const autoLogoutMin = settingsRow?.auto_logout_minutes;
  const autoLogout = AUTO_LOGOUT_MAP_DB_TO_UI[autoLogoutMin ?? "never"] || "30 minutes";

  // Visibility mapping
  const visibilityKey = String(settingsRow?.profile_visibility || "").toLowerCase();
  const profileVisibility = VISIBILITY_MAP_DB_TO_UI[visibilityKey] || "Visible to Institute";

  // Contact Permissions mapping
  const contactKey = String(settingsRow?.contact_permission || "").toLowerCase();
  const whoCanContact = CONTACT_MAP_DB_TO_UI[contactKey] || "Students & Staff";

  // Active Sessions mapping (with deferred isCurrent identification)
  const connectedDevices: ConnectedDevice[] = (sessionsRows || []).map((sess) => {
    let formattedActive = "Just now";
    if (sess.last_active_at) {
      try {
        const d = new Date(sess.last_active_at);
        if (!isNaN(d.getTime())) {
          formattedActive = d.toLocaleString();
        }
      } catch {}
    }

    return {
      id: sess.id,
      deviceName: sess.device_name || null,
      deviceType: sess.device_type || "unknown",
      browser: sess.browser || null,
      operatingSystem: sess.operating_system || null,
      ipAddress: sess.ip_address || null,
      location: sess.location || null,
      lastActiveAt: formattedActive,
      isCurrent: false, // Refinement 1: Deferred current session identification
    };
  });

  return {
    fullName: userRow?.full_name ?? "",
    roleName,
    email: email ?? "",
    phone: userRow?.phone ?? "",
    status: userRow?.status ?? "active",
    joinedOn,
    twoFactorEnabled: false, // Managed natively by Supabase Auth (Infrastructure blocker)
    autoLogout,
    rememberMe: settingsRow?.remember_me ?? true,
    loginAlerts: settingsRow?.login_alerts ?? true,
    emailNotif: settingsRow?.email_notifications ?? true,
    smsNotif: settingsRow?.sms_notifications ?? false,
    inAppNotif: settingsRow?.in_app_notifications ?? true,
    profileVisibility,
    whoCanContact,
    connectedDevices,
  };
}

/**
 * Maps the UI UpdatePreferencesPayload structure to the user_settings DB schema parameters.
 */
export function mapUIToDatabaseSettings(payload: UpdatePreferencesPayload) {
  const autoLogoutMinutes = AUTO_LOGOUT_MAP_UI_TO_DB[payload.autoLogout] !== undefined
    ? AUTO_LOGOUT_MAP_UI_TO_DB[payload.autoLogout]
    : 30; // fallback default

  const profileVisibility = VISIBILITY_MAP_UI_TO_DB[payload.profileVisibility] || 'institution';
  const contactPermission = CONTACT_MAP_UI_TO_DB[payload.whoCanContact] || 'everyone';

  return {
    auto_logout_minutes: autoLogoutMinutes,
    remember_me: Boolean(payload.rememberMe),
    login_alerts: Boolean(payload.loginAlerts),
    email_notifications: Boolean(payload.emailNotif),
    sms_notifications: Boolean(payload.smsNotif),
    in_app_notifications: Boolean(payload.inAppNotif),
    profile_visibility: profileVisibility,
    contact_permission: contactPermission,
  };
}
