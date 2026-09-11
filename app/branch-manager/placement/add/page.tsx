"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AddPlacementDrivePage() {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [packageLPA, setPackageLPA] = useState("");

  const showToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handlePackageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only accept numeric digits (0-9)
    const rawVal = e.target.value;
    const digitsOnly = rawVal.replace(/\D/g, "");
    setPackageLPA(digitsOnly);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !role.trim()) {
      showToast("Company Name and Job Role are required", "error");
      return;
    }

    if (packageLPA && !/^\d+$/.test(packageLPA)) {
      showToast("Package (LPA) must contain numbers only", "error");
      return;
    }

    setSubmitting(true);
    try {
      // Get authenticated Branch Manager's institute_id
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      const { error } = await supabase.from("placements").insert([{
        company_name: companyName.trim(),
        company: companyName.trim(),
        job_role: role.trim(),
        role: role.trim(),
        location: location.trim() || "Remote",
        package_lpa: packageLPA || "5",
        package: packageLPA || "5",
        status: "Active",
        institute_id: userInstId
      }]);

      if (error) {
        console.error("Supabase insert error:", error);
        showToast(error.message || "Failed to create placement drive", "error");
        setSubmitting(false);
        return;
      }

      showToast("Placement drive created successfully!", "success");
      setTimeout(() => {
        router.push("/branch-manager/placement");
      }, 1000);
    } catch (err: any) {
      console.error("Insert exception:", err);
      showToast("Error creating placement drive: " + (err.message || "Unknown error"), "error");
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen flex flex-col justify-start">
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

      <div className="p-4 md:p-6 flex flex-col space-y-6 w-full max-w-4xl mx-auto text-left">
        
        {/* Page Header */}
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
                <Link href="/branch-manager/placement" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Placements
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Add Placement Drive</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Add Placement Drive
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Create a new campus placement drive.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/branch-manager/placement")}
            className="h-9 px-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer self-start md:self-center"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Back</span>
          </button>
        </div>

        {/* Visually Centered Form Card */}
        <div className="w-full flex justify-center items-center py-4">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm w-full max-w-xl space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name *</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Google India"
                className="w-full h-9 px-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Job Role *</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Engineer"
                className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bangalore"
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Package (LPA - Numbers Only)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={packageLPA}
                  onChange={handlePackageChange}
                  placeholder="e.g. 12"
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5]"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-2.5 border-t border-slate-100 mt-6">
              <button
                type="button"
                onClick={() => router.push("/branch-manager/placement")}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-all active:scale-[0.98]"
              >
                {submitting ? "Publishing..." : "Publish Drive"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
