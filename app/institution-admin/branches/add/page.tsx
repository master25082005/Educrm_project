"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Eye, EyeOff, AlertCircle, CheckCircle2, UserCheck, Building2, Lock } from "lucide-react";
import { createBranchAndManagerAction } from "./actions";

export default function AddBranchPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    phone: "",
    address: "",
    managerName: "",
    managerEmail: "",
    managerPassword: ""
  });

  // Automatically generate Branch Code on component mount
  useEffect(() => {
    const generatedCode = `BR-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData(prev => ({ ...prev, code: generatedCode }));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Guard: Prevent editing of auto-generated branch code
    if (name === "code") return;
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setFormData(prev => ({ ...prev, phone: digitsOnly }));
      if (errorMsg) setErrorMsg("");
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handlePhonePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const digitsOnly = pastedText.replace(/\D/g, "").slice(0, 10);
    setFormData(prev => ({ ...prev, phone: digitsOnly }));
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Please enter Campus / Branch Name.");
      return;
    }

    if (formData.phone.trim() && formData.phone.replace(/\D/g, "").length !== 10) {
      setErrorMsg("Phone number must be exactly 10 numeric digits.");
      return;
    }

    if (!formData.managerName.trim()) {
      setErrorMsg("Please enter Branch Manager Name.");
      return;
    }

    if (!formData.managerEmail.trim() || !formData.managerEmail.includes("@")) {
      setErrorMsg("Please enter a valid Branch Manager Email address.");
      return;
    }

    if (!formData.managerPassword.trim() || formData.managerPassword.length < 6) {
      setErrorMsg("Branch Manager Password must be at least 6 characters long.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await createBranchAndManagerAction({
        name: formData.name,
        code: formData.code,
        phone: formData.phone,
        address: formData.address,
        managerName: formData.managerName,
        managerEmail: formData.managerEmail,
        managerPassword: formData.managerPassword,
      });

      if (!res.success) {
        setErrorMsg(res.message || "Failed to create branch and manager account.");
        setSubmitting(false);
      } else {
        setSuccessMsg(res.message || "Branch and Branch Manager created successfully!");
        setTimeout(() => {
          router.push("/institution-admin/branches");
        }, 1200);
      }
    } catch (err: any) {
      console.error("[AddBranchPage] Submit exception:", err);
      setErrorMsg(err?.message || "An unexpected error occurred.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Link href="/institution-admin/branches" className="hover:text-indigo-600">Branches</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Branch</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Add Campus Branch & Manager</h1>
          <p className="text-slate-500 font-medium mt-0.5">Register a new regional branch and create its dedicated Branch Manager account simultaneously.</p>
        </div>

        <Link href="/institution-admin/branches" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-xs">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Branches</span>
        </Link>
      </div>

      {/* Error & Success Banners */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl flex items-start gap-2.5 max-w-2xl mx-auto font-semibold text-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl flex items-start gap-2.5 max-w-2xl mx-auto font-semibold text-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Form Container - Centered horizontally */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6 max-w-2xl mx-auto">
        
        {/* SECTION 1: BRANCH DETAILS */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Branch Details</h2>
          </div>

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
              <div className="relative font-mono font-bold">
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  readOnly
                  tabIndex={-1}
                  onKeyDown={(e) => e.preventDefault()}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono font-bold bg-slate-100/80 text-indigo-600 cursor-not-allowed select-none pr-9 focus:outline-none"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-[11px] text-slate-400 font-medium mt-1">Automatically generated — cannot be edited</p>
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                maxLength={10}
                value={formData.phone}
                onChange={handleInputChange}
                onPaste={handlePhonePaste}
                placeholder="Enter 10-digit phone number"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500 max-w-md font-mono"
              />
              <p className="text-[11px] text-slate-400 font-medium mt-1">Must contain exactly 10 numeric digits</p>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Address Location</label>
            <textarea
              rows={2}
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter physical campus address..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>
        </div>

        {/* SECTION 2: BRANCH MANAGER DETAILS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Branch Manager Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Branch Manager Name <span className="text-rose-500">*</span></label>
              <input
                type="text"
                name="managerName"
                value={formData.managerName}
                onChange={handleInputChange}
                required
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Branch Manager Email <span className="text-rose-500">*</span></label>
              <input
                type="email"
                name="managerEmail"
                value={formData.managerEmail}
                onChange={handleInputChange}
                required
                placeholder="e.g. ramesh.manager@educrm.in"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Password <span className="text-rose-500">*</span></label>
              <div className="relative max-w-md">
                <input
                  type={showPassword ? "text" : "password"}
                  name="managerPassword"
                  value={formData.managerPassword}
                  onChange={handleInputChange}
                  required
                  placeholder="Set initial login password (min 6 characters)"
                  className="w-full px-3 py-2 pr-10 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title={showPassword ? "Hide Password" : "Show Password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 font-normal mt-1">This password creates the manager's real Supabase Auth credentials.</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/branches" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Creating Branch & Manager..." : "Create Branch & Manager"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}