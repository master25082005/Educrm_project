"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Lock, Mail, ArrowRight, Phone, AlertCircle, Eye, EyeOff } from "lucide-react";
import { LOGO_BASE64 } from "@/config/logo";

export default function TelecallerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);

  // If already logged in as a telecaller, redirect directly to dashboard
  useEffect(() => {
    const check = async () => {
      // 1. Check local storage session first
      if (typeof window !== "undefined") {
        const localSessionStr = localStorage.getItem("telecaller_session");
        if (localSessionStr) {
          try {
            const localUser = JSON.parse(localSessionStr);
            if (localUser && localUser.email) {
              const { data: dbUser } = await supabase
                .from("telecallers")
                .select("id, email, status")
                .eq("email", localUser.email.toLowerCase().trim())
                .maybeSingle();

              if (dbUser && dbUser.status === "Active") {
                router.replace("/telecaller/dashboard");
                return;
              }
            }
          } catch (e) {
            console.warn("Invalid local session format:", e);
          }
        }
      }

      // 2. Check Supabase Auth session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email) {
        const userEmail = session.user.email.toLowerCase().trim();
        
        // Check if user is an Admission Manager
        if (userEmail === "rahul.verma@educrm.ai") {
          router.replace("/admission-manager/dashboard");
          return;
        }
        try {
          const { data: managerUser } = await supabase
            .from("users")
            .select("role")
            .eq("email", userEmail)
            .maybeSingle();

          if (managerUser && managerUser.role === "Admission Manager") {
            router.replace("/admission-manager/dashboard");
            return;
          }
        } catch (mErr) {}

        const { data: dbUser } = await supabase
          .from("telecallers")
          .select("id, email, status")
          .eq("email", userEmail)
          .maybeSingle();

        if (dbUser && dbUser.status === "Active") {
          router.replace("/telecaller/dashboard");
          return;
        }
      }
      setCheckingSession(false);
    };
    check();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const loginEmail = email.trim().toLowerCase();
    const loginPassword = password.trim();

    // Check if the user is an Admission Manager
    if (loginEmail === "rahul.verma@educrm.ai") {
      setError("Admission Managers cannot log in here. Please use the main portal login page.");
      setIsLoading(false);
      return;
    }
    try {
      const { data: managerUser } = await supabase
        .from("users")
        .select("role")
        .eq("email", loginEmail)
        .maybeSingle();

      if (managerUser && managerUser.role === "Admission Manager") {
        setError("Admission Managers cannot log in here. Please use the main portal login page.");
        setIsLoading(false);
        return;
      }
    } catch (mCheckErr) {
      console.warn("Manager check error:", mCheckErr);
    }

    try {
      // 1. Try to authenticate with Supabase Auth first
      try {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: loginPassword,
        });

        if (!authError && data?.user) {
          const authUser = data.user;
          // Verify this user is a registered telecaller created by the admission manager
          const { data: telecaller, error: tcErr } = await supabase
            .from("telecallers")
            .select("id, name, email, status")
            .eq("email", authUser.email!.toLowerCase())
            .maybeSingle();

          if (!tcErr && telecaller && telecaller.status === "Active") {
            // Save local session
            localStorage.removeItem("crm_user");
            localStorage.removeItem("student_id");
            localStorage.setItem("telecaller_session", JSON.stringify(telecaller));
            router.push("/telecaller/dashboard");
            return;
          } else {
            // If logged in via Supabase Auth but not a telecaller (e.g. Admission Manager)
            await supabase.auth.signOut();
            setError("Admission Managers cannot log in here. Please use the main portal login page.");
            setIsLoading(false);
            return;
          }
        }
      } catch (authException) {
        console.warn("Supabase Auth sign-in failed, trying DB fallback:", authException);
      }

      // 2. Fallback to database credential check if Auth failed (unconfirmed email, rate limits, etc.)
      const { data: telecaller, error: dbErr } = await supabase
        .from("telecallers")
        .select("id, name, email, avatar, status")
        .eq("email", loginEmail)
        .maybeSingle();

      if (dbErr || !telecaller) {
        setError("Invalid email or password. Please contact your Admission Manager.");
        setIsLoading(false);
        return;
      }

      if (telecaller.status === "Inactive") {
        setError("Your account has been deactivated. Please contact your Admission Manager.");
        setIsLoading(false);
        return;
      }

      // Extract stored password from avatar field
      const storedPwd = telecaller.avatar && telecaller.avatar.startsWith("PWD:") 
        ? telecaller.avatar.substring(4) 
        : null;

      if (storedPwd && storedPwd === loginPassword) {
        // Successful login via database credentials fallback
        localStorage.removeItem("crm_user");
        localStorage.removeItem("student_id");
        localStorage.setItem("telecaller_session", JSON.stringify(telecaller));
        router.push("/telecaller/dashboard");
        return;
      }

      // If everything failed
      setError("Invalid email or password. Please contact your Admission Manager.");
      setIsLoading(false);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans">
      {/* Ambient blobs */}
      <div className="absolute top-[-15%] left-[-10%] w-[450px] h-[450px] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[400px] h-[400px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />

      {/* Card */}
      <div className="w-full max-w-sm bg-slate-950/70 backdrop-blur-2xl border border-slate-800/60 rounded-3xl p-8 shadow-2xl relative z-10">

        {/* Brand header */}
        <div className="flex flex-col items-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-white shadow-lg border border-slate-800 flex items-center justify-center mb-3 overflow-hidden">
            <img src={LOGO_BASE64} alt="EduCRM Logo" className="w-8 h-8 object-contain" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            EduCRM <span className="text-indigo-400 font-bold text-xs px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">AI</span>
          </h1>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Telecaller Portal</p>
        </div>

        {/* Role badge */}
        <div className="flex items-center justify-center gap-2 mb-6 py-2 px-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <Phone className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-bold text-indigo-300">Telecaller Sign In</span>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
              Work Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.name@company.com"
                autoComplete="email"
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
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
              <p className="text-rose-400 text-[10px] font-semibold leading-snug">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Sign In to Dashboard
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Help text */}
        <div className="mt-6 pt-5 border-t border-slate-800/60 text-center">
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
            Your login credentials are provided by your<br />
            <span className="text-slate-400 font-bold">Admission Manager</span>. Contact them if you cannot access your account.
          </p>
        </div>
      </div>

      <p className="text-[10px] text-slate-600 font-medium mt-6">
        © 2025 EduCRM AI. All rights reserved.
      </p>
    </div>
  );
}
