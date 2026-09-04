import { ConversationRepository } from "../repositories/ConversationRepository";
import { MessageRepository, DBMessage } from "../repositories/MessageRepository";
import { PresenceRepository, DBUserPresence } from "../repositories/PresenceRepository";
import { UserRepository } from "../repositories/UserRepository";
import { MessageMapper } from "../mappers/MessageMapper";
import type { User, Conversation, Message } from "../../types/messages";

export class MessageService {
  constructor(
    private conversationRepo: ConversationRepository,
    private messageRepo: MessageRepository,
    private presenceRepo: PresenceRepository,
    private userRepo: UserRepository
  ) {}

  /**
   * Helper to ensure user ID exists in the users table to prevent FK errors
   */
  private async ensureUserExists(userId: string): Promise<void> {
    try {
      const existing = await this.userRepo.findById(userId);
      if (!existing.data) {
        // Safe insert into public.users if not found
        const { error } = await (this.userRepo as any).supabase
          .from("users")
          .upsert({
            id: userId,
            name: `User ${userId.slice(0, 8)}`,
            email: userId.includes("@") ? userId : `${userId}@educrm.ai`,
            role: "Student",
            status: "Active"
          }, { onConflict: "id" });
        if (error) console.warn("Failed to create missing user profile:", error.message);
      }
    } catch (e) {
      console.warn("ensureUserExists error:", e);
    }
  }

  /**
   * Fetches conversation list in bulk with all member profiles, last messages, and unread counts resolved in parallel.
   */
  async getConversations(currentUserId: string): Promise<Conversation[]> {
    const cId = currentUserId.trim();
    
    // Resolve all possible aliases for current user (UUID, email, name)
    const userProfileRes = await this.userRepo.findById(cId);
    const userProfile = userProfileRes.data || (await this.userRepo.findByEmail(cId)).data;
    const possibleUserIds = Array.from(new Set([
      cId,
      userProfile?.id,
      userProfile?.email
    ].filter(Boolean) as string[]));

    // 1. Fetch conversations for this user
    const convsRes = await this.conversationRepo.findMany(possibleUserIds);
    if (convsRes.error) throw convsRes.error;
    const conversations = convsRes.data || [];
    if (conversations.length === 0) return [];

    const convIds = conversations.map(c => c.id);

    // 2. Fetch memberships for all conversations in bulk
    const membersRes = await this.conversationRepo.findMembersForConversations(convIds);
    if (membersRes.error) throw membersRes.error;
    const allMembers = membersRes.data || [];

    // Resolve other member IDs
    const myIdSet = new Set(possibleUserIds.map(i => i.toLowerCase()));
    const otherUserIds = Array.from(new Set(
      allMembers
        .filter(m => !myIdSet.has((m.user_id || "").toLowerCase()))
        .map(m => m.user_id)
    ));

    // 3. Fetch user profiles of other members in bulk
    const usersRes = await this.userRepo.findAllUsers();
    const usersData = usersRes.data || [];

    // Fetch presence of these users in bulk
    let presenceData: DBUserPresence[] = [];
    try {
      const presenceRes = await this.presenceRepo.findPresenceForUsers(otherUserIds);
      presenceData = presenceRes.data || [];
    } catch {
      presenceData = [];
    }
    const presenceMap = new Map(presenceData.map(p => [p.user_id, p]));

    const usersMap = new Map<string, User>();
    usersData.forEach(u => {
      const uiUser = MessageMapper.toUIUser(u, presenceMap.get(u.id) || presenceMap.get(u.email));
      usersMap.set(u.id, uiUser);
      if (u.email) usersMap.set(u.email, uiUser);
    });

    // 4. Fetch last messages in bulk
    const lastMsgRes = await this.messageRepo.findManyLastMessages(convIds);
    const allLastMsgs = lastMsgRes.data || [];
    const lastMsgMap = new Map<string, DBMessage>();
    allLastMsgs.forEach(m => {
      if (!lastMsgMap.has(m.conversation_id)) {
        lastMsgMap.set(m.conversation_id, m);
      }
    });

    // 5. Fetch unread counts in bulk
    const unreadRes = await this.messageRepo.getUnreadCountsForConversations(convIds, possibleUserIds);
    const allUnreads = unreadRes.data || [];
    const unreadCountsMap = new Map<string, number>();
    allUnreads.forEach(u => {
      unreadCountsMap.set(u.conversation_id, u.unread_count);
    });

    // 6. Assemble and return results
    return conversations.map(c => {
      const otherMembership = allMembers.find(m => m.conversation_id === c.id && !myIdSet.has((m.user_id || "").toLowerCase()));
      const otherUser = otherMembership
        ? (usersMap.get(otherMembership.user_id) || {
            id: otherMembership.user_id,
            name: otherMembership.user_id.includes("@") ? otherMembership.user_id.split("@")[0] : "User",
            email: otherMembership.user_id.includes("@") ? otherMembership.user_id : "",
            role: "User",
            avatar: ""
          })
        : undefined;
      const lastDbMsg = lastMsgMap.get(c.id);
      const lastMsg = lastDbMsg ? MessageMapper.toUIMessage(lastDbMsg) : undefined;
      const unreadCount = unreadCountsMap.get(c.id) || 0;

      return MessageMapper.toUIConversation(c, otherUser, lastMsg, unreadCount);
    });
  }

