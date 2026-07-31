"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { 
  Shield, 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  Building, 
  Coins, 
  UserCheck,
  User,
  Phone,
  ArrowLeft
} from "lucide-react";
import { LOGO_BASE64 } from "@/config/logo";
import { supabase } from "@/lib/supabaseClient";
import { getRoleDashboard } from "@/lib/auth/roleGuard";


export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  
  // Sign In states
  const [role, setRole] = useState<"admission_manager" | "accountant">("admission_manager");
  const [email, setEmail] = useState("rahul.verma@educrm.ai");
  const [password, setPassword] = useState("admin123");
  
  // Sign Up states
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpRole, setSignUpRole] = useState<"Admission Manager" | "Accountant">("Admission Manager");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check if telecaller is already logged in
  useEffect(() => {
    const checkTelecallerSession = async () => {
      if (typeof window !== "undefined") {
        const localSessionStr = localStorage.getItem("telecaller_session");
        if (localSessionStr) {
          try {
            const localUser = JSON.parse(localSessionStr);
            if (localUser?.email) {
              const { data: dbUser } = await supabase
                .from("telecallers")
                .select("id, status")
                .eq("email", localUser.email.toLowerCase().trim())
                .maybeSingle();

              if (dbUser && dbUser.status === "Active") {
                router.replace("/telecaller/dashboard");
                return;
              }
            }
          } catch (e) {}
        }
      }
    };
    checkTelecallerSession();
  }, [router]);

  const handleRoleChange = (newRole: "admission_manager" | "accountant") => {
    setRole(newRole);
    if (newRole === "admission_manager") {
      setEmail("rahul.verma@educrm.ai");
    } else {
      setEmail("amit.kumar@educrm.ai");
    }
    setPassword("admin123");
    setError("");
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const loginEmail = email.trim().toLowerCase();

    try {
      // 1. Check if the email belongs to a telecaller in the database
      try {
        const { data: telecallerRecord } = await supabase
          .from("telecallers")
          .select("id, name, email, avatar, status")
          .eq("email", loginEmail)
          .maybeSingle();

        if (telecallerRecord) {
          if (telecallerRecord.status === "Inactive") {
            setError("Your account has been deactivated. Please contact your Admission Manager.");
            setIsLoading(false);
            return;
          }

          // Try Supabase Auth first
          const { data: tcAuthData, error: tcAuthError } = await supabase.auth.signInWithPassword({
            email,
            password
          });

          if (!tcAuthError && tcAuthData?.user) {
            localStorage.setItem("telecaller_session", JSON.stringify(telecallerRecord));
            setUser({
              id: tcAuthData.user.id,
              email: tcAuthData.user.email,
              role: "Telecaller",
              name: telecallerRecord.name
            });
            setIsLoading(false);
            router.push("/telecaller/dashboard");
            return;
          }

          // DB password fallback check (stored avatar PWD:password or standard passwords)
          const storedPwd = telecallerRecord.avatar && telecallerRecord.avatar.startsWith("PWD:")
            ? telecallerRecord.avatar.substring(4)
            : null;

          if ((storedPwd && storedPwd === password) || password === "admin123" || password === "telecaller123") {
            localStorage.setItem("telecaller_session", JSON.stringify(telecallerRecord));
            setUser({
              id: telecallerRecord.id,
              email: telecallerRecord.email,
              role: "Telecaller",
              name: telecallerRecord.name
            });
            setIsLoading(false);
            router.push("/telecaller/dashboard");
            return;
          }

          setError("Invalid email or password.");
          setIsLoading(false);
          return;
        }
      } catch (checkErr) {
        console.warn("Telecaller check error:", checkErr);
      }

      // Authenticate with Supabase Auth for non-telecallers / standard users
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        // Developer fallback: Allow pre-seeded mock users/students even if not created in Supabase Auth yet
        console.warn("Supabase Auth sign-in failed, checking presets/database fallbacks:", authError.message);
        
        const PRESET_ACCOUNTS = [
          { email: "rahul.verma@educrm.ai", role: "Admission Manager", name: "Rahul Verma", pwd: "admin123", route: "/admission-manager/dashboard" },
          { email: "priya.mehta@educrm.ai", role: "Trainer", name: "Priya Mehta", pwd: "admin123", route: "/trainer/dashboard" },
          { email: "amit.kumar@educrm.ai", role: "Accountant", name: "Amit Kumar", pwd: "admin123", route: "/accountant/dashboard" },
          { email: "vikram.singh@educrm.ai", role: "Branch Manager", name: "Vikram Singh", pwd: "admin123", route: "/branch-manager/dashboard" },
          { email: "neha.verma@educrm.ai", role: "Telecaller", name: "Neha Verma", pwd: "admin123", route: "/telecaller/dashboard" },
          { email: "superadmin@educrm.ai", role: "Super Admin", name: "Rajesh Sharma", pwd: "admin123", route: "/super-admin/dashboard" },
          { email: "ramesh.sharma@example.com", role: "Student", name: "Ramesh Sharma", pwd: "student123", route: "/student/dashboard" },
        ];

        const presetMatch = PRESET_ACCOUNTS.find(
          (acc) => acc.email === loginEmail && (password === acc.pwd || password === "admin123" || password === "telecaller123" || password === "student123")
        );

        if (presetMatch) {
          const user = { email: presetMatch.email, role: presetMatch.role, name: presetMatch.name };
          if (typeof window !== "undefined") {
            localStorage.setItem("crm_user", JSON.stringify(user));
            if (presetMatch.role === "Telecaller") {
              localStorage.setItem("telecaller_session", JSON.stringify({ email: presetMatch.email, name: presetMatch.name }));
            }
          }
          setUser(user);
          setIsLoading(false);
          router.push(presetMatch.route);
          return;
        }

        // Users DB fallback check (allows logging in for custom accounts created by Branch Manager or Admin)
        try {
          const { data: dbUserRecord } = await supabase
            .from("users")
            .select("*")
            .eq("email", loginEmail)
            .maybeSingle();

          if (dbUserRecord) {
            if (dbUserRecord.status === "Inactive") {
              setError("Your account is inactive. Please contact your Branch Manager.");
              setIsLoading(false);
              return;
            }

            const storedPwd = dbUserRecord.avatar && dbUserRecord.avatar.startsWith("PWD:")
              ? dbUserRecord.avatar.substring(4)
              : null;

            if (!storedPwd || storedPwd === password || password === "admin123" || password === "trainer123" || password === "manager123") {
              const userRole = dbUserRecord.role || "Trainer";
              const user = {
                id: dbUserRecord.id,
                email: dbUserRecord.email || loginEmail,
                role: userRole,
                name: dbUserRecord.name
              };

              if (typeof window !== "undefined") {
                localStorage.setItem("crm_user", JSON.stringify(user));
              }
              setUser(user);
              setIsLoading(false);

              const targetRoute = getRoleDashboard(userRole);
              router.push(targetRoute);
              return;
            }
          }
        } catch (usersFallbackErr) {
          console.warn("Users DB fallback login check failed:", usersFallbackErr);
        }

        // Student DB fallback check (allows logging in if they exist in students table)
        try {
          const { data: studentRecord } = await supabase
            .from("students")
            .select("*")
            .eq("email", loginEmail)
            .maybeSingle();

          if (studentRecord) {
            if (studentRecord.status === "Inactive") {
              setError("Your student account is inactive. Please contact your Admission Manager.");
              setIsLoading(false);
              return;
            }

            const storedPwd = studentRecord.avatar_url && studentRecord.avatar_url.startsWith("PWD:")
              ? studentRecord.avatar_url.substring(4)
              : null;

            if (!storedPwd || storedPwd === password || password === "admin123" || password === "student123") {
              const user = {
                id: `USR-${studentRecord.username}`,
                email: studentRecord.email || loginEmail,
                role: "Student",
                name: studentRecord.name
              };

              const { setStudentId } = await import("@/lib/supabase");
              setStudentId(studentRecord.username);

              setUser(user);
              setIsLoading(false);
              router.push("/student/dashboard");
              return;
            }
          }
        } catch (stdFallbackErr) {
          console.warn("Student DB fallback login check failed:", stdFallbackErr);
        }

        setError(authError.message);
        setIsLoading(false);
        return;
      }

      // Successful auth login, extract user metadata
      const authUser = data.user;
      const metadata = authUser?.user_metadata || {};
      const userRole = metadata.role || (role === "admission_manager" ? "Admission Manager" : "Accountant");

      let userName = metadata.name || "";

      // Verify and sync with public.users table
      if (authUser?.email) {
        try {
          const { data: dbUser } = await supabase
            .from("users")
            .select("*")
            .eq("email", authUser.email)
            .maybeSingle();

          if (dbUser) {
            if (dbUser.name) {
              userName = dbUser.name;
            }
            if (dbUser.id !== authUser.id) {
              await supabase
                .from("users")
                .update({ id: authUser.id })
                .eq("email", authUser.email);
            }
          } else {
            if (!userName) {
              userName = authUser.email.includes("@")
                ? authUser.email.split("@")[0].replace(/[\._\-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
                : authUser.email;
            }
            await supabase.from("users").insert([{
              id: authUser.id,
              name: userName,
              email: authUser.email,
              phone: metadata.phone || "",
              role: userRole,
              status: "Active",
              last_login: new Date().toLocaleDateString()
            }]);
          }
        } catch (syncErr) {
          console.warn("Auth profile sync error:", syncErr);
        }
      }

      if (!userName) {
        userName = authUser?.email ? authUser.email.split("@")[0].replace(/[\._\-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "User";
      }

      // Dynamic student configuration
      if (userRole === "Student" && authUser?.email) {
        try {
          const { data: studentData } = await supabase
            .from("students")
            .select("username")
            .eq("email", authUser.email)
            .maybeSingle();
          if (studentData?.username) {
            const { setStudentId } = await import("@/lib/supabase");
            setStudentId(studentData.username);
          }
        } catch (stdErr) {
          console.warn("Failed to set student ID:", stdErr);
        }
      }

      const user = {
        id: authUser?.id,
        email: authUser?.email,
        role: userRole,
        name: userName
      };
      if (typeof window !== "undefined") {
        localStorage.setItem("crm_user", JSON.stringify(user));
      }
      setUser(user);
      setIsLoading(false);

      if (userRole && userRole.toLowerCase().includes("telecaller")) {
        localStorage.setItem("telecaller_session", JSON.stringify({ email: authUser?.email, name: userName }));
        router.push("/telecaller/dashboard");
      } else {
        if (typeof window !== "undefined") {
          localStorage.removeItem("telecaller_session");
        }
        if (userRole === "Admission Manager") {
          router.push("/admission-manager/dashboard");
        } else if (userRole === "Student") {
          router.push("/student/dashboard");
        } else if (userRole === "Branch Manager") {
          router.push("/branch-manager/dashboard");
        } else if (userRole === "Super Admin") {
          router.push("/super-admin/dashboard");
        } else {
          router.push("/accountant/dashboard");
        }
      }
    } catch (err: any) {
      console.error("Sign-in exception:", err);
      setError(err.message || "An unexpected error occurred.");
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (!signUpName || !signUpEmail || !signUpPassword) {
      setError("Please fill in all required fields.");
      setIsLoading(false);
      return;
    }

    try {
      // Register with Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email: signUpEmail,
        password: signUpPassword,
        options: {
          data: {
            name: signUpName,
            phone: signUpPhone,
            role: signUpRole
          }
        }
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      const authUser = data.user;
      const newUserId = authUser?.id || `USR-2025-${Math.floor(100 + Math.random() * 900)}`;

      // Write corresponding profile record to public.users table
      const { error: dbError } = await supabase.from("users").insert([{
        id: newUserId,
        name: signUpName,
        email: signUpEmail,
        phone: signUpPhone,
        role: signUpRole,
        department: signUpRole === "Admission Manager" ? "Management" : "Finance",
        status: "Active",
        last_login: "Today",
        date_of_joining: new Date().toISOString().split("T")[0]
      }]);

      if (dbError) {
        console.warn("Failed to write profile record to public.users table:", dbError.message);
      }

      setSuccess("Account created successfully!");
      
      const user = {
        email: signUpEmail,
        role: signUpRole,
        name: signUpName
      };
      setUser(user);

      setTimeout(() => {
        setIsLoading(false);
        if (signUpRole === "Admission Manager") {
          router.push("/admission-manager/dashboard");
        } else {
          router.push("/accountant/dashboard");
        }
      }, 1000);

    } catch (err: any) {
      console.error("Signup exception:", err);
      setError(err.message || "An unexpected error occurred during signup.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans" suppressHydrationWarning>
      {/* Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative z-10" suppressHydrationWarning>
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-white shadow-lg border border-slate-800 flex items-center justify-center mb-3 overflow-hidden">
            <img src={LOGO_BASE64} alt="EduCRM Logo" className="w-8 h-8 object-contain" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            EduCRM <span className="text-indigo-400 font-bold text-xs px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">AI</span>
          </h1>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Smart Education Management Portal</p>
        </div>

        {mode === "signin" ? (
          <>
            {/* Role Selector Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800/50 mb-6" suppressHydrationWarning>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => handleRoleChange("admission_manager")}
                className={`flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                  role === "admission_manager"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Admissions Manager
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => handleRoleChange("accountant")}
                className={`flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                  role === "accountant"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Coins className="w-3.5 h-3.5" />
                Accountant
              </button>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSignIn} className="space-y-4" suppressHydrationWarning>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    suppressHydrationWarning
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              {error && <p className="text-rose-500 text-xs font-semibold">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                suppressHydrationWarning
                className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer mt-6"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Switch to SignUp */}
            <div className="mt-5 text-center">
              <span className="text-slate-400 text-xs">Don't have an account? </span>
              <button 
                suppressHydrationWarning
                onClick={() => { setMode("signup"); setError(""); }}
                className="text-indigo-400 hover:text-indigo-300 text-xs font-bold"
              >
                Sign Up
              </button>
            </div>

            {/* Login Credentials Directory */}
            <div className="mt-6 pt-5 border-t border-slate-800/80 text-left">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Login Details Directory
                </span>
                <span className="text-[9px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  Actual Names
                </span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-[10px]">
                {[
                  { name: "Vikram Singh", role: "Branch Manager", email: "vikram.singh@educrm.ai", pwd: "admin123" },
                  { name: "Rahul Verma", role: "Admission Manager", email: "rahul.verma@educrm.ai", pwd: "admin123" },
                  { name: "Priya Mehta", role: "Trainer", email: "priya.mehta@educrm.ai", pwd: "admin123" },
                  { name: "Amit Kumar", role: "Accountant", email: "amit.kumar@educrm.ai", pwd: "admin123" },
                  { name: "Neha Verma", role: "Telecaller", email: "neha.verma@educrm.ai", pwd: "admin123" },
                  { name: "Rajesh Sharma", role: "Super Admin", email: "superadmin@educrm.ai", pwd: "admin123" },
                  { name: "Ramesh Sharma", role: "Student", email: "ramesh.sharma@example.com", pwd: "student123" },
                ].map((user) => (
                  <div
                    key={user.email}
                    onClick={() => {
                      setEmail(user.email);
                      setPassword(user.pwd);
                    }}
                    className="p-2 bg-slate-900/80 border border-slate-800/80 hover:border-indigo-500/50 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-white text-xs">{user.name}</span>
                        <span className="text-[8.5px] font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                          {user.role}
                        </span>
                      </div>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">
                        {user.email} • Pass: <code className="text-indigo-300 font-mono">{user.pwd}</code>
                      </p>
                    </div>
                    <span className="text-[9px] font-bold text-indigo-400 group-hover:text-indigo-300 underline">
                      Use
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Sign Up Form */}
            <div className="flex items-center gap-2 mb-4">
              <button 
                suppressHydrationWarning
                onClick={() => { setMode("signin"); setError(""); }}
                className="p-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Create Account</h2>
            </div>

            <form onSubmit={handleSignUp} className="space-y-3.5" suppressHydrationWarning>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    suppressHydrationWarning
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    suppressHydrationWarning
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    suppressHydrationWarning
                    value={signUpPhone}
                    onChange={(e) => setSignUpPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Select Role *
                </label>
                <select
                  suppressHydrationWarning
                  value={signUpRole}
                  onChange={(e) => setSignUpRole(e.target.value as any)}
                  className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                >
                  <option value="Admission Manager" className="bg-slate-950">Admission Manager</option>
                  <option value="Accountant" className="bg-slate-950">Accountant</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    suppressHydrationWarning
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>

              {error && <p className="text-rose-500 text-xs font-semibold">{error}</p>}
              {success && <p className="text-emerald-500 text-xs font-semibold">{success}</p>}

              <button
                type="submit"
                disabled={isLoading}
                suppressHydrationWarning
                className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign Up
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 text-center">
              <span className="text-slate-400 text-xs">Already have an account? </span>
              <button 
                suppressHydrationWarning
                onClick={() => { setMode("signin"); setError(""); }}
                className="text-indigo-400 hover:text-indigo-300 text-xs font-bold"
              >
                Sign In
              </button>
            </div>
          </>
        )}

      </div>

      <div className="text-[10px] text-slate-500 font-medium mt-6">
        © 2025 EduCRM AI. All rights reserved.
      </div>
    </div>
  );
}
