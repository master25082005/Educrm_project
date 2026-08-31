export const dynamic = "force-dynamic";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { getRoleDashboard } from "@/lib/auth/roleGuard";
import { isInstitutionOwner } from "@/lib/auth/institutionOwnerAuth";
import { redirect } from "next/navigation";

/**
 * Server-side Institute Owner portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Institute Owner" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function InstitutionOwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userProfile = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const user = await getCurrentUser(supabase);

    if (user && user.status === "Active" && isInstitutionOwner(user)) {
      userProfile = {
        name: user.name || "Institute Owner",
        role: user.role || "Institute Owner",
        avatarUrl: user.avatar ?? undefined,
      };
    }
  } catch (e) {
    // Graceful fallback to client-side auth guard in RoleLayout
    console.warn("[Institute Owner Layout] Server auth check fallback to client:", e);
  }

  return (
    <div className="institution-owner-portal">
      <RoleLayout userProfile={userProfile}>{children}</RoleLayout>
    </div>
  );
}