  /**
   * Fetches messages in a conversation
   */
  async getMessages(
    conversationId: string,
    limit: number = 50,
    beforeTimestamp?: string
  ): Promise<Message[]> {
    const res = await this.messageRepo.findMany(conversationId, limit, beforeTimestamp);
    if (res.error) throw res.error;

    return (res.data || []).reverse().map(row => {
      return MessageMapper.toUIMessage(row, row.message_status || []);
    });
  }

  /**
   * Sends a message (compensating transaction for attachment handled inside server action if needed)
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    messageText: string,
    attachmentUrl?: string
  ): Promise<Message> {
    const cId = senderId.trim();
    if (!cId || !conversationId) throw new Error("Invalid parameters to send message.");

    const msgType: "text" | "image" | "pdf" | "document" = attachmentUrl
      ? attachmentUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i)
        ? "image"
        : attachmentUrl.match(/\.pdf$/i)
        ? "pdf"
        : "document"
      : "text";

    const payload = {
      id: crypto.randomUUID(),
      conversation_id: conversationId,
      sender_id: cId,
      message: messageText || (attachmentUrl ? "Attachment" : ""),
      message_type: msgType,
      attachment_url: attachmentUrl || null,
      deleted: false
    };

    // Ensure sender user exists in the DB
    await this.ensureUserExists(cId);

    const res = await this.messageRepo.insert(payload);
    if (res.error) throw res.error;
    if (!res.data) throw new Error("Database insert returned empty result.");

    return MessageMapper.toUIMessage(res.data);
  }

  /**
   * Edits a message
   */
  async editMessage(messageId: string, newMessageText: string): Promise<boolean> {
    const res = await this.messageRepo.update(messageId, {
      message: newMessageText,
      edited_at: new Date().toISOString()
    });
    return !res.error && !!res.data;
  }

  /**
   * Deletes a message (soft delete in ERP table)
   */
  async deleteMessage(messageId: string): Promise<boolean> {
    const res = await this.messageRepo.update(messageId, { deleted: true });
    return !res.error && !!res.data;
  }

  /**
   * Marks unread messages in a conversation as seen
   */
  async markSeen(conversationId: string, currentUserId: string): Promise<void> {
    const cId = currentUserId.trim();
    const userProfileRes = await this.userRepo.findById(cId);
    const userProfile = userProfileRes.data || (await this.userRepo.findByEmail(cId)).data;
    const possibleUserIds = Array.from(new Set([
      cId,
      userProfile?.id,
      userProfile?.email
    ].filter(Boolean) as string[]));

    const unreadRes = await this.messageRepo.getUnreadMessages(conversationId, possibleUserIds);
    if (unreadRes.error || !unreadRes.data || unreadRes.data.length === 0) return;

    const upserts = unreadRes.data.map(m => ({
      message_id: m.id,
      user_id: cId,
      status: "seen" as const,
      updated_at: new Date().toISOString()
    }));

    await this.messageRepo.upsertStatuses(upserts);
  }

  /**
   * Updates typing indicator status
   */
  async updateTyping(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    try {
      await this.presenceRepo.updateTyping(conversationId, userId, isTyping);
    } catch {
      // Gracefully ignore if presence table is optional
    }
  }

  /**
   * Updates online presence status
   */
  async updatePresence(userId: string, status: "online" | "offline"): Promise<void> {
    try {
      await this.presenceRepo.updatePresence(userId, status);
    } catch {
      // Gracefully ignore if presence table is optional
    }
  }

