"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddBranchPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code: `BR-${Math.floor(1000 + Math.random() * 9000)}`,
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    status: "Active"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      alert("Please enter Campus / Branch Name.");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from("institutes").insert([
        {
          name: formData.name,
          code: formData.code,
          contact_person: formData.contactPerson || null,
          phone: formData.phone || null,
          email: formData.email || null,
          address: formData.address || null,
          status: formData.status
        }
      ]);

      if (error) {
        console.error("Error creating branch:", error);
        alert("Failed to create branch: " + error.message);
      } else {
        router.push("/institution-admin/branches");
      }
    } catch (err) {
      console.error("Save branch error:", err);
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
            <Link href="/institution-admin/branches" className="hover:text-indigo-600">Branches</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Branch</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Add Campus Branch</h1>
          <p className="text-slate-500 font-medium mt-0.5">Register a new regional campus / branch into the network in real-time.</p>
        </div>

        <Link href="/institution-admin/branches" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Branches</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Branch Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Campus / Branch Name <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="e.g. Main Campus, Anna Nagar Branch"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Branch Code</label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono font-bold bg-slate-50 text-indigo-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Branch Manager / Contact</label>
            <input
              type="text"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleInputChange}
              placeholder="e.g. Ramesh Kumar"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Enter phone number"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Address Location</label>
          <textarea
            rows={3}
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            placeholder="Enter physical address..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/branches" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Save Branch"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}