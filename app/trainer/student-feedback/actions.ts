'use server';

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCachedAuthUsers } from "@/lib/supabase/admin/users";
import { FeedbackPageData } from "./types";
import { queryStudentFeedback, insertFeedbackReply } from "./queries";
import { mapFeedbackItem } from "./mapper";

export async function fetchFeedbackPageData(): Promise<FeedbackPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await queryStudentFeedback(supabase);

    if (error) {
      console.error("[student-feedback] Error querying feedback:", {
        // Spread first so explicit named properties below override any duplicates.
        // PostgresError has non-enumerable properties (.code, .message, .details, .hint)
        // that JSON.stringify() omits, causing 'Error querying feedback: {}' in logs.
        // Spreading the error object captures any additional enumerable fields,
        // while the explicit keys below guarantee the critical ones are always logged.
        ...error,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return getFallbackFeedbackPageData();
    }

    // Resolve email map from cached auth users list
    const emailMap = new Map<string, string>();
    const authUsersResult = await getCachedAuthUsers();
    if (!authUsersResult.error) {
      (authUsersResult.users || []).forEach((u) => {
        if (u.email && u.id) emailMap.set(u.id, u.email);
      });
    }

    const rawFeedback = data || [];
    const mappedFeedback = rawFeedback.map((item: any) => {
      // mapFeedbackItem reads from the flat students join in the deployed schema.
      // The emailMap lookup from getCachedAuthUsers is supplementary — it maps
      // auth user IDs to emails when the auth admin API is accessible.
      const mapped = mapFeedbackItem(item);

      // Attempt to enrich email from the auth admin user list if available.
      // In the deployed schema, students.username holds the enrollment ID,
      // not the auth UUID, so the emailMap lookup may not match — that is
      // expected and the fallback email from the mapper is used instead.
      const student = Array.isArray(item.students) ? item.students[0] : item.students;
      const possibleUserId = student?.user_id ?? student?.id;
      if (possibleUserId && typeof possibleUserId === 'string') {
        const email = emailMap.get(possibleUserId);
        if (email) mapped.email = email;
      }

      return mapped;
    });

    // Calculate rating breakdown and average rating
    const counts = [0, 0, 0, 0, 0]; // 1, 2, 3, 4, 5 stars
    let sum = 0;
    
    mappedFeedback.forEach((f) => {
      const r = Math.min(Math.max(f.rating, 1), 5);
      counts[r - 1]++;
      sum += r;
    });

    const totalCount = mappedFeedback.length;
    const averageRating = totalCount > 0 ? parseFloat((sum / totalCount).toFixed(1)) : 0.0;

    const breakdown = [
      { name: '5 Stars', value: counts[4], color: '#10B981' },
      { name: '4 Stars', value: counts[3], color: '#0EA5E9' },
      { name: '3 Stars', value: counts[2], color: '#F59E0B' },
      { name: '2 Stars', value: counts[1], color: '#F43F5E' },
      { name: '1 Star', value: counts[0], color: '#E11D48' },
    ];

    return {
      feedback: mappedFeedback,
      breakdown,
      averageRating,
      totalCount
    };
  } catch (error) {
    console.error("[student-feedback] fetchFeedbackPageData exception:", error);
    return getFallbackFeedbackPageData();
  }
}

export async function submitFeedbackReplyAction(feedbackId: string, message: string) {
  try {
    const supabase = await createSupabaseServerClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: "Unauthorized session" };
    }

    if (!message || message.trim().length === 0) {
      return { success: false, error: "Reply message cannot be empty" };
    }

    const { error } = await insertFeedbackReply(supabase, feedbackId, user.id, message);
    if (error) {
      console.error("[student-feedback] Error inserting reply:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/trainer/student-feedback");
    return { success: true };
  } catch (error: any) {
    console.error("[student-feedback] submitFeedbackReplyAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

function getFallbackFeedbackPageData(): FeedbackPageData {
  return {
    feedback: [],
    breakdown: [
      { name: '5 Stars', value: 0, color: '#10B981' },
      { name: '4 Stars', value: 0, color: '#0EA5E9' },
      { name: '3 Stars', value: 0, color: '#F59E0B' },
      { name: '2 Stars', value: 0, color: '#F43F5E' },
      { name: '1 Star', value: 0, color: '#E11D48' },
    ],
    averageRating: 0.0,
    totalCount: 0
  };
}
