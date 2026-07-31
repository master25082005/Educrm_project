import { PHONE_REGEX, EMAIL_REGEX } from "./constants";

export interface StudentValidationError {
  name?: string;
  email?: string;
  phone?: string;
  courseId?: string;
  batchId?: string;
  rollNumber?: string;
  admissionNumber?: string;
  guardianName?: string;
  gender?: string;
  dateOfBirth?: string;
  guardianPhone?: string;
  admissionDate?: string;
}

export function validateStudentInput(data: {
  name: string;
  email: string;
  phone: string;
  courseId: string;
  batchId: string;
  rollNumber?: string;
  admissionNumber?: string;
  guardianName?: string;
  gender?: string;
  dateOfBirth?: string;
  guardianPhone?: string;
  admissionDate?: string;
}): { isValid: boolean; errors: StudentValidationError } {
  const errors: StudentValidationError = {};

  const name = (data.name ?? "").trim();
  const email = (data.email ?? "").trim();
  const phone = (data.phone ?? "").trim();
  const courseId = (data.courseId ?? "").trim();
  const batchId = (data.batchId ?? "").trim();
  const rollNumber = (data.rollNumber ?? "").trim();
  const admissionNumber = (data.admissionNumber ?? "").trim();
  const guardianName = (data.guardianName ?? "").trim();
  const guardianPhone = (data.guardianPhone ?? "").trim();
  const gender = (data.gender ?? "").trim().toLowerCase();
  const dateOfBirth = (data.dateOfBirth ?? "").trim();
  const admissionDate = (data.admissionDate ?? "").trim();

  // Student Name
  if (!name) {
    errors.name = "Student Name is required.";
  }

  // Email address (Required for auth account setup)
  if (!email) {
    errors.email = "Email Address is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Phone validation
  if (!phone) {
    errors.phone = "Phone Number is required.";
  } else if (!PHONE_REGEX.test(phone)) {
    errors.phone = "Please enter a valid phone number (8-15 digits).";
  }

  // Course dropdown
  if (!courseId) {
    errors.courseId = "Please select a valid Course.";
  }

  // Batch dropdown
  if (!batchId) {
    errors.batchId = "Please select a valid Batch.";
  }

  // Roll Number
  if (data.rollNumber !== undefined) {
    const rollNumber = (data.rollNumber ?? "").trim();
    if (!rollNumber) {
      errors.rollNumber = "Roll Number is required.";
    }
  }

  // Optional inputs (Reject only if they are spaces instead of empty)
  if (data.admissionNumber !== undefined && admissionNumber === "" && data.admissionNumber.length > 0) {
    errors.admissionNumber = "Admission number cannot be empty spaces.";
  }

  if (data.guardianName !== undefined && guardianName === "" && data.guardianName.length > 0) {
    errors.guardianName = "Guardian name cannot be empty spaces.";
  }

  // New Profile Fields Validations (Optional)
  if (data.gender) {
    if (gender && !["male", "female", "other", "prefer_not_to_say"].includes(gender)) {
      errors.gender = "Invalid gender selected.";
    }
  }

  if (data.dateOfBirth) {
    const dob = new Date(data.dateOfBirth);
    if (isNaN(dob.getTime())) {
      errors.dateOfBirth = "Invalid Date of Birth.";
    } else if (dob > new Date()) {
      errors.dateOfBirth = "Date of Birth cannot be in the future.";
    }
  }

  if (data.admissionDate) {
    const adm = new Date(data.admissionDate);
    if (isNaN(adm.getTime())) {
      errors.admissionDate = "Invalid Admission Date.";
    }
  }

  if (data.guardianPhone) {
    if (guardianPhone && !PHONE_REGEX.test(guardianPhone)) {
      errors.guardianPhone = "Please enter a valid guardian phone number (8-15 digits).";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function translateDatabaseError(error: any): string {
  if (!error) return "An unexpected error occurred.";
  const errMsg = error.message || "";
  
  if (errMsg.includes("roll_number") || errMsg.toLowerCase().includes("roll number already exists")) {
    return "This roll number already exists.";
  }
  if (errMsg.includes("admission_number") || errMsg.toLowerCase().includes("admission number already exists")) {
    return "This admission number already exists.";
  }
  if (errMsg.includes("users_phone_key") || errMsg.toLowerCase().includes("phone number already exists")) {
    return "This phone number is already registered.";
  }
  if (errMsg.includes("UNAUTHORIZED") || errMsg.toLowerCase().includes("unauthorized")) {
    return "Unauthorized: You do not have permissions to modify this student record.";
  }
  if (errMsg.includes("ALREADY_DELETED") || errMsg.toLowerCase().includes("already been deleted")) {
    return "This student record has already been removed.";
  }
  if (errMsg.toLowerCase().includes("inconsistent batch assignment")) {
    return "The selected batch does not belong to the selected course.";
  }
  
  return error.message || "Database transaction failed. Please check form constraints.";
}

