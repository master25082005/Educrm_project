import { FeedbackRepository } from "../repositories/FeedbackRepository";
import { BatchRepository } from "../repositories/BatchRepository";
import { StudentRepository } from "../repositories/StudentRepository";
import { FeedbackMapper } from "../mappers/FeedbackMapper";
import { normalizeName } from "../utils/string";
import type { DBFeedback, DBStudent } from "../types/database.types";
import type { FeedbackItem, FeedbackPageData } from "../../app/trainer/student-feedback/types";

// ─── Date/time formatters (duplicated from page mapper to keep service self-contained) ─

function formatDate(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "Just now";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return "Just now";
  }
}

function formatTime(isoStr: string): string {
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

// ─── Type mapping ─────────────────────────────────────────────────────────────

/**
 * Derives FeedbackItem.type from the category column.
 * No ratings are synthesized — this is purely a display label.
 *
 *   'Suggestion' → 'Suggestion'
 *   'Support'    → 'Issue'
 *   all others   → 'Positive'
 */
function categoryToType(category: string | null | undefined): FeedbackItem["type"] {
  if (!category) return "Positive";
  if (category === "Suggestion") return "Suggestion";
  if (category === "Support") return "Issue";
  return "Positive";
}

// ─── Internal mapping ─────────────────────────────────────────────────────────

/**
 * Maps a raw DBFeedback row to FeedbackItem.
 * Student identity (name, batch, course) is resolved from the studentMap.
 *
 * Rating is always 0 — the deployed schema has no rating column.
 * Do not synthesize ratings from category (architecture principle: no fabricated data).
 */
function mapToFeedbackItem(
  row: DBFeedback,
  studentMap: Map<string, DBStudent>
): FeedbackItem {
  const student = row.student_id ? studentMap.get(row.student_id) : undefined;

  const feedbackText = row.title
    ? `${row.title}${row.description ? ` — ${row.description}` : ""}`
    : row.description ?? "";

  return {
    id: String(row.id),
    name: student?.name ?? "Student",
    // username is an enrollment ID (e.g. ENR-2026-0001) — used as display fallback
    email: student?.username ?? "student@educrm.com",
    batch: student?.batch ?? "No Batch",
    course: student?.course ?? "No Course",
    feedback: feedbackText,
    // No rating column in the deployed schema — 0 is accurate, not synthetic
    rating: 0,
    type: categoryToType(row.category),
    date: formatDate(row.created_at),
    time: formatTime(row.created_at),
    avatar: `https://i.pravatar.cc/150?u=${row.id}`,
    replies: [],
  };
}

// ─── Statistics ───────────────────────────────────────────────────────────────

/**
 * Computes feedback type breakdown for the chart.
 * Uses FeedbackItem type instead of rating (no rating column exists).
 * averageRating is always 0 — no rating data in the deployed schema.
 */
function computeStatistics(items: FeedbackItem[]) {
  const positiveCount    = items.filter(f => f.type === "Positive").length;
  const suggestionCount  = items.filter(f => f.type === "Suggestion").length;
  const issueCount       = items.filter(f => f.type === "Issue").length;

  // Breakdown by type (replaces star breakdown since no rating column exists)
  const breakdown = [
    { name: "Positive",    value: positiveCount,   color: "#10B981" },
    { name: "Suggestions", value: suggestionCount,  color: "#0EA5E9" },
    { name: "Issues",      value: issueCount,       color: "#EF4444" },
  ];

  return {
    breakdown,
    // No rating column → average rating is not computable from real data
    averageRating: 0,
    totalCount: items.length,
  };
}

// ─── FeedbackService ──────────────────────────────────────────────────────────

export class FeedbackService {
  constructor(
    private feedbackRepo: FeedbackRepository,
    private batchRepo: BatchRepository,
    private studentRepo: StudentRepository
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // 1. Full page payload — trainer-scoped
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Builds the complete FeedbackPageData for the trainer's feedback page.
   *
   * Strategy (no N+1 queries):
   *   1. Fetch all trainer batches (filtered by instructor_name)
   *   2. Fetch all students in those batches in one query
   *   3. Fetch all feedback for those student usernames in one query
   *   4. Join in-memory using a studentMap
   *   5. Compute statistics in-memory
   *
   * Only feedback belonging to students in the trainer's own batches is returned.
   */
  async getFeedbackPageData(trainerName: string): Promise<FeedbackPageData> {
    const normalizedTrainer = normalizeName(trainerName);

    // Step 1 — Trainer's batches
    const batchesRes = await this.batchRepo.findMany();
    if (batchesRes.error) throw batchesRes.error;

    const trainerBatches = (batchesRes.data || []).filter(
      b => normalizeName(b.instructor_name || "") === normalizedTrainer
    );
    const batchNames = trainerBatches.map(b => b.title).filter(Boolean) as string[];

    if (batchNames.length === 0) {
      return this.emptyPageData();
    }

    // Step 2 — Students in those batches (single bulk query)
    const [studentsRes, feedbackRes] = await Promise.all([
      this.studentRepo.findMany({ }),
      this.feedbackRepo.findManyByBatchNames(batchNames),
    ]);

    if (studentsRes.error) throw studentsRes.error;
    if (feedbackRes.error) throw feedbackRes.error;

    const allStudents = (studentsRes.data || []).filter(
      s => s.batch && batchNames.includes(s.batch)
    );

    // Step 3 — Build student lookup map (username → DBStudent) for O(1) joins
    const studentMap = new Map<string, DBStudent>();
    for (const s of allStudents) {
      studentMap.set(s.username, s);
    }

    // Step 4 — Map feedback rows to FeedbackItem
    const feedbackItems = (feedbackRes.data || []).map(row =>
      mapToFeedbackItem(row, studentMap)
    );

    // Step 5 — Compute statistics
    const stats = computeStatistics(feedbackItems);

    return {
      feedback: feedbackItems,
      ...stats,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 2. Reply / status management
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Marks a feedback record as "Under Review".
   *
   * This is the interim implementation for the Reply workflow.
   * The deployed ERP schema does not have a `feedback_replies` table.
   * When a trainer submits a reply:
   *   - The reply text cannot be persisted (no target table)
   *   - The feedback status is updated to "Under Review" as the only
   *     meaningful server-side action
   *   - An informative message is returned to the caller
   *
   * When the company introduces a `feedback_replies` table, this method
   * becomes: store reply → update status → return. No UI changes required.
   */
  async beginFeedbackReview(feedbackId: number): Promise<{
    success: boolean;
    message: string;
  }> {
    // Validate feedback exists
    const existing = await this.feedbackRepo.findById(feedbackId);
    if (existing.error) throw existing.error;
    if (!existing.data) {
      return {
        success: false,
        message: `Feedback #${feedbackId} not found.`,
      };
    }

    // Update status to "Under Review"
    const updateRes = await this.feedbackRepo.update(feedbackId, {
      status: "Under Review",
    });
    if (updateRes.error) throw updateRes.error;

    console.warn(
      `[FeedbackService] beginFeedbackReview: Reply text for feedback #${feedbackId} ` +
      `was not persisted — feedback_replies table does not exist in the deployed ERP schema. ` +
      `Status updated to "Under Review".`
    );

    return {
      success: true,
      message:
        "Reply functionality is not available in the current ERP schema. " +
        "The feedback has been marked as Under Review.",
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 3. Individual metric methods (reusable by Dashboard)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Returns feedback statistics for a trainer's students.
   * breakdown is by type (Positive / Suggestions / Issues) — no rating column.
   */
  async getStatistics(trainerName: string) {
    const pageData = await this.getFeedbackPageData(trainerName);
    return {
      totalCount:    pageData.totalCount,
      breakdown:     pageData.breakdown,
      averageRating: pageData.averageRating,
    };
  }

  /**
   * Returns the N most recent feedback items for the trainer's students.
   */
  async getRecentFeedback(trainerName: string, limit = 5): Promise<FeedbackItem[]> {
    const pageData = await this.getFeedbackPageData(trainerName);
    return pageData.feedback.slice(0, limit);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 4. CRUD operations (pass-through with validation)
  // ══════════════════════════════════════════════════════════════════════════

  async createFeedback(payload: {
    studentId: string;
    title: string;
    description: string;
    category?: string;
  }) {
    if (!payload.title || !payload.description || !payload.studentId) {
      throw new Error("Student ID, Title, and Description are required.");
    }
    const res = await this.feedbackRepo.insert({
      student_id: payload.studentId,
      title: payload.title,
      description: payload.description,
      category: payload.category || "General",
      status: "Under Review",
    });
    if (res.error) throw res.error;
    if (!res.data) throw new Error("Failed to create feedback.");
    return FeedbackMapper.toUIFeedback(res.data);
  }

  async resolveFeedback(id: number) {
    const res = await this.feedbackRepo.update(id, { status: "Resolved" });
    if (res.error) throw res.error;
    if (!res.data) throw new Error("Failed to update feedback.");
    return FeedbackMapper.toUIFeedback(res.data);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 5. Private helpers
  // ══════════════════════════════════════════════════════════════════════════

  private emptyPageData(): FeedbackPageData {
    return {
      feedback: [],
      breakdown: [
        { name: "Positive",    value: 0, color: "#10B981" },
        { name: "Suggestions", value: 0, color: "#0EA5E9" },
        { name: "Issues",      value: 0, color: "#EF4444" },
      ],
      averageRating: 0,
      totalCount: 0,
    };
  }
}
