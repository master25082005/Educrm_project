export const DIAL_CODES = [
  "+91", // India
  "+1",  // USA/Canada
  "+44", // UK
  "+971",// UAE
  "+65", // Singapore
  "+61", // Australia
];

export const PHONE_REGEX = /^\+?[0-9\s\-()]{8,15}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_IMPORT_ROWS = 500;
export const MAX_EXPORT_LIMIT = 1000;
export const BULK_ACTION_BATCH_SIZE = 50;
