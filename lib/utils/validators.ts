/**
 * Centralized regular expression to validate UUID v4 strings.
 */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Returns true if the value is a valid UUID v4 string.
 */
export function validateUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}
