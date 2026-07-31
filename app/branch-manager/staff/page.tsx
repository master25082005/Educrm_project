"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Users,
  Eye,
  Pencil,
  Trash2,
  Check
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface StaffRow {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: "Active" | "Inactive";
}

export default function StaffPage() {
  const router = useRouter();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("staff").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch staff notice:", error);
      if (data && data.length > 0) {
        setStaff(data.map((item: any) => ({
          id: item.staff_id || item.id || `STF-${item.id}`,
          name: item.name || item.full_name || "",
          email: item.email || "",
          department: item.department || "General",
          role: item.role || "Staff",
          status: item.status || "Active"
        })));
      } else {
        setStaff([
          { id: "STF-01", name: "Priya Mehta", email: "priya.mehta@educrm.ai", department: "Web Development", role: "Trainer", status: "Active" },
          { id: "STF-02", name: "Rahul Verma", email: "rahul.verma@educrm.ai", department: "Admissions", role: "Admission Manager", status: "Active" },
          { id: "STF-03", name: "Kavita Joshi", email: "kavita.joshi@educrm.ai", department: "Data Science", role: "Trainer", status: "Active" },
          { id: "STF-04", name: "Anjali Verma", email: "anjali.verma@educrm.ai", department: "Academics", role: "Academic Manager", status: "Active" },
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
      setStaff([
        { id: "STF-01", name: "Priya Mehta", email: "priya.mehta@educrm.ai", department: "Web Development", role: "Trainer", status: "Active" },
        { id: "STF-02", name: "Rahul Verma", email: "rahul.verma@educrm.ai", department: "Admissions", role: "Admission Manager", status: "Active" },
        { id: "STF-03", name: "Kavita Joshi", email: "kavita.joshi@educrm.ai", department: "Data Science", role: "Trainer", status: "Active" },
        { id: "STF-04", name: "Anjali Verma", email: "anjali.verma@educrm.ai", department: "Academics", role: "Academic Manager", status: "Active" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
    const channel = supabase.channel("staff-channel").on("postgres_changes", { event: "*", schema: "public", table: "staff" }, () => fetchStaff()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleDeleteStaff = async (id: string) => {
    if (confirm("Are you sure you want to remove this staff member?")) {
      try {
        await supabase.from("staff").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setStaff((prev) => prev.filter((s) => s.id !== id));
      triggerToast("Staff member removed successfully.");
    }
  };

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const isAllowedRole = s.role === "Admission Manager" || s.role === "Trainer";
      if (!isAllowedRole) return false;
      return (
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.department.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [staff, searchQuery]);

  return (
    <div className="flex flex-col bg-[#f8fafc] px-6 py-4 gap-4 font-sans text-slate-800 select-none overflow-y-auto min-h-0">
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg flex items-center gap-2 shadow-md text-xs font-semibold">
          <Check className="h-4 w-4 text-emerald-500" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Staff & Faculty Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage branch staff and trainers with Supabase realtime integration.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/staff/add")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5c24ff] text-white rounded-lg text-xs font-semibold hover:bg-[#4f1ee0]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Staff</span>
        </button>
      </div>

      {/* Controls & Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs flex flex-col flex-1 overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search staff by name, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">Loading staff records from Supabase...</div>
          ) : filteredStaff.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 font-medium">No staff records found in Supabase.</div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Staff Name</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-[10px] text-slate-400">{s.email}</div>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">{s.department}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">{s.role}</td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        s.status === "Active" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-50 text-slate-600 border-slate-100"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button onClick={() => handleDeleteStaff(s.id)} className="hover:text-rose-600 p-1 text-slate-400">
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
    </div>
  );
}
