import type { SupabaseClient } from "@supabase/supabase-js";
import type { RepositoryResult } from "../types/database.types";

export interface DBConversation {
  id: string;
  type: string | null;
  name?: string | null;
  created_by: string | null;
  created_at: string;
}

export interface DBConversationMember {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  left_at: string | null;
  is_muted: boolean;
  created_at: string;
  updated_at: string;
}

export class ConversationRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(userIds: string[]): Promise<RepositoryResult<DBConversation[]>> {
    try {
      if (userIds.length === 0) return { data: [], error: null };
      
      // 1. Get all conversation memberships for these user aliases
      const { data: memberships, error: memError } = await this.supabase
        .from("conversation_members")
        .select("conversation_id")
        .in("user_id", userIds);

      if (memError) return { data: null, error: new Error(memError.message) };
      if (!memberships || memberships.length === 0) return { data: [], error: null };

      const convIds = Array.from(new Set(memberships.map((m) => m.conversation_id)));

      // 2. Fetch conversations
      const { data: conversations, error: convError } = await this.supabase
        .from("conversations")
        .select("id, type, created_by, created_at")
        .in("id", convIds);

      if (convError) return { data: null, error: new Error(convError.message) };
      return { data: conversations || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findById(id: string): Promise<RepositoryResult<DBConversation | null>> {
    try {
      const { data, error } = await this.supabase
        .from("conversations")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findMembers(conversationId: string): Promise<RepositoryResult<DBConversationMember[]>> {
    try {
      const { data, error } = await this.supabase
        .from("conversation_members")
        .select("*")
        .eq("conversation_id", conversationId);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findMembersForConversations(conversationIds: string[]): Promise<RepositoryResult<DBConversationMember[]>> {
    try {
      if (conversationIds.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("conversation_members")
        .select("*")
        .in("conversation_id", conversationIds);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async create(conversation: { id: string; type: string; created_by: string }): Promise<RepositoryResult<DBConversation>> {
    try {
      const { data, error } = await this.supabase
        .from("conversations")
        .insert(conversation)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async addMember(member: { id: string; conversation_id: string; user_id: string }): Promise<RepositoryResult<DBConversationMember>> {
    try {
      const { data, error } = await this.supabase
        .from("conversation_members")
        .insert(member)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
