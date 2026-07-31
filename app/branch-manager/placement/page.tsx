"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Briefcase, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface PlacementRow {
  id: string;
  companyName: string;
  role: string;
  location: string;
  packageLPA: string;
  eligibleStudents: number;
  driveDate: string;
  status: "Active" | "Upcoming" | "Closed";
}

export default function PlacementPage() {
  const router = useRouter();
  const [placements, setPlacements] = useState<PlacementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("placements").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch placements notice:", error);
      if (data) {
        setPlacements(data.map((p: any) => ({
          id: p.id || `DRV-${p.id}`,
          companyName: p.company_name || p.company || "",
          role: p.job_role || p.role || "",
          location: p.location || "Remote",
          packageLPA: p.package_lpa || p.package || "3.5 - 5.0",
          eligibleStudents: p.eligible_students || p.students || 0,
          driveDate: p.drive_date || p.date || "",
          status: p.status || "Active"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
    const channel = supabase.channel("placements-channel").on("postgres_changes", { event: "*", schema: "public", table: "placements" }, () => fetchPlacements()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this placement drive?")) {
      try {
        await supabase.from("placements").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setPlacements((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const filtered = placements.filter(p => p.companyName.toLowerCase().includes(search.toLowerCase()) || p.role.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Placement Drives</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage campus placement drives with Supabase realtime integration.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/placement/add")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5c24ff] text-white rounded-lg text-xs font-semibold hover:bg-[#4f1ee0]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Drive</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search placement drives..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading placement drives from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No placement drive records found in Supabase.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Company Name</th>
                <th className="py-2.5 px-4">Job Role</th>
                <th className="py-2.5 px-4">Location</th>
                <th className="py-2.5 px-4">Package (LPA)</th>
                <th className="py-2.5 px-4 text-center">Eligible</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{p.companyName}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{p.role}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium">{p.location}</td>
                  <td className="py-2.5 px-4 font-black text-slate-900">₹{p.packageLPA} LPA</td>
                  <td className="py-2.5 px-4 text-center font-bold text-slate-900">{p.eligibleStudents}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                      {p.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => handleDelete(p.id)} className="hover:text-rose-600 p-1 text-slate-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
