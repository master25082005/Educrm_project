import { 
  getCurrentTrainerAction,
  getTrainerConversations,
  getConversationMessagesAction,
  sendTrainerMessageAction,
  editTrainerMessageAction,
  deleteTrainerMessageAction,
  markConversationSeenAction,
  updateTypingStatusAction,
  updatePresenceStatusAction,
  getUsersForNewChatAction,
  createConversationAction,
  getConversationKPIsAction,
  getTrainerAliasesAction
} from "@/app/trainer/messages/actions";
import { User, Conversation, Message } from "@/types/messages";

export const DEFAULT_SYSTEM_USERS: User[] = [];

export async function getCurrentUser(): Promise<User | null> {
  return await getCurrentTrainerAction();
}

export async function searchUsers(query: string, currentUserId: string): Promise<User[]> {
  return await getUsersForNewChatAction(query);
}

export async function getUsersForNewChat(query: string, currentUserId: string): Promise<User[]> {
  return await getUsersForNewChatAction(query);
}

export async function createConversation(
  currentUserId: string,
  targetUserId: string
): Promise<string | null> {
  return await createConversationAction(targetUserId);
}

export async function getConversations(currentUserId: string): Promise<Conversation[]> {
  return await getTrainerConversations();
}

export async function getMessages(
  conversationId: string,
  limit: number = 50,
  beforeTimestamp?: string
): Promise<Message[]> {
  return await getConversationMessagesAction(conversationId, limit, beforeTimestamp);
}

export async function sendMessage(
  conversationId: string,
  currentUserId: string,
  messageText: string,
  attachmentUrl?: string
): Promise<Message | null> {
  return await sendTrainerMessageAction(conversationId, messageText, attachmentUrl);
}

export async function editMessage(messageId: string, newMessageText: string): Promise<boolean> {
  return await editTrainerMessageAction(messageId, newMessageText);
}

export async function deleteMessage(messageId: string): Promise<boolean> {
  return await deleteTrainerMessageAction(messageId);
}

export async function markSeen(conversationId: string, currentUserId: string): Promise<void> {
  await markConversationSeenAction(conversationId);
}

export async function updateTyping(
  conversationId: string,
  userId: string,
  isTyping: boolean
): Promise<void> {
  await updateTypingStatusAction(conversationId, isTyping);
}

export async function updatePresence(userId: string, status: "online" | "offline"): Promise<void> {
  await updatePresenceStatusAction(status);
}

export async function getUnreadCount(conversationId: string, currentUserId: string): Promise<number> {
  const convs = await getConversations(currentUserId);
  const conv = convs.find(c => c.id === conversationId);
  return conv ? (conv.unread_count || 0) : 0;
}

export async function getPossibleUserIds(userId: string): Promise<string[]> {
  const aliases = await getTrainerAliasesAction();
  if (aliases.length > 0) return aliases;
  return [userId];
}

export async function getConversationKPIs() {
  return await getConversationKPIsAction();
}
