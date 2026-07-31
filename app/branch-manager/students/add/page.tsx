"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AddStudentPage() {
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
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState("B.Tech Computer Science");
  const [batch, setBatch] = useState("BTCS25A");
  const [branch, setBranch] = useState("Head Office - Delhi");
  const [status, setStatus] = useState<"Active" | "Inactive" | "Completed">("Active");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast("Student Name and Phone are required", "error");
      return;
    }

    const studentId = `STU-${Date.now()}`;
    try {
      await supabase.from("students").insert([{
        student_id: studentId,
        full_name: name,
        name,
        email,
        phone,
        course,
        batch,
        branch,
        status
      }]);
    } catch (err) {
      console.warn("Insert error:", err);
    }

    showToast(`Successfully added student ${name}!`, "success");
    setTimeout(() => {
      router.push("/branch-manager/students");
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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Add New Student</h1>
          <p className="text-xs text-slate-500 mt-0.5">Fill in details to save to Supabase.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/students")}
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
            placeholder="e.g. Rohit Sharma"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rohit@gmail.com"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone *</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="B.Tech Computer Science">B.Tech Computer Science</option>
              <option value="MBA">MBA</option>
              <option value="B.Com">B.Com</option>
              <option value="BCA">BCA</option>
              <option value="B.Sc Data Science">B.Sc Data Science</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Batch</label>
            <input
              type="text"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              placeholder="BTCS25A"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => router.push("/branch-manager/students")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-xs font-bold rounded-lg"
          >
            Save Student
          </button>
        </div>
      </form>
    </div>
  );
}
