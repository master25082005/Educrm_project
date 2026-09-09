"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft, FiCheckCircle, FiUser, FiExternalLink, FiHelpCircle
} from "react-icons/fi";
import { supabase } from "@/lib/supabase";

export default function AddLeadPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    course: "",
    source: "",
    status: "New",
    assignedTo: "",
    nextFollowUp: "",
    notes: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone) {
      alert("Please fill in required fields: Full Name and Phone Number.");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from("leads").insert([
        {
          name: formData.fullName,
          phone: formData.phone,
          email: formData.email || null,
          course: formData.course || "General",
          source: formData.source || "Website",
          status: formData.status === "New" || !formData.status ? "New Leads" : formData.status,
          counsellor: formData.assignedTo || "Neha Sharma",
          next_follow_up_date: formData.nextFollowUp || null,
          notes: formData.notes || null
        }
      ]);

      if (error) {
        console.error("Supabase lead insert error:", error);
        alert("Failed to save lead: " + error.message);
      } else {
        router.push("/institution-admin/leads");
      }
    } catch (err: any) {
      console.error("Save lead error:", err);
      alert("Error saving lead.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-[#000000] font-inter text-[12px] font-medium leading-normal">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-normal text-[11px] mb-1">
            <Link href="/institution-admin/leads" className="hover:text-indigo-600 transition-colors">Leads</Link>
            <span>&gt;</span>
            <span className="text-slate-600 font-medium">Add Lead</span>
          </div>
          <h1 className="font-sora font-extrabold text-2xl tracking-tight text-slate-900">Add New Lead</h1>
          <p className="text-slate-500 font-normal text-[12px] mt-0.5">
            Fill in the details below to add a new lead to your pipeline in real-time.
          </p>
        </div>

        <Link href="/institution-admin/leads" className="flex items-center gap-2 border border-slate-200 bg-white px-3 py-2 rounded-lg font-inter font-semibold text-[12px] hover:bg-slate-50 transition self-stretch sm:self-auto justify-center">
          <FiArrowLeft className="w-4 h-4 text-slate-600" />
          <span>Back to Leads</span>
        </Link>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        {/* Form Fields */}
        <div className="xl:col-span-3 space-y-6">
          {/* Personal Info */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-2xs space-y-4">
            <h2 className="font-inter font-semibold text-[14px] text-slate-900 border-b border-slate-50 pb-2">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  required
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 font-normal"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  required
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 font-normal"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 font-normal"
                />
              </div>
            </div>
          </div>

          {/* Academic & Lead Details */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-2xs space-y-4">
            <h2 className="font-inter font-semibold text-[14px] text-slate-900 border-b border-slate-50 pb-2">
              Academic & Lead Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Interested Course</label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  placeholder="e.g. Full Stack Dev, B.Tech"
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] focus:outline-none text-slate-700 font-normal"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Source</label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] focus:outline-none text-slate-700 font-normal"
                >
                  <option value="Website">Website</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Google Ads">Google Ads</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Referral">Referral</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Initial Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] focus:outline-none text-slate-700 font-normal"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Converted">Converted</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Assigned Counsellor / Staff</label>
                <input
                  type="text"
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleInputChange}
                  placeholder="e.g. Neha Sharma"
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] focus:outline-none text-slate-700 font-normal"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1.5 font-medium">Next Follow Up Date</label>
                <input
                  type="date"
                  name="nextFollowUp"
                  value={formData.nextFollowUp}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] focus:outline-none text-slate-700 font-normal"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1.5 font-medium">Notes</label>
              <textarea
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Enter any additional remarks or notes..."
                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-[12px] placeholder:text-slate-400 focus:outline-none font-normal resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Link href="/institution-admin/leads" className="border border-slate-200 bg-white text-slate-700 px-4 py-2 rounded-lg font-semibold text-[12px] hover:bg-slate-50 transition">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold text-[12px] hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
            >
              {submitting ? "Saving Lead..." : "Save Lead"}
            </button>
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-2xs">
          <h2 className="font-inter font-semibold text-[14px] text-slate-900 border-b border-slate-50 pb-3">
            Lead Live Preview
          </h2>

          <div className="flex flex-col items-center py-5">
            <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
              <FiUser className="w-6 h-6 text-indigo-600" />
            </div>

            <div className="w-full space-y-3 font-normal text-slate-600 text-xs">
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Name:</span>
                <span className="font-bold text-slate-900">{formData.fullName || "---"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Phone:</span>
                <span className="text-slate-800">{formData.phone || "---"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Email:</span>
                <span className="text-slate-800">{formData.email || "---"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Course:</span>
                <span className="font-bold text-indigo-600">{formData.course || "---"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Source:</span>
                <span className="text-slate-800">{formData.source || "---"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1.5">
                <span className="font-medium text-slate-400">Status:</span>
                <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-bold">{formData.status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}