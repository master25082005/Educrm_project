import { ValidationError } from "./types";

export interface HeaderValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateHeaders(
  headers: string[],
  requiredHeaders: string[]
): HeaderValidationResult {
  const missing = requiredHeaders.filter(h => !headers.includes(h));
  if (missing.length > 0) {
    return {
      isValid: false,
      error: `Missing required headers: ${missing.join(", ")}`,
    };
  }
  return { isValid: true };
}
