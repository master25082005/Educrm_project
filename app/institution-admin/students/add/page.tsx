"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import EduSelect, { EduSelectOption } from "@/components/ui/EduSelect";

export default function AddStudentPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseOptions, setCourseOptions] = useState<EduSelectOption[]>([]);
  const [instituteId, setInstituteId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    rollNo: `STU-${Math.floor(100000 + Math.random() * 900000)}`,
    course: "",
    batch: "Morning Batch",
    status: "Active",
  });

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

        // Fetch real courses for this institute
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
          // Fallback options from existing student courses if courses table has no entries yet
          const { data: existingStudents } = await supabase.from("students").select("course");
          if (existingStudents && existingStudents.length > 0) {
            const uniqueCourses = Array.from(new Set(existingStudents.map((s) => s.course).filter(Boolean)));
            const options: EduSelectOption[] = uniqueCourses.map((cName) => ({
              value: String(cName),
              label: String(cName),
            }));
            setCourseOptions(options);
          }
        }
      } catch (err) {
        console.error("Error initializing Add Student page:", err);
      } finally {
        setLoadingCourses(false);
      }
    }

    initPage();
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Strip non-digit characters
    const numericOnly = e.target.value.replace(/\D/g, "");
    setFormData((prev) => ({ ...prev, phone: numericOnly }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = formData.phone.replace(/\D/g, "");

    if (!formData.name || !cleanPhone) {
      alert("Please fill in required fields: Student Name and Phone Number.");
      return;
    }

    try {
      setSubmitting(true);

      const payload: any = {
        name: formData.name.trim(),
        email: formData.email ? formData.email.trim() : null,
        phone: cleanPhone,
        username: formData.rollNo.trim(),
        course: formData.course || "General",
        batch: formData.batch || "Morning Batch",
        status: formData.status || "Active",
      };

      if (instituteId) {
        payload.institute_id = instituteId;
      }

      const { error } = await supabase.from("students").insert([payload]);

      if (error) {
        console.error("Error creating student record:", error);
        alert("Failed to create student: " + error.message);
      } else {
        router.push("/institution-admin/students");
      }
    } catch (err) {
      console.error("Save student error:", err);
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
            <Link href="/institution-admin/students" className="hover:text-indigo-600">Students</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Student</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Add Student Profile</h1>
          <p className="text-slate-500 font-medium mt-0.5">Register a new student profile into the system in real-time.</p>
        </div>

        <Link href="/institution-admin/students" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Students</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Profile Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Student Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="Enter full name"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Phone Number (Digits Only) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              name="phone"
              value={formData.phone}
              onChange={handlePhoneChange}
              required
              placeholder="e.g. 9876543210"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Roll No / Student ID
            </label>
            <input
              type="text"
              name="rollNo"
              value={formData.rollNo}
              onChange={handleInputChange}
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-mono font-bold bg-slate-50 text-indigo-600 text-[11px]"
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
              label="Status"
              value={formData.status}
              options={[
                { value: "Active", label: "Active" },
                { value: "Completed", label: "Completed" },
                { value: "Inactive", label: "Inactive" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, status: val }))}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/students" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Create Student Profile"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}