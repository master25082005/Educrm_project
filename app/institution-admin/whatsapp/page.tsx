"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Send,
  CheckCircle2,
  Search,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function WhatsAppPage() {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");

  const fetchChats = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("whatsapp_chats")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Error fetching whatsapp_chats:", error);
      } else if (data) {
        setChats(data);
      }
    } catch (e) {
      console.warn("Fetch whatsapp chats exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChats();

    const channel = supabase
      .channel("inst-admin-whatsapp")
      .on("postgres_changes", { event: "*", schema: "public", table: "whatsapp_chats" }, () => fetchChats())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await supabase.from("whatsapp_chats").insert([
        {
          student_name: "Lead / Student",
          phone: "+91 98765 43210",
          message: newMessage,
          sender: "Admin",
          status: "Sent"
        }
      ]);
      setNewMessage("");
      fetchChats();
    } catch (e) {
      console.error("Send message error:", e);
    }
  };

  const filteredChats = chats.filter((c: any) => {
    const msg = (c.message || c.last_message || "").toLowerCase();
    const name = (c.student_name || c.name || "").toLowerCase();
    const phone = (c.phone || "").toLowerCase();
    return msg.includes(searchQuery.toLowerCase()) || name.includes(searchQuery.toLowerCase()) || phone.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="font-sans text-slate-800 space-y-5 text-xs">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">WhatsApp Live Center</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Real-time WhatsApp engagement & incoming inquiry streams.</p>
        </div>

        <button
          onClick={() => fetchChats()}
          className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3.5 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Chat Log</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Conversations</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{chats.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Real-time Connected</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">Active Channel</h3>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[400px]">
        <div className="p-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search chat messages or phone numbers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-4 space-y-3">
          {loading ? (
            <div className="py-8 text-center text-slate-400 font-semibold">Loading real-time WhatsApp logs...</div>
          ) : filteredChats.length === 0 ? (
            <div className="py-8 text-center text-slate-400 font-semibold">No active WhatsApp messages logged yet.</div>
          ) : (
            filteredChats.map((c: any) => (
              <div key={c.id} className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition bg-slate-50/30 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{c.student_name || c.phone || "Contact"}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{c.phone}</span>
                  </div>
                  <p className="text-slate-700 font-medium">{c.message || c.last_message}</p>
                </div>
                <div className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
                  {c.created_at ? new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Now"}
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder="Type WhatsApp broadcast or reply message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}