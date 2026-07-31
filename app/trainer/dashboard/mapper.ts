import {
  DashboardClass,
  DashboardAnnouncement,
  DashboardStudent,
  DashboardAssignment,
  DashboardFeedback
} from "./types";

export function formatDateLabel(dateStr?: string | null): string {
  if (!dateStr) return "Recent";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${days[d.getDay()]}`;
  } catch {
    return dateStr;
  }
}

/**
 * Maps raw batch record from public.batches to DashboardClass.
 */
export function mapBatchToClass(row: any): DashboardClass {
  return {
    id: String(row.id || row.code || Math.random()),
    title: row.title || "Untitled Batch",
    batchCode: row.code || "BATCH-01",
    courseName: row.title ? row.title.split(" - ")[0] : "General Course",
    scheduleDays: row.schedule_days || "Weekdays",
    scheduleTime: row.schedule_time || "10:00 AM - 12:00 PM",
    instructorName: row.instructor_name || "Trainer",
    duration: row.duration || "3 Months",
    dateRange: row.date_range || "Ongoing",
    status: row.status || "Active",
    theme: row.theme || "indigo"
  };
}

/**
 * Maps raw announcement record from public.announcements to DashboardAnnouncement.
 */
export function mapAnnouncement(row: any): DashboardAnnouncement {
  return {
    id: String(row.id),
    title: row.title || "Announcement",
    content: row.content || "",
    publishedAt: formatDateLabel(row.publish_date || row.created_at),
    type: row.type || "General",
    targetAudience: row.target_audience || "All Students",
    authorName: row.sender || "Admin",
    priority: row.priority || "Standard"
  };
}

/**
 * Maps raw student record from public.students to DashboardStudent.
 */
export function mapStudent(row: any): DashboardStudent {
  return {
    id: String(row.id || row.username),
    name: row.name || "Student",
    username: row.username || `ENR-${row.id}`,
    batchName: row.batch || "Unassigned",
    courseName: row.course || "General",
    status: row.status || "Active",
    feesProgress: row.fees_progress || "Fully Paid",
    avatar: row.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(row.name || "student")}`
  };
}

/**
 * Maps raw assignment record from public.assignments to DashboardAssignment.
 */
export function mapAssignment(row: any): DashboardAssignment {
  return {
    id: String(row.id),
    title: row.title || "Assignment",
    description: row.description || "",
    course: row.course || "General",
    batch: row.batch || "All Batches",
    dueDate: row.due_date || "Upcoming",
    dueTime: row.due_time || "11:59 PM",
    status: row.status || "Pending",
    score: row.score || "-",
    maxScore: row.max_score || row.max_marks ? String(row.max_marks) : "100"
  };
}

/**
 * Maps raw feedback record from public.feedback to DashboardFeedback.
 */
export function mapFeedback(row: any): DashboardFeedback {
  return {
    id: String(row.id),
    studentName: row.student_name || "Anonymous",
    course: row.course || "General",
    rating: typeof row.rating === "number" ? row.rating : parseInt(row.rating || "5", 10),
    comment: row.comment || "Great teaching!",
    date: row.date || formatDateLabel(row.created_at)
  };
}
