import type { User, Conversation, Message, MessageStatus, UserPresence } from "../../types/messages";
import type { DBMessage, DBMessageStatus } from "../repositories/MessageRepository";
import type { DBUserPresence } from "../repositories/PresenceRepository";
import type { DBConversation } from "../repositories/ConversationRepository";

export class MessageMapper {
  /**
   * Maps public.users database row to UI User ViewModel
   */
  static toUIUser(dbUser: any, presence?: DBUserPresence): User {
    return {
      id: dbUser.id,
      name: dbUser.name || dbUser.full_name || "User",
      email: dbUser.email || "",
      phone: dbUser.phone || undefined,
      role: dbUser.role || "Student",
      avatar: dbUser.avatar || dbUser.profile_photo_path || "",
      status: presence ? presence.status : "offline",
      last_seen: presence ? presence.last_seen : undefined
    };
  }

  /**
   * Maps public.messages database row (with optional join status) to UI Message ViewModel
   */
  static toUIMessage(dbMsg: DBMessage, statuses: DBMessageStatus[] = []): Message {
    let resolvedStatus: Message["status"] = "sent";
    
    if (statuses && statuses.length > 0) {
      const vals = statuses.map(s => s.status);
      if (vals.includes("seen")) {
        resolvedStatus = "seen";
      } else if (vals.includes("delivered")) {
        resolvedStatus = "delivered";
      }
    }

    return {
      id: dbMsg.id,
      conversation_id: dbMsg.conversation_id,
      sender_id: dbMsg.sender_id,
      message: dbMsg.deleted ? "This message was deleted" : dbMsg.message || "",
      message_type: (dbMsg.message_type || "text") as Message["message_type"],
      attachment_url: dbMsg.attachment_url || undefined,
      edited_at: dbMsg.edited_at || undefined,
      deleted: dbMsg.deleted || false,
      created_at: dbMsg.created_at,
      status: resolvedStatus
    };
  }

  /**
   * Maps public.conversations database row to UI Conversation ViewModel
   */
  static toUIConversation(
    dbConv: DBConversation,
    otherMember?: User,
    lastMessage?: Message,
    unreadCount: number = 0
  ): Conversation {
    return {
      id: dbConv.id,
      type: (dbConv.type || "direct") as Conversation["type"],
      name: dbConv.name || undefined,
      created_by: dbConv.created_by || undefined,
      created_at: dbConv.created_at,
      other_member: otherMember,
      last_message: lastMessage,
      unread_count: unreadCount
    };
  }

  /**
   * Maps user_presence to UI UserPresence
   */
  static toUIUserPresence(dbPres: DBUserPresence): UserPresence {
    return {
      user_id: dbPres.user_id,
      status: dbPres.status,
      last_seen: dbPres.last_seen
    };
  }
}