  /**
   * Gets unread count for a single conversation
   */
  async getUnreadCount(conversationId: string, currentUserId: string): Promise<number> {
    const cId = currentUserId.trim();
    const userProfileRes = await this.userRepo.findById(cId);
    const userProfile = userProfileRes.data || (await this.userRepo.findByEmail(cId)).data;
    const possibleUserIds = Array.from(new Set([
      cId,
      userProfile?.id,
      userProfile?.email
    ].filter(Boolean) as string[]));

    const unreadRes = await this.messageRepo.getUnreadCountsForConversations([conversationId], possibleUserIds);
    return unreadRes.data?.[0]?.unread_count || 0;
  }

  /**
   * Searches and retrieves users cross-referenced with presence
   */
  async getUsersForNewChat(query: string, currentUserId: string): Promise<User[]> {
    const cId = currentUserId.trim();
    const userProfileRes = await this.userRepo.findById(cId);
    const userProfile = userProfileRes.data || (await this.userRepo.findByEmail(cId)).data;
    const myAliases = new Set([cId, userProfile?.id, userProfile?.email].filter(Boolean).map(a => a?.toLowerCase()));

    const usersRes = await this.userRepo.findAllUsers();
    if (usersRes.error) throw usersRes.error;

    let filtered = (usersRes.data || []).filter(u => !myAliases.has(u.id.toLowerCase()) && !myAliases.has((u.email || "").toLowerCase()));

    if (query.trim()) {
      const q = query.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.role || "").toLowerCase().includes(q)
      );
    }

    let presenceData: DBUserPresence[] = [];
    try {
      const otherIds = filtered.map(u => u.id);
      const presenceRes = await this.presenceRepo.findPresenceForUsers(otherIds);
      presenceData = presenceRes.data || [];
    } catch {
      presenceData = [];
    }
    const presenceMap = new Map(presenceData.map(p => [p.user_id, p]));

    return filtered.map(u => MessageMapper.toUIUser(u, presenceMap.get(u.id)));
  }

  /**
   * Direct conversation creator
   */
  async createConversation(currentUserId: string, targetUserId: string): Promise<string> {
    const cId = currentUserId.trim();
    const tId = targetUserId.trim();

    // Resolve current user aliases
    const userProfileRes = await this.userRepo.findById(cId);
    const userProfile = userProfileRes.data || (await this.userRepo.findByEmail(cId)).data;
    const possibleUserIds = Array.from(new Set([
      cId,
      userProfile?.id,
      userProfile?.email
    ].filter(Boolean) as string[]));

    // Resolve target user aliases
    const targetProfileRes = await this.userRepo.findById(tId);
    const targetProfile = targetProfileRes.data || (await this.userRepo.findByEmail(tId)).data;
    const possibleTargetIds = Array.from(new Set([
      tId,
      targetProfile?.id,
      targetProfile?.email
    ].filter(Boolean) as string[]));

    // Look for existing direct conversation
    const convsRes = await this.conversationRepo.findMany(possibleUserIds);
    if (convsRes.data && convsRes.data.length > 0) {
      const convIds = convsRes.data.map(c => c.id);
      const membersRes = await this.conversationRepo.findMembersForConversations(convIds);
      if (membersRes.data) {
        for (const conv of convsRes.data) {
          if (conv.type === "direct") {
            const memberIds = membersRes.data
              .filter(m => m.conversation_id === conv.id)
              .map(m => m.user_id.toLowerCase());
            const hasCurrentUser = memberIds.some(id => possibleUserIds.map(p => p.toLowerCase()).includes(id));
            const hasTargetUser = memberIds.some(id => possibleTargetIds.map(p => p.toLowerCase()).includes(id));
            if (hasCurrentUser && hasTargetUser) {
              return conv.id;
            }
          }
        }
      }
    }

    const newConvId = crypto.randomUUID();

    // Ensure both users exist in users table
    await this.ensureUserExists(cId);
    await this.ensureUserExists(tId);

    const convRes = await this.conversationRepo.create({
      id: newConvId,
      type: "direct",
      created_by: cId
    });
    if (convRes.error) throw convRes.error;

    await this.conversationRepo.addMember({
      conversation_id: newConvId,
      user_id: cId
    });

    await this.conversationRepo.addMember({
      conversation_id: newConvId,
      user_id: tId
    });

    return newConvId;
  }
}

