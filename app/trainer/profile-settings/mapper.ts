import type { ProfileSettingsData, UpdateProfilePayload } from "./types";

/**
 * Maps database rows (primarily from the users table) to a UI-friendly structure.
 */
export function mapTrainerProfileToUI(
  userRow: any,
  settingsRow: any,
  email: string,
  signedUrl: string | null
): ProfileSettingsData {
  // Format Joined Date (created_at on users)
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

  return {
    fullName: userRow?.name ?? "",
    email: email ?? userRow?.email ?? "",
    phone: userRow?.phone ?? "",
    dob: "", // Not present in users table
    gender: "", // Not present in users table
    language: "English",
    designation: userRow?.role ?? "Trainer",
    department: userRow?.department ?? null,
    qualification: "",
    experience: "—",
    specialization: "",
    employeeId: userRow?.id ?? "—",
    defaultDashboard: "My Classes",
    theme: "Light",
    timezone: "(GMT+05:30) Asia/Kolkata",
    emailNotif: true,
    smsNotif: false,
    desktopNotif: true,
    shortBio: "Experienced Technical Trainer specializing in Full Stack Architectures.",
    profilePic: signedUrl ?? null,
    joinedOn,
    status: userRow?.status ?? "Active",
    location: null,
  };
}

/**
 * Maps UI Payload to basic user fields for the public.users table.
 */
export function mapUIToDatabaseUser(payload: UpdateProfilePayload) {
  return {
    name: payload.fullName,
    phone: payload.phone || null,
  };
}

/**
 * Mock mapper for trainer profile fields (not persisted).
 */
export function mapUIToDatabaseProfile(payload: UpdateProfilePayload) {
  return {};
}

/**
 * Mock mapper for settings fields (not persisted).
 */
export function mapUIToDatabaseSettings(payload: UpdateProfilePayload) {
  return {};
}
