export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  avatar?: string;
  status?: "online" | "offline";
  last_seen?: string;
}

export interface Conversation {
  id: string;
  type: "direct" | "group";
  name?: string;
  created_by?: string;
  created_at: string;
  // Resolved dynamic properties
  other_member?: User;
  last_message?: Message;
  unread_count?: number;
}

export interface ConversationMember {
  conversation_id: string;
  user_id: string;
  joined_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message: string;
  message_type: "text" | "image" | "pdf" | "document";
  attachment_url?: string;
  edited_at?: string;
  deleted: boolean;
  created_at: string;
  // Resolved status for receipts
  status?: "sent" | "delivered" | "seen";
}

export interface MessageStatus {
  message_id: string;
  user_id: string;
  status: "sent" | "delivered" | "seen";
  updated_at: string;
}

export interface TypingStatus {
  conversation_id: string;
  user_id: string;
  is_typing: boolean;
  updated_at: string;
}

export interface UserPresence {
  user_id: string;
  status: "online" | "offline";
  last_seen: string;
}
