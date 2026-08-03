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
 * Derives a FeedbackItem.type value from the category column.
 *
 * Deployed category values: 'Course Content' | 'Instructor' | 'Support' |
 *   'Platform' | 'Suggestion'
 *
 * Mapping rationale:
 *   'Suggestion'   → 'Suggestion'  (exact match)
 *   'Support'      → 'Issue'       (support requests imply a problem)
 *   everything else → 'Positive'   (course/instructor/platform feedback)
 */
function categoryToType(category: string | null | undefined): FeedbackItem["type"] {
  if (!category) return "Positive";
  if (category === "Suggestion") return "Suggestion";
  if (category === "Support") return "Issue";
  return "Positive";
}

/**
 * Derives a synthetic rating (1–5) from the category column.
 *
 * Since the deployed `feedback` table has no `rating` column, we synthesize
 * one from the category for the UI charts that expect a numeric rating.
 *   'Support'     → 2  (issue-type, below average)
 *   'Suggestion'  → 3  (neutral improvement request)
 *   everything else → 5  (positive feedback)
 */
function categoryToRating(category: string | null | undefined): number {
  if (!category) return 5;
  if (category === "Support") return 2;
  if (category === "Suggestion") return 3;
  return 5;
}

/**
 * Maps a row from the deployed `public.feedback` table to a FeedbackItem.
 *
 * Deployed schema column → FeedbackItem field mapping:
 *   row.title           → used as additional context (prepended to feedback text)
 *   row.description     → feedback  (the main feedback text)
 *   row.category        → type      (via categoryToType)
 *   row.category        → rating    (via categoryToRating — no real rating column)
 *   row.status          → (not directly surfaced in UI, retained for reference)
 *   student.name        → name
 *   student.username    → email fallback (enrollment ID, not auth email)
 *   student.batch       → batch
 *   student.course      → course
 *
 * Non-existent in deployed schema (always default):
 *   rating column       → synthesized from category
 *   feedback_replies    → always empty array (table does not exist)
 *   profile_photo_path  → pravatar CDN fallback
 */
export function mapFeedbackItem(row: any): FeedbackItem {
  // ── Student fields ─────────────────────────────────────────────────────────
  // The query joins students via the FK feedback.student_id → students.username.
  const student = Array.isArray(row.students) ? row.students[0] : row.students;

  const studentName: string = student?.name ?? "Student";
  // username is an enrollment ID (e.g. "ENR-2026-0001"), not an email.
  // It is used as a display fallback — the auth emailMap enrichment in
  // actions.ts will override this when a matching auth user ID is found.
  const studentEmail: string = student?.username ?? "student@educrm.com";
  const avatarUrl: string = `https://i.pravatar.cc/150?u=${row.id}`;

  // ── Batch / course ─────────────────────────────────────────────────────────
  const batchName: string = student?.batch ?? "No Batch";
  const courseName: string = student?.course ?? "No Course";

  // ── Type and rating ────────────────────────────────────────────────────────
  // The deployed table has `category` but no `rating` or `feedback_type`.
  const category: string | undefined = row.category;
  const type = categoryToType(category);
  const rating = categoryToRating(category);

  // ── Feedback text ──────────────────────────────────────────────────────────
  // `description` is the feedback body. `title` provides additional context.
  const feedbackText: string =
    row.title
      ? `${row.title}${row.description ? ` — ${row.description}` : ""}`
      : row.description ?? "";

  // ── Replies ────────────────────────────────────────────────────────────────
  // `feedback_replies` does not exist in the deployed database (PGRST205).
  // Always default to empty — no join is performed in the query.
  const replies: FeedbackReply[] = [];

  return {
    id: row.id,
    name: studentName,
    email: studentEmail,
    batch: batchName,
    course: courseName,
    feedback: feedbackText,
    rating,
    type,
    date: formatDate(row.created_at),
    time: formatTime(row.created_at),
    avatar: avatarUrl,
    replies,
  };
}
