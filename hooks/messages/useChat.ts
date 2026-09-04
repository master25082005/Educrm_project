import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Message } from "@/types/messages";
import {
  getMessages,
  sendMessage,
  editMessage,
  deleteMessage,
  markSeen,
  updateTyping,
  getPossibleUserIds,
} from "@/services/messagesService";

export function useChat(conversationId: string | undefined, currentUserId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [otherTypingUser, setOtherTypingUser] = useState<string | null>(null);
  const [myAliases, setMyAliases] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch current user aliases to correctly recognize sender
  useEffect(() => {
    if (currentUserId) {
      getPossibleUserIds(currentUserId).then((aliases: string[]) => {
        setMyAliases(aliases.map((a: string) => a.toLowerCase().trim()));
      });
    } else {
      setMyAliases([]);
    }
  }, [currentUserId]);

  const isUserMe = (senderId: string | undefined): boolean => {
    if (!senderId || !currentUserId) return false;
    const s = String(senderId).toLowerCase().trim();
    const c = String(currentUserId).toLowerCase().trim();
    if (s === c) return true;
    return myAliases.includes(s);
  };

  const scrollToBottom = (behavior: "smooth" | "instant" = "smooth") => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior, block: "end" });
      }
    }, 100);
  };

  // Helper to deduplicate messages array by ID
  const deduplicateMsgs = (list: Message[]): Message[] => {
    const seen = new Set<string>();
    return list.filter((m) => {
      if (!m.id) return false;
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  };

  const loadMessages = async (isBackground = false) => {
    if (!conversationId) {
      setLoading(false);
      return;
    }
    if (!isBackground) setLoading(true);
    try {
      const data = await getMessages(conversationId);

      setMessages((prev) => {
        const dedupedData = deduplicateMsgs(data || []);
        if (
          prev.length === dedupedData.length &&
          prev[prev.length - 1]?.id === dedupedData[dedupedData.length - 1]?.id &&
          prev[prev.length - 1]?.message === dedupedData[dedupedData.length - 1]?.message
        ) {
          return prev;
        }
        return dedupedData;
      });

      if (currentUserId) {
        await markSeen(conversationId, currentUserId);
      }
    } catch (err) {
      console.error("[useChat] Error loading messages:", err);
    } finally {
      if (!isBackground) {
        setLoading(false);
        scrollToBottom("instant");
      }
    }
  };

  useEffect(() => {
    if (conversationId) {
      loadMessages();
    } else {
      setMessages([]);
    }
    setIsOtherTyping(false);
    setOtherTypingUser(null);
  }, [conversationId, currentUserId]);

  // Background polling & window focus sync fallback
  useEffect(() => {
    if (!conversationId || !currentUserId) return;

    const interval = setInterval(() => {
      loadMessages(true);
    }, 3000);

    const handleFocus = () => {
      loadMessages(true);
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [conversationId, currentUserId]);

  // Real-time messages & typing subscriptions
  useEffect(() => {
    if (!conversationId || !currentUserId) return;

    const channelId = `chat-room-${conversationId}-${Date.now()}`;

    const messagesChannel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newMsg = payload.new as any;

            setMessages((prev) => {
              const exists = prev.some((m) => m.id === newMsg.id);
              if (exists) return prev;

              const formattedNewMsg: Message = {
                id: newMsg.id,
                conversation_id: newMsg.conversation_id,
                sender_id: String(newMsg.sender_id),
                message: newMsg.deleted ? "This message was deleted" : newMsg.message,
                message_type: newMsg.message_type || "text",
                attachment_url: newMsg.attachment_url,
                edited_at: newMsg.edited_at,
                deleted: newMsg.deleted,
                created_at: newMsg.created_at,
                status: "sent",
              };

              return deduplicateMsgs([...prev, formattedNewMsg]);
            });

            if (!isUserMe(newMsg.sender_id)) {
              await markSeen(conversationId, currentUserId);
            }

            scrollToBottom();
          } else if (payload.eventType === "UPDATE") {
            const updatedMsg = payload.new as any;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === updatedMsg.id
                  ? {
                      ...m,
                      message: updatedMsg.deleted ? "This message was deleted" : updatedMsg.message,
                      deleted: updatedMsg.deleted,
                      edited_at: updatedMsg.edited_at,
                    }
                  : m
              )
            );
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "typing_status",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as any;
          if (row && !isUserMe(row.user_id)) {
            setIsOtherTyping(row.is_typing);
            setOtherTypingUser(row.user_id);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "message_status",
        },
        async (payload) => {
          const row = payload.new as any;
          if (row) {
            setMessages((prev) =>
              prev.map((m) => {
                if (m.id === row.message_id) {
                  let newStatus = m.status;
                  if (row.status === "seen") {
                    newStatus = "seen";
                  } else if (row.status === "delivered" && m.status !== "seen") {
                    newStatus = "delivered";
                  }
                  return { ...m, status: newStatus };
                }
                return m;
              })
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
    };
  }, [conversationId, currentUserId, myAliases]);

  // Send message function with Optimistic Updates & optional attachment
  const handleSendMessage = async (text: string, attachmentUrl?: string) => {
    if (!conversationId || !currentUserId || (!text.trim() && !attachmentUrl)) return;

    const tempId = crypto.randomUUID();
    const msgType: "text" | "image" | "pdf" | "document" = attachmentUrl
      ? attachmentUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i)
        ? "image"
        : attachmentUrl.match(/\.pdf$/i)
        ? "pdf"
        : "document"
      : "text";

    const optimisticMsg: Message = {
      id: tempId,
      conversation_id: conversationId,
      sender_id: currentUserId,
      message: text || (attachmentUrl ? "Attachment" : ""),
      message_type: msgType,
      attachment_url: attachmentUrl,
      deleted: false,
      created_at: new Date().toISOString(),
      status: "sent",
    };

    setMessages((prev) => deduplicateMsgs([...prev, optimisticMsg]));
    scrollToBottom();

    await updateTyping(conversationId, currentUserId, false);

    const realMsg = await sendMessage(conversationId, currentUserId, text, attachmentUrl);

    if (realMsg) {
      setMessages((prev) => deduplicateMsgs(prev.map((m) => (m.id === tempId ? realMsg : m))));
    } else {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  // Edit message
  const handleEditMessage = async (messageId: string, newText: string) => {
    const success = await editMessage(messageId, newText);
    if (success) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, message: newText, edited_at: new Date().toISOString() } : m
        )
      );
    }
    return success;
  };

  // Delete message (soft delete)
  const handleDeleteMessage = async (messageId: string) => {
    const success = await deleteMessage(messageId);
    if (success) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, message: "This message was deleted", deleted: true } : m
        )
      );
    }
    return success;
  };

  // Publish active typing status
  const handleTypingEvent = () => {
    if (!conversationId || !currentUserId) return;

    updateTyping(conversationId, currentUserId, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      updateTyping(conversationId, currentUserId, false);
    }, 3000);
  };

  return {
    messages,
    loading,
    isOtherTyping,
    isUserMe,
    sendMessage: handleSendMessage,
    editMessage: handleEditMessage,
    deleteMessage: handleDeleteMessage,
    handleTyping: handleTypingEvent,
    messagesEndRef,
    scrollToBottom,
  };
}
