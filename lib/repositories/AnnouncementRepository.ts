import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBAnnouncement, RepositoryResult } from "../types/database.types";

export class AnnouncementRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(filters?: {
    sender?: string;
    targetAudience?: string;
    status?: string;
    type?: string;
    priority?: string;
  }): Promise<RepositoryResult<DBAnnouncement[]>> {
    try {
      let query = this.supabase.from("announcements").select("*");

      if (filters) {
        if (filters.sender) {
          query = query.eq("sender", filters.sender);
        }
        if (filters.targetAudience) {
          query = query.or(`target_audience.eq.${filters.targetAudience},target_audience.eq.All Students`);
        }
        if (filters.status) {
          const s = filters.status.toLowerCase();
          if (s.startsWith("draft")) {
            query = query.or("status.eq.Draft,status.eq.draft,status.eq.Drafts");
          } else if (s.startsWith("publish")) {
            query = query.or("status.eq.Published,status.eq.published");
          } else if (s.startsWith("schedule")) {
            query = query.or("status.eq.Scheduled,status.eq.scheduled");
          } else if (s.startsWith("expire")) {
            query = query.or("status.eq.Expired,status.eq.expired");
          } else {
            query = query.eq("status", filters.status);
          }
        }
        if (filters.type) {
          query = query.eq("type", filters.type);
        }
        if (filters.priority) {
          query = query.eq("priority", filters.priority);
        }
      }

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: string): Promise<RepositoryResult<DBAnnouncement | null>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async create(announcement: Omit<DBAnnouncement, "id" | "created_at">): Promise<RepositoryResult<DBAnnouncement>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .insert(announcement)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(id: string, updates: Partial<Omit<DBAnnouncement, "id" | "created_at">>): Promise<RepositoryResult<DBAnnouncement>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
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

  async delete(id: string): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase
        .from("announcements")
        .delete()
        .eq("id", id);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findPinned(): Promise<RepositoryResult<DBAnnouncement[]>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .select("*")
        .eq("pin_to_top", true)
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findPublished(): Promise<RepositoryResult<DBAnnouncement[]>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .select("*")
        .eq("status", "Published")
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findScheduled(): Promise<RepositoryResult<DBAnnouncement[]>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .select("*")
        .eq("status", "Scheduled")
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findDrafts(): Promise<RepositoryResult<DBAnnouncement[]>> {
    try {
      const { data, error } = await this.supabase
        .from("announcements")
        .select("*")
        .eq("status", "Draft")
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
