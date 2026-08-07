"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Save, Building2, Calculator, ShieldCheck, UserCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

function AddUserContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetRole = searchParams.get("role") || "";

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "admin123",
    role: presetRole === "Branch Manager" ? "Branch Manager" : presetRole === "Accountant" ? "Accountant" : "Branch Manager",
    department: presetRole === "Accountant" ? "Finance" : "Administration",
    campus: "Main Campus",
    status: "Active"
  });

  const handleRoleSelect = (roleName: string) => {
    let dept = "Administration";
    if (roleName === "Accountant") dept = "Finance";
    else if (roleName === "Admission Manager" || roleName === "Counsellor" || roleName === "Telecaller") dept = "Admissions";
    else if (roleName === "Trainer") dept = "Academics";

    setFormData(prev => ({
      ...prev,
      role: roleName,
      department: dept
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Please fill in required fields: Full Name and Email Address.");
      return;
    }

    try {
      setSubmitting(true);
      const generatedId = `usr_${Date.now()}`;
      const avatarWithPwd = formData.password ? `PWD:${formData.password}` : null;

      // 1. Insert into public.users
      const { error: userError } = await supabase.from("users").insert([
        {
          id: generatedId,
          name: formData.name,
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone || null,
          role: formData.role,
          department: formData.department,
          campus: formData.campus,
          status: formData.status,
          avatar: avatarWithPwd
        }
      ]);

      if (userError) {
        console.error("Error inserting user:", userError);
        alert("Failed to create account: " + userError.message);
        return;
      }

      // 2. Also sync into public.staff for staff directory if role is staff/manager/accountant
      try {
        await supabase.from("staff").insert([
          {
            id: generatedId,
            name: formData.name,
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone || null,
            role: formData.role,
            department: formData.department,
            status: formData.status
          }
        ]);
      } catch (staffErr) {
        console.warn("Staff sync optional notice:", staffErr);
      }

      // 3. Optional Supabase Auth Sign-Up attempt so auth user exists if credentials used
      try {
        await supabase.auth.signUp({
          email: formData.email.trim().toLowerCase(),
          password: formData.password || "admin123",
          options: {
            data: {
              name: formData.name,
              role: formData.role
            }
          }
        });
      } catch (authErr) {
        console.warn("Auth signup fallback notice:", authErr);
      }

      alert(`Successfully created ${formData.role} account for ${formData.name}!`);
      router.push("/institution-admin/users-roles");

    } catch (err: any) {
      console.error("Save user error:", err);
      alert("An unexpected error occurred while creating the account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      {/* Top Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium mb-1">
            <Link href="/institution-admin/users-roles" className="hover:text-indigo-600">Users & Roles</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Account</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Staff & Manager Account</h1>
          <p className="text-slate-500 font-medium text-xs mt-0.5">
            Provision access accounts for Branch Managers, Accountants, and Staff members.
          </p>
        </div>

        <Link href="/institution-admin/users-roles" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Users</span>
        </Link>
      </div>

      {/* Quick Role Selection Cards */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
        <h2 className="font-extrabold text-sm text-slate-900">Select Role Preset:</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => handleRoleSelect("Branch Manager")}
            className={`p-3.5 border rounded-xl flex items-center gap-3 transition text-left ${formData.role === "Branch Manager" ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}`}
          >
            <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-700 font-bold shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs">Branch Manager</p>
              <p className="text-[10px] text-slate-500">Campus administration & oversight</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect("Accountant")}
            className={`p-3.5 border rounded-xl flex items-center gap-3 transition text-left ${formData.role === "Accountant" ? "border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}`}
          >
            <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-700 font-bold shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs">Accountant</p>
              <p className="text-[10px] text-slate-500">Finance, fees & expense accounting</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect("Admission Manager")}
            className={`p-3.5 border rounded-xl flex items-center gap-3 transition text-left ${formData.role === "Admission Manager" ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}`}
          >
            <div className="p-2.5 rounded-lg bg-blue-100 text-blue-700 font-bold shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs">Admission Manager</p>
              <p className="text-[10px] text-slate-500">Leads, counsellors & enrollment</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSelect("Institute Admin")}
            className={`p-3.5 border rounded-xl flex items-center gap-3 transition text-left ${formData.role === "Institute Admin" ? "border-purple-600 bg-purple-50/60 ring-2 ring-purple-500/20" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}`}
          >
            <div className="p-2.5 rounded-lg bg-purple-100 text-purple-700 font-bold shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs">Institute Admin</p>
              <p className="text-[10px] text-slate-500">Full system access & settings</p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Account Configuration Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Full Name <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="e.g. Vikram Singh"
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
              placeholder="e.g. vikram.singh@educrm.ai"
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
              placeholder="Enter contact phone"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Initial Password</label>
            <input
              type="text"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Default: admin123"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono font-bold focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Assigned Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold bg-white focus:outline-none text-indigo-600"
            >
              <option value="Branch Manager">Branch Manager</option>
              <option value="Accountant">Accountant</option>
              <option value="Admission Manager">Admission Manager</option>
              <option value="Institute Admin">Institute Admin</option>
              <option value="Counsellor">Counsellor</option>
              <option value="Telecaller">Telecaller</option>
              <option value="Trainer">Trainer</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Department</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="Administration">Administration</option>
              <option value="Finance">Finance</option>
              <option value="Admissions">Admissions</option>
              <option value="Academics">Academics</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Campus / Branch Access</label>
            <input
              type="text"
              name="campus"
              value={formData.campus}
              onChange={handleInputChange}
              placeholder="Main Campus"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Account Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none text-emerald-700 font-bold"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/users-roles" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Creating..." : `Create ${formData.role} Account`}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export default function AddUserPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Add User Form...</div>}>
      <AddUserContent />
    </React.Suspense>
  );
}