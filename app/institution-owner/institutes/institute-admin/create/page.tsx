"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
import {
  User,
  Mail,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  Building,
  Info,
  ChevronDown,
  ChevronRight,
  UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function CreateInstituteAdminPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Form States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileCode, setMobileCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [qualification, setQualification] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [status, setStatus] = useState(true); // true = Active, false = Inactive
  const [remarks, setRemarks] = useState("");

  // Branch Selection Dropdown State
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Password Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validation States
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState("");

  const branches = [
    "Head Office",
    "Delhi Main Campus",
    "Noida Campus",
    "Pune Campus",
    "Chennai Campus"
  ];

  // Close branch dropdown on clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsBranchDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBranchToggle = (branch: string) => {
    if (selectedBranches.includes(branch)) {
      setSelectedBranches(selectedBranches.filter((b) => b !== branch));
    } else {
      setSelectedBranches([...selectedBranches, branch]);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Full Name is required";
    
    if (!email.trim()) {
      newErrors.email = "Email ID is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!mobileNumber.trim()) {
      newErrors.mobileNumber = "Mobile number is required";
    } else if (!/^\d{10}$/.test(mobileNumber.replace(/\s+/g, ""))) {
      newErrors.mobileNumber = "Enter a valid 10-digit mobile number";
    }

    if (!username.trim()) newErrors.username = "Username is required";
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    } else if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
      newErrors.password = "Password must contain both letters and numbers";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm Password is required";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (selectedBranches.length === 0) {
      newErrors.branches = "Select at least one branch";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      // 1. Fetch authenticated user profile to obtain creator's institute_id
      const { data: { user } } = await supabase.auth.getUser();
      let userInstituteId: number | null = null;
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.institute_id) {
          userInstituteId = profile.institute_id;
        }
      }

      const insertPayload: Record<string, any> = {
        name: fullName,
        email: email,
        phone: mobileNumber,
        role: "Institute Admin",
        department: "Administration",
        branch: selectedBranches.join(", "),
        status: status ? "Active" : "Inactive"
      };

      if (userInstituteId) {
        insertPayload.institute_id = userInstituteId;
      }

      const { error } = await supabase.from("users").insert([insertPayload]);

      if (error) {
        console.error("Error creating admin user:", error);
        alert("Failed to create admin: " + error.message);
        return;
      }

      setSuccessMsg("Institute Admin Account Created Successfully!");
      setTimeout(() => {
        router.push("/institution-owner/users-roles");
      }, 1500);
    } catch (err) {
      console.error(err);
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={{
          width: `${containerWidth}px`,
          height: "1024px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Workspace Container */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* Header Panel */}
          <TopNav />

          {/* Main workspace scrollable area */}
          <main className="flex-grow overflow-y-auto p-5 bg-[#FAFBFF] flex flex-col gap-4 text-left">
            
            {/* Breadcrumb / Top Title Bar */}
            <div className="flex items-center gap-2 text-[12px] text-slate-400 font-semibold mb-1">
              <span>Institution Owner</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Institutes</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-slate-600 font-bold">Create Institute Admin</span>
            </div>

            {/* Success Toast */}
            {successMsg && (
              <div className="w-full bg-emerald-50 border border-emerald-100 text-emerald-800 p-3.5 rounded-xl font-bold text-[13px] flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {successMsg}
              </div>
            )}

            {/* Page Main Card Container */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-3xs p-6 flex flex-col gap-6 overflow-y-auto flex-grow max-h-[850px]">
              
              {/* Account Creation Header Row */}
              <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-2xs">
                  <UserPlus className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <h1 className="text-[20px] font-black text-slate-900 tracking-tight">Create Institute Admin Account</h1>
                  <p className="text-[12px] text-slate-400 font-semibold mt-0.5">
                    Create a new Institute Admin account and set login credentials.
                  </p>
                </div>
              </div>

              {/* Form Layout */}
              <form onSubmit={handleCreateAdmin} className="flex flex-col gap-6">
                
                {/* 1. Personal Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 font-bold text-[14px]">
                    <User className="w-4 h-4" />
                    <span>Personal Information</span>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors(prev => ({ ...prev, fullName: "" }));
                        }}
                        placeholder="Enter full name"
                        className={cn(
                          "w-full h-10 px-3.5 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all",
                          errors.fullName ? "border-rose-400 focus:border-rose-400 bg-rose-50/20" : "border-slate-200"
                        )}
                      />
                      {errors.fullName && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.fullName}</span>
                      )}
                    </div>

                    {/* Email ID */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Email ID <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                        }}
                        placeholder="Enter email address"
                        className={cn(
                          "w-full h-10 px-3.5 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all",
                          errors.email ? "border-rose-400 focus:border-rose-400 bg-rose-50/20" : "border-slate-200"
                        )}
                      />
                      {errors.email && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.email}</span>
                      )}
                    </div>

                    {/* Mobile Number */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <div
                        className={cn(
                          "flex items-center w-full h-10 rounded-xl border bg-slate-50/50 overflow-hidden focus-within:bg-white focus-within:border-indigo-500 transition-all",
                          errors.mobileNumber ? "border-rose-450 focus-within:border-rose-450 bg-rose-50/20" : "border-slate-200"
                        )}
                      >
                        {/* Country Flag / Selector Mockup */}
                        <div className="flex items-center gap-1.5 px-3 h-full border-r border-slate-200 bg-slate-50 select-none cursor-pointer">
                          <span className="text-[15px]">🇮🇳</span>
                          <span className="text-[13px] font-bold text-slate-600">{mobileCode}</span>
                        </div>
                        <input
                          type="tel"
                          value={mobileNumber}
                          onChange={(e) => {
                            setMobileNumber(e.target.value);
                            if (errors.mobileNumber) setErrors(prev => ({ ...prev, mobileNumber: "" }));
                          }}
                          placeholder="Enter mobile number"
                          className="flex-grow h-full px-3 text-[13px] font-medium outline-none bg-transparent"
                        />
                      </div>
                      {errors.mobileNumber && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.mobileNumber}</span>
                      )}
                    </div>

                    {/* Date of Birth */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">Date of Birth</label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                      />
                    </div>

                    {/* Gender */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%237D8D9D%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px] bg-[right_14px_center] bg-no-repeat"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Qualification */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">Qualification</label>
                      <input
                        type="text"
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        placeholder="Enter qualification"
                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all"
                      />
                    </div>

                  </div>
                </div>

                {/* 2. Account Credentials */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 font-bold text-[14px]">
                    <Lock className="w-4 h-4" />
                    <span>Account Credentials</span>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    
                    {/* Username */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Username <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => {
                            setUsername(e.target.value);
                            if (errors.username) setErrors(prev => ({ ...prev, username: "" }));
                          }}
                          placeholder="Enter username"
                          className={cn(
                            "w-full h-10 pl-10 pr-3.5 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all",
                            errors.username ? "border-rose-400 focus:border-rose-400 bg-rose-50/20" : "border-slate-200"
                          )}
                        />
                      </div>
                      {errors.username && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.username}</span>
                      )}
                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors(prev => ({ ...prev, password: "" }));
                          }}
                          placeholder="Enter password"
                          className={cn(
                            "w-full h-10 pl-10 pr-10 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all",
                            errors.password ? "border-rose-400 focus:border-rose-400 bg-rose-50/20" : "border-slate-200"
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.password && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.password}</span>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Confirm Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: "" }));
                          }}
                          placeholder="Confirm password"
                          className={cn(
                            "w-full h-10 pl-10 pr-10 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all",
                            errors.confirmPassword ? "border-rose-400 focus:border-rose-400 bg-rose-50/20" : "border-slate-200"
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.confirmPassword}</span>
                      )}
                    </div>

                    {/* Validation Notice Box */}
                    <div className="bg-[#EEF2FF] border border-indigo-100 rounded-xl p-3.5 flex items-start gap-2.5">
                      <Info className="w-4.5 h-4.5 text-[#4F46E5] shrink-0 mt-0.5" />
                      <p className="text-[12px] text-[#4F46E5] leading-relaxed font-semibold">
                        Password must be at least 6 characters long and include a combination of letters and numbers.
                      </p>
                    </div>

                  </div>
                </div>

                {/* 3. Additional Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 font-bold text-[14px]">
                    <Building className="w-4 h-4" />
                    <span>Additional Information</span>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    
                    {/* Branch Multi-Select Dropdown */}
                    <div className="flex flex-col gap-1.5" ref={dropdownRef}>
                      <label className="text-[12.5px] font-bold text-slate-700">
                        Select Branch(es) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                          className={cn(
                            "w-full h-10 px-3.5 rounded-xl border text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between text-left transition-all",
                            errors.branches ? "border-rose-400 bg-rose-50/20" : "border-slate-200"
                          )}
                        >
                          <span className="truncate">
                            {selectedBranches.length > 0
                              ? selectedBranches.join(", ")
                              : "Select one or more branches"}
                          </span>
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        </button>

                        {isBranchDropdownOpen && (
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-25 max-h-48 overflow-y-auto">
                            {branches.map((branch) => {
                              const isChecked = selectedBranches.includes(branch);
                              return (
                                <label
                                  key={branch}
                                  className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer select-none text-[13px] font-bold text-slate-700"
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {
                                      handleBranchToggle(branch);
                                      if (errors.branches) setErrors(prev => ({ ...prev, branches: "" }));
                                    }}
                                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                                  />
                                  <span>{branch}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      {errors.branches && (
                        <span className="text-[11px] text-rose-500 font-semibold">{errors.branches}</span>
                      )}
                    </div>

                    {/* Status Toggle Switch */}
                    <div className="flex flex-col gap-1.5 justify-center">
                      <label className="text-[12.5px] font-bold text-slate-700">Status</label>
                      <div className="flex items-center gap-3.5 mt-1">
                        <button
                          type="button"
                          onClick={() => setStatus(!status)}
                          className={cn(
                            "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                            status ? "bg-emerald-500" : "bg-slate-200"
                          )}
                        >
                          <span
                            className={cn(
                              "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
                              status ? "translate-x-5" : "translate-x-0"
                            )}
                          />
                        </button>
                        <div className="flex flex-col leading-tight select-none">
                          <span className="text-[13px] font-bold text-slate-700">{status ? "Active" : "Inactive"}</span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            Inactive admin will not be able to login.
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Remarks (Optional) */}
                    <div className="col-span-2 flex flex-col gap-1.5">
                      <label className="text-[12.5px] font-bold text-slate-700">Remarks (Optional)</label>
                      <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Enter any remarks (optional)"
                        className="w-full h-24 px-3.5 py-2.5 rounded-xl border border-slate-200 text-[13px] font-medium outline-none bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-indigo-500 transition-all resize-none"
                      />
                    </div>

                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 mt-2">
                  <button
                    type="button"
                    onClick={() => router.push("/institution-owner/users-roles")}
                    className="px-5 h-[38px] border border-slate-200 bg-white hover:bg-slate-50 text-[13.5px] font-bold text-slate-600 rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-[38px] bg-indigo-600 hover:bg-indigo-700 text-white text-[13.5px] font-bold rounded-xl flex items-center gap-1.5 shadow-sm shadow-indigo-600/10 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Admin</span>
                  </button>
                </div>

              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
