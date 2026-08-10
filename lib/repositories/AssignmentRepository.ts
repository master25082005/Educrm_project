import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBAssignment, RepositoryResult } from "../types/database.types";

export class AssignmentRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: {
    studentId?: string;
    batch?: string;
    course?: string;
    status?: string;
    title?: string;
  }): Promise<RepositoryResult<DBAssignment[]>> {
    try {
      let query = this.supabase.from("assignments").select("*");

      if (filters) {
        if (filters.studentId) {
          query = query.eq("student_id", filters.studentId);
        }
        if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
        if (filters.course) {
          query = query.eq("course", filters.course);
        }
        if (filters.status) {
          query = query.eq("status", filters.status);
        }
        if (filters.title) {
          query = query.eq("title", filters.title);
        }
      }

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findManyForBatches(batchNames: string[]): Promise<RepositoryResult<DBAssignment[]>> {
    try {
      if (batchNames.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("assignments")
        .select("*")
        .in("batch", batchNames)
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: string): Promise<RepositoryResult<DBAssignment | null>> {
    try {
      const { data, error } = await this.supabase
        .from("assignments")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insert(assignment: Omit<DBAssignment, "id" | "created_at">): Promise<RepositoryResult<DBAssignment>> {
    try {
      const { data, error } = await this.supabase
        .from("assignments")
        .insert(assignment)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insertMany(assignments: Omit<DBAssignment, "id" | "created_at">[]): Promise<RepositoryResult<DBAssignment[]>> {
    try {
      if (!assignments || assignments.length === 0) return { data: [], error: null };
      
      const { data, error } = await this.supabase
        .from("assignments")
        .insert(assignments)
        .select();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(id: string, updates: Partial<Omit<DBAssignment, "id" | "created_at">>): Promise<RepositoryResult<DBAssignment>> {
    try {
      const { data, error } = await this.supabase
        .from("assignments")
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

  async updateMany(filters: { title: string; batch: string }, updates: Partial<Omit<DBAssignment, "id" | "created_at">>): Promise<RepositoryResult<DBAssignment[]>> {
    try {
      const { data, error } = await this.supabase
        .from("assignments")
        .update(updates)
        .eq("title", filters.title)
        .eq("batch", filters.batch)
        .select();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async delete(id: string): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("assignments")
        .delete()
        .eq("id", id);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async deleteMany(filters: { title: string; batch: string }): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("assignments")
        .delete()
        .eq("title", filters.title)
        .eq("batch", filters.batch);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
