"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import {
  Lock,
  Mail,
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

import { getRoleDashboard } from "@/lib/auth/roleGuard";

interface RoleOption {
  id: string;
  label: string;
  email: string;
  defaultPass: string;
  targetPath: string;
  icon: React.ComponentType<any>;
  color: string;
  desc: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "student",
    label: "Student",
    email: "loklokesh969@gmail.com",
    defaultPass: "student123",
    targetPath: "/student/dashboard",
    icon: GraduationCap,
    color: "from-blue-500 to-cyan-500",
    desc: "Access course modules, assignments & support tickets"
  },
  {
    id: "super_admin",
    label: "Super Admin",
    email: "admin@educrm.ai",
    defaultPass: "admin123",
    targetPath: "/super-admin/dashboard",
    icon: Shield,
    color: "from-indigo-600 to-violet-600",
    desc: "Full system administration, audit logs & global settings"
  },
  {
    id: "institution_owner",
    label: "Institution Owner",
    email: "indirani@educrm.ai",
    defaultPass: "owner123",
    targetPath: "/institution-owner/dashboard",
    icon: Building,
    color: "from-emerald-500 to-teal-600",
    desc: "Manage campuses, financials & executive reports"
  },
  {
    id: "institution_admin",
    label: "Institution Admin",
    email: "saranya@educrm.ai",
    defaultPass: "admin123",
    targetPath: "/institution-admin/dashboard",
    icon: UserCheck,
    color: "from-purple-500 to-pink-600",
    desc: "Manage branch operations, courses & staff permissions"
  },
  {
    id: "branch_manager",
    label: "Branch Manager",
    email: "janani@educrm.ai",
    defaultPass: "branch123",
    targetPath: "/branch-manager/dashboard",
    icon: Briefcase,
    color: "from-amber-500 to-orange-600",
    desc: "Oversee branch admissions, batches & attendance"
  },
  {
    id: "admission_manager",
    label: "Admission Manager",
    email: "rahul.verma@educrm.ai",
    defaultPass: "manager123",
    targetPath: "/admission-manager/dashboard",
    icon: UserCheck,
    color: "from-sky-500 to-blue-600",
    desc: "Manage leads, telecallers & student onboarding"
  },
  {
    id: "accountant",
    label: "Accountant",
    email: "amit.kumar@educrm.ai",
    defaultPass: "accountant123",
    targetPath: "/accountant/dashboard",
    icon: DollarSign,
    color: "from-emerald-600 to-green-700",
    desc: "Manage fee collection, invoices & financial logs"
  },
  {
    id: "telecaller",
    label: "Telecaller",
    email: "jayapriyad28@gmail.com",
    defaultPass: "123456",
    targetPath: "/telecaller/dashboard",
    icon: PhoneCall,
    color: "from-rose-500 to-pink-600",
    desc: "Call leads, update status & track follow-ups"
  },
  {
    id: "trainer",
    label: "Trainer",
    email: "trainer1@gmail.com",
    defaultPass: "test@123",
    targetPath: "/trainer/dashboard",
    icon: BookOpen,
    color: "from-violet-500 to-purple-700",
    desc: "Schedule batches, post assignments & grade students"
  }
];

