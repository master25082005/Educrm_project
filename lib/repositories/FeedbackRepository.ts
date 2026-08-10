import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBFeedback, RepositoryResult } from "../types/database.types";

/**
 * FeedbackRepository
 * Pure data-access layer for the `feedback` table.
 * No business logic, no calculations — CRUD only.
 * Returns RepositoryResult<T>; never throws raw Supabase exceptions.
 *
 * Deployed schema (public.feedback):
 *   id          SERIAL PRIMARY KEY
 *   student_id  VARCHAR(50) → FK → students.username
 *   title       VARCHAR(255)
 *   description TEXT
 *   category    VARCHAR(100)  ('Course Content' | 'Instructor' | 'Support' | 'Platform' | 'Suggestion')
 *   status      VARCHAR(50)   default 'Under Review'
 *   created_at  TIMESTAMPTZ
 *
 * Note: feedback_replies does NOT exist in the deployed schema.
 */
export class FeedbackRepository {
  constructor(private supabase: SupabaseClient) {}

  // ── Read ──────────────────────────────────────────────────────────────────

  /**
   * Fetches feedback rows with optional filters.
   */
  async findMany(filters?: {
    studentId?: string;
    category?: string;
    status?: string;
  }): Promise<RepositoryResult<DBFeedback[]>> {
    try {
      let query = this.supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });

      if (filters) {
        if (filters.studentId) query = query.eq("student_id", filters.studentId);
        if (filters.category)  query = query.eq("category", filters.category);
        if (filters.status)    query = query.eq("status", filters.status);
      }

      const { data, error } = await query;
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Fetches feedback for a list of student usernames (bulk query — avoids N+1).
   * Empty array returns empty result immediately without a DB call.
   */
  async findManyByStudentIds(
    studentUsernames: string[]
  ): Promise<RepositoryResult<DBFeedback[]>> {
    if (studentUsernames.length === 0) {
      return { data: [], error: null };
    }
    try {
      const { data, error } = await this.supabase
        .from("feedback")
        .select("*")
        .in("student_id", studentUsernames)
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Fetches feedback joined with student data, scoped to a list of batch names.
   * Joins via students.batch — useful for direct batch-level queries without
   * first resolving students (e.g. future Dashboard batch breakdown).
   * Empty array returns empty result immediately.
   */
  async findManyByBatchNames(
    batchNames: string[]
  ): Promise<RepositoryResult<DBFeedback[]>> {
    if (batchNames.length === 0) {
      return { data: [], error: null };
    }
    try {
      // Supabase does not support multi-hop IN filters in a single query.
      // We resolve the student usernames in a sub-step and then fetch feedback.
      const { data: studentData, error: studentError } = await this.supabase
        .from("students")
        .select("username")
        .in("batch", batchNames);

      if (studentError) return { data: null, error: new Error(studentError.message) };

      const usernames = (studentData || [])
        .map((s: any) => s.username as string)
        .filter(Boolean);

      return this.findManyByStudentIds(usernames);
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Fetches the N most recent feedback records (across all students).
   */
  async findRecent(limit = 10): Promise<RepositoryResult<DBFeedback[]>> {
    try {
      const { data, error } = await this.supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Fetches feedback for a single student.
   */
  async findByStudent(studentUsername: string): Promise<RepositoryResult<DBFeedback[]>> {
    return this.findMany({ studentId: studentUsername });
  }

  /**
   * Fetches feedback for a specific category.
   */
  async findByCategory(category: string): Promise<RepositoryResult<DBFeedback[]>> {
    return this.findMany({ category });
  }

  /**
   * Fetches feedback with a specific status.
   */
  async findByStatus(status: string): Promise<RepositoryResult<DBFeedback[]>> {
    return this.findMany({ status });
  }

  async findById(id: number): Promise<RepositoryResult<DBFeedback | null>> {
    try {
      const { data, error } = await this.supabase
        .from("feedback")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  // ── Write ─────────────────────────────────────────────────────────────────

  async insert(
    feedback: Omit<DBFeedback, "id" | "created_at">
  ): Promise<RepositoryResult<DBFeedback>> {
    try {
      const { data, error } = await this.supabase
        .from("feedback")
        .insert(feedback)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(
    id: number,
    updates: Partial<Omit<DBFeedback, "id" | "created_at">>
  ): Promise<RepositoryResult<DBFeedback>> {
    try {
      const { data, error } = await this.supabase
        .from("feedback")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async delete(id: number): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("feedback")
        .delete()
        .eq("id", id);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
