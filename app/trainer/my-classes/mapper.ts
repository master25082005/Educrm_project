/**
 * @deprecated This file is deprecated. Please use ClassMapper from @/lib/mappers/ClassMapper instead.
 */
import { ClassItem } from "./types";
import { calculateStatus } from "./utils";

/**
 * Calculates duration between startsAt and endsAt (e.g. "1h 30m").
 */
export function calculateDuration(startsAt: string, endsAt: string): string {
  try {
    const s = new Date(startsAt).getTime();
    const e = new Date(endsAt).getTime();
    if (isNaN(s) || isNaN(e)) return "0h";
    const diffMin = Math.round((e - s) / 60000);
    const hrs = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
    if (hrs > 0) return `${hrs}h`;
    return `${mins}m`;
  } catch {
    return "0h";
  }
}

/**
 * Formats time range.
 */
export function formatTimeRange(startsAt: string, endsAt: string): string {
  try {
    const s = new Date(startsAt);
    const e = new Date(endsAt);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return "—";
    
    const formatTime = (d: Date) => {
      let hours = d.getHours();
      const minutes = String(d.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${hours}:${minutes} ${ampm}`;
    };

    return `${formatTime(s)} – ${formatTime(e)}`;
  } catch {
    return "—";
  }
}

/**
 * Formats date, e.g. "May 16, 2025"
 */
export function formatDateLabel(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

/**
 * Maps raw database class row and enrolled students count to frontend ClassItem type.
 */
export function mapClassItem(row: any, enrolledCount: number): ClassItem {
  const batch = Array.isArray(row.batches) ? row.batches[0] : row.batches;
  const course = batch ? (Array.isArray(batch.courses) ? batch.courses[0] : batch.courses) : null;

  // Calculate dynamic display status using the shared utils helper (DB cancelled state is respected)
  const isCancelled = row.status === 'cancelled' || !!row.cancelled_at;
  const status = calculateStatus(row.starts_at, row.ends_at, isCancelled);

  return {
    id: row.id,
    topic: row.title ?? "Untitled Session",
    description: row.description ?? "",
    batchId: batch?.id ?? "",
    batchName: batch?.name ?? "No Batch",
    batchCode: batch?.code ?? "NO-CODE",
    courseName: course?.name ?? "No Course",
    date: row.starts_at ? formatDateLabel(row.starts_at) : "—",
    time: formatTimeRange(row.starts_at, row.ends_at),
    duration: calculateDuration(row.starts_at, row.ends_at),
    studentsEnrolled: enrolledCount,
    studentsCapacity: batch?.max_students ?? 30,
    status,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    mode: row.mode ?? 'offline',
    meetingUrl: row.meeting_url
  };
}
