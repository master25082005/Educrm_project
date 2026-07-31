export interface ConnectedDevice {
  id: string;
  deviceName: string | null;
  deviceType: string;
  browser: string | null;
  operatingSystem: string | null;
  ipAddress: string | null;
  location: string | null;
  lastActiveAt: string;
  isCurrent: boolean;
}

export interface AccountSettingsData {
  // Overview
  fullName: string;
  roleName: string;
  email: string;
  phone: string;
  status: string;
  joinedOn: string;

  // Preferences
  twoFactorEnabled: boolean; // Infrastructure Blocker: managed by Supabase Auth MFA
  autoLogout: string;
  rememberMe: boolean;
  loginAlerts: boolean;
  emailNotif: boolean;
  smsNotif: boolean;
  inAppNotif: boolean;
  profileVisibility: string;
  whoCanContact: string;

  // Active Sessions
  connectedDevices: ConnectedDevice[];
}

export interface AccountSettingsActionResponse {
  success: boolean;
  data?: AccountSettingsData;
  error?: {
    message: string;
    code: string;
  };
}

export interface UpdatePreferencesPayload {
  autoLogout: string;
  rememberMe: boolean;
  loginAlerts: boolean;
  emailNotif: boolean;
  smsNotif: boolean;
  inAppNotif: boolean;
  profileVisibility: string;
  whoCanContact: string;
}

export interface UpdatePreferencesResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
}

export interface ChangePasswordPayload {
  current: string;
  new: string;
  confirm: string;
}

export interface ChangePasswordResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
}

export interface RevokeSessionsResult {
  success: boolean;
  message?: string;
}

export interface CreateExportRequestResult {
  success: boolean;
  message?: string;
}

export interface CreateDeletionRequestPayload {
  reason?: string;
  confirm: boolean;
}

export interface CreateDeletionRequestResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
}
