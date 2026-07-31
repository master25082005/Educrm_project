import { ConversationListItem, ConversationPreview, ConversationType, MessageType, MessageListItem, MessageAttachment } from "./types";

export function formatActivityTime(dateStr: string): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  const now = new Date();

  // If today
  if (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  ) {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // If yesterday
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return "Yesterday";
  }

  // Else month day
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

export function mapConversationListItem(row: any): ConversationListItem {
  const messagesArray = row.messages || [];
  const latestMsgRow = messagesArray.length > 0 ? messagesArray[0] : null;

  let latestMessage: ConversationPreview | null = null;
  if (latestMsgRow) {
    let msgType: MessageType = "text";
    if (["text", "image", "file", "system"].includes(latestMsgRow.message_type)) {
      msgType = latestMsgRow.message_type as MessageType;
    }
    latestMessage = {
      text: latestMsgRow.content || "",
      type: msgType,
      createdAt: latestMsgRow.created_at
    };
  }

  const lastActivityTime = latestMsgRow?.created_at || row.updated_at || row.created_at;

  let convType: ConversationType = "direct";
  if (row.conversation_type === "group") {
    convType = "group";
  }

  return {
    id: row.id,
    name: row.title || "Untitled Conversation",
    type: convType,
    latestMessage,
    unreadCount: 0, // Read receipt schema gap: defaulting to 0
    lastActivity: formatActivityTime(lastActivityTime)
  };
}

export function mapConversationMessage(
  msgRow: any,
  currentUserId: string,
  signedUrls: Record<string, string>
): MessageListItem {
  const attachments = msgRow.message_attachments || [];
  const attRow = attachments.length > 0 ? attachments[0] : null;

  let attachment: MessageAttachment | undefined = undefined;
  if (attRow) {
    const sizeInBytes = attRow.file_size || 0;
    let fileSizeStr = `${sizeInBytes} Bytes`;
    if (sizeInBytes >= 1024 * 1024) {
      fileSizeStr = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
    } else if (sizeInBytes >= 1024) {
      fileSizeStr = `${(sizeInBytes / 1024).toFixed(1)} KB`;
    }

    attachment = {
      id: attRow.id,
      fileName: attRow.file_name,
      fileSizeStr,
      signedUrl: signedUrls[attRow.id] || ""
    };
  }

  const senderUser = msgRow?.users || {};
  const senderName = senderUser?.full_name ?? "User";

  return {
    id: msgRow.id,
    senderId: msgRow.sender_user_id,
    senderName,
    time: new Date(msgRow.created_at).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit"
    }),
    text: msgRow.content || "",
    isSelf: msgRow.sender_user_id === currentUserId,
    attachment
  };
}
