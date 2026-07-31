"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface InternshipRow {
  id: string;
  companyName: string;
  role: string;
  type: string;
  stipend: string;
  duration: string;
  eligibleStudents: number;
  status: "Active" | "Upcoming" | "Completed";
}

export default function InternshipPage() {
  const router = useRouter();
  const [internships, setInternships] = useState<InternshipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchInternships = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("internships").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch internships notice:", error);
      if (data) {
        setInternships(data.map((i: any) => ({
          id: i.id || `INT-${i.id}`,
          companyName: i.company_name || i.company || "",
          role: i.job_role || i.role || "",
          type: i.type || "Remote",
          stipend: i.stipend || "₹ 15,000 / month",
          duration: i.duration || "3 Months",
          eligibleStudents: i.eligible_students || i.students || 0,
          status: i.status || "Active"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
    const channel = supabase.channel("internships-channel").on("postgres_changes", { event: "*", schema: "public", table: "internships" }, () => fetchInternships()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this internship drive?")) {
      try {
        await supabase.from("internships").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setInternships((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const filtered = internships.filter(i => i.companyName.toLowerCase().includes(search.toLowerCase()) || i.role.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Internship Opportunities</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage internship drives with Supabase realtime integration.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/internship/add")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5c24ff] text-white rounded-lg text-xs font-semibold hover:bg-[#4f1ee0]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Internship</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search internship opportunities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading internships from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No internship records found in Supabase.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Company Name</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Stipend</th>
                <th className="py-2.5 px-4">Duration</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{i.companyName}</td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{i.role}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium">{i.type}</td>
                  <td className="py-2.5 px-4 font-black text-slate-900">{i.stipend}</td>
                  <td className="py-2.5 px-4 text-slate-600 font-medium">{i.duration}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                      {i.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => handleDelete(i.id)} className="hover:text-rose-600 p-1 text-slate-400">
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
