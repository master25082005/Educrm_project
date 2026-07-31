export type ConversationType = "direct" | "group";
export type MessageType = "text" | "image" | "file" | "system";

export interface ConversationPreview {
  text: string;
  type: MessageType;
  createdAt: string;
}

export interface ConversationListItem {
  id: string;
  name: string;
  type: ConversationType;
  latestMessage: ConversationPreview | null;
  unreadCount: number;
  lastActivity: string;
  participantCount?: number;
}

export interface MessagesFilterOptions {
  search?: string;
  tab?: "All" | "Unread" | "Starred";
  page?: number;
  limit?: number;
}

export interface MessagesListResult {
  success: boolean;
  conversations: ConversationListItem[];
  totalCount: number;
  error?: string;
}

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileSizeStr: string;
  signedUrl: string;
}

export interface MessageListItem {
  id: string;
  senderId: string;
  senderName: string;
  time: string;
  text: string;
  isSelf: boolean;
  attachment?: MessageAttachment;
}

export interface ConversationThreadDetails {
  id: string;
  title: string;
  type: ConversationType;
  description: string | null;
  lastActivity: string;
  messages: MessageListItem[];
}

export interface ConversationThreadResult {
  success: boolean;
  data?: ConversationThreadDetails;
  error?: string;
}

export interface CreateConversationResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
  conversationId?: string;
  redirectTo?: string;
}

export interface SendMessageResult {
  success: boolean;
  message?: string;
  data?: MessageListItem;
  error?: string;
}

export interface OptionItem {
  id: string;
  title: string;
}

export interface MessageOptionsResult {
  batches: OptionItem[];
  classes: OptionItem[]; // represents courses/classes mapped
  students: OptionItem[];
  staff: OptionItem[];
}
