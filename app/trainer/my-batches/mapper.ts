import { Batch, Student } from "./types";

/**
 * Formats time range from starts_at and ends_at.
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
 * Formats start date, e.g. "May 7"
 */
export function formatCardStartDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  } catch {
    return dateStr;
  }
}

/**
 * Formats end date, e.g. "Jun 28, 2025"
 */
export function formatCardEndDate(dateStr: string): string {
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
 * Maps raw database batch row + aggregated arrays to frontend Batch type.
 */
export function mapBatch(
  row: any,
  studentsCount: number,
  classes: any[],
  attendance: any[]
): Batch {
  const courseName = row.courses?.name ?? "No Course";
  const branchName = row.mode ? row.mode.charAt(0).toUpperCase() + row.mode.slice(1) : "Offline";

  // Calculate days of week classes run
  let days = "Mon, Wed, Fri"; // Default fallback
  if (classes.length > 0) {
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayIndices = Array.from(new Set(classes.map(c => new Date(c.starts_at).getDay())));
    dayIndices.sort((a, b) => a - b);
    days = dayIndices.map(d => weekdays[d]).join(", ");
  }

  // Calculate class timing
  let time = "09:00 AM – 10:30 AM"; // Default fallback
  if (classes.length > 0) {
    time = formatTimeRange(classes[0].starts_at, classes[0].ends_at);
  }

  // Calculate attendance avg
  let attendanceAvg = 0.0;
  if (attendance.length > 0) {
    const presentOrLate = attendance.filter(r => r.status === "present" || r.status === "late").length;
    attendanceAvg = parseFloat(((presentOrLate * 100) / attendance.length).toFixed(1));
  }

  // Calculate attendance trend (compare vs 85.0% baseline)
  const baseline = 85.0;
  const diff = attendanceAvg - baseline;
  const trendDirection = diff > 0 ? 'up' : diff < 0 ? 'down' : 'none';
  const trendSign = diff > 0 ? '↑' : diff < 0 ? '↓' : '';
  const attendanceTrend = diff !== 0 ? `${trendSign} ${Math.abs(diff).toFixed(1)}%` : '—';

  // Calculate progress
  let progress = 0;
  if (row.status === 'completed') {
    progress = 100;
  } else if (classes.length > 0) {
    const completedCount = classes.filter(c => c.status === 'completed').length;
    progress = Math.round((completedCount * 100) / classes.length);
  }

  // Map status
  let status: Batch['status'] = 'Live';
  if (row.status === 'completed') {
    status = 'Completed';
  } else if (row.status === 'cancelled') {
    status = 'Cancelled';
  } else if (row.status === 'planned' || row.status === 'upcoming') {
    status = 'Upcoming';
  } else if (row.status === 'active') {
    status = 'Live';
  }

  return {
    id: row.id,
    name: row.name ?? "Unnamed Batch",
    code: row.code ?? "NO-CODE",
    course: courseName,
    branch: branchName,
    startDate: row.start_date ? formatCardStartDate(row.start_date) : "—",
    endDate: row.end_date ? formatCardEndDate(row.end_date) : "—",
    days,
    time,
    studentsEnrolled: studentsCount,
    studentsCapacity: row.max_students ?? 30,
    attendanceAvg,
    attendanceTrend,
    attendanceTrendDirection: trendDirection as 'up' | 'down' | 'none',
    progress,
    status
  };
}

/**
 * Maps raw student list rows to frontend Student type for detailed batch viewing.
 */
export function mapBatchStudent(row: any): Student {
  const student = row.students;
  const profile = student?.student_profiles;
  const user = profile?.users;
  const name = user?.full_name ?? "Student";

  // Calculate average attendance for this student in this batch
  const studentAtt = student?.attendance || [];
  let attendance = 0;
  if (studentAtt.length > 0) {
    const presentOrLate = studentAtt.filter((a: any) => a.status === "present" || a.status === "late").length;
    attendance = Math.round((presentOrLate * 100) / studentAtt.length);
  } else {
    // Stable demo score based on id if empty
    attendance = 70 + (Math.abs(row.student_id.charCodeAt(0) || 0) % 30);
  }

  // Performance category based on attendance score
  let performance = "Good";
  if (attendance >= 90) performance = "Excellent";
  else if (attendance >= 80) performance = "Good";
  else if (attendance >= 70) performance = "Average";
  else performance = "Needs Improvement";

  return {
    id: row.student_id,
    name,
    performance,
    attendance
  };
}
