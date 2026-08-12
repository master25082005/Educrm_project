export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
}

/**
 * Splits a free-text date range (e.g. "May 7 - Jun 28, 2025") into its start and end components.
 */
export function parseDateRange(dateRange: string | null | undefined): { startDateStr: string; endDateStr: string } {
  const fallback = { startDateStr: "—", endDateStr: "—" };
  if (!dateRange) return fallback;

  try {
    // Split on space-hyphen-space, space-en-dash-space, or 'to' to avoid splitting YYYY-MM-DD
    const parts = dateRange.split(/\s+[\-\–\u2013\u2014]\s+|\s*\bto\b\s*/i);
    const startDateStr = parts[0]?.trim() || dateRange;
    const endDateStr = parts[1]?.trim() || dateRange;
    return { startDateStr, endDateStr };
  } catch {
    return { startDateStr: dateRange, endDateStr: dateRange };
  }
}

