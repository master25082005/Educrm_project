import type { SupabaseClient } from "@supabase/supabase-js";
import type { RepositoryResult } from "../types/database.types";

export interface DBUserPresence {
  user_id: string;
  status: "online" | "offline";
  last_seen: string;
}

export interface DBTypingStatus {
  conversation_id: string;
  user_id: string;
  is_typing: boolean;
  updated_at: string;
}

export class PresenceRepository {
  constructor(private supabase: SupabaseClient) {}

  async updateTyping(
    conversationId: string,
    userId: string,
    isTyping: boolean
  ): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase.from("typing_status").upsert(
        {
          conversation_id: conversationId,
          user_id: userId,
          is_typing: isTyping,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "conversation_id,user_id" }
      );

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async updatePresence(userId: string, status: "online" | "offline"): Promise<RepositoryResult<void>> {
    try {
      const { error } = await this.supabase.from("user_presence").upsert(
        { user_id: userId, status, last_seen: new Date().toISOString() },
        { onConflict: "user_id" }
      );

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findPresenceForUsers(userIds: string[]): Promise<RepositoryResult<DBUserPresence[]>> {
    try {
      if (userIds.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("user_presence")
        .select("*")
        .in("user_id", userIds);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findTypingForConversation(conversationId: string): Promise<RepositoryResult<DBTypingStatus[]>> {
    try {
      const { data, error } = await this.supabase
        .from("typing_status")
        .select("*")
        .eq("conversation_id", conversationId)
        .eq("is_typing", true);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
