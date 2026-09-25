"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Users,
  UserCheck,
  BookOpen,
  Layers,
  Star,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRealtimePresenceMap } from "@/lib/hooks/useRealtimePresenceMap";

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { isUserOnline } = useRealtimePresenceMap();

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user?.id) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .maybeSingle();
        userInstId = profile?.institute_id || null;
      }

      let query = supabase
        .from("users")
        .select("*")
        .eq("role", "Trainer")
        .order("created_at", { ascending: false });

      if (userInstId) {
        query = query.eq("institute_id", userInstId);
      }

      const { data, error } = await query;
      if (error) {
        console.error("Error fetching trainers:", error);
        setTrainers([]);
      } else {
        setTrainers(data || []);
      }
    } catch (e) {
      console.error("Fetch trainers exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();

    const channel = supabase
      .channel("inst-admin-trainers-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchTrainers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredTrainers = trainers.filter((t) => {
    const name = (t.name || "").toLowerCase();
    const email = (t.email || "").toLowerCase();
    const dept = (t.department || "").toLowerCase();
    const term = searchTerm.toLowerCase();
    return name.includes(term) || email.includes(term) || dept.includes(term);
  });

  const activeTrainersCount = trainers.filter((t) => isUserOnline(t.id)).length;

  const kpiData = [
    { label: "Total Trainers", value: trainers.length, icon: Users, color: "bg-indigo-50 text-indigo-600" },
    { label: "Active Trainers", value: activeTrainersCount, icon: UserCheck, color: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <div className="space-y-6 text-slate-800 font-sans text-xs">

      {/* TOP HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Trainers Directory
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage and view real-time online status of all institute trainers.</p>
        </div>

        <button
          onClick={() => fetchTrainers()}
          className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-bold hover:bg-slate-50 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* KPI METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, idx) => {
          const IconComponent = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 shadow-xs">
              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <IconComponent className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</div>
                <div className="text-xl font-extrabold text-slate-900 mt-0.5">{kpi.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MAIN DATA CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search trainer by name, email, department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-3 px-4">Trainer Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 font-semibold">Loading trainers from database...</td>
                </tr>
              ) : filteredTrainers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 font-semibold">No trainer accounts found.</td>
                </tr>
              ) : (
                filteredTrainers.map((row) => {
                  const online = isUserOnline(row.id);
                  const initial = (row.name || "T").trim()[0].toUpperCase();
                  return (
                    <tr key={row.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-extrabold border border-indigo-100 flex items-center justify-center text-xs shrink-0">
                            {row.avatar && (row.avatar.startsWith("http") || row.avatar.startsWith("data:")) ? (
                              <img src={row.avatar} alt={row.name} className="w-full h-full object-cover rounded-full" />
                            ) : (
                              initial
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{row.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium truncate">{row.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-700">
                        <span className="px-2 py-0.5 rounded-md border text-[10px] bg-indigo-50 text-indigo-700 border-indigo-100 font-bold">
                          {row.department || "Training"}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        {row.phone || "N/A"}
                      </td>

                      <td className="py-3 px-4">
                        {online ? (
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
                            Inactive
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}