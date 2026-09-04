"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
import { MessageMapper } from "@/lib/mappers/MessageMapper";
import type { User, Conversation, Message } from "@/types/messages";

/**
 * Helper to initialize wired MessageService using authenticated user session
 */
async function getMessageService() {
  const supabase = await createSupabaseServerClient();
  const authUser = await getCurrentUser(supabase);
  const container = createTrainerContainer(supabase);
  return { supabase, authUser, messageService: container.messageService };
}

/**
 * Action: Fetch the logged-in user's ViewModel
 */
export async function getCurrentMessageUserAction(): Promise<User | null> {
  try {
    const { authUser } = await getMessageService();
    if (!authUser) return null;
    return MessageMapper.toUIUser(authUser);
  } catch (err) {
    console.error("Error in getCurrentMessageUserAction:", err);
    return null;
  }
}

/**
 * Action: Load conversations for the authenticated user
 */
export async function getConversationsAction(): Promise<Conversation[]> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return [];
    return await messageService.getConversations(authUser.id);
  } catch (err) {
    console.error("Error in getConversationsAction:", err);
    return [];
  }
}

/**
 * Action: Load messages for a conversation
 */
export async function getConversationMessagesAction(
  conversationId: string,
  limit: number = 50,
  beforeTimestamp?: string
): Promise<Message[]> {
  try {
    const { messageService } = await getMessageService();
    return await messageService.getMessages(conversationId, limit, beforeTimestamp);
  } catch (err) {
    console.error("Error in getConversationMessagesAction:", err);
    return [];
  }
}

/**
 * Action: Send a message
 */
export async function sendMessageAction(
  conversationId: string,
  messageText: string,
  attachmentUrl?: string
): Promise<Message | null> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return null;
    return await messageService.sendMessage(
      conversationId,
      authUser.id,
      messageText,
      attachmentUrl
    );
  } catch (err) {
    console.error("Error in sendMessageAction:", err);
    return null;
  }
}

/**
 * Action: Edit a message
 */
export async function editMessageAction(
  messageId: string,
  newMessageText: string
): Promise<boolean> {
  try {
    const { messageService } = await getMessageService();
    return await messageService.editMessage(messageId, newMessageText);
  } catch (err) {
    console.error("Error in editMessageAction:", err);
    return false;
  }
}

/**
 * Action: Delete a message
 */
export async function deleteMessageAction(messageId: string): Promise<boolean> {
  try {
    const { messageService } = await getMessageService();
    return await messageService.deleteMessage(messageId);
  } catch (err) {
    console.error("Error in deleteMessageAction:", err);
    return false;
  }
}

/**
 * Action: Mark conversation seen
 */
export async function markConversationSeenAction(conversationId: string): Promise<void> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return;
    await messageService.markSeen(conversationId, authUser.id);
  } catch (err) {
    console.error("Error in markConversationSeenAction:", err);
  }
}

/**
 * Action: Update typing status
 */
export async function updateTypingStatusAction(
  conversationId: string,
  isTyping: boolean
): Promise<void> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return;
    await messageService.updateTyping(conversationId, authUser.id, isTyping);
  } catch (err) {
    console.error("Error in updateTypingStatusAction:", err);
  }
}

/**
 * Action: Update online presence
 */
export async function updatePresenceStatusAction(status: "online" | "offline"): Promise<void> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return;
    await messageService.updatePresence(authUser.id, status);
  } catch (err) {
    console.error("Error in updatePresenceStatusAction:", err);
  }
}

/**
 * Action: Search users for starting new conversation
 */
export async function getUsersForNewChatAction(query: string): Promise<User[]> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return [];
    return await messageService.getUsersForNewChat(query, authUser.id);
  } catch (err) {
    console.error("Error in getUsersForNewChatAction:", err);
    return [];
  }
}

/**
 * Action: Create or find direct conversation
 */
export async function createConversationAction(targetUserId: string): Promise<string | null> {
  try {
    const { authUser, messageService } = await getMessageService();
    if (!authUser) return null;
    return await messageService.createConversation(authUser.id, targetUserId);
  } catch (err) {
    console.error("Error in createConversationAction:", err);
    return null;
  }
}

/**
 * Action: Get aliases for authenticated user
 */
export async function getUserAliasesAction(): Promise<string[]> {
  try {
    const { authUser } = await getMessageService();
    if (!authUser) return [];
    return Array.from(new Set([authUser.id, authUser.email].filter(Boolean) as string[]));
  } catch (err) {
    console.error("Error in getUserAliasesAction:", err);
    return [];
  }
}
