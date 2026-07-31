"use client";

import React, { useState, useEffect } from "react";
import { Megaphone, Search, Plus, Trash2, Pin } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Announcement {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  audience: string;
  status: string;
  publishedDate: string;
  content: string;
  pinned: boolean;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch announcements notice:", error);
      if (data) {
        setAnnouncements(data.map((item: any) => ({
          id: item.id || `ANN-${item.id}`,
          title: item.title || "",
          subtitle: item.subtitle || "",
          type: item.type || "General",
          audience: item.audience || "All Users",
          status: item.status || "Published",
          publishedDate: item.published_date || item.created_at ? new Date(item.created_at).toLocaleDateString() : "",
          content: item.content || "",
          pinned: item.pinned || false
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    const channel = supabase.channel("announcements-channel").on("postgres_changes", { event: "*", schema: "public", table: "announcements" }, () => fetchAnnouncements()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      try {
        await supabase.from("announcements").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filtered = announcements.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Announcements</h1>
          <p className="text-xs text-slate-500 mt-0.5">Broadcast updates with Supabase realtime integration.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading announcements from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No announcements found in Supabase.</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ann) => (
              <div key={ann.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">{ann.type}</span>
                    <h3 className="text-sm font-bold text-slate-900">{ann.title}</h3>
                    {ann.pinned && <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />}
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{ann.content}</p>
                  <div className="text-[10px] text-slate-400 font-semibold">Audience: {ann.audience} | Published: {ann.publishedDate}</div>
                </div>
                <button onClick={() => handleDelete(ann.id)} className="text-slate-400 hover:text-rose-600 p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
