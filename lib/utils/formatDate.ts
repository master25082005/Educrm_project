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

/**
 * Parses a date range string and returns timezone-safe local Dates for start and end.
 */
export function parseBatchDateRange(dateRange: string | null | undefined): { startDate: Date | null; endDate: Date | null } {
  const { startDateStr, endDateStr } = parseDateRange(dateRange);

  const parseLocalYMD = (dateStr: string): Date | null => {
    if (!dateStr || dateStr === "—") return null;
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1; // 0-based
      const day = parseInt(match[3], 10);
      return new Date(year, month, day);
    }
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  };

  return {
    startDate: parseLocalYMD(startDateStr),
    endDate: parseLocalYMD(endDateStr)
  };
}


