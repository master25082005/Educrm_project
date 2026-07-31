import {
  GENDER_MAP_DB_TO_UI,
  GENDER_MAP_UI_TO_DB,
  LANGUAGE_MAP_DB_TO_UI,
  LANGUAGE_MAP_UI_TO_DB,
  THEME_MAP_DB_TO_UI,
  THEME_MAP_UI_TO_DB,
} from "./constants";
import type { ProfileSettingsData, UpdateProfilePayload } from "./types";

/**
 * Maps database rows to UI-friendly structure.
 */
export function mapTrainerProfileToUI(
  userRow: any,
  settingsRow: any,
  email: string,
  signedUrl: string | null
): ProfileSettingsData {
  // Safe extraction of trainer profile fields
  const profile = Array.isArray(userRow?.trainer_profiles)
    ? userRow.trainer_profiles[0]
    : userRow?.trainer_profiles || {};

  // Format Joined Date (created_at on users or trainer_profiles)
  let joinedOn = "Jan 15, 2024"; // UI Fallback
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

  // Format DOB
  let dob = "";
  if (profile?.date_of_birth) {
    try {
      const d = new Date(profile.date_of_birth);
      if (!isNaN(d.getTime())) {
        dob = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
    } catch (e) {
      console.error("Error parsing DOB:", e);
    }
  }

  // Schema Mismatch: Experience is calculated from career_start_date
  let experience = "";
  if (profile?.career_start_date) {
    try {
      const startDate = new Date(profile.career_start_date);
      if (!isNaN(startDate.getTime())) {
        const diffYears = new Date().getFullYear() - startDate.getFullYear();
        experience = `${diffYears}+ Years`;
      }
    } catch (e) {
      console.error("Error parsing experience career_start_date:", e);
    }
  }

  // Map values securely
  const genderKey = String(profile?.gender || "").toLowerCase();
  const gender = GENDER_MAP_DB_TO_UI[genderKey] || "";

  const langKey = String(settingsRow?.language || "").toLowerCase();
  const language = LANGUAGE_MAP_DB_TO_UI[langKey] || "English";

  const themeKey = String(settingsRow?.theme || "").toLowerCase();
  const theme = THEME_MAP_DB_TO_UI[themeKey] || "Light";

  // Mapped department (UUID FK in DB vs free text in UI is a mismatch)
  let department = null;
  const deptData = userRow?.departments;
  if (deptData) {
    department = Array.isArray(deptData) ? deptData[0]?.name : deptData?.name;
  }

  return {
    fullName: userRow?.full_name ?? "",
    email: email ?? "",
    phone: userRow?.phone ?? "",
    dob,
    gender,
    language,
    designation: profile?.designation ?? "",
    department: department ?? null, // UI/Schema mismatch
    qualification: profile?.qualification ?? "",
    experience, // UI/Schema mismatch (career_start_date date conversion)
    specialization: profile?.specialization ?? "",
    employeeId: profile?.employee_id ?? "",
    defaultDashboard: settingsRow?.dashboard_preference ?? "My Classes",
    theme,
    timezone: settingsRow?.timezone ?? "(GMT+05:30) Asia/Kolkata",
    emailNotif: settingsRow?.email_notifications ?? true,
    smsNotif: settingsRow?.sms_notifications ?? false,
    desktopNotif: settingsRow?.desktop_notifications ?? true,
    shortBio: profile?.bio ?? "",
    profilePic: signedUrl ?? null,
    joinedOn,
    status: userRow?.status ?? "active",
    location: null, // Schema Limitation: Location column does not exist
  };
}

/**
 * Maps UI Payload to basic user fields for public.users table.
 */
export function mapUIToDatabaseUser(payload: UpdateProfilePayload) {
  return {
    full_name: payload.fullName,
    phone: payload.phone || null,
  };
}

/**
 * Maps UI Payload to trainer profile fields for public.trainer_profiles table.
 */
export function mapUIToDatabaseProfile(payload: UpdateProfilePayload) {
  const gender = GENDER_MAP_UI_TO_DB[payload.gender] || null;

  // Format DOB string back to DB ISO Date (YYYY-MM-DD)
  let date_of_birth: string | null = null;
  if (payload.dob && payload.dob.trim().length > 0) {
    try {
      const d = new Date(payload.dob);
      if (!isNaN(d.getTime())) {
        date_of_birth = d.toISOString().split("T")[0];
      }
    } catch (e) {
      console.error("Error mapping DOB to database format:", e);
    }
  }

  return {
    designation: payload.designation || null,
    qualification: payload.qualification || null,
    specialization: payload.specialization || null,
    employee_id: payload.employeeId,
    gender,
    date_of_birth,
    bio: payload.shortBio || null,
  };
}

/**
 * Maps UI Payload to settings fields for public.user_settings table.
 */
export function mapUIToDatabaseSettings(payload: UpdateProfilePayload) {
  const theme = THEME_MAP_UI_TO_DB[payload.theme] || "system";
  const language = LANGUAGE_MAP_UI_TO_DB[payload.language] || "en";

  return {
    theme,
    timezone: payload.timezone,
    language,
    dashboard_preference: payload.defaultDashboard,
    email_notifications: payload.emailNotif,
    sms_notifications: payload.smsNotif,
    desktop_notifications: payload.desktopNotif,
  };
}
