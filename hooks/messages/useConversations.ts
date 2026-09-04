import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Conversation } from "@/types/messages";
import { getConversations, getUnreadCount } from "@/services/messagesService";

export function useConversations(currentUserId: string | undefined, activeConversationId?: string) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [archivedIds, setArchivedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const limit = 10; // conversations per page

  const conversationsRef = useRef<Conversation[]>(conversations);
  const activeConversationIdRef = useRef<string | undefined>(activeConversationId);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  // Load archived conversations from local storage
  useEffect(() => {
    if (!currentUserId) return;
    const stored = localStorage.getItem(`archived_convs_${currentUserId}`);
    if (stored) {
      setArchivedIds(JSON.parse(stored));
    }
  }, [currentUserId]);

  const toggleArchive = (convId: string) => {
    const next = archivedIds.includes(convId)
      ? archivedIds.filter((id) => id !== convId)
      : [...archivedIds, convId];
    setArchivedIds(next);
    if (currentUserId) {
      localStorage.setItem(`archived_convs_${currentUserId}`, JSON.stringify(next));
    }
  };

  const fetchAll = async (isBackground = false) => {
    if (!currentUserId) {
      setLoading(false);
      return;
    }
    if (!isBackground) setLoading(true);
    try {
      const data = await getConversations(currentUserId);
      const sorted = (data || []).sort((a, b) => {
        const timeA = new Date(a.last_message?.created_at || a.created_at).getTime();
        const timeB = new Date(b.last_message?.created_at || b.created_at).getTime();
        return timeB - timeA;
      });
      setConversations(sorted);
    } catch (err) {
      console.error("[useConversations] Error fetching conversations:", err);
      setConversations([]);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      fetchAll();
    } else {
      setLoading(false);
    }
  }, [currentUserId]);

  // Background polling and window focus sync fallback
  useEffect(() => {
    if (!currentUserId) return;

    // Poll every 4 seconds silently in the background
    const interval = setInterval(() => {
      fetchAll(true);
    }, 4000);

    const handleFocus = () => {
      fetchAll(true);
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [currentUserId]);

  // Realtime subscription for conversation updates
  useEffect(() => {
    if (!currentUserId) return;

    const handleNewMessage = async (msg: any) => {
      const currentConvs = conversationsRef.current;
      const match = currentConvs.find((c) => c.id === msg.conversation_id);
      if (!match) {
        // If it's a new conversation, re-fetch all
        fetchAll(true);
        return;
      }

      // Fetch new unread count
      const newUnread =
        msg.sender_id !== currentUserId && activeConversationIdRef.current !== msg.conversation_id
          ? await getUnreadCount(msg.conversation_id, currentUserId)
          : 0;

      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id === msg.conversation_id) {
            return {
              ...c,
              last_message: {
                id: msg.id,
                conversation_id: msg.conversation_id,
                sender_id: msg.sender_id,
                message: msg.deleted ? "This message was deleted" : msg.message,
                message_type: msg.message_type,
                attachment_url: msg.attachment_url,
                edited_at: msg.edited_at,
                deleted: msg.deleted,
                created_at: msg.created_at,
              },
              unread_count: newUnread,
            };
          }
          return c;
        });

        // Re-sort conversations
        return [...updated].sort((a, b) => {
          const timeA = new Date(a.last_message?.created_at || a.created_at).getTime();
          const timeB = new Date(b.last_message?.created_at || b.created_at).getTime();
          return timeB - timeA;
        });
      });
    };

    const messagesChannel = supabase
      .channel(`conv-messages-realtime-${currentUserId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, (payload) => {
        if (payload.eventType === "INSERT") {
          handleNewMessage(payload.new);
        } else if (payload.eventType === "UPDATE") {
          // If a message was deleted or edited, update the last message preview
          const updatedMsg = payload.new as any;
          setConversations((prev) => {
            return prev.map((c) => {
              if (c.last_message?.id === updatedMsg.id) {
                return {
                  ...c,
                  last_message: {
                    ...c.last_message,
                    message: updatedMsg.deleted ? "This message was deleted" : updatedMsg.message,
                    deleted: updatedMsg.deleted,
                    edited_at: updatedMsg.edited_at,
                  } as any,
                };
              }
              return c;
            });
          });
        }
      })
      .subscribe();

    // Listen to message_status updates to keep unread counts in sync
    const statusChannel = supabase
      .channel(`conv-status-realtime-${currentUserId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "message_status" },
        async (payload) => {
          const statusRow = payload.new as any;
          if (statusRow && statusRow.user_id === currentUserId) {
            // Find message to get conversation_id
            const { data: msg } = await supabase
              .from("messages")
              .select("conversation_id")
              .eq("id", statusRow.message_id)
              .maybeSingle();

            if (msg) {
              const count = await getUnreadCount(msg.conversation_id, currentUserId);
              setConversations((prev) => {
                return prev.map((c) => {
                  if (c.id === msg.conversation_id) {
                    return { ...c, unread_count: count };
                  }
                  return c;
                });
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(statusChannel);
    };
  }, [currentUserId]);

  return {
    conversations,
    loading,
    archivedIds,
    toggleArchive,
    refresh: fetchAll,
    page,
    setPage,
    limit,
  };
}

