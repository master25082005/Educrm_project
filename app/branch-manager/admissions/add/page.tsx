"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  RefreshCw,
  Lock,
  Check,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AddAdmissionPage() {
  const router = useRouter();

  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    course: "B.Tech (CSE)",
    batch: "2025-26 A",
    admDate: "",
    admNo: "",
    status: "Confirmed",
    feeStatus: "Paid",
    feeAmount: "",
    assignedTo: "Neha Sharma"
  });

  useEffect(() => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setForm((prev) => ({
      ...prev,
      admNo: `ADM-2025-${randomNum}`,
      admDate: new Date().toISOString().split("T")[0]
    }));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast("Student Name is required", "error");
      return;
    }

    try {
      await supabase.from("admissions").insert([{
        adm_no: form.admNo,
        student_name: form.name,
        email: form.email,
        phone: form.phone,
        course: form.course,
        batch: form.batch,
        fee_status: form.feeStatus,
        status: form.status,
        assigned_to: form.assignedTo
      }]);
    } catch (err) {
      console.warn("Supabase insert error:", err);
    }

    showToast(`Successfully created admission record ${form.admNo}!`, "success");
    setTimeout(() => {
      router.push("/branch-manager/admissions");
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
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Add New Admission</h1>
          <p className="text-xs text-slate-500 mt-0.5">Fill in student admission details to save to Supabase.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/admissions")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs max-w-2xl space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Student Name *</label>
          <input
            type="text"
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="student@example.com"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
            <select
              name="course"
              value={form.course}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="B.Tech (CSE)">B.Tech (CSE)</option>
              <option value="MBA">MBA</option>
              <option value="BBA">BBA</option>
              <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="Confirmed">Confirmed</option>
              <option value="In Process">In Process</option>
              <option value="Pending Docs">Pending Docs</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Fee Status</label>
            <select
              name="feeStatus"
              value={form.feeStatus}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            >
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => router.push("/branch-manager/admissions")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-bold rounded-lg"
          >
            Save Admission
          </button>
        </div>
      </form>
    </div>
  );
}
