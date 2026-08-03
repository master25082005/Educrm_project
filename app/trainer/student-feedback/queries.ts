import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Queries all student feedback visible to the trainer.
 *
 * Deployed schema — public.feedback table (setup_complete_system_schema.sql):
 *   id          SERIAL PRIMARY KEY
 *   student_id  VARCHAR(50) → FK → students.username
 *   title       VARCHAR(255)
 *   description TEXT         (the feedback text — NOT a `message` column)
 *   category    VARCHAR(100) → 'Course Content' | 'Instructor' | 'Support' | 'Platform' | 'Suggestion'
 *   status      VARCHAR(50)  → default 'Under Review'
 *   created_at  TIMESTAMPTZ
 *
 * Note: There is NO `rating`, `message`, `feedback_type`, or `batch_id` column.
 *       The original code queried a non-existent `student_feedback` table with joins
 *       to `student_profiles`, `batches`, `courses`, and `feedback_replies` — none of
 *       which exist in the deployed database (all return PGRST205).
 *
 * The students join uses student_id → students.username (the FK declared in the schema).
 */
export function queryStudentFeedback(supabase: SupabaseClient) {
  return supabase
    .from("feedback")
    .select(`
      id,
      title,
      description,
      category,
      status,
      created_at,
      student_id,
      students!feedback_student_id_fkey (
        id,
        name,
        username,
        course,
        batch
      )
    `)
    .order("created_at", { ascending: false });
}

/**
 * Inserts a reply to feedback.
 *
 * The `feedback_replies` table does NOT exist in the deployed schema.
 * This function is retained for forward-compatibility. Callers must handle
 * the PGRST205 error gracefully when this is called against the deployed DB.
 */
export function insertFeedbackReply(
  supabase: SupabaseClient,
  feedbackId: string,
  userId: string,
  message: string
) {
  return supabase
    .from("feedback_replies")
    .insert({
      feedback_id: feedbackId,
      replied_by_user_id: userId,
      message,
    });
}
