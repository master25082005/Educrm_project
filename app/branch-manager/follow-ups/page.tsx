"use client";

import React, { useState, useEffect } from "react";
import { Search, Phone, Mail, MessageSquare } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface FollowUp {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  course: string;
  date: string;
  status: string;
  assignedTo: string;
}

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchFollowUps = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch followups notice:", error);
      if (data) {
        setFollowUps(data.map((l: any) => ({
          id: l.id || `FU-${l.id}`,
          name: l.name || l.full_name || "",
          email: l.email || "",
          phone: l.phone || "",
          type: l.followup_type || "Phone Call",
          course: l.course || "General",
          date: l.next_followup || l.created_at ? new Date(l.created_at).toLocaleDateString() : "",
          status: l.status || "Pending",
          assignedTo: l.assigned_to || "Counsellor"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
    const channel = supabase.channel("followups-channel").on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchFollowUps()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const filtered = followUps.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Follow Ups</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track lead follow-ups with Supabase realtime integration.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search follow-ups by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading follow-ups from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No follow-up records found in Supabase.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Student / Lead</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4">Assigned To</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4">
                    <div className="font-bold text-slate-900">{f.name}</div>
                    <div className="text-[10px] text-slate-400">{f.email} | {f.phone}</div>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{f.type}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium">{f.course}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium">{f.date}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                      {f.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{f.assignedTo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
