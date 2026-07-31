export interface ProfileSettingsData {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  language: string;
  designation: string;
  department: string | null;
  qualification: string;
  experience: string;
  specialization: string;
  employeeId: string;
  defaultDashboard: string;
  theme: string;
  timezone: string;
  emailNotif: boolean;
  smsNotif: boolean;
  desktopNotif: boolean;
  shortBio: string;
  profilePic: string | null;
  joinedOn: string;
  status: string;
  location: string | null;
}

export interface ProfileSettingsActionResponse {
  success: boolean;
  data?: ProfileSettingsData;
  error?: {
    message: string;
    code: string;
  };
}

export interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  dob: string;
  gender: string;
  language: string;
  designation: string;
  qualification: string;
  specialization: string;
  employeeId: string;
  shortBio: string;
  defaultDashboard: string;
  theme: string;
  timezone: string;
  emailNotif: boolean;
  smsNotif: boolean;
  desktopNotif: boolean;
}

export interface UpdateProfileResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
}

export interface UpdateProfilePhotoResult {
  success: boolean;
  message?: string;
  signedUrl?: string | null;
}
