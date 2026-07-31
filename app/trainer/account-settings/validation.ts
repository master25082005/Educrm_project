import type { UpdatePreferencesPayload } from "./types";

/**
 * Validates the preferences update payload before database operations.
 */
export function validatePreferencesInput(input: UpdatePreferencesPayload) {
  const errors: Record<string, string> = {};

  // Auto Logout check
  const validAutoLogouts = ["15 minutes", "30 minutes", "1 hour", "Never"];
  if (!validAutoLogouts.includes(input.autoLogout)) {
    errors.autoLogout = "Invalid auto logout duration selection.";
  }

  // Profile Visibility check
  const validVisibilities = ["Visible to Institute", "Public", "Private"];
  if (!validVisibilities.includes(input.profileVisibility)) {
    errors.profileVisibility = "Invalid profile visibility selection.";
  }

  // Contact Permission check
  const validContacts = ["Students & Staff", "Staff Only", "No One"];
  if (!validContacts.includes(input.whoCanContact)) {
    errors.whoCanContact = "Invalid contact permissions selection.";
  }

  // Boolean toggles check
  if (typeof input.rememberMe !== "boolean") {
    errors.rememberMe = "Remember Me must be a boolean flag.";
  }
  if (typeof input.loginAlerts !== "boolean") {
    errors.loginAlerts = "Login Alerts must be a boolean flag.";
  }
  if (typeof input.emailNotif !== "boolean") {
    errors.emailNotif = "Email Notifications must be a boolean flag.";
  }
  if (typeof input.smsNotif !== "boolean") {
    errors.smsNotif = "SMS Notifications must be a boolean flag.";
  }
  if (typeof input.inAppNotif !== "boolean") {
    errors.inAppNotif = "In-App Notifications must be a boolean flag.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the password update payload before Supabase auth calls.
 */
export function validatePasswordInput(input: { current: string; new: string; confirm: string }) {
  const errors: Record<string, string> = {};

  if (!input.current || input.current.trim().length === 0) {
    errors.current = "Current password is required.";
  }

  if (!input.new || input.new.trim().length === 0) {
    errors.new = "New password is required.";
  } else if (input.new.length < 6) {
    errors.new = "New password must be at least 6 characters.";
  }

  if (!input.confirm || input.confirm.trim().length === 0) {
    errors.confirm = "Confirm password is required.";
  } else if (input.new !== input.confirm) {
    errors.confirm = "New password and confirmation do not match.";
  }

  if (input.current && input.new && input.current === input.new) {
    errors.new = "New password must be different from current password.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the deletion request payload.
 */
export function validateDeletionRequest(input: { reason?: string; confirm: boolean }) {
  const errors: Record<string, string> = {};

  if (!input.confirm) {
    errors.confirm = "You must confirm that you understand account deletion is permanent.";
  }

  if (input.reason && input.reason.trim().length > 500) {
    errors.reason = "Reason cannot be longer than 500 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
