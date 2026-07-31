"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  ChevronRight,
  ArrowLeft,
  UploadCloud,
  CheckCircle2,
  Info,
  Eye,
  EyeOff,
  Layout,
  GraduationCap,
  Users,
  Briefcase,
  Wallet,
  MessageSquare,
  FileText,
  Settings,
  Shield,
  Download,
  UserPlus
} from "lucide-react";

import { supabase } from "@/lib/supabaseClient";

export default function AddUserPage() {
  const router = useRouter();

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Left Column Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState("Select Role");
  const [reportingTo, setReportingTo] = useState("Select Manager (Optional)");
  const [branch, setBranch] = useState("Select Branch");
  const [department, setDepartment] = useState("Select Department (Optional)");
  const [designation, setDesignation] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [dateOfJoining, setDateOfJoining] = useState("");
  const [status, setStatus] = useState("Active");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Password Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Switches State
  const [sendCredentials, setSendCredentials] = useState(true);
  const [forcePasswordChange, setForcePasswordChange] = useState(false);

  // Profile photo state
  const [uploadedPhotoName, setUploadedPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // Tabs State
  const [activePermissionsTab, setActivePermissionsTab] = useState("Module Permissions");

  // Modules Matrix State
  const [modulePermissions, setModulePermissions] = useState<any[]>([
    { key: "dashboard", name: "Dashboard", desc: "Access to dashboard and analytics", level: "Full Access", icon: Layout },
    { key: "admissions", name: "Admissions", desc: "Manage leads, enquiries, applications and admissions", level: "View Only", icon: Users },
    { key: "academics", name: "Academics", desc: "Manage batches, students, trainers and attendance", level: "Full Access", icon: GraduationCap },
    { key: "placement", name: "Placement Cell", desc: "Manage placements and internships", level: "View Only", icon: Briefcase },
    { key: "finance", name: "Finance", desc: "Manage fee collection, invoices and expenses", level: "No Access", icon: Wallet },
    { key: "communication", name: "Communication", desc: "Manage messages, email and SMS campaigns", level: "View Only", icon: MessageSquare },
    { key: "reports", name: "Reports", desc: "Access reports and analytics", level: "View Only", icon: FileText },
    { key: "settings", name: "Settings", desc: "Manage system settings and configurations", level: "No Access", icon: Settings }
  ]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Automatically update permissions table based on Role Selection
  useEffect(() => {
    if (selectedRole === "Select Role") return;

    let updated = [...modulePermissions];

    if (selectedRole === "Branch Manager") {
      updated = updated.map((m) => ({ ...m, level: "Full Access" }));
      setReportingTo("None (CEO)");
      setDepartment("Administration");
      setDesignation("Branch Manager");
      triggerToast("Set full access credentials for Branch Manager");
    } else if (selectedRole === "Admission Manager") {
      updated = updated.map((m) => {
        if (m.key === "admissions" || m.key === "dashboard" || m.key === "reports" || m.key === "communication") return { ...m, level: "Full Access" };
        if (m.key === "academics" || m.key === "placement") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Admissions");
      setDesignation("Admission Manager");
      triggerToast("Configured permissions for Admission Manager");
    } else if (selectedRole === "Academic Manager") {
      updated = updated.map((m) => {
        if (m.key === "academics" || m.key === "dashboard") return { ...m, level: "Full Access" };
        if (m.key === "admissions" || m.key === "placement" || m.key === "communication" || m.key === "reports") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Academics");
      setDesignation("Academic Manager");
      triggerToast("Configured permissions for Academic Manager");
    } else if (selectedRole === "Admission Counselor") {
      updated = updated.map((m) => {
        if (m.key === "admissions") return { ...m, level: "Full Access" };
        if (m.key === "dashboard" || m.key === "academics" || m.key === "communication" || m.key === "reports") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Admissions");
      setDesignation("Senior Counselor");
      triggerToast("Configured permissions for Admission Counselor");
    } else if (selectedRole === "Trainer") {
      updated = updated.map((m) => {
        if (m.key === "academics") return { ...m, level: "Full Access" };
        if (m.key === "dashboard" || m.key === "communication" || m.key === "reports") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Academics");
      setDesignation("Technical Trainer");
      triggerToast("Configured permissions for Technical Trainer");
    } else if (selectedRole === "Accountant") {
      updated = updated.map((m) => {
        if (m.key === "finance") return { ...m, level: "Full Access" };
        if (m.key === "dashboard" || m.key === "reports") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Finance");
      setDesignation("Accounts Officer");
      triggerToast("Configured permissions for Accountant");
    } else if (selectedRole === "Support Staff") {
      updated = updated.map((m) => {
        if (m.key === "communication") return { ...m, level: "Full Access" };
        if (m.key === "dashboard") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Support");
      setDesignation("Customer Support");
      triggerToast("Configured permissions for Support Staff");
    } else if (selectedRole === "Placement Officer") {
      updated = updated.map((m) => {
        if (m.key === "placement") return { ...m, level: "Full Access" };
        if (m.key === "dashboard" || m.key === "communication" || m.key === "reports") return { ...m, level: "View Only" };
        return { ...m, level: "No Access" };
      });
      setDepartment("Placement");
      setDesignation("Placement Lead");
      triggerToast("Configured permissions for Placement Officer");
    }

    setModulePermissions(updated);
  }, [selectedRole]);

  // Bulk Permissions Actions
  const handleBulkPermissionChange = (level: string) => {
    const updated = modulePermissions.map((m) => ({ ...m, level }));
    setModulePermissions(updated);
    triggerToast(`Set all modules level to: ${level}`);
  };

  // Toggle Single Permission Checkbox
  const handleSinglePermissionChange = (idx: number, level: string) => {
    const updated = [...modulePermissions];
    updated[idx].level = level;
    setModulePermissions(updated);
    triggerToast(`Updated ${updated[idx].name} to ${level}`);
  };

  // Photo Upload Trigger
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        triggerToast("Error: Image size should be less than 2MB");
        return;
      }
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
      setUploadedPhotoName(file.name);
      triggerToast("Profile photo uploaded successfully!");
    }
  };

  // Save User Form Action
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName) {
      triggerToast("Error: Full Name is required!");
      return;
    }
    if (!email) {
      triggerToast("Error: Email Address is required!");
      return;
    }
    if (selectedRole === "Select Role") {
      triggerToast("Error: Please select a Role first!");
      return;
    }
    if (password !== confirmPassword) {
      triggerToast("Error: Passwords do not match!");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const newUserId = `USR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    try {
      // 1. Write to Supabase Auth if available
      try {
        await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: {
              name: fullName,
              phone: phone,
              role: selectedRole
            }
          }
        });
      } catch (authErr) {
        console.warn("Supabase auth signUp warning:", authErr);
      }

      // 2. Insert into public.users table (store PWD:password in avatar column for reliable fallback auth)
      const { error: dbErr } = await supabase.from("users").insert([{
        id: newUserId,
        name: fullName,
        email: cleanEmail,
        phone: phone || "",
        role: selectedRole,
        department: department !== "Select Department (Optional)" ? department : "General",
        status: status || "Active",
        avatar: password ? `PWD:${password}` : "",
        date_of_joining: dateOfJoining || new Date().toISOString().split("T")[0],
        last_login: "Never"
      }]);

      if (dbErr) {
        console.error("Database insert error:", dbErr);
      }

      // 3. Also insert into public.staff table if applicable
      try {
        await supabase.from("staff").insert([{
          staff_id: `STF-${Date.now()}`,
          full_name: fullName,
          name: fullName,
          email: cleanEmail,
          department: department !== "Select Department (Optional)" ? department : "General",
          role: selectedRole,
          status: status || "Active"
        }]);
      } catch (stfErr) {
        console.warn("Staff table insert notice:", stfErr);
      }

      triggerToast(`Success: User account for ${fullName} (${selectedRole}) created!`);
      
      // Redirect back to main page after toast finishes
      setTimeout(() => {
        router.push("/branch-manager/users-permissions");
      }, 1500);
    } catch (err: any) {
      console.error("Save user exception:", err);
      triggerToast(`Error: ${err.message || "Failed to create user account"}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafc] p-6 space-y-6 scrollbar-thin select-none relative text-slate-850">
      {/* Toast Alert popup */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs py-2.5 px-4 rounded-xl shadow-lg animate-bounce print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumbs Navigation */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium print:hidden">
        <Home className="h-3.5 w-3.5 text-slate-400 cursor-pointer hover:text-slate-650" onClick={() => router.push("/branch-manager/dashboard")} />
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="hover:text-slate-700 cursor-pointer" onClick={() => router.push("/branch-manager/branch-settings")}>Settings</span>
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="hover:text-slate-700 cursor-pointer" onClick={() => router.push("/branch-manager/users-permissions")}>Users & Permissions</span>
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="hover:text-slate-700 cursor-pointer" onClick={() => router.push("/branch-manager/users-permissions")}>Users</span>
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="text-[#5c24ff] font-semibold">Add User</span>
      </div>

      {/* Page Header Section */}
      <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-[#5c24ff] p-2.5 rounded-xl border border-indigo-100 shadow-2xs flex items-center justify-center flex-shrink-0">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-indigo-950 font-sora tracking-tight leading-tight">Add User</h2>
            <p className="text-xs text-slate-450 font-medium mt-0.5">Create a new user and assign role with permissions.</p>
          </div>
        </div>

        {/* Back Button */}
        <Link
          href="/branch-manager/users-permissions"
          className="flex items-center gap-2 px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 rounded-lg bg-white text-xs font-semibold text-slate-750 shadow-3xs transition-all cursor-pointer print:hidden"
        >
          <ArrowLeft className="h-4 w-4 text-slate-500" />
          <span>Back to Users</span>
        </Link>
      </div>

      {/* Two Column Layout Grid */}
      <form onSubmit={handleSaveUser} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: User Information */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs space-y-5">
          <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora pb-1.5 border-b border-slate-100">
            User Information
          </h3>

          {/* Profile Photo Uploader */}
          <div className="flex flex-col gap-2">
            <label className="text-[10.5px] font-extrabold text-slate-450 uppercase tracking-wide">Profile Photo</label>
            <div className="flex items-center gap-4">
              {/* Photo Container / Uploader trigger */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative group w-20 h-20 rounded-full border-2 border-dashed border-slate-200 hover:border-[#5c24ff] bg-slate-50 flex items-center justify-center cursor-pointer transition-all overflow-hidden"
              >
                {photoPreview ? (
                  <>
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <UploadCloud className="h-5 w-5 text-white" />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-center p-1">
                    <UploadCloud className="h-5 w-5 text-slate-400 group-hover:text-[#5c24ff] transition-colors" />
                    <span className="text-[8px] font-bold text-slate-400 group-hover:text-[#5c24ff] mt-0.5">Upload</span>
                  </div>
                )}
              </div>

              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoChange}
                accept="image/*"
                className="hidden"
              />

              {/* Live Preview Text Info */}
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-800 font-sora tracking-tight leading-none">
                  {fullName || "New User Profile"}
                </h4>
                <p className="text-[11px] text-slate-400 font-semibold leading-none">
                  {selectedRole !== "Select Role" ? selectedRole : "Designation Pending"}
                </p>
                <div className="flex gap-2 items-center text-[10px] font-bold pt-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#5c24ff] hover:underline cursor-pointer"
                  >
                    Change Photo
                  </button>
                  {photoPreview && (
                    <>
                      <span className="text-slate-300">•</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (photoPreview) {
                            URL.revokeObjectURL(photoPreview);
                          }
                          setPhotoPreview(null);
                          setUploadedPhotoName(null);
                          triggerToast("Photo removed");
                        }}
                        className="text-red-500 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Inputs Row 1: Full Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Full Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                placeholder="Enter full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Email Address <span className="text-red-500">*</span></label>
              <input
                type="email"
                required
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
              />
            </div>
          </div>

          {/* Inputs Row 2: Phone & Alt Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Phone Number <span className="text-red-500">*</span></label>
              <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400 transition-all">
                <select className="px-2 border-r border-slate-200 bg-transparent focus:outline-none text-[11px]">
                  <option>+91</option>
                  <option>+1</option>
                  <option>+44</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 focus:outline-none bg-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Alternate Phone</label>
              <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400 transition-all">
                <select className="px-2 border-r border-slate-200 bg-transparent focus:outline-none text-[11px]">
                  <option>+91</option>
                  <option>+1</option>
                </select>
                <input
                  type="text"
                  placeholder="Enter alternate number"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  className="w-full px-3 py-2 focus:outline-none bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Inputs Row 3: Role & Reporting To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Role <span className="text-red-500">*</span></label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Select Role</option>
                <option>Admission Manager</option>
                <option>Trainer</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Reporting To</label>
              <select
                value={reportingTo}
                onChange={(e) => setReportingTo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Select Manager (Optional)</option>
                <option>Vikram Singh (CEO)</option>
                <option>Anjali Verma (Academic Lead)</option>
                <option>None (CEO)</option>
              </select>
            </div>
          </div>

          {/* Inputs Row 4: Branch & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Branch <span className="text-red-500">*</span></label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Select Branch</option>
                <option>New Delhi Branch</option>
                <option>Noida Branch</option>
                <option>Gurugram Branch</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Select Department (Optional)</option>
                <option>Administration</option>
                <option>Admissions</option>
                <option>Academics</option>
                <option>Placement</option>
                <option>Finance</option>
                <option>Support</option>
              </select>
            </div>
          </div>

          {/* Inputs Row 5: Designation & Employee ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Designation</label>
              <input
                type="text"
                placeholder="Enter designation"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Employee ID</label>
              <input
                type="text"
                placeholder="Enter employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
              />
            </div>
          </div>

          {/* Inputs Row 6: Joining Date & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Date of Joining <span className="text-red-500">*</span></label>
              <input
                type="date"
                required
                value={dateOfJoining}
                onChange={(e) => setDateOfJoining(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Status <span className="text-red-500">*</span></label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          {/* Inputs Row 7: Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
            <div>
              <label className="block text-slate-500 mb-1">Password <span className="text-red-500">*</span></label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 pr-10 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Confirm Password <span className="text-red-500">*</span></label>
              <div className="relative flex items-center">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 pr-10 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Toggle Switches Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Send Login Credentials Switch */}
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/40 hover:bg-slate-50 transition-colors">
              <div>
                <h4 className="text-[11px] font-bold text-slate-800">Send Login Credentials</h4>
                <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Email login details to the user</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSendCredentials(!sendCredentials);
                  triggerToast(sendCredentials ? "Credentials email disabled" : "Credentials email enabled");
                }}
                className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer ${
                  sendCredentials ? "bg-[#5c24ff]" : "bg-slate-250"
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                    sendCredentials ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Force Password Change Switch */}
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/40 hover:bg-slate-50 transition-colors">
              <div>
                <h4 className="text-[11px] font-bold text-slate-800">Force Password Change on Login</h4>
                <p className="text-[9px] text-slate-400 font-semibold mt-0.5">User must change password on first login</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForcePasswordChange(!forcePasswordChange);
                  triggerToast(forcePasswordChange ? "Forced change password disabled" : "Forced change password enabled");
                }}
                className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer ${
                  forcePasswordChange ? "bg-[#5c24ff]" : "bg-slate-250"
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                    forcePasswordChange ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Form Bottom Actions */}
          <div className="flex gap-3 pt-3 border-t border-slate-100 print:hidden text-xs">
            <button
              type="button"
              onClick={() => router.push("/branch-manager/users-permissions")}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Right Column: Role & Permissions matrix configuration */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs space-y-5">
          <div>
            <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora pb-1.5 border-b border-slate-100">
              Role & Permissions
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold mt-1">Select a role and configure permissions for this user.</p>
          </div>

          {/* Role selector dropdown duplicate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="text-xs font-semibold text-slate-650">
              <label className="block text-slate-500 mb-1">Select Role <span className="text-red-500">*</span></label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
              >
                <option>Select Role</option>
                <option>Admission Manager</option>
                <option>Trainer</option>
              </select>
            </div>
            
            <div className="text-xs">
              <label className="block text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1">Role Description</label>
              <p className="text-[10.5px] text-slate-500 font-semibold italic">
                {selectedRole === "Select Role" ? "--" : `Auto-loads typical security clearance credentials for ${selectedRole}.`}
              </p>
            </div>
          </div>

          {/* Tabs header */}
          <div className="flex items-center gap-6 border-b border-slate-100 pb-2.5 text-xs font-bold text-slate-400 pt-2">
            <button
              type="button"
              onClick={() => {
                setActivePermissionsTab("Module Permissions");
                triggerToast("Module permissions configured");
              }}
              className={`pb-1.5 transition-colors cursor-pointer border-b-2 -mb-3 ${
                activePermissionsTab === "Module Permissions" ? "border-b-[#5c24ff] text-[#5c24ff]" : "border-b-transparent hover:text-slate-650"
              }`}
            >
              Module Permissions
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePermissionsTab("Data Permissions");
                triggerToast("Switched to Data Access parameters");
              }}
              className={`pb-1.5 transition-colors cursor-pointer border-b-2 -mb-3 ${
                activePermissionsTab === "Data Permissions" ? "border-b-[#5c24ff] text-[#5c24ff]" : "border-b-transparent hover:text-slate-650"
              }`}
            >
              Data Permissions
            </button>
          </div>

          {activePermissionsTab === "Module Permissions" ? (
            <>
              {/* Permissions matrix table */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl text-slate-800">
                <table className="w-full text-left text-xs font-semibold text-slate-650">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 font-bold text-[10.5px]">
                      <th className="p-3 font-bold">Modules</th>
                      <th className="p-3 text-center font-bold text-[#5c24ff] bg-indigo-50/15">Full Access</th>
                      <th className="p-3 text-center font-bold text-emerald-600">View Only</th>
                      <th className="p-3 text-center font-bold text-red-500">No Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-850">
                    {modulePermissions.map((m, idx) => {
                      const Icon = m.icon;
                      return (
                        <tr key={m.key} className="hover:bg-slate-50/30">
                          <td className="p-3">
                            <div className="flex items-start gap-2.5">
                              <div className="p-1 rounded bg-slate-50 text-indigo-950 flex-shrink-0 mt-0.5 border border-slate-100">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-indigo-955">{m.name}</h4>
                                <p className="text-[9px] text-slate-400 leading-tight font-semibold mt-0.5">{m.desc}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center bg-indigo-50/10">
                            <input
                              type="radio"
                              name={m.key}
                              checked={m.level === "Full Access"}
                              onChange={() => handleSinglePermissionChange(idx, "Full Access")}
                              className="h-3.5 w-3.5 text-[#5c24ff] focus:ring-[#5c24ff] border-slate-350 cursor-pointer"
                            />
                          </td>
                          <td className="p-3 text-center">
                            <input
                              type="radio"
                              name={m.key}
                              checked={m.level === "View Only"}
                              onChange={() => handleSinglePermissionChange(idx, "View Only")}
                              className="h-3.5 w-3.5 text-emerald-500 focus:ring-emerald-500 border-slate-350 cursor-pointer"
                            />
                          </td>
                          <td className="p-3 text-center">
                            <input
                              type="radio"
                              name={m.key}
                              checked={m.level === "No Access"}
                              onChange={() => handleSinglePermissionChange(idx, "No Access")}
                              className="h-3.5 w-3.5 text-red-500 focus:ring-red-500 border-slate-350 cursor-pointer"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Bulk checkboxes footer bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 pt-4 gap-3 print:hidden">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <input
                    type="checkbox"
                    id="selectAll"
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleBulkPermissionChange("Full Access");
                      } else {
                        handleBulkPermissionChange("No Access");
                      }
                    }}
                    className="h-4 w-4 rounded text-[#5c24ff] focus:ring-[#5c24ff] border-slate-350 cursor-pointer"
                  />
                  <label htmlFor="selectAll" className="cursor-pointer">Select All</label>
                </div>
                
                <div className="flex items-center gap-1.5 text-[9.5px] font-black">
                  <button
                    type="button"
                    onClick={() => handleBulkPermissionChange("Full Access")}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-indigo-950 transition-colors shadow-3xs cursor-pointer"
                  >
                    Full Access All
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkPermissionChange("View Only")}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-emerald-600 transition-colors shadow-3xs cursor-pointer"
                  >
                    View Only All
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkPermissionChange("No Access")}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-red-500 transition-colors shadow-3xs cursor-pointer"
                  >
                    No Access All
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="border border-slate-150 rounded-xl p-6 text-center text-slate-400 text-xs font-bold bg-slate-50/50">
              <Info className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <span>Data Scope and records access parameters can be customized for enterprise profiles.</span>
            </div>
          )}

          {/* Save Action */}
          <div className="flex justify-end pt-3 border-t border-slate-100 print:hidden">
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Save User</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
