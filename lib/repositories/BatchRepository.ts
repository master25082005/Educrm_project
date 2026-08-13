import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBBatch, RepositoryResult } from "../types/database.types";

export class BatchRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: { instructorName?: string; status?: string; title?: string }): Promise<RepositoryResult<DBBatch[]>> {
    try {
      let query = this.supabase.from("batches").select("*");

      if (filters) {
        if (filters.instructorName) {
          query = query.eq("instructor_name", filters.instructorName);
        }
        if (filters.status) {
          query = query.eq("status", filters.status);
        }
        if (filters.title) {
          query = query.eq("title", filters.title);
        }
      }

      const { data, error } = await query.order("title", { ascending: true });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: string): Promise<RepositoryResult<DBBatch>> {
    try {
      const { data, error } = await this.supabase
        .from("batches")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findManyByStudentUsername(studentUsername: string): Promise<RepositoryResult<DBBatch[]>> {
    try {
      const { data, error } = await this.supabase
        .from("enrolled_courses")
        .select(`
          batch_id,
          batches (*)
        `)
        .eq("student_id", studentUsername);

      if (error) return { data: null, error: new Error(error.message) };
      
      const batchesList = (data || [])
        .map((row: any) => row.batches)
        .filter((b): b is DBBatch => b !== null);

      return { data: batchesList, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findTrainerBatches(instructorName: string): Promise<RepositoryResult<DBBatch[]>> {
    try {
      // Fetch all batches; normalization and instructor name matching will happen in the service layer
      const { data, error } = await this.supabase
        .from("batches")
        .select("*")
        .order("title", { ascending: true });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listStudentsForBatches(batchIds: string[]): Promise<RepositoryResult<any[]>> {
    try {
      if (batchIds.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("enrolled_courses")
        .select("batch_id, student_id")
        .in("batch_id", batchIds);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listBatchStudents(batchId: string): Promise<RepositoryResult<any[]>> {
    try {
      // Query enrolled_courses joined with students and student attendance records
      const { data, error } = await this.supabase
        .from("enrolled_courses")
        .select(`
          student_id,
          progress_percent,
          students (
            id,
            name,
            username,
            course,
            attendance_records (
              status,
              date,
              batch
            )
          )
        `)
        .eq("batch_id", batchId);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
