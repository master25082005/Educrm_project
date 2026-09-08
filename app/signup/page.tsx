"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Shield,
  Building,
  UserCheck,
  Briefcase,
  GraduationCap,
  PhoneCall,
  BookOpen,
  DollarSign,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { LOGO_BASE64 } from "@/config/logo";

interface RoleOption {
  id: string;
  label: string;
  targetPath: string;
  icon: React.ComponentType<any>;
  color: string;
  desc: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "Student",
    label: "Student",
    targetPath: "/student/dashboard",
    icon: GraduationCap,
    color: "from-blue-500 to-cyan-500",
    desc: "Access learning modules, assignments & support tickets"
  },
  {
    id: "Trainer",
    label: "Trainer",
    targetPath: "/trainer/dashboard",
    icon: BookOpen,
    color: "from-violet-500 to-purple-700",
    desc: "Schedule batches, post assignments & grade students"
  },
  {
    id: "Admission Manager",
    label: "Admission Manager",
    targetPath: "/admission-manager/dashboard",
    icon: UserCheck,
    color: "from-sky-500 to-blue-600",
    desc: "Manage leads, telecallers & student onboarding"
  },
  {
    id: "Accountant",
    label: "Accountant",
    targetPath: "/accountant/dashboard",
    icon: DollarSign,
    color: "from-emerald-600 to-green-700",
    desc: "Manage fee collection, invoices & financial logs"
  },
  {
    id: "Telecaller",
    label: "Telecaller",
    targetPath: "/telecaller/dashboard",
    icon: PhoneCall,
    color: "from-rose-500 to-pink-600",
    desc: "Call leads, update status & track follow-ups"
  },
  {
    id: "Branch Manager",
    label: "Branch Manager",
    targetPath: "/branch-manager/dashboard",
    icon: Briefcase,
    color: "from-amber-500 to-orange-600",
    desc: "Oversee branch admissions, batches & attendance"
  },
  {
    id: "Institution Admin",
    label: "Institution Admin",
    targetPath: "/institution-admin/dashboard",
    icon: UserCheck,
    color: "from-purple-500 to-pink-600",
    desc: "Manage branch operations, courses & staff permissions"
  },
  {
    id: "Institution Owner",
    label: "Institution Owner",
    targetPath: "/institution-owner/dashboard",
    icon: Building,
    color: "from-emerald-500 to-teal-600",
    desc: "Manage campuses, financials & executive reports"
  },
  {
    id: "Super Admin",
    label: "Super Admin",
    targetPath: "/super-admin/dashboard",
    icon: Shield,
    color: "from-indigo-600 to-violet-600",
    desc: "Full system administration, audit logs & global settings"
  }
];

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("Student");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activeRole = ROLE_OPTIONS.find((r) => r.id === selectedRole) || ROLE_OPTIONS[0];

  const normalizeRoleForDb = (role: string): string => {
    if (role === "Institution Owner") return "Institute Owner";
    if (role === "Institution Admin") return "Institute Admin";
    return role;
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const dbRole = normalizeRoleForDb(selectedRole);

    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    if (!cleanEmail) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
      return;
    }

    if (!agreeTerms) {
      setError("Please accept the Terms of Service to create an account.");
      return;
    }

    setIsLoading(true);

    try {
      // 1. Sign up with Supabase Auth
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: {
            name: cleanName,
            role: dbRole,
            phone: cleanPhone,
          },
        },
      });

      if (authErr) {
        console.error("Supabase Auth sign-up error:", {
          message: authErr.message,
          code: authErr.code,
          status: authErr.status,
        });
        throw new Error(authErr.message || "Failed to create authentication user account.");
      }

      if (!authData?.user?.id) {
        throw new Error("Authentication provider did not return a valid user ID.");
      }

      const authUserId = authData.user.id;

      // 2. Upsert application profile into public.users table
      const { error: dbErr } = await supabase.from("users").upsert(
        {
          id: authUserId,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone || null,
          role: dbRole,
          status: "Active",
        },
        { onConflict: "id" }
      );

      if (dbErr) {
        console.error("Public users table profile creation error:", {
          message: dbErr.message,
          code: dbErr.code,
          details: dbErr.details,
          hint: dbErr.hint,
        });
        throw new Error(`Failed to create user profile: ${dbErr.message}`);
      }

      // 3. Upsert into role-specific tables if Student or Telecaller
      if (selectedRole === "Student") {
        const { error: stErr } = await supabase.from("students").upsert(
          {
            id: authUserId,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone || null,
            username: cleanEmail.split("@")[0],
            status: "Active",
          },
          { onConflict: "id" }
        );
        if (stErr) {
          console.warn("Student table insertion notice:", {
            message: stErr.message,
            code: stErr.code,
            details: stErr.details,
            hint: stErr.hint,
          });
        }
      } else if (selectedRole === "Telecaller") {
        const { error: tcErr } = await supabase.from("telecallers").upsert(
          {
            id: authUserId,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone || null,
            status: "Active",
          },
          { onConflict: "id" }
        );
        if (tcErr) {
          console.warn("Telecaller table insertion notice:", {
            message: tcErr.message,
            code: tcErr.code,
            details: tcErr.details,
            hint: tcErr.hint,
          });
        }
      }

      // 4. Save local session
      const userSession = {
        id: authUserId,
        name: cleanName,
        email: cleanEmail,
        role: dbRole,
        avatar: selectedRole === "Student"
          ? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
          : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      };

      if (typeof window !== "undefined") {
        localStorage.setItem("crm_user", JSON.stringify(userSession));
        localStorage.setItem("educrm_auth_user", JSON.stringify(userSession));
        window.dispatchEvent(new Event("user_profile_updated"));

        if (selectedRole === "Student") {
          localStorage.setItem("student_id", authUserId);
        } else if (selectedRole === "Telecaller") {
          localStorage.setItem("telecaller_session", JSON.stringify(userSession));
        }
      }

      setSuccessMessage("Account created successfully! Redirecting to your dashboard...");

      setTimeout(() => {
        router.replace(activeRole.targetPath);
      }, 1200);
    } catch (err: any) {
      console.error("SignUp failed:", err);
      setError(err?.message || "An error occurred during account creation. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Lighting Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between z-10 py-2">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white shadow-lg flex items-center justify-center p-1.5 border border-slate-800">
            <img src={LOGO_BASE64} alt="EduCRM AI Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1.5 leading-none">
              EduCRM <span className="text-indigo-400 font-bold text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">AI</span>
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5 leading-none">
              Smart Education ERP Platform
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 hidden sm:inline">Already have an account?</span>
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold text-indigo-300 hover:text-white transition-all cursor-pointer"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-5xl mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Section: Information & Role Tabs */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create Account in Supabase Auth</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">EduCRM AI</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium leading-relaxed">
              Create your account to start managing courses, schedules, support tickets, and performance analytics.
            </p>
          </div>

          {/* Role selector */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2.5">
              Select Your Role:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((role) => {
                const IconComp = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`flex flex-col items-start p-2.5 rounded-2xl border transition-all text-left group cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-indigo-500/80 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                        : "bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/40 hover:border-slate-700"
                    }`}
                  >
                    <div className="w-full flex items-center justify-between mb-1">
                      <div className={`p-1.5 rounded-xl bg-gradient-to-r ${role.color} text-white shadow-xs`}>
                        <IconComp className="w-3.5 h-3.5" />
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate w-full">
                      {role.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Section: Registration Form */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-lg bg-slate-950/80 backdrop-blur-2xl border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            
            {/* Header Badge */}
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-800/80">
              <div className={`p-2.5 rounded-2xl bg-gradient-to-r ${activeRole.color} text-white shadow-md`}>
                <activeRole.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  Sign Up as {activeRole.label}
                </h3>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  {activeRole.desc}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Sharma"
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@educrm.ai"
                    autoComplete="email"
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Password */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Terms & Conditions Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="terms" className="text-xs text-slate-400 cursor-pointer font-medium">
                  I agree to the <span className="text-indigo-400 font-semibold hover:underline">Terms of Service</span> & <span className="text-indigo-400 font-semibold hover:underline">Privacy Policy</span>
                </label>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <p className="text-rose-400 text-xs font-semibold leading-snug">{error}</p>
                </div>
              )}

              {successMessage && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-emerald-400 text-xs font-semibold leading-snug">{successMessage}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-gradient-to-r ${activeRole.color} hover:opacity-95 active:scale-[0.99] disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer mt-2`}
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Create {activeRole.label} Account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-slate-800/80 text-center">
              <p className="text-xs text-slate-400 font-medium">
                Already registered?{" "}
                <Link href="/login" className="text-indigo-400 font-bold hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto flex items-center justify-between text-[10px] text-slate-500 font-medium py-2 z-10 border-t border-slate-900/60">
        <p>© 2025 EduCRM AI. All rights reserved.</p>
        <p className="hidden sm:block">Supabase Auth Enterprise Integration</p>
      </footer>
    </div>
  );
}
