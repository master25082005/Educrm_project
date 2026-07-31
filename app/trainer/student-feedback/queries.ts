import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Queries all student feedback visible to the trainer.
 */
export function queryStudentFeedback(supabase: SupabaseClient) {
  return supabase
    .from("student_feedback")
    .select(`
      id,
      rating,
      message,
      created_at,
      feedback_type,
      students (
        id,
        student_profiles (
          users (
            id,
            full_name,
            profile_photo_path
          )
        )
      ),
      batches (
        id,
        name,
        courses (
          name
        )
      ),
      feedback_replies (
        id,
        message,
        created_at,
        users (
          full_name
        )
      )
    `)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
}

/**
 * Inserts a reply to feedback.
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
      message
    });
}
