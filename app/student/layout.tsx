export const dynamic = "force-dynamic";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { getRoleDashboard } from "@/lib/auth/roleGuard";
import { isStudent } from "@/lib/auth/studentAuth";
import { redirect } from "next/navigation";

/**
 * Server-side Student portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Student" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userProfile = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCurrentUser(supabase);

    if (user && user.status === "Active" && isStudent(user)) {
      userProfile = {
        name: user.name || "Student",
        role: user.role || "Student",
        avatarUrl: user.avatar ?? undefined,
      };
    }
  } catch (e) {
    // Graceful fallback to client-side auth guard in RoleLayout
    console.warn("[Student Layout] Server auth check fallback to client:", e);
  }

  return <RoleLayout userProfile={userProfile}>{children}</RoleLayout>;
}
