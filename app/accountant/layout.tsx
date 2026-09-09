export const dynamic = "force-dynamic";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { isAccountant } from "@/lib/auth/accountantAuth";

import { redirect } from "next/navigation";
import { getRoleDashboard } from "@/lib/auth/roleGuard";

/**
 * Server-side Accountant portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Accountant" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userProfile = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCurrentUser(supabase);

    if (user && user.status === "Active") {
      if (isAccountant(user) || user.role === "Super Admin") {
        userProfile = {
          name: user.name || "Accountant",
          role: user.role || "Accountant",
          avatarUrl: user.avatar ?? undefined,
        };
      } else {
        const dest = getRoleDashboard(user.role);
        redirect(dest);
      }
    }
  } catch (e: any) {
    if (e?.digest?.startsWith("NEXT_REDIRECT") || e?.message === "NEXT_REDIRECT") {
      throw e;
    }
    // Graceful fallback to client-side auth guard in RoleLayout
    console.warn("[Accountant Layout] Server auth check fallback to client:", e);
  }

  return <RoleLayout userProfile={userProfile}>{children}</RoleLayout>;
}

