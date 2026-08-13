import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser, RepositoryResult } from "../types/database.types";

export class UserRepository {
  constructor(private supabase: SupabaseClient) {}

  async findById(id: string): Promise<RepositoryResult<DBUser>> {
    try {
      const { data, error } = await this.supabase
        .from("users")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findByEmail(email: string): Promise<RepositoryResult<DBUser>> {
    try {
      const { data, error } = await this.supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(id: string, updates: Partial<Omit<DBUser, "id" | "created_at">>): Promise<RepositoryResult<DBUser>> {
    try {
      const { data, error } = await this.supabase
        .from("users")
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

  async findManyByIds(ids: string[]): Promise<RepositoryResult<DBUser[]>> {
    try {
      if (ids.length === 0) return { data: [], error: null };
      
      const { data: allUsers, error: allErr } = await this.supabase.from("users").select("*");
      if (allErr) {
        // Direct query attempt
        const { data, error } = await this.supabase
          .from("users")
          .select("*")
          .in("id", ids);
        if (error) return { data: null, error: new Error(error.message) };
        return { data: data || [], error: null };
      }
      
      const idSet = new Set(ids);
      const filtered = (allUsers || []).filter(u => idSet.has(u.id) || idSet.has(u.email));
      return { data: filtered, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findAllUsers(): Promise<RepositoryResult<DBUser[]>> {
    try {
      const { data, error } = await this.supabase
        .from("users")
        .select("*");

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
