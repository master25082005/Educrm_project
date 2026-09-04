"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  SlidersHorizontal,
  Mail,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  Send,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  Check,
  CheckCheck,
  X,
  ArrowLeft,
  Archive,
  ArchiveX,
  FileText,
  Download,
  Image as ImageIcon,
} from "lucide-react";
import { getCurrentUser, createConversation, markSeen } from "@/services/messagesService";
import { useConversations } from "@/hooks/messages/useConversations";
import { useChat } from "@/hooks/messages/useChat";
import { usePresence } from "@/hooks/messages/usePresence";
import { User, Message } from "@/types/messages";
import NewChatModal from "./NewChatModal";

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>(undefined);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"inbox" | "unread" | "sent" | "archived">("inbox");
  const [inputText, setInputText] = useState("");

  // Edit state
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInputText, setEditInputText] = useState("");

  // Attachment & Emoji state
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [callNotification, setCallNotification] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Get current user profile
  useEffect(() => {
    getCurrentUser().then((usr) => {
      if (usr) {
        setCurrentUser(usr);
      }
    });
  }, []);

  // Custom hooks
  const presences = usePresence(currentUser?.id);
  const {
    conversations,
    loading: convsLoading,
    archivedIds,
    toggleArchive,
    refresh: refreshConversations,
    page,
    setPage,
    limit,
  } = useConversations(currentUser?.id, activeConversationId);

  const {
    messages,
    loading: messagesLoading,
    isOtherTyping,
    isUserMe,
    sendMessage,
    editMessage,
    deleteMessage,
    handleTyping,
    messagesEndRef,
    scrollToBottom,
  } = useChat(activeConversationId, currentUser?.id);

  // Auto-scroll when messages load or change
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom("instant");
    }
  }, [messages.length, activeConversationId]);

  // Mark active chat seen when messages count changes
  useEffect(() => {
    if (activeConversationId && currentUser?.id) {
      markSeen(activeConversationId, currentUser.id);
    }
  }, [messages.length, activeConversationId, currentUser?.id]);

  // Active conversation details
  const activeConversation = conversations.find((c) => c.id === activeConversationId);
  const otherMember = activeConversation?.other_member;

  // Get other user's online status dynamically
  const isOtherOnline = otherMember ? presences[otherMember.id]?.status === "online" : false;

  // Filter conversations based on tab and search query
  const filteredConversations = conversations.filter((c) => {
    const isArchived = archivedIds.includes(c.id);

    // 1. Tab filter
    if (activeTab === "archived") {
      if (!isArchived) return false;
    } else {
      if (isArchived) return false;
      if (activeTab === "unread" && (c.unread_count || 0) === 0) return false;
      if (activeTab === "sent" && !isUserMe(c.last_message?.sender_id)) return false;
    }

    // 2. Search query filter
    if (searchQuery.trim() && c.other_member) {
      const q = searchQuery.toLowerCase();
      return (
        c.other_member.name.toLowerCase().includes(q) ||
        c.other_member.email.toLowerCase().includes(q) ||
        c.other_member.role.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredConversations.length / limit) || 1;
  const paginatedConversations = filteredConversations.slice(
    (page - 1) * limit,
    page * limit
  );

  const handleSelectUser = async (userId: string) => {
    try {
      const currentId = currentUser?.id || "";
      const convId = await createConversation(currentId, userId);
      if (convId) {
        await refreshConversations();
        setActiveConversationId(convId);
      }
    } catch (err) {
      console.error("[MessagesPage] Failed to select user / create conversation:", err);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText("");
    setShowEmojiPicker(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      handleTyping();
    }
  };

  // Attachment upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileDataUrl = event.target?.result as string;
      sendMessage(`Sent attachment: ${file.name}`, fileDataUrl);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (messageId: string) => {
    if (!editInputText.trim()) return;
    const ok = await editMessage(messageId, editInputText);
    if (ok) {
      setEditingMessageId(null);
      setEditInputText("");
    }
  };

  const handleCallTrigger = (type: "Audio" | "Video") => {
    if (!otherMember) return;
    setCallNotification(`Initiating ${type} Call with ${otherMember.name}...`);
    setTimeout(() => setCallNotification(null), 4000);
  };

  // Avatar helper
  const getInitials = (name: string) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getInitialsBg = (name: string) => {
    const colors = [
      "bg-rose-500",
      "bg-orange-500",
      "bg-amber-500",
      "bg-emerald-500",
      "bg-sky-500",
      "bg-indigo-500",
      "bg-violet-500",
      "bg-fuchsia-500",
      "bg-pink-500",
    ];
    let sum = 0;
    for (let i = 0; i < (name || "").length; i++) sum += name.charCodeAt(i);
    return colors[sum % colors.length];
  };

  // Group messages by Date
  const groupMessages = (msgs: Message[]) => {
    const groups: { [key: string]: Message[] } = {};

    msgs.forEach((m) => {
      const date = new Date(m.created_at);
      let dateString = date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

      const today = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

      if (dateString === today) {
        dateString = "Today";
      } else if (dateString === yesterday) {
        dateString = "Yesterday";
      }

      if (!groups[dateString]) {
        groups[dateString] = [];
      }
      groups[dateString].push(m);
    });

    return Object.entries(groups);
  };

  const renderReadReceipt = (status: "sent" | "delivered" | "seen" | undefined) => {
    if (status === "seen") {
      return <CheckCheck className="w-3.5 h-3.5 text-blue-500" />;
    }
    if (status === "delivered") {
      return <CheckCheck className="w-3.5 h-3.5 text-slate-400" />;
    }
    return <Check className="w-3.5 h-3.5 text-slate-400" />;
  };

  const getTabCount = (tab: "inbox" | "unread" | "sent" | "archived") => {
    return conversations.filter((c) => {
      const isArchived = archivedIds.includes(c.id);
      if (tab === "archived") return isArchived;
      if (isArchived) return false;
      if (tab === "unread") return (c.unread_count || 0) > 0;
      if (tab === "sent") return isUserMe(c.last_message?.sender_id);
      return true;
    }).length;
  };

  const quickEmojis = ["😊", "👍", "❤️", "🎉", "🚀", "💡", "👋", "👏", "🔥", "💯", "✨"];

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-slate-50 font-sans relative">
      {/* Call Notification Toast */}
      {callNotification && (
        <div className="absolute top-4 right-4 z-50 bg-[#1E1B4B] text-white px-4 py-2.5 rounded-xl shadow-xl border border-indigo-500/30 flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-bold">{callNotification}</span>
        </div>
      )}

      {/* Header bar matching mockup */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#1E1B4B] tracking-tight">Messages</h1>
          <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
            Connect with instructors, staff, management, and students.
          </p>
        </div>
        <button
          onClick={() => setIsNewChatOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#4F46E5] hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 transition-all duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Main Body Grid */}
      <div className="flex-1 flex gap-5 mt-4 overflow-hidden">
        {/* Left Panel: Conversation List */}
        <div
          className={`w-full md:w-[350px] flex-shrink-0 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden ${
            activeConversationId ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Search Box */}
          <div className="p-4 flex items-center gap-2 border-b border-slate-100">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-[11px] font-semibold bg-slate-50 hover:bg-slate-100/60 border border-slate-150 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder-slate-400 text-slate-700"
              />
            </div>
            <button className="p-2 border border-slate-150 rounded-xl hover:bg-slate-50 transition-colors text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-3 border-b border-slate-100 bg-slate-50/20 overflow-x-auto flex gap-1 scrollbar-none py-2">
            {[
              { id: "inbox", label: "Inbox" },
              { id: "unread", label: "Unread" },
              { id: "sent", label: "Sent" },
              { id: "archived", label: "Archived" },
            ].map((tab) => {
              const count = getTabCount(tab.id as any);
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all flex items-center gap-1.5 flex-shrink-0 ${
                    isActive
                      ? "bg-indigo-50 text-[#4F46E5]"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[8px] font-black ${
                        isActive ? "bg-[#4F46E5] text-white" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Conversations Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {convsLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#4F46E5]" />
                <span className="text-[10px] font-semibold">Loading inbox...</span>
              </div>
            ) : paginatedConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-center px-4">
                <Mail className="w-6 h-6 mb-2 text-slate-300" />
                <span className="text-[10px] font-bold">No chats found</span>
                <p className="text-[9px] mt-1 text-slate-400">
                  Click &quot;New Chat&quot; to start messaging.
                </p>
              </div>
            ) : (
              paginatedConversations.map((c) => {
                const isActive = c.id === activeConversationId;
                const isOnline = c.other_member
                  ? presences[c.other_member.id]?.status === "online"
                  : false;
                const name = c.other_member?.name || "Direct Chat";

                let msgTime = "";
                if (c.last_message) {
                  const date = new Date(c.last_message.created_at);
                  const now = new Date();
                  if (date.toDateString() === now.toDateString()) {
                    msgTime = date.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                  } else {
                    msgTime = date.toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                    });
                  }
                }

                return (
                  <div
                    key={c.id}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 group relative border border-transparent ${
                      isActive ? "bg-slate-50/80 border-slate-100 shadow-sm" : "hover:bg-slate-50/50"
                    }`}
                    onClick={() => setActiveConversationId(c.id)}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r bg-[#4F46E5]" />
                    )}

                    {/* User Avatar & Online indicator */}
                    <div className="relative flex-shrink-0">
                      {c.other_member?.avatar ? (
                        <img
                          src={c.other_member.avatar}
                          alt={name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-100"
                        />
                      ) : (
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-inner ${getInitialsBg(
                            name
                          )}`}
                        >
                          {getInitials(name)}
                        </div>
                      )}
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      )}
                    </div>

                    {/* Chat Text Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-slate-800 truncate">{name}</h4>
                        <span className="text-[9px] font-bold text-slate-400 flex-shrink-0">
                          {msgTime || "Just now"}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] truncate mt-0.5 leading-tight ${
                          (c.unread_count || 0) > 0
                            ? "font-bold text-slate-800"
                            : "text-slate-400 font-semibold"
                        }`}
                      >
                        {c.last_message?.deleted
                          ? "This message was deleted"
                          : c.last_message?.message || "Conversation started."}
                      </p>
                    </div>

                    {/* Unread badge & Action triggers */}
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      {(c.unread_count || 0) > 0 ? (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[8px] font-black text-white">
                          {c.unread_count}
                        </span>
                      ) : (
                        isUserMe(c.last_message?.sender_id) && (
                          <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                        )
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleArchive(c.id);
                        }}
                        className="p-1 rounded bg-slate-100 text-slate-500 hover:bg-[#4F46E5] hover:text-white transition-all opacity-0 group-hover:opacity-100"
                        title={archivedIds.includes(c.id) ? "Unarchive" : "Archive"}
                      >
                        {archivedIds.includes(c.id) ? (
                          <ArchiveX className="w-3 h-3" />
                        ) : (
                          <Archive className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Left panel Footer: Pagination */}
          {totalPages > 1 && (
            <div className="p-3 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-500 bg-slate-50/50">
              <span>
                Pg {page} of {totalPages}
              </span>
              <div className="flex gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="p-1 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="p-1 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Chat Stream Area */}
        <div
          className={`flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden ${
            !activeConversationId
              ? "hidden md:flex items-center justify-center p-8 text-center text-slate-400"
              : "flex"
          }`}
        >
          {!activeConversationId ? (
            <div className="max-w-xs">
              <div className="w-16 h-16 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Select a Conversation</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                Choose a conversation from the sidebar list or start a new direct chat with any user.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => setActiveConversationId(undefined)}
                    className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-50"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <div className="relative flex-shrink-0">
                    {otherMember?.avatar ? (
                      <img
                        src={otherMember.avatar}
                        alt={otherMember.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-100"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-inner ${getInitialsBg(
                          otherMember?.name || "?"
                        )}`}
                      >
                        {getInitials(otherMember?.name || "?")}
                      </div>
                    )}
                    {isOtherOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-slate-800 truncate">
                      {otherMember?.name || "Direct Chat"}
                    </h3>
                    <p className="text-[9px] font-bold text-indigo-500/80 truncate uppercase tracking-wide">
                      {otherMember?.role || "User"}
                    </p>
                  </div>
                </div>

                {/* Call action utilities */}
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button
                    onClick={() => handleCallTrigger("Audio")}
                    className="p-2 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all"
                    title="Audio Call"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleCallTrigger("Video")}
                    className="p-2 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all"
                    title="Video Call"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-slate-50 hover:text-slate-700 rounded-xl transition-all">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Stream Window */}
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/20 space-y-6">
                {messagesLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#4F46E5]" />
                    <span className="text-xs font-medium">Fetching messages...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-center">
                    <Mail className="w-8 h-8 mb-2 text-slate-300" />
                    <span className="text-xs font-bold text-slate-600">Conversation Started</span>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">
                      Send a friendly message to begin the discussion.
                    </p>
                  </div>
                ) : (
                  groupMessages(messages).map(([date, msgs]) => (
                    <div key={date} className="space-y-4">
                      {/* Date Indicator Pill */}
                      <div className="flex justify-center">
                        <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[9px] font-bold text-slate-400 shadow-sm">
                          {date}
                        </span>
                      </div>

                      {/* Messages loop */}
                      {msgs.map((m, idx) => {
                        const isMe = isUserMe(m.sender_id);
                        const messageUser = isMe ? currentUser : otherMember;
                        const msgTime = new Date(m.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        });

                        return (
                          <div
                            key={`${m.id || idx}-${idx}`}
                            className={`flex items-end gap-3 group max-w-[85%] ${
                              isMe ? "ml-auto justify-end" : "mr-auto justify-start"
                            }`}
                          >
                            {/* Message Avatar for received messages */}
                            {!isMe && (
                              <div className="relative flex-shrink-0 self-end">
                                {messageUser?.avatar ? (
                                  <img
                                    src={messageUser.avatar}
                                    alt={messageUser.name}
                                    className="w-8 h-8 rounded-full object-cover border border-slate-100"
                                  />
                                ) : (
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-inner ${getInitialsBg(
                                      messageUser?.name || "?"
                                    )}`}
                                  >
                                    {getInitials(messageUser?.name || "?")}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Message content block */}
                            <div className="flex flex-col space-y-1 min-w-0">
                              {editingMessageId === m.id ? (
                                <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-xl border border-indigo-500/20 max-w-sm">
                                  <input
                                    type="text"
                                    value={editInputText}
                                    onChange={(e) => setEditInputText(e.target.value)}
                                    className="bg-white border-none rounded px-2 py-1 text-xs font-semibold focus:outline-none text-slate-700 w-full"
                                    autoFocus
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSaveEdit(m.id);
                                      if (e.key === "Escape") setEditingMessageId(null);
                                    }}
                                  />
                                  <button
                                    onClick={() => handleSaveEdit(m.id)}
                                    className="p-1 text-emerald-500 hover:bg-emerald-50 rounded"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setEditingMessageId(null)}
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="relative">
                                  <div
                                    className={`px-4 py-2.5 rounded-2xl text-xs font-bold leading-relaxed break-words max-w-md ${
                                      isMe
                                        ? "bg-[#4F46E5] text-white rounded-br-none shadow-sm"
                                        : "bg-slate-100 text-slate-700 rounded-bl-none border border-slate-150"
                                    } ${m.deleted ? "italic text-slate-400/90 font-medium" : ""}`}
                                  >
                                    {/* Attachment rendering */}
                                    {m.attachment_url && !m.deleted && (
                                      <div className="mb-2">
                                        {m.message_type === "image" ||
                                        m.attachment_url.startsWith("data:image/") ? (
                                          <img
                                            src={m.attachment_url}
                                            alt="Attachment"
                                            className="max-h-48 rounded-lg object-cover border border-indigo-400/30 shadow-sm"
                                          />
                                        ) : (
                                          <a
                                            href={m.attachment_url}
                                            download="attachment"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center gap-2 p-2 rounded-lg bg-black/10 hover:bg-black/20 text-current transition-colors text-xs"
                                          >
                                            <FileText className="w-4 h-4 flex-shrink-0" />
                                            <span className="truncate flex-1 font-semibold">
                                              Download Attachment
                                            </span>
                                            <Download className="w-3.5 h-3.5 flex-shrink-0" />
                                          </a>
                                        )}
                                      </div>
                                    )}
                                    {m.message}
                                  </div>

                                  {/* Sender Edit/Delete popover */}
                                  {isMe && !m.deleted && (
                                    <div className="absolute right-0 top-0 -translate-y-[85%] bg-white border border-slate-100 rounded-lg p-0.5 shadow-md flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                      <button
                                        onClick={() => {
                                          setEditingMessageId(m.id);
                                          setEditInputText(m.message);
                                        }}
                                        className="p-1 text-slate-500 hover:bg-slate-50 rounded hover:text-indigo-600"
                                        title="Edit Message"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (
                                            confirm(
                                              "Are you sure you want to delete this message?"
                                            )
                                          ) {
                                            deleteMessage(m.id);
                                          }
                                        }}
                                        className="p-1 text-slate-500 hover:bg-slate-50 rounded hover:text-rose-600"
                                        title="Delete Message"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Message Metadata */}
                              <div
                                className={`flex items-center gap-1.5 text-[9px] font-bold text-slate-400 mt-0.5 ${
                                  isMe ? "justify-end" : "justify-start"
                                }`}
                              >
                                <span>{msgTime}</span>
                                {m.edited_at && !m.deleted && (
                                  <span className="italic font-medium text-slate-400/80">
                                    (edited)
                                  </span>
                                )}
                                {isMe && !m.deleted && renderReadReceipt(m.status)}
                              </div>
                            </div>

                            {/* Avatar for sent messages */}
                            {isMe && (
                              <div className="relative flex-shrink-0 self-end">
                                {currentUser?.avatar ? (
                                  <img
                                    src={currentUser.avatar}
                                    alt={currentUser.name}
                                    className="w-8 h-8 rounded-full object-cover border border-slate-100"
                                  />
                                ) : (
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-inner ${getInitialsBg(
                                      currentUser?.name || "?"
                                    )}`}
                                  >
                                    {getInitials(currentUser?.name || "?")}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input & Typing Indicator block */}
              <div className="p-4 border-t border-slate-100 relative">
                {/* Typing alert text */}
                {isOtherTyping && (
                  <div className="text-[10px] text-indigo-500 font-extrabold italic pb-1.5 animate-pulse pl-12 flex items-center gap-1">
                    <span className="flex gap-0.5 items-center">
                      <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce delay-100" />
                      <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce delay-200" />
                      <span className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce delay-300" />
                    </span>
                    Typing...
                  </div>
                )}

                {/* Quick Emoji Selector Popover */}
                {showEmojiPicker && (
                  <div className="absolute bottom-16 left-8 z-30 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 flex gap-2 animate-in zoom-in-95 duration-150">
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setInputText((prev) => prev + emoji);
                          setShowEmojiPicker(false);
                        }}
                        className="text-base hover:scale-125 transition-transform p-1"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />

                {/* Input box */}
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="text-slate-400 hover:text-[#4F46E5] flex-shrink-0 transition-colors"
                    title="Attach image or file"
                  >
                    {isUploading ? (
                      <Loader2 className="w-4.5 h-4.5 animate-spin text-[#4F46E5]" />
                    ) : (
                      <Paperclip className="w-4.5 h-4.5" />
                    )}
                  </button>

                  <button
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className="text-slate-400 hover:text-[#4F46E5] flex-shrink-0 transition-colors"
                    title="Insert emoji"
                  >
                    <Smile className="w-4.5 h-4.5" />
                  </button>

                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    className="flex-1 bg-transparent text-xs font-semibold focus:outline-none border-none text-slate-700 placeholder-slate-400 min-w-0"
                  />

                  <button
                    onClick={handleSend}
                    disabled={!inputText.trim()}
                    className="w-8 h-8 rounded-lg bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center flex-shrink-0 transition-all shadow-sm"
                  >
                    <Send className="w-4 h-4 rotate-45 -translate-x-[1px]" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* New chat selector modal overlay */}
      <NewChatModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        currentUserId={currentUser?.id || "ENR-2025-0842"}
        onSelectUser={handleSelectUser}
      />
    </div>
  );
}
