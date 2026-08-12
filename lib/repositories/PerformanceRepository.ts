import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBAssignment, DBStudent, DBBatch, RepositoryResult } from "../types/database.types";

/**
 * PerformanceRepository
 * Pure data-access layer for performance report data.
 * No calculations, no averages, no rankings — CRUD only.
 * All business logic belongs in PerformanceService.
 */
export class PerformanceRepository {
  constructor(private supabase: SupabaseClient) {}

  // ── Assignments ─────────────────────────────────────────────────────────────

  /**
   * Fetches raw assignment rows, optionally scoped by batch names or course.
   */
  async getRawAssignments(filters?: {
    batches?: string[];
    batch?: string;
    course?: string;
    studentId?: string;
  }): Promise<RepositoryResult<DBAssignment[]>> {
    try {
      let query = this.supabase
        .from("assignments")
        .select(
          "id, student_id, title, description, status, due_date, due_time, score, max_score, " +
          "theme, type, course, batch, submitted_at, grade, feedback, max_marks, obtained_marks, created_at"
        );

      if (filters) {
        if (filters.batches && filters.batches.length > 0) {
          query = query.in("batch", filters.batches);
        } else if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
        if (filters.course) {
          query = query.eq("course", filters.course);
        }
        if (filters.studentId) {
          query = query.eq("student_id", filters.studentId);
        }
      }

      const { data, error } = await query;
      if (error) return { data: null, error: new Error(error.message) };
      return { data: (data || []) as unknown as DBAssignment[], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  // ── Students ─────────────────────────────────────────────────────────────────

  /**
   * Fetches all students, optionally scoped to specific batch names.
   */
  async getRawStudents(filters?: {
    batches?: string[];
    batch?: string;
  }): Promise<RepositoryResult<DBStudent[]>> {
    try {
      let query = this.supabase
        .from("students")
        .select("id, name, username, course, batch, status, phone, avatar_url, email, created_at");

      if (filters) {
        if (filters.batches && filters.batches.length > 0) {
          query = query.in("batch", filters.batches);
        } else if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
      }

      const { data, error } = await query;
      if (error) return { data: null, error: new Error(error.message) };
      return { data: (data || []) as unknown as DBStudent[], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  // ── Batches ──────────────────────────────────────────────────────────────────

  /**
   * Fetches batches filtered by instructor name.
   */
  async getRawBatches(filters?: {
    instructorName?: string;
  }): Promise<RepositoryResult<DBBatch[]>> {
    try {
      let query = this.supabase
        .from("batches")
        .select("id, title, code, status, schedule_days, schedule_time, duration, date_range, instructor_name, theme, created_at")
        .order("created_at", { ascending: true });

      if (filters?.instructorName) {
        query = query.ilike("instructor_name", `%${filters.instructorName}%`);
      }

      const { data, error } = await query;
      if (error) return { data: null, error: new Error(error.message) };
      return { data: (data || []) as unknown as DBBatch[], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  // ── Enrolled Courses ─────────────────────────────────────────────────────────

  /**
   * Fetches enrolled_courses rows containing module progress and scores.
   */
  async getRawEnrolledCourses(filters?: {
    batchIds?: string[];
    studentIds?: string[];
  }): Promise<RepositoryResult<Array<{
    id: string;
    student_id: string;
    course_id: string;
    batch_id: string;
    progress_percent: number;
    modules_completed: number;
    total_modules: number;
    created_at: string;
  }>>> {
    try {
      let query = this.supabase
        .from("enrolled_courses")
        .select("id, student_id, course_id, batch_id, progress_percent, modules_completed, total_modules, created_at");

      if (filters) {
        if (filters.batchIds && filters.batchIds.length > 0) {
          query = query.in("batch_id", filters.batchIds);
        }
        if (filters.studentIds && filters.studentIds.length > 0) {
          query = query.in("student_id", filters.studentIds);
        }
      }

      const { data, error } = await query;
      if (error) return { data: null, error: new Error(error.message) };
      return { data: (data || []) as any, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
