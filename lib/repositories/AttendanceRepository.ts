import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBAttendanceRecord, RepositoryResult } from "../types/database.types";

export class AttendanceRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: {
    studentId?: string;
    date?: string;
    batch?: string;
    course?: string;
  }): Promise<RepositoryResult<DBAttendanceRecord[]>> {
    try {
      let query = this.supabase.from("attendance_records").select("*");

      if (filters) {
        if (filters.studentId) {
          query = query.eq("student_id", filters.studentId);
        }
        if (filters.date) {
          query = query.eq("date", filters.date);
        }
        if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
        if (filters.course) {
          query = query.eq("course", filters.course);
        }
      }

      const { data, error } = await query.order("date", { ascending: false });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insert(record: Omit<DBAttendanceRecord, "id" | "created_at">): Promise<RepositoryResult<DBAttendanceRecord>> {
    try {
      const { data, error } = await this.supabase
        .from("attendance_records")
        .insert(record)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async upsert(record: Omit<DBAttendanceRecord, "id" | "created_at"> & { id?: number }): Promise<RepositoryResult<DBAttendanceRecord>> {
    try {
      const { data, error } = await this.supabase
        .from("attendance_records")
        .upsert(record, { onConflict: "id" })
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async upsertMany(records: (Omit<DBAttendanceRecord, "id" | "created_at"> & { id?: number })[]): Promise<RepositoryResult<DBAttendanceRecord[]>> {
    try {
      const { data, error } = await this.supabase
        .from("attendance_records")
        .upsert(records)
        .select();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async delete(id: number): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("attendance_records")
        .delete()
        .eq("id", id);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
