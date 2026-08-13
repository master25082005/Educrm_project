"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
import { MessageMapper } from "@/lib/mappers/MessageMapper";
import type { User, Conversation, Message } from "@/types/messages";

/**
 * Action: Fetch the logged-in trainer's chat User ViewModel
 */
export async function getCurrentTrainerAction(): Promise<User | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    const dbUserRes = await container.userRepo.findById(trainer.id);
    if (dbUserRes.error || !dbUserRes.data) {
      // Return a synthesized User if no DB profile is found
      return {
        id: trainer.id,
        name: trainer.name,
        email: trainer.email || "",
        role: "Trainer",
        avatar: ""
      };
    }

    return MessageMapper.toUIUser(dbUserRes.data);
  } catch (err) {
    console.error("Error in getCurrentTrainerAction Server Action:", err);
    return null;
  }
}

/**
 * Action: Load all conversations for the authenticated trainer
 */
export async function getTrainerConversations(): Promise<Conversation[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.getConversations(trainer.id);
  } catch (err) {
    console.error("Error in getTrainerConversations Server Action:", err);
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
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.getMessages(conversationId, limit, beforeTimestamp);
  } catch (err) {
    console.error("Error in getConversationMessagesAction Server Action:", err);
    return [];
  }
}

/**
 * Action: Send a message
 */
export async function sendTrainerMessageAction(
  conversationId: string,
  messageText: string,
  attachmentUrl?: string
): Promise<Message | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.sendMessage(
      conversationId,
      trainer.id,
      messageText,
      attachmentUrl
    );
  } catch (err) {
    console.error("Error in sendTrainerMessageAction Server Action:", err);
    return null;
  }
}

/**
 * Action: Edit a message
 */
export async function editTrainerMessageAction(
  messageId: string,
  newMessageText: string
): Promise<boolean> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.editMessage(messageId, newMessageText);
  } catch (err) {
    console.error("Error in editTrainerMessageAction Server Action:", err);
    return false;
  }
}

/**
 * Action: Delete a message
 */
export async function deleteTrainerMessageAction(messageId: string): Promise<boolean> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.deleteMessage(messageId);
  } catch (err) {
    console.error("Error in deleteTrainerMessageAction Server Action:", err);
    return false;
  }
}

/**
 * Action: Mark all messages in a conversation as seen
 */
export async function markConversationSeenAction(conversationId: string): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    await container.messageService.markSeen(conversationId, trainer.id);
  } catch (err) {
    console.error("Error in markConversationSeenAction Server Action:", err);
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
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    await container.messageService.updateTyping(conversationId, trainer.id, isTyping);
  } catch (err) {
    console.error("Error in updateTypingStatusAction Server Action:", err);
  }
}

/**
 * Action: Update trainer online presence status
 */
export async function updatePresenceStatusAction(status: "online" | "offline"): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    await container.messageService.updatePresence(trainer.id, status);
  } catch (err) {
    console.error("Error in updatePresenceStatusAction Server Action:", err);
  }
}

/**
 * Action: Search/Select users to start a new chat
 */
export async function getUsersForNewChatAction(query: string): Promise<User[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.getUsersForNewChat(query, trainer.id);
  } catch (err) {
    console.error("Error in getUsersForNewChatAction Server Action:", err);
    return [];
  }
}

/**
 * Action: Find or create a direct conversation
 */
export async function createConversationAction(targetUserId: string): Promise<string | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.messageService.createConversation(trainer.id, targetUserId);
  } catch (err) {
    console.error("Error in createConversationAction Server Action:", err);
    return null;
  }
}

/**
 * Action: Fetch Conversation KPI Dashboard Statistics (Task 5)
 */
export async function getConversationKPIsAction(): Promise<{
  totalConversations: number;
  unreadConversations: number;
  unreadMessages: number;
  onlineParticipants: number;
  recentConversations: number;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    const convs = await container.messageService.getConversations(trainer.id);

    const totalConversations = convs.length;
    const unreadConversations = convs.filter(c => (c.unread_count || 0) > 0).length;
    const unreadMessages = convs.reduce((acc, c) => acc + (c.unread_count || 0), 0);
    const onlineParticipants = convs.filter(c => c.other_member?.status === "online").length;

    // Recent conversations: activity in the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentConversations = convs.filter(c => {
      const lastActivity = c.last_message?.created_at || c.created_at;
      return new Date(lastActivity) >= sevenDaysAgo;
    }).length;

    return {
      totalConversations,
      unreadConversations,
      unreadMessages,
      onlineParticipants,
      recentConversations
    };
  } catch (err) {
    console.error("Error in getConversationKPIsAction Server Action:", err);
    return {
      totalConversations: 0,
      unreadConversations: 0,
      unreadMessages: 0,
      onlineParticipants: 0,
      recentConversations: 0
    };
  }
}

/**
 * Action: Get all possible aliases for current trainer (id, email, name)
 */
export async function getTrainerAliasesAction(): Promise<string[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    return Array.from(new Set([trainer.id, trainer.email, trainer.name].filter(Boolean) as string[]));
  } catch (err) {
    return [];
  }
}

