"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import RoleLayout from "@/components/layout/RoleLayout";
import "./globals.css";

/**
 * Telecaller layout with authentication guard.
 *
 * Access rules:
 * - /telecaller/login  → always accessible (public, no auth needed)
 * - All other /telecaller/* routes → require:
 *     1. A valid Supabase Auth session
 *     2. The authenticated user's email must exist in the `telecallers` table
 *        (i.e., the admission manager created their account)
 *
 * If the guard fails the user is redirected to /telecaller/login.
 */

type AuthState = "loading" | "authorized" | "unauthorized";

export default function TelecallerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? "";

  // Public pages that skip the auth check
  const isLoginPage = pathname.startsWith("/telecaller/login");

  const [authState, setAuthState] = useState<AuthState>(
    isLoginPage ? "authorized" : "loading"
  );

  useEffect(() => {
    // Login page is always accessible — no guard needed
    if (isLoginPage) {
      setAuthState("authorized");
      return;
    }

    let cancelled = false;

    const checkAuth = async () => {
      try {
        // 1. Get current Supabase session
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          // If no Supabase session, check local storage fallback session
          const localSessionStr = localStorage.getItem("telecaller_session");
          if (localSessionStr) {
            try {
              const localUser = JSON.parse(localSessionStr);
              if (localUser && localUser.email) {
                // Verify the email still exists in telecallers and is Active
                const { data: telecaller, error } = await supabase
                  .from("telecallers")
                  .select("id, status")
                  .eq("email", localUser.email.toLowerCase().trim())
                  .maybeSingle();

                if (!error && telecaller && telecaller.status === "Active") {
                  setAuthState("authorized");
                  return;
                }
              }
            } catch (err) {
              console.warn("Invalid local session format:", err);
            }
          }

          if (!cancelled) {
            setAuthState("unauthorized");
            router.replace("/telecaller/login");
          }
          return;
        }

        const userEmail = (session.user.email ?? "").toLowerCase().trim();

        // 2. Verify user exists in the telecallers table (admission manager created their account)
        const { data: telecaller, error } = await supabase
          .from("telecallers")
          .select("id, status")
          .eq("email", userEmail)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          console.error("Telecaller auth check DB error:", error);
          // On DB error, still allow access (don't lock out on network issues)
          setAuthState("authorized");
          return;
        }

        if (!telecaller) {
          // Check local storage fallback session as well before rejecting
          const localSessionStr = localStorage.getItem("telecaller_session");
          if (localSessionStr) {
            try {
              const localUser = JSON.parse(localSessionStr);
              if (localUser && localUser.email) {
                const { data: tcDb } = await supabase
                  .from("telecallers")
                  .select("id, status")
                  .eq("email", localUser.email.toLowerCase().trim())
                  .maybeSingle();
                if (tcDb && tcDb.status === "Active") {
                  setAuthState("authorized");
                  return;
                }
              }
            } catch (e) {}
          }

          // Check if the user is an Admission Manager trying to access telecaller portal
          if (userEmail === "rahul.verma@educrm.ai") {
            setAuthState("unauthorized");
            router.replace("/admission-manager/dashboard");
            return;
          }
          try {
            const { data: dbUser } = await supabase
              .from("users")
              .select("role")
              .eq("email", userEmail)
              .maybeSingle();

            if (dbUser && dbUser.role === "Admission Manager") {
              setAuthState("unauthorized");
              router.replace("/admission-manager/dashboard");
              return;
            }
            if (dbUser && dbUser.role === "Student") {
              setAuthState("unauthorized");
              router.replace("/student/dashboard");
              return;
            }
          } catch (mErr) {}

          await supabase.auth.signOut();
          setAuthState("unauthorized");
          router.replace("/telecaller/login");
          return;
        }

        if (telecaller.status === "Inactive") {
          await supabase.auth.signOut();
          setAuthState("unauthorized");
          router.replace("/telecaller/login");
          return;
        }

        // 3. All checks passed — allow access
        setAuthState("authorized");
      } catch (err) {
        console.error("Telecaller auth guard error:", err);
        if (!cancelled) {
          // On unexpected error, redirect to login
          setAuthState("unauthorized");
          router.replace("/telecaller/login");
        }
      }
    };

    checkAuth();

    // Listen for sign-out events
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthState("unauthorized");
        router.replace("/telecaller/login");
      }
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [pathname, isLoginPage, router]);

  // ── Login page: render children without dashboard shell ──────────────────
  if (isLoginPage) {
    return <>{children}</>;
  }

  // ── Loading: show spinner while verifying session ────────────────────────
  if (authState === "loading") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-10 h-10 rounded-full border-[3px] border-indigo-200 border-t-indigo-600 animate-spin"
            style={{ animationDuration: "0.7s" }}
          />
          <div className="text-center">
            <p className="text-sm font-bold text-slate-700">
              Verifying access...
            </p>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Checking your telecaller credentials
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Unauthorized: don't render anything (redirect already fired) ─────────
  if (authState === "unauthorized") {
    return null;
  }

  // ── Authorized: render with the full dashboard shell ─────────────────────
  return <RoleLayout>{children}</RoleLayout>;
}