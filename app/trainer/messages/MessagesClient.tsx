"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  MessageSquare, 
  SquarePen, 
  Search, 
  Plus, 
  Smile, 
  Send, 
  CheckCheck,
  File,
  X,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  AlertCircle,
  Loader2,
  Download
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { ConversationListItem, ConversationThreadDetails, MessageListItem } from "./types";
import { getAvatarColor } from "./constants";
import { getTrainerConversationsList, getConversationThread, sendMessage } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import { Button } from "@/components/ui/button";

interface MessagesClientProps {
  initialConversations: ConversationListItem[];
  initialTotal: number;
}

export default function MessagesClient({
  initialConversations,
  initialTotal
}: MessagesClientProps) {
  const [conversations, setConversations] = useState<ConversationListItem[]>(initialConversations);
  const [totalCount, setTotalCount] = useState(initialTotal);

  const [activeTab, setActiveTab] = useState<"All" | "Unread" | "Starred">("All");
  const [searchVal, setSearchVal] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Client selection state
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversations.length > 0 ? initialConversations[0].id : null
  );

  // Thread and details states
  const [thread, setThread] = useState<ConversationThreadDetails | null>(null);
  const [isThreadLoading, setIsThreadLoading] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);

  const itemsPerPage = 10;

  // Debounce search input changes
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchVal);
      setCurrentPage(1);
    }, 450);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Fetch updated conversations list
  useEffect(() => {
    let active = true;
    const fetchConversations = async () => {
      setIsLoading(true);
      try {
        const res = await getTrainerConversationsList({
          search: searchTerm || undefined,
          tab: activeTab,
          page: currentPage,
          limit: itemsPerPage
        });
        if (active && res.success) {
          setConversations(res.conversations);
          setTotalCount(res.totalCount);
          if (res.conversations.length > 0 && !selectedId) {
            setSelectedId(res.conversations[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to retrieve conversations:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchConversations();

    return () => {
      active = false;
    };
  }, [searchTerm, activeTab, currentPage]);

  // Asynchronously load detailed messages when conversation changes
  useEffect(() => {
    if (!selectedId) {
      setThread(null);
      setThreadError(null);
      return;
    }

    let active = true;
    const fetchThread = async () => {
      setIsThreadLoading(true);
      setThreadError(null);
      try {
        const res = await getConversationThread(selectedId);
        if (active) {
          if (res.success && res.data) {
            setThread(res.data);
          } else {
            setThreadError(res.error || "Failed to load conversation thread.");
          }
        }
      } catch (err) {
        console.error("Failed to load thread details:", err);
        if (active) setThreadError("An unexpected error occurred while loading messages.");
      } finally {
        if (active) setIsThreadLoading(false);
      }
    };

    fetchThread();

    return () => {
      active = false;
    };
  }, [selectedId]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // Message composition states
  const [messageInput, setMessageInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojis = ["😀", "😂", "👍", "🙏", "🔥", "🎉", "😊", "😍", "🤔", "🙌"];

  const handleSendMessage = async () => {
    if (!messageInput.trim() && !selectedFile) return;
    if (!selectedId) return;

    const inputMsg = messageInput.trim();
    const fileToSend = selectedFile;

    // Fluid UI input reset
    setMessageInput("");
    setSelectedFile(null);
    setShowEmojiPicker(false);

    try {
      const formData = new FormData();
      formData.append("conversationId", selectedId);
      formData.append("content", inputMsg);
      if (fileToSend) {
        formData.append("attachments", fileToSend);
      }

      const res = await sendMessage(formData);
      if (res.success && res.data) {
        // Efficiently append message without preloading history
        setThread(prev => {
          if (!prev) return null;
          return {
            ...prev,
            messages: [...prev.messages, res.data!]
          };
        });

        // Bubble activity details to active sidebar items
        setConversations(prev => 
          prev.map(c => {
            if (c.id === selectedId) {
              return {
                ...c,
                lastActivity: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
                latestMessage: {
                  text: inputMsg || "Sent an attachment",
                  type: fileToSend ? "file" : "text",
                  createdAt: new Date().toISOString()
                }
              };
            }
            return c;
          })
        );
      } else {
        alert(res.error || "Failed to transmit message.");
      }
    } catch (err) {
      console.error("Failed to transmit message:", err);
      alert("An unexpected error occurred while transmitting message.");
    }
  };

  return (
    <TrainerPageLayout scrollable={false}>
      {/* Page Header */}
      <PageHeader
        title="Messages"
        description="Communicate with students, batches and staff."
        actions={
          <Link href="/trainer/messages/new" passHref legacyBehavior>
            <Button
              variant="primary"
              leftIcon={<SquarePen className="w-4 h-4" />}
            >
              New Message
            </Button>
          </Link>
        }
      />

      {/* Main Grid split layout */}
      <div className="flex flex-1 min-h-0 gap-4 pr-2 pb-2">
        
        {/* Left Column - Chats Sidebar */}
        <div className="w-[300px] flex-shrink-0 flex flex-col bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          
          <div className="p-4 border-b border-[#e2e8f0]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input 
                type="text" 
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search messages..." 
                className="w-full pl-9 pr-4 py-2 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl text-[11px] font-semibold text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#5D2DF5]/20 focus:border-[#5D2DF5] transition-all"
              />
            </div>
            
            <div className="flex items-center justify-between mt-4">
              {[
                { label: "All", value: "All" },
                { label: "Unread", value: "Unread" },
                { label: "Starred", value: "Starred" }
              ].map((tab) => (
                <button 
                  key={tab.value}
                  onClick={() => {
                    setActiveTab(tab.value as any);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    "text-[11px] font-extrabold pb-2 relative transition-colors cursor-pointer",
                    activeTab === tab.value ? "text-[#5D2DF5]" : "text-[#64748B] hover:text-[#1E1B4B]"
                  )}
                >
                  {tab.label}
                  {activeTab === tab.value && (
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#5D2DF5] rounded-t-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar relative">
            {isLoading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-50">
                <div className="w-5 h-5 border-2 border-[#5D2DF5]/20 border-t-[#5D2DF5] rounded-full animate-spin"></div>
              </div>
            )}

            {conversations.length === 0 ? (
              <div className="p-8 text-center text-[11.5px] font-bold text-slate-400">
                No conversations found.
              </div>
            ) : (
              conversations.map((chat) => {
                const isActive = chat.id === selectedId;
                const avatarBg = getAvatarColor(chat.id);
                
                return (
                  <div 
                    key={chat.id} 
                    onClick={() => setSelectedId(chat.id)}
                    className={cn(
                      "flex items-start gap-3 p-4 cursor-pointer transition-colors border-b border-[#f1f5f9] last:border-b-0 text-left",
                      isActive 
                        ? "bg-[#F3E8FF] border-l-2 border-l-[#9333EA]" 
                        : "hover:bg-[#F8FAFC] border-l-2 border-l-transparent"
                    )}
                  >
                    <div className="flex-shrink-0">
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold tracking-wide uppercase text-white", avatarBg)}>
                        {chat.name.substring(0, 2)}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-[12px] font-extrabold truncate text-[#1E1B4B]">{chat.name}</h4>
                        <span className="text-[9px] font-bold flex-shrink-0 ml-2 text-[#94A3B8]">{chat.lastActivity}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] truncate font-medium text-[#64748B]">
                          {chat.latestMessage?.text || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-3 bg-white border-t border-[#e2e8f0] flex items-center justify-between flex-shrink-0">
              <span className="text-[9px] font-bold text-[#64748B]">Page {currentPage} of {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1 || isLoading}
                  className="p-1 rounded border border-slate-200 text-slate-500 disabled:opacity-50 cursor-pointer animate-none"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages || isLoading}
                  className="p-1 rounded border border-slate-200 text-slate-500 disabled:opacity-50 cursor-pointer animate-none"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Middle Column - Messages Thread History Feed */}
        <div className="flex-1 flex flex-col bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          {isThreadLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-[#5D2DF5] mb-2" />
              <span className="text-[10px] font-bold">Loading message history...</span>
            </div>
          ) : threadError ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-rose-500">
              <AlertCircle className="w-10 h-10 mb-2" />
              <span className="text-[11.5px] font-bold">{threadError}</span>
            </div>
          ) : thread ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-[#e2e8f0] flex items-center justify-between bg-white flex-shrink-0">
                <div className="flex items-center gap-3 text-left">
                  <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold tracking-wide uppercase text-white select-none", getAvatarColor(thread.id))}>
                    {thread.title.substring(0, 2)}
                  </div>
                  <div>
                    <h2 className="text-[14px] font-extrabold text-[#1E1B4B] leading-tight">{thread.title}</h2>
                    <p className="text-[11px] font-medium text-[#64748B] mt-0.5">
                      {thread.type === "group" ? "Group Discussion" : "Direct Conversation"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message History Feed */}
              <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6 bg-slate-50">
                {thread.messages.length === 0 ? (
                  <div className="text-center text-slate-400 text-[11px] font-bold py-12">
                    No messages in this conversation. Send a message to start!
                  </div>
                ) : (
                  thread.messages.map((msg) => (
                    <div key={msg.id} className={cn("flex", msg.isSelf ? "justify-end" : "justify-start")}>
                      <div className={cn("flex gap-3 max-w-[80%]", msg.isSelf ? "flex-row-reverse" : "flex-row")}>
                        {!msg.isSelf && (
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mt-1 uppercase select-none", getAvatarColor(thread.id))}>
                            {msg.senderName.substring(0, 2)}
                          </div>
                        )}
                        
                        <div className={cn("flex flex-col", msg.isSelf ? "items-end" : "items-start")}>
                          {!msg.isSelf && (
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-[11px] font-extrabold text-[#1E1B4B]">{msg.senderName}</span>
                              <span className="text-[9px] font-semibold text-[#94A3B8]">{msg.time}</span>
                            </div>
                          )}
                          
                          <div className={cn(
                            "relative px-4 py-3 rounded-2xl text-[12px] font-medium leading-relaxed text-left",
                            msg.isSelf 
                              ? "bg-[#F3E8FF] text-[#1E1B4B] rounded-tr-sm border border-[#9333EA]/10" 
                              : "bg-white text-[#1E1B4B] rounded-tl-sm border border-[#e2e8f0] shadow-sm"
                          )}>
                            {msg.attachment ? (
                              <div className="flex items-center gap-2">
                                <div className={cn("p-1.5 rounded-lg", msg.isSelf ? "bg-white/60" : "bg-[#F8FAFC]")}>
                                  <File className="w-4 h-4 text-[#5D2DF5]" />
                                </div>
                                <div className="min-w-0">
                                  <span className="font-bold block text-[11px] text-[#1E1B4B] truncate max-w-[150px]">{msg.attachment.fileName}</span>
                                  <span className="text-[9px] text-[#94A3B8] font-bold block">{msg.attachment.fileSizeStr}</span>
                                </div>
                                {msg.attachment.signedUrl && (
                                  <a 
                                    href={msg.attachment.signedUrl}
                                    download={msg.attachment.fileName}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 rounded-lg border border-slate-150 text-slate-400 hover:text-[#5D2DF5] hover:bg-slate-50 transition-colors ml-2 cursor-pointer"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            ) : (
                              msg.text
                            )}
                          </div>

                          {msg.isSelf && (
                            <div className="flex items-center gap-1 mt-1">
                              <span className="text-[9px] font-semibold text-[#94A3B8]">{msg.time}</span>
                              {msg.isSelf && <CheckCheck className="w-3.5 h-3.5 text-[#5D2DF5]" />}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input Area */}
              <div className="p-4 bg-white border-t border-[#e2e8f0]">
                {selectedFile && (
                  <div className="mb-3 flex items-center gap-2 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl p-2 w-fit">
                    <File className="w-4 h-4 text-[#5D2DF5]" />
                    <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[200px] truncate">{selectedFile.name}</span>
                    <button 
                      onClick={() => setSelectedFile(null)}
                      className="w-5 h-5 rounded-full hover:bg-[#e2e8f0] flex items-center justify-center text-[#64748B] transition-colors ml-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 rounded-xl border border-[#e2e8f0] flex items-center justify-center text-[#64748B] hover:bg-[#F8FAFC] transition-colors flex-shrink-0 cursor-pointer">
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedFile(file);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }
                    }}
                  />
                  <div className="flex-1 relative">
                    {showEmojiPicker && (
                      <div className="absolute bottom-[120%] left-0 bg-white border border-[#e2e8f0] rounded-xl shadow-lg p-2 flex gap-1.5 flex-wrap w-[220px] z-10">
                        {emojis.map(emoji => (
                          <button 
                            key={emoji} 
                            onClick={() => {
                              setMessageInput(prev => prev + emoji);
                              setShowEmojiPicker(false);
                            }}
                            className="text-lg hover:bg-slate-100 w-8 h-8 flex items-center justify-center rounded transition-colors cursor-pointer"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                    <button 
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors cursor-pointer"
                    >
                      <Smile className="w-5 h-5" />
                    </button>
                    <input 
                      type="text" 
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendMessage();
                      }}
                      placeholder="Type a message..." 
                      className="w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition-all"
                    />
                  </div>
                  <button 
                    onClick={handleSendMessage}
                    className="w-10 h-10 rounded-xl bg-[#5D2DF5] hover:bg-[#4b22ec] flex items-center justify-center text-white shadow-sm shadow-[#5D2DF5]/20 transition-colors flex-shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400">
              <MessageSquare className="w-8 h-8 text-[#5D2DF5] mb-2" />
              <span className="text-[11px] font-bold">Select a conversation thread to view chat log.</span>
            </div>
          )}
        </div>

        {/* Right Column - Conversation Info Panel */}
        <div className="w-[280px] xl:w-[320px] flex-shrink-0 flex flex-col bg-white rounded-xl border border-[#e2e8f0] shadow-sm overflow-hidden transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
          {thread ? (
            <div className="p-5 flex flex-col border-b border-[#e2e8f0] text-left">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[13px] font-extrabold text-[#1E1B4B]">Conversation Info</h3>
              </div>
              
              <div className="flex items-center gap-3 mb-6">
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-bold tracking-wide uppercase text-white select-none", getAvatarColor(thread.id))}>
                  {thread.title.substring(0, 2)}
                </div>
                <div>
                  <h4 className="text-[13px] font-extrabold text-[#1E1B4B]">{thread.title}</h4>
                  <p className="text-[11px] font-medium text-[#64748B] mt-0.5">
                    {thread.type === "group" ? "Group Discussion" : "Direct Message"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h5 className="text-[10px] font-semibold text-[#64748B] mb-1">Description</h5>
                  <p className="text-[11px] font-bold text-[#1E1B4B] leading-snug">
                    {thread.description || "No description provided."}
                  </p>
                </div>
                <div>
                  <h5 className="text-[10px] font-semibold text-[#64748B] mb-1">Last Activity</h5>
                  <p className="text-[11px] font-bold text-[#1E1B4B]">{thread.lastActivity}</p>
                </div>

                {/* Batch Members / Roster (Empty list based on SELECT RLS policy restriction) */}
                {thread.type === "group" && (
                  <div className="pt-2 border-t border-slate-100">
                    <h5 className="text-[10px] font-semibold text-[#64748B] mb-2"> Roster Members (0)</h5>
                    <p className="text-[10.5px] font-bold text-slate-400 italic">
                       Roster hidden due to RLS policies.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 text-center text-slate-400 text-[11px] font-bold">
              Select conversation.
            </div>
          )}
        </div>

      </div>
    </TrainerPageLayout>
  );
}
