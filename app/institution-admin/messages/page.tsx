"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Search,
  Send,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function MessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [inputMsg, setInputMsg] = useState("");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetch error for messages:", error);
      } else if (data) {
        setMessages(data);
      }
    } catch (e) {
      console.warn("Fetch messages exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel("inst-admin-messages")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => fetchMessages())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    try {
      await supabase.from("messages").insert([
        {
          sender_name: "Institute Admin",
          content: inputMsg,
          receiver_name: "Staff / All",
          status: "Sent"
        }
      ]);
      setInputMsg("");
      fetchMessages();
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  const filteredMessages = messages.filter((m: any) => {
    const content = (m.content || m.text || "").toLowerCase();
    const sender = (m.sender_name || m.sender || "").toLowerCase();
    return content.includes(searchTerm.toLowerCase()) || sender.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Internal Communications & Broadcasts</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Real-time internal messaging channel for staff & faculty.</p>
        </div>

        <button
          onClick={() => fetchMessages()}
          className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3.5 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Chat Log</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[420px]">
        <div className="p-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search messages or sender..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="py-8 text-center text-slate-400 font-semibold">Loading messages from database...</div>
          ) : filteredMessages.length === 0 ? (
            <div className="py-8 text-center text-slate-400 font-semibold">No messages in database.</div>
          ) : (
            filteredMessages.map((m: any) => (
              <div key={m.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{m.sender_name || m.sender || "Staff"}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Today"}
                  </span>
                </div>
                <p className="text-slate-700 font-medium">{m.content || m.text}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder="Type message to broadcast to staff..."
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}