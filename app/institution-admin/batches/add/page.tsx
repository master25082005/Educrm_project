"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import EduSelect, { EduSelectOption } from "@/components/ui/EduSelect";

export default function AddBatchPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseOptions, setCourseOptions] = useState<EduSelectOption[]>([]);
  const [instituteId, setInstituteId] = useState<number | null>(null);

  const todayStr = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    name: "",
    course: "",
    time: "09:00 AM - 11:00 AM",
    startDate: todayStr,
    endDate: new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0],
  });

  // Calculate batch status automatically from dates/schedule
  const calculatedStatus = React.useMemo(() => {
    if (!formData.startDate || !formData.endDate) return "Upcoming";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);

    if (start > today) {
      return "Upcoming";
    } else if (end < today) {
      return "Completed";
    } else {
      return "Active";
    }
  }, [formData.startDate, formData.endDate]);

  useEffect(() => {
    async function initPage() {
      try {
        setLoadingCourses(true);
        const { data: { user } } = await supabase.auth.getUser();
        let userInstId: number | null = null;

        if (user) {
          const { data: profile } = await supabase
            .from("users")
            .select("institute_id")
            .eq("id", user.id)
            .single();

          if (profile?.institute_id) {
            userInstId = profile.institute_id;
            setInstituteId(profile.institute_id);
          }
        }

        // Load real courses for course program dropdown
        let query = supabase.from("courses").select("id, name, code, institute_id");
        if (userInstId) {
          query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
        }

        const { data: courses, error } = await query;
        if (!error && courses && courses.length > 0) {
          const options: EduSelectOption[] = courses.map((c) => ({
            value: c.name,
            label: `${c.name}${c.code ? ` (${c.code})` : ""}`,
          }));
          setCourseOptions(options);
        } else {
          // Fallback from students table
          const { data: existingStudents } = await supabase.from("students").select("course");
          if (existingStudents && existingStudents.length > 0) {
            const unique = Array.from(new Set(existingStudents.map((s) => s.course).filter(Boolean)));
            setCourseOptions(unique.map((c) => ({ value: String(c), label: String(c) })));
          }
        }
      } catch (err) {
        console.error("Error loading courses for batch creation:", err);
      } finally {
        setLoadingCourses(false);
      }
    }

    initPage();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      alert("Please enter Batch Name.");
      return;
    }

    try {
      setSubmitting(true);

      const generatedCode = `BTC-${Math.floor(100 + Math.random() * 900)}`;

      const payload: any = {
        id: `BTC-${Date.now()}`,
        title: formData.name.trim(),
        code: generatedCode,
        course: formData.course || "General",
        schedule_time: formData.time,
        schedule_days: "Mon - Fri",
        status: calculatedStatus,
        start_date: formData.startDate,
        end_date: formData.endDate,
        date_range: `${formData.startDate} to ${formData.endDate}`,
      };

      if (instituteId) {
        payload.institute_id = instituteId;
      }

      const { error } = await supabase.from("batches").insert([payload]);

      if (error) {
        console.error("Error creating batch:", error);
        alert("Failed to create batch: " + error.message);
      } else {
        router.push("/institution-admin/batches");
      }
    } catch (err) {
      console.error("Save batch error:", err);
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
            <Link href="/institution-admin/batches" className="hover:text-indigo-600">Batches</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Create Batch</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Create Batch Schedule</h1>
          <p className="text-slate-500 font-medium mt-0.5">Define a new academic batch in real-time.</p>
        </div>

        <Link href="/institution-admin/batches" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Batches</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Batch Details</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Batch Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="e.g. 2026 Morning Batch A"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <EduSelect
              label="Course Program"
              placeholder="Select course program..."
              value={formData.course}
              options={courseOptions}
              onChange={(val) => setFormData((prev) => ({ ...prev, course: val }))}
              searchable={true}
              loading={loadingCourses}
            />
          </div>

          <div>
            <EduSelect
              label="Timings / Schedule"
              value={formData.time}
              options={[
                { value: "09:00 AM - 11:00 AM", label: "09:00 AM - 11:00 AM (Morning Slot 1)" },
                { value: "11:00 AM - 01:00 PM", label: "11:00 AM - 01:00 PM (Morning Slot 2)" },
                { value: "02:00 PM - 04:00 PM", label: "02:00 PM - 04:00 PM (Afternoon Slot)" },
                { value: "04:00 PM - 06:00 PM", label: "04:00 PM - 06:00 PM (Evening Slot 1)" },
                { value: "06:00 PM - 08:00 PM", label: "06:00 PM - 08:00 PM (Evening Slot 2)" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, time: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Calculated Status (Auto-Determined)
            </label>
            <div className="w-full h-10 px-3 border border-slate-200 rounded-xl font-bold bg-slate-50 text-slate-700 text-[11px] flex items-center justify-between">
              <span>{calculatedStatus}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                calculatedStatus === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                calculatedStatus === 'Upcoming' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-slate-200 text-slate-700'
              }`}>
                {calculatedStatus}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/batches" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Create Batch"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}