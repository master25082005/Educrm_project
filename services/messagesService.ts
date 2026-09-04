import { 
  getCurrentMessageUserAction,
  getConversationsAction,
  getConversationMessagesAction,
  sendMessageAction,
  editMessageAction,
  deleteMessageAction,
  markConversationSeenAction,
  updateTypingStatusAction,
  updatePresenceStatusAction,
  getUsersForNewChatAction,
  createConversationAction,
  getUserAliasesAction
} from "@/lib/actions/messageActions";
import { User, Conversation, Message } from "@/types/messages";

export const DEFAULT_SYSTEM_USERS: User[] = [];

export async function getCurrentUser(): Promise<User | null> {
  return await getCurrentMessageUserAction();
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
  return await getConversationsAction();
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
  return await sendMessageAction(conversationId, messageText, attachmentUrl);
}

export async function editMessage(messageId: string, newMessageText: string): Promise<boolean> {
  return await editMessageAction(messageId, newMessageText);
}

export async function deleteMessage(messageId: string): Promise<boolean> {
  return await deleteMessageAction(messageId);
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
  const aliases = await getUserAliasesAction();
  if (aliases.length > 0) return aliases;
  return [userId];
}

export async function getConversationKPIs() {
  const convs = await getConversationsAction();
  return {
    totalConversations: convs.length,
    unreadConversations: convs.filter(c => (c.unread_count || 0) > 0).length,
  };
}
