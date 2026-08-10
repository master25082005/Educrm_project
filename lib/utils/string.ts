/**
 * Normalizes a name string by trimming whitespace, collapsing multiple spaces, and converting to lowercase.
 */
export function normalizeName(name: string): string {
  return (name || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}
