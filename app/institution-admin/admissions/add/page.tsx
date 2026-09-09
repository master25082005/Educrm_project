"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddAdmissionPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    studentName: "",
    phone: "",
    email: "",
    course: "",
    batch: "Morning A1",
    admissionNo: `ADM-${Math.floor(100000 + Math.random() * 900000)}`,
    status: "Pending",
    feeAmount: "",
    amountPaid: "",
    feeStatus: "Paid"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName || !formData.phone || !formData.email || !formData.course) {
      alert("Please enter Student Name, Phone Number, Email Address, and Course.");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from("admissions").insert([
        {
          adm_no: formData.admissionNo,
          student_name: formData.studentName,
          phone: formData.phone,
          email: formData.email,
          course: formData.course,
          batch: formData.batch || "Morning A1",
          status: formData.status || "Pending",
          fee_status: formData.feeStatus || "Paid"
        }
      ]);

      if (error) {
        console.error("Error inserting admission:", error);
        alert("Failed to create admission record: " + error.message);
      } else {
        router.push("/institution-admin/admissions");
      }
    } catch (err) {
      console.error("Save admission error:", err);
      alert("An unexpected error occurred while saving.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Link href="/institution-admin/admissions" className="hover:text-indigo-600">Admissions</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Admission</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Add New Admission</h1>
          <p className="text-slate-500 font-medium mt-0.5">Enter details to enroll a new student in real-time.</p>
        </div>

        <Link href="/institution-admin/admissions" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Admissions</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 max-w-3xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Student & Academic Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Student Full Name <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleInputChange}
              required
              placeholder="Enter student full name"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Phone Number <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
              placeholder="Enter contact phone"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address <span className="text-rose-500">*</span></label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="Enter student email"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Admission Number</label>
            <input
              type="text"
              name="admissionNo"
              value={formData.admissionNo}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono font-bold bg-slate-50 text-indigo-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Enrolled Course <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="course"
              value={formData.course}
              onChange={handleInputChange}
              required
              placeholder="e.g. Full Stack Dev, B.Tech"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Batch <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="batch"
              value={formData.batch}
              onChange={handleInputChange}
              required
              placeholder="e.g. 2026-Batch A"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Admission Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none bg-white"
            >
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Fee Status</label>
            <select
              name="feeStatus"
              value={formData.feeStatus}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none bg-white"
            >
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/admissions" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Enrolling..." : "Complete Admission"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}