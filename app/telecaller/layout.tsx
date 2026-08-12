export const dynamic = "force-dynamic";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { getRoleDashboard } from "@/lib/auth/roleGuard";
import { redirect } from "next/navigation";
import "./globals.css";

/**
 * Server-side Telecaller portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Telecaller" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function TelecallerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userProfile = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCurrentUser(supabase);

    if (!user) {
      redirect("/login");
    }

    if (user.status !== "Active") {
      redirect("/login?error=account_inactive");
    }

    const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
    if (normRole !== "telecaller") {
      const targetDashboard = getRoleDashboard(user.role);
      redirect(targetDashboard || "/login");
    }

    userProfile = {
      name: user.name || "Telecaller",
      role: user.role || "Telecaller",
      avatarUrl: user.avatar ?? undefined,
    };
  } catch (e: any) {
    if (e?.digest?.startsWith("NEXT_REDIRECT")) {
      throw e;
    }
    console.error("[Telecaller Layout] Auth resolution error:", e);
    redirect("/login");
  }

  return <RoleLayout userProfile={userProfile}>{children}</RoleLayout>;
}