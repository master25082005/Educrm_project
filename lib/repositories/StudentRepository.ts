import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBStudent, RepositoryResult } from "../types/database.types";

export class StudentRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: {
    course?: string;
    batch?: string;
    status?: string;
    searchQuery?: string;
  }): Promise<RepositoryResult<DBStudent[]>> {
    try {
      let query = this.supabase
        .from("students")
        .select(`
          *,
          enrolled_courses (
            *,
            batches (*)
          )
        `);

      if (filters) {
        if (filters.course) {
          query = query.eq("course", filters.course);
        }
        if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
        if (filters.status) {
          query = query.eq("status", filters.status);
        }
        if (filters.searchQuery) {
          query = query.or(`name.ilike.%${filters.searchQuery}%,username.ilike.%${filters.searchQuery}%`);
        }
      }

      const { data, error } = await query.order("name", { ascending: true });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: number): Promise<RepositoryResult<DBStudent>> {
    try {
      const { data, error } = await this.supabase
        .from("students")
        .select(`
          *,
          enrolled_courses (
            *,
            batches (*)
          )
        `)
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data as DBStudent, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findByUsername(username: string): Promise<RepositoryResult<DBStudent>> {
    try {
      const { data, error } = await this.supabase
        .from("students")
        .select(`
          *,
          enrolled_courses (
            *,
            batches (*)
          )
        `)
        .eq("username", username)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data as DBStudent, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findManyByUsernames(usernames: string[]): Promise<RepositoryResult<DBStudent[]>> {
    try {
      if (usernames.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("students")
        .select("*")
        .in("username", usernames);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insert(student: Omit<DBStudent, "id" | "created_at">): Promise<RepositoryResult<DBStudent>> {
    try {
      const { data, error } = await this.supabase
        .from("students")
        .insert(student)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insertMany(students: Omit<DBStudent, "id" | "created_at">[]): Promise<RepositoryResult<DBStudent[]>> {
    try {
      const { data, error } = await this.supabase
        .from("students")
        .insert(students)
        .select();

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(username: string, updates: Partial<Omit<DBStudent, "id" | "username" | "created_at">>): Promise<RepositoryResult<DBStudent>> {
    try {
      const { data, error } = await this.supabase
        .from("students")
        .update(updates)
        .eq("username", username)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async delete(username: string): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("students")
        .delete()
        .eq("username", username);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async bulkDelete(usernames: string[]): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("students")
        .delete()
        .in("username", usernames);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async bulkUpdateStatus(usernames: string[], status: string): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("students")
        .update({ status })
        .in("username", usernames);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
