"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddPlacementDrivePage() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [packageLPA, setPackageLPA] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !role.trim()) {
      alert("Company Name and Role are required");
      return;
    }

    try {
      await supabase.from("placements").insert([{
        company_name: companyName,
        company: companyName,
        job_role: role,
        role,
        location,
        package_lpa: packageLPA,
        status: "Active"
      }]);
    } catch (err) {
      console.warn("Insert error:", err);
    }

    router.push("/branch-manager/placement");
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-[#f8fafc] font-sans select-none overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Add Placement Drive</h1>
          <p className="text-xs text-slate-500 mt-0.5">Save new drive into Supabase.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/placement")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs max-w-xl space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. Google"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Job Role *</label>
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Software Engineer"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bangalore"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Package (LPA)</label>
            <input
              type="text"
              value={packageLPA}
              onChange={(e) => setPackageLPA(e.target.value)}
              placeholder="e.g. 12 - 15"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium outline-none"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => router.push("/branch-manager/placement")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#5c24ff] hover:bg-[#4f1ee0] text-white text-xs font-bold rounded-lg"
          >
            Publish Drive
          </button>
        </div>
      </form>
    </div>
  );
}