export default function LoginPage() {
  const router = useRouter();
  const [selectedRoleId, setSelectedRoleId] = useState<string>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);

  const activeRole = ROLE_OPTIONS.find((r) => r.id === selectedRoleId) || ROLE_OPTIONS[0];

  // If already logged in, verify against public.users and redirect to authoritative role dashboard
  useEffect(() => {
    async function checkAuthSession() {
      if (typeof window !== "undefined") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            // Authoritative profile lookup directly by authenticated user ID with fallback for optional schema columns
            let profile: any = null;
            let pErr: any = null;

            const { data: fullProfile, error: initialErr } = await supabase
              .from("users")
              .select("id, role, status, account_status")
              .eq("id", user.id)
              .maybeSingle();

            if (initialErr && (initialErr.code === "42703" || initialErr.message?.includes("account_status"))) {
              const { data: coreProfile, error: coreErr } = await supabase
                .from("users")
                .select("id, role, status")
                .eq("id", user.id)
                .maybeSingle();
              profile = coreProfile ? { ...coreProfile, account_status: "Active" } : null;
              pErr = coreErr;
            } else {
              profile = fullProfile;
              pErr = initialErr;
            }

            if (!pErr && profile && profile.account_status !== "On Hold" && profile.status === "Active" && profile.role) {
              const targetPath = getRoleDashboard(profile.role);
              if (targetPath && targetPath !== "/") {
                console.log("[LoginPage] Authenticated active session found. Redirecting to:", targetPath);
                router.replace(targetPath);
                return;
              }
            } else if (profile && profile.account_status === "On Hold") {
              await supabase.auth.signOut();
              setError("Your account is on hold. Please contact your Institute Owner.");
            }
          }
        } catch (e) {
          console.error("[LoginPage] Auth session check failed:", e);
        }
      }
      setCheckingSession(false);
    }
    checkAuthSession();
  }, [router]);

  // Update email & password when active role tab changes (UI convenience only)
  useEffect(() => {
    setEmail(activeRole.email);
    setPassword(activeRole.defaultPass);
    setError("");
  }, [selectedRoleId]);

  const performLogin = async (loginEmail: string, loginPassword?: string) => {
    setError("");
    setIsLoading(true);

    try {
      console.log(`[performLogin] Attempting sign-in for: ${loginEmail}`);

      const passToUse = (loginPassword ?? password).trim();
      if (!passToUse) {
        throw new Error("Password is required to sign in.");
      }

      // Step 1: Authenticate with Supabase Auth
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail.toLowerCase().trim(),
        password: passToUse
      });

      if (authError || !data?.user) {
        console.error("[performLogin] Sign-in auth error:", authError?.message);
        throw new Error(authError?.message || "Invalid login credentials.");
      }

      if (!data.session) {
        throw new Error("Authentication failed: No session returned.");
      }

      // Step 2: Query authoritative public.users profile by auth.users.id
      let profile: any = null;
      let profileError: any = null;

      const { data: fullProfile, error: initialErr } = await supabase
        .from("users")
        .select("id, email, name, role, status, account_status")
        .eq("id", data.user.id)
        .maybeSingle();

      if (initialErr && (initialErr.code === "42703" || initialErr.message?.includes("account_status"))) {
        console.warn("[performLogin] 'account_status' column not found in DB schema. Falling back to core profile fields.");
        const { data: coreProfile, error: coreErr } = await supabase
          .from("users")
          .select("id, email, name, role, status")
          .eq("id", data.user.id)
          .maybeSingle();
        profile = coreProfile ? { ...coreProfile, account_status: "Active" } : null;
        profileError = coreErr;
      } else {
        profile = fullProfile;
        profileError = initialErr;
      }

      if (profileError) {
        console.error("[performLogin] Profile lookup error details:", {
          code: profileError.code,
          message: profileError.message,
          details: profileError.details,
          hint: profileError.hint,
          authUserId: data.user.id,
          authUserEmail: data.user.email
        });
        await supabase.auth.signOut();
        if (profileError.code === "42501") {
          throw new Error("Unable to load your profile due to permission restrictions. Please contact your administrator.");
        }
        throw new Error("Database error loading your profile. Please try again.");
      }

      // Step 3: Validate profile exists
      if (!profile) {
        console.error(`[performLogin] Profile missing for user ${data.user.id}`);
        await supabase.auth.signOut();
        throw new Error("Your user account has no associated profile in the system. Access denied.");
      }

      // Step 4: Validate Account Hold status
      if (profile.account_status === "On Hold") {
        console.info(`[performLogin] Account on hold (access denied): ${profile.email}`);
        await supabase.auth.signOut();
        setError("Your account is on hold. Please contact your Institute Owner.");
        setIsLoading(false);
        return;
      }

      // Step 5: Validate account status
      if (profile.status !== "Active") {
        console.warn(`[performLogin] Inactive account attempt: ${profile.email} (Status: ${profile.status})`);
        await supabase.auth.signOut();
        throw new Error(`Your account is currently ${profile.status || "Inactive"}. Only Active accounts may log in.`);
      }

      // Step 6: Update live presence to online
      try {
        await supabase.from("user_presence").upsert(
          { user_id: data.user.id, status: "online", last_seen: new Date().toISOString() },
          { onConflict: "user_id" }
        );
      } catch (presenceErr) {
        console.warn("[performLogin] Live presence update notice:", presenceErr);
      }

      // Step 5: Derive authoritative dashboard destination from database role ONLY
      const destinationPath = getRoleDashboard(profile.role);
      if (!destinationPath || destinationPath === "/") {
        console.error(`[performLogin] Unmapped role: "${profile.role}"`);
        await supabase.auth.signOut();
        throw new Error(`Your assigned role "${profile.role}" does not have an authorized portal.`);
      }

      // Step 6: Store UI role preference (for non-authoritative presentation only)
      if (typeof window !== "undefined") {
        localStorage.setItem("crm_user_role", JSON.stringify({ role: profile.role }));
        localStorage.removeItem("crm_user");
        localStorage.removeItem("educrm_auth_user");
      }

      // Step 7: Redirect to authoritative dashboard
      console.log(`[performLogin] Successfully authorized as "${profile.role}". Redirecting to: ${destinationPath}`);
      router.replace(destinationPath);
    } catch (err: any) {
      console.error("[performLogin] Login failed:", err);
      setError(err?.message || "Failed to log in. Please try again.");
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090D16] text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Lighting Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/15 blur-[140px] pointer-events-none" />
      <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />

      {/* Top Header Logo */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between z-10 py-2">
        <div className="flex items-center gap-3">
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
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-medium bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-xl backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Unified Multi-Role Portal</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-5xl mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Side: System Info & Role Selection Cards */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold mb-3">
              <Shield className="w-3.5 h-3.5" />
              <span>Secure Authentication & Role Access</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">EduCRM AI</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium leading-relaxed">
              Select your role below to log into your dashboard, manage courses, track admissions, and access support tools.
            </p>
          </div>

          {/* Quick Role Selection Tabs */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2.5">
              Select Your Role:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((role) => {
                const IconComp = role.icon;
                const isSelected = selectedRoleId === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`flex flex-col items-start p-2.5 rounded-2xl border transition-all text-left group cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-indigo-500/80 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                        : "bg-slate-950/40 border-slate-800/60 hover:bg-slate-900/40 hover:border-slate-700"
                    }`}
                  >
                    <div className="w-full flex items-center justify-between mb-1.5">
                      <div className={`p-1.5 rounded-xl bg-gradient-to-r ${role.color} text-white shadow-xs`}>
                        <IconComp className="w-3.5 h-3.5" />
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-200 group-hover:text-white truncate w-full">
                      {role.label}
                    </span>
                    <span className="text-[9px] text-slate-500 font-medium truncate w-full mt-0.5">
                      {role.email.split("@")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Login Form Box */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md bg-slate-950/80 backdrop-blur-2xl border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            
            {/* Active Role Header Badge */}
            <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-800/80">
              <div className={`p-2.5 rounded-2xl bg-gradient-to-r ${activeRole.color} text-white shadow-md`}>
                <activeRole.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  {activeRole.label} Login
                </h3>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  {activeRole.desc}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Work / Student Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@educrm.ai"
                    autoComplete="email"
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <p className="text-rose-400 text-xs font-semibold leading-snug">{error}</p>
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
                    Sign In as {activeRole.label}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Fast Demo Login Button */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-2 text-center">
              <button
                type="button"
                onClick={() => performLogin(activeRole.email, activeRole.defaultPass)}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[11px] font-bold text-indigo-300 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>1-Click Demo Sign In ({activeRole.label})</span>
              </button>

              <p className="text-xs text-slate-400 font-medium pt-1">
                Don't have an account?{" "}
                <Link href="/signup" className="text-indigo-400 font-bold hover:underline">
                  Sign up here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto flex items-center justify-between text-[10px] text-slate-500 font-medium py-2 z-10 border-t border-slate-900/60">
        <p>© 2025 EduCRM AI. All rights reserved.</p>
        <p className="hidden sm:block">Protected Enterprise Portal</p>
      </footer>
    </div>
  );
}
