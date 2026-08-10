"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
import type { FeedbackPageData } from "./types";

// ─── Fallback ─────────────────────────────────────────────────────────────────

function emptyFeedbackPageData(): FeedbackPageData {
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

// ─── Server Actions ───────────────────────────────────────────────────────────

/**
 * Fetches all feedback for students in the authenticated trainer's batches.
 *
 * Authentication: getTrainerOrThrow() — returns empty data if session is absent.
 * Data scope:     Only feedback belonging to students in the trainer's batches.
 * Business logic: Delegated entirely to FeedbackService.
 */
export async function fetchFeedbackPageData(): Promise<FeedbackPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer  = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.feedbackService.getFeedbackPageData(trainer.name);

  } catch (err: any) {
    console.error("[student-feedback] fetchFeedbackPageData error:", err?.message ?? err);
    return emptyFeedbackPageData();
  }
}

/**
 * Handles the Reply workflow given the absence of a feedback_replies table.
 *
 * The deployed ERP schema does not have a `feedback_replies` table.
 * Rather than fabricating a reply record, this action:
 *   1. Authenticates the trainer
 *   2. Delegates to FeedbackService.beginFeedbackReview()
 *   3. Updates the feedback status to "Under Review"
 *   4. Returns an informative message explaining what happened
 *
 * When the company introduces feedback_replies, FeedbackService.beginFeedbackReview()
 * is updated server-side with no UI changes required.
 *
 * @param feedbackId  The numeric ID of the feedback record.
 * @param _message    The reply text (logged server-side; not persisted — no target table).
 */
export async function submitFeedbackReplyAction(
  feedbackId: string,
  _message: string
): Promise<{ success: boolean; error?: string; message?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);

    const container = createTrainerContainer(supabase);
    const id = parseInt(feedbackId, 10);

    if (isNaN(id)) {
      return { success: false, error: "Invalid feedback ID." };
    }

    const result = await container.feedbackService.beginFeedbackReview(id);

    if (result.success) {
      revalidatePath("/trainer/student-feedback");
    }

    return result;

  } catch (err: any) {
    console.error("[student-feedback] submitFeedbackReplyAction error:", err?.message ?? err);
    return {
      success: false,
      error: err?.message || "An unexpected error occurred.",
    };
  }
}
