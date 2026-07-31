/**
 * Validation for profile information fields.
 */
export function validateProfileInput(input: any) {
  const errors: Record<string, string> = {};

  // Full Name
  if (!input.fullName || input.fullName.trim().length === 0) {
    errors.fullName = "Full name is required.";
  } else if (input.fullName.length > 150) {
    errors.fullName = "Full name must be under 150 characters.";
  }

  // Phone
  if (input.phone && input.phone.trim().length > 0) {
    if (input.phone.length > 30) {
      errors.phone = "Phone number must be under 30 characters.";
    }
  }

  // Date of Birth
  if (input.dob && input.dob.trim().length > 0) {
    const d = new Date(input.dob);
    if (isNaN(d.getTime())) {
      errors.dob = "Invalid Date of Birth.";
    } else if (d > new Date()) {
      errors.dob = "Date of Birth cannot be in the future.";
    }
  }

  // Gender
  if (input.gender && !["Male", "Female", "Other"].includes(input.gender)) {
    errors.gender = "Invalid gender selection.";
  }

  // Language
  if (input.language && !["English", "Hindi", "Spanish"].includes(input.language)) {
    errors.language = "Invalid language preference.";
  }

  // Theme
  if (input.theme && !["Light", "Dark", "System"].includes(input.theme)) {
    errors.theme = "Invalid theme preference.";
  }

  // Designation
  if (input.designation && input.designation.length > 150) {
    errors.designation = "Designation must be under 150 characters.";
  }

  // Qualification
  if (input.qualification && input.qualification.length > 255) {
    errors.qualification = "Qualification must be under 255 characters.";
  }

  // Specialization
  if (input.specialization && input.specialization.length > 255) {
    errors.specialization = "Specialization must be under 255 characters.";
  }

  // Employee ID
  if (!input.employeeId || input.employeeId.trim().length === 0) {
    errors.employeeId = "Employee ID is required.";
  } else if (input.employeeId.length > 50) {
    errors.employeeId = "Employee ID must be under 50 characters.";
  }

  // Short Bio
  if (input.shortBio && input.shortBio.length > 5000) {
    errors.shortBio = "Short bio must be under 5000 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a profile photo file size and MIME type.
 */
export function validateProfilePhotoFile(fileSize: number, fileMimeType: string) {
  const errors: Record<string, string> = {};

  // Maximum size: 2 MB
  const maxBytes = 2 * 1024 * 1024;
  if (fileSize > maxBytes) {
    errors.file = "Image file size must be under 2 MB.";
  }

  // Supported MIME types: PNG, JPEG, WebP
  const allowedMimes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!allowedMimes.includes(fileMimeType)) {
    errors.file = "Unsupported file format. Please upload a PNG, JPEG, or WebP image.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
