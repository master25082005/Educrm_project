import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBBatch, DBAttendanceRecord, RepositoryResult } from "../types/database.types";

export class ClassRepository {
  constructor(private supabase: SupabaseClient) {}

  async getBatches(): Promise<RepositoryResult<DBBatch[]>> {
    try {
      const { data, error } = await this.supabase
        .from("batches")
        .select("*");

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listStudentsForBatches(batchIds: string[]): Promise<RepositoryResult<any[]>> {
    try {
      const { data, error } = await this.supabase
        .from("enrolled_courses")
        .select(`
          batch_id,
          student_id,
          students (
            id,
            name,
            username,
            course
          )
        `)
        .in("batch_id", batchIds);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listAttendanceRecordsForBatches(batchNames: string[]): Promise<RepositoryResult<DBAttendanceRecord[]>> {
    try {
      const { data, error } = await this.supabase
        .from("attendance_records")
        .select("*")
        .in("batch", batchNames);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listBatchStudents(batchId: string): Promise<RepositoryResult<any[]>> {
    try {
      const { data, error } = await this.supabase
        .from("enrolled_courses")
        .select(`
          student_id,
          students (
            id,
            name,
            username,
            course
          )
        `)
        .eq("batch_id", batchId);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async listAttendanceRecords(batchName: string): Promise<RepositoryResult<DBAttendanceRecord[]>> {
    try {
      const { data, error } = await this.supabase
        .from("attendance_records")
        .select("*")
        .eq("batch", batchName);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
