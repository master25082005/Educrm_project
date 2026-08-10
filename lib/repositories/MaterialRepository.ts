import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBStudyMaterial, RepositoryResult } from "../types/database.types";

export class MaterialRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: {
    uploadedBy?: string;
    course?: string;
    batch?: string;
  }): Promise<RepositoryResult<DBStudyMaterial[]>> {
    try {
      let query = this.supabase.from("study_materials").select("*");

      if (filters) {
        if (filters.uploadedBy) {
          query = query.eq("uploaded_by", filters.uploadedBy);
        }
        if (filters.course) {
          query = query.eq("course", filters.course);
        }
        if (filters.batch) {
          query = query.eq("batch", filters.batch);
        }
      }

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: number): Promise<RepositoryResult<DBStudyMaterial | null>> {
    try {
      const { data, error } = await this.supabase
        .from("study_materials")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insert(material: Omit<DBStudyMaterial, "id" | "created_at">): Promise<RepositoryResult<DBStudyMaterial>> {
    try {
      const { data, error } = await this.supabase
        .from("study_materials")
        .insert(material)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(id: number, updates: Partial<Omit<DBStudyMaterial, "id" | "created_at">>): Promise<RepositoryResult<DBStudyMaterial>> {
    try {
      const { data, error } = await this.supabase
        .from("study_materials")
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
        .from("study_materials")
        .delete()
        .eq("id", id);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
