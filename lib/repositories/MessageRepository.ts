import type { SupabaseClient } from "@supabase/supabase-js";
import type { RepositoryResult } from "../types/database.types";

export interface DBMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  message: string | null;
  message_type: string;
  attachment_url?: string | null;
  edited_at?: string | null;
  deleted: boolean;
  created_at: string;
}

export interface DBMessageStatus {
  message_id: string;
  user_id: string;
  status: "sent" | "delivered" | "seen";
  updated_at: string;
}

export class MessageRepository {
  constructor(private supabase: SupabaseClient) {}

  async findMany(
    conversationId: string,
    limit: number = 50,
    beforeTimestamp?: string
  ): Promise<RepositoryResult<(DBMessage & { message_status?: DBMessageStatus[] })[]>> {
    try {
      let query = this.supabase
        .from("messages")
        .select("*, message_status(*)")
        .eq("conversation_id", conversationId);

      if (beforeTimestamp) {
        query = query.lt("created_at", beforeTimestamp);
      }

      const { data, error } = await query
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async findManyLastMessages(conversationIds: string[]): Promise<RepositoryResult<DBMessage[]>> {
    try {
      if (conversationIds.length === 0) return { data: [], error: null };

      const { data, error } = await this.supabase
        .from("messages")
        .select("id, conversation_id, sender_id, message, message_type, attachment_url, edited_at, deleted, created_at")
        .in("conversation_id", conversationIds)
        .order("created_at", { ascending: false });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async insert(message: Omit<DBMessage, "created_at">): Promise<RepositoryResult<DBMessage>> {
    try {
      const { data, error } = await this.supabase
        .from("messages")
        .insert(message)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async update(messageId: string, updates: Partial<Omit<DBMessage, "id" | "conversation_id" | "sender_id" | "created_at">>): Promise<RepositoryResult<DBMessage>> {
    try {
      const { data, error } = await this.supabase
        .from("messages")
        .update(updates)
        .eq("id", messageId)
        .select()
        .single();

      if (error) return { data: null, error: new Error(error.message) };
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async upsertStatuses(upserts: DBMessageStatus[]): Promise<RepositoryResult<void>> {
    try {
      if (upserts.length === 0) return { data: undefined, error: null };
      const { error } = await this.supabase
        .from("message_status")
        .upsert(upserts, { onConflict: "message_id,user_id" });

      if (error) return { data: null, error: new Error(error.message) };
      return { data: undefined, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async getUnreadMessages(conversationId: string, aliases: string[]): Promise<RepositoryResult<{ id: string }[]>> {
    try {
      const { data, error } = await this.supabase
        .from("messages")
        .select("id")
        .eq("conversation_id", conversationId)
        .not("sender_id", "in", `(${aliases.map((id) => `"${id}"`).join(",")})`)
        .eq("deleted", false);

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async getUnreadStatuses(messageIds: string[], aliases: string[]): Promise<RepositoryResult<{ message_id: string }[]>> {
    try {
      if (messageIds.length === 0) return { data: [], error: null };
      const { data, error } = await this.supabase
        .from("message_status")
        .select("message_id")
        .in("message_id", messageIds)
        .in("user_id", aliases)
        .eq("status", "seen");

      if (error) return { data: null, error: new Error(error.message) };
      return { data: data || [], error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  async getUnreadCountsForConversations(
    conversationIds: string[],
    aliases: string[]
  ): Promise<RepositoryResult<{ conversation_id: string; unread_count: number }[]>> {
    try {
      if (conversationIds.length === 0) return { data: [], error: null };

      // 1. Fetch all non-deleted messages in these conversations
      const { data: allMessages, error: msgError } = await this.supabase
        .from("messages")
        .select("id, conversation_id, sender_id")
        .in("conversation_id", conversationIds)
        .eq("deleted", false);

      if (msgError) return { data: null, error: new Error(msgError.message) };
      if (!allMessages || allMessages.length === 0) {
        return { data: conversationIds.map((c) => ({ conversation_id: c, unread_count: 0 })), error: null };
      }

      const aliasSet = new Set(aliases.map((a) => a.toLowerCase().trim()));
      // Filter out messages sent by current user/aliases
      const incomingMessages = allMessages.filter(
        (m) => !aliasSet.has((m.sender_id || "").toLowerCase().trim())
      );

      if (incomingMessages.length === 0) {
        return { data: conversationIds.map((c) => ({ conversation_id: c, unread_count: 0 })), error: null };
      }

      const incomingMsgIds = incomingMessages.map((m) => m.id);

      // 2. Fetch seen statuses
      const { data: seenStatuses } = await this.supabase
        .from("message_status")
        .select("message_id")
        .in("message_id", incomingMsgIds)
        .in("user_id", aliases)
        .eq("status", "seen");

      const seenIdSet = new Set((seenStatuses || []).map((s) => s.message_id));

      // 3. Count unread per conversation
      const countMap = new Map<string, number>();
      incomingMessages.forEach((m) => {
        if (!seenIdSet.has(m.id)) {
          countMap.set(m.conversation_id, (countMap.get(m.conversation_id) || 0) + 1);
        }
      });

      const result = conversationIds.map((cId) => ({
        conversation_id: cId,
        unread_count: countMap.get(cId) || 0,
      }));

      return { data: result, error: null };
    } catch (err: any) {
      return { data: null, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
}
