import { FeedbackItem, FeedbackReply } from "./types";

/**
 * Formats a timestamp into date, e.g. "May 22, 2025".
 */
export function formatDate(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "Just now";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return "Just now";
  }
}

/**
 * Formats a timestamp into time, e.g. "10:30 AM".
 */
export function formatTime(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  } catch {
    return "";
  }
}

/**
 * Maps database row to FeedbackItem type.
 */
export function mapFeedbackItem(row: any): FeedbackItem {
  const student = Array.isArray(row.students) ? row.students[0] : row.students;
  const profile = student?.student_profiles;
  const user = Array.isArray(profile) ? profile[0]?.users : profile?.users;
  
  const studentName = user?.full_name ?? "Student";
  const studentEmail = user?.email ?? "student@educrm.com";
  const avatarUrl = user?.profile_photo_path ?? `https://i.pravatar.cc/150?u=${row.id}`;

  const batch = Array.isArray(row.batches) ? row.batches[0] : row.batches;
  const course = batch?.courses;
  const batchName = batch?.name ?? "No Batch";
  const courseName = Array.isArray(course) ? course[0]?.name : (course?.name ?? "No Course");

  // Determine feedback type tab category
  const rating = row.rating ?? 5;
  let type: FeedbackItem['type'] = 'Positive';
  if (rating === 3) type = 'Suggestion';
  else if (rating <= 2) type = 'Issue';

  // Map replies relation
  const rawReplies = row.feedback_replies || [];
  const replies: FeedbackReply[] = rawReplies.map((r: any) => {
    const replier = Array.isArray(r.users) ? r.users[0] : r.users;
    return {
      id: r.id,
      message: r.message ?? "",
      repliedBy: replier?.full_name ?? "Trainer",
      date: formatDate(r.created_at)
    };
  });

  return {
    id: row.id,
    name: studentName,
    email: studentEmail,
    batch: batchName,
    course: courseName,
    feedback: row.message ?? "",
    rating,
    type,
    date: formatDate(row.created_at),
    time: formatTime(row.created_at),
    avatar: avatarUrl,
    replies
  };
}
