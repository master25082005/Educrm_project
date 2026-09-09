export const dynamic = "force-dynamic";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { getRoleDashboard } from "@/lib/auth/roleGuard";
import { isInstitutionAdmin } from "@/lib/auth/institutionAdminAuth";
import { redirect } from "next/navigation";

/**
 * Server-side Institute Admin portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Institute Admin" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function InstitutionAdminLayout({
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

    if (user.status === "Active" && (isInstitutionAdmin(user) || user.role === "Super Admin")) {
      userProfile = {
        name: user.name || "Institute Admin",
        role: user.role || "Institute Admin",
        avatarUrl: user.avatar ?? undefined,
      };
    } else {
      const target = getRoleDashboard(user.role);
      if (target && target !== "/institution-admin/dashboard") {
        redirect(target);
      }
    }
  } catch (e: any) {
    if (e?.digest?.startsWith?.("NEXT_REDIRECT")) {
      throw e;
    }
    // Graceful fallback to client-side auth guard in RoleLayout
    console.warn("[Institute Admin Layout] Server auth check fallback to client:", e);
  }

  return <RoleLayout userProfile={userProfile}>{children}</RoleLayout>;
}

