"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import EduSelect from "@/components/ui/EduSelect";

export default function AddCoursePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [instituteId, setInstituteId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    duration: "1 Year",
    status: "Active",
  });

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .single();
        if (profile?.institute_id) {
          setInstituteId(profile.institute_id);
        }
      }
    }
    getProfile();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      alert("Please enter Course Name.");
      return;
    }

    try {
      setSubmitting(true);

      const generatedCode = formData.code || formData.name.substring(0, 6).toUpperCase();

      const payload: any = {
        name: formData.name.trim(),
        code: generatedCode.trim(),
        duration: formData.duration,
        status: formData.status,
      };

      if (instituteId) {
        payload.institute_id = instituteId;
      }

      const { error } = await supabase.from("courses").insert([payload]);

      if (error) {
        console.error("Error inserting course into courses table:", error);
        alert("Failed to add course: " + error.message);
      } else {
        router.push("/institution-admin/courses");
      }
    } catch (err) {
      console.error("Save course error:", err);
      alert("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Link href="/institution-admin/courses" className="hover:text-indigo-600">Courses</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Course</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Add Academic Course</h1>
          <p className="text-slate-500 font-medium mt-0.5">Register a new program offering in real-time.</p>
        </div>

        <Link href="/institution-admin/courses" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Courses</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Program Details</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Course Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="e.g. B.Tech Computer Science"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Course Code
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleInputChange}
              placeholder="e.g. BTECH-CS"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-mono font-bold focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <EduSelect
              label="Duration"
              value={formData.duration}
              options={[
                { value: "6 Months", label: "6 Months" },
                { value: "1 Year", label: "1 Year" },
                { value: "2 Years", label: "2 Years" },
                { value: "3 Years", label: "3 Years" },
                { value: "4 Years", label: "4 Years" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, duration: val }))}
            />
          </div>

          <div>
            <EduSelect
              label="Status"
              value={formData.status}
              options={[
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, status: val }))}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/courses" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Save Course"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}