"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AddStaffPage() {
  const router = useRouter();

  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Web Development");
  const [role, setRole] = useState("Trainer");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast("Name and Email are required", "error");
      return;
    }

    const staffId = `STF-${Date.now()}`;
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const currentUserId = authUser?.id || "USR-BM-01";

      await supabase.from("staff").insert([{
        staff_id: staffId,
        full_name: name,
        name,
        email,
        department,
        role,
        status: "Active"
      }]);

      await supabase.from("users").insert([{
        id: `USR-${staffId}`,
        name,
        email: email.trim().toLowerCase(),
        phone: "",
        role: role,
        department,
        status: "Active",
        avatar: "PWD:admin123",
        created_by_id: currentUserId,
        reporting_to_id: currentUserId,
        date_of_joining: new Date().toISOString().split("T")[0]
      }]);
    } catch (err) {
      console.warn("Insert error:", err);
    }

    showToast(`Successfully added staff member ${name}!`, "success");
    setTimeout(() => {
      router.push("/branch-manager/staff");
    }, 1000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto font-sans p-6 bg-[#f8fafc] text-slate-800 select-none">
      <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="flex items-center gap-2 px-3 py-2 rounded-lg shadow-md border text-xs font-bold bg-emerald-50 border-emerald-100 text-emerald-800">
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Add Staff Member</h1>
          <p className="text-xs text-slate-500 mt-0.5">Fill in details to save to Supabase.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/staff")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs max-w-xl space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Neha Sharma"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Corporate Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="neha@educrm.com"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Admissions">Admissions</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="Trainer">Trainer</option>
              <option value="Admission Manager">Admission Manager</option>
            </select>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => router.push("/branch-manager/staff")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-xs font-bold rounded-lg"
          >
            Save Staff
          </button>
        </div>
      </form>
    </div>
  );
}
