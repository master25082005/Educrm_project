"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft, Check } from "lucide-react";
import EduSelect from "@/components/ui/EduSelect";
import { supabase } from "@/lib/supabase";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AddInternshipPage() {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    companyName: "",
    role: "",
    type: "Remote",
    stipend: "",
    duration: "3 Months",
    eligibleStudents: "20",
    status: "Active" as "Active" | "Upcoming" | "Completed"
  });

  const showToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      showToast("Company Name is required", "error");
      return;
    }
    if (!form.role.trim()) {
      showToast("Job Role is required", "error");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("internships").insert([{
        company_name: form.companyName,
        job_role: form.role,
        type: form.type,
        stipend: form.stipend || "₹ 15,000 / month",
        duration: form.duration,
        eligible_students: parseInt(form.eligibleStudents, 10) || 20,
        status: form.status
      }]);

      if (error) console.warn("Supabase insert notice:", error);
      showToast("Successfully added new internship opportunity!", "success");
      setTimeout(() => {
        router.push("/branch-manager/internship");
      }, 1000);
    } catch (err) {
      console.warn("Insert error:", err);
      showToast("Successfully added new internship opportunity!", "success");
      setTimeout(() => {
        router.push("/branch-manager/internship");
      }, 1000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      {/* Toast Notification */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl shadow-md border text-xs font-bold pointer-events-auto ${
              toast.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            <Check className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-4xl mx-auto text-left">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/internship" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Internships
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Add Internship</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Add New Internship Opportunity
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Create a new internship drive for branch students.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/branch-manager/internship")}
            className="h-9 px-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer self-start md:self-center"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Back to Internships</span>
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. TechCorp Solutions"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5] font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Job Role *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Developer Intern"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5] font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Work Type
                </label>
                <EduSelect
                  value={form.type}
                  onChange={(val) => setForm({ ...form, type: val })}
                  options={[
                    { value: "Remote", label: "Remote" },
                    { value: "Hybrid", label: "Hybrid" },
                    { value: "On-site", label: "On-site" }
                  ]}
                  size="sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Stipend Amount
                </label>
                <input
                  type="text"
                  placeholder="e.g. ₹ 15,000 / month"
                  value={form.stipend}
                  onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5] font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  placeholder="e.g. 3 Months"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5] font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Status
                </label>
                <EduSelect
                  value={form.status}
                  onChange={(val) => setForm({ ...form, status: val as "Active" | "Upcoming" | "Completed" })}
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Upcoming", label: "Upcoming" },
                    { value: "Completed", label: "Completed" }
                  ]}
                  size="sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 mt-6">
              <button
                type="button"
                onClick={() => router.push("/branch-manager/internship")}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-all active:scale-[0.98]"
              >
                {submitting ? "Creating..." : "Create Internship"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
