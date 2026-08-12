export const dynamic = "force-dynamic";

import React from "react";
import "./trainer.css";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/serverAuth";
import { getRoleDashboard } from "@/lib/auth/roleGuard";
import { isTrainer } from "@/lib/auth/trainerAuth";
import { redirect } from "next/navigation";

/**
 * Server-side Trainer portal layout & route protection.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Trainer" (redirects unauthorized roles to their own dashboard)
 *   5. Passes real { name, role, avatarUrl } to <RoleLayout /> for dynamic header
 */
export default async function TrainerLayout({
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

    if (!isTrainer(user)) {
      const targetDashboard = getRoleDashboard(user.role);
      redirect(targetDashboard || "/login");
    }

    let avatarUrl = undefined;
    if (user.avatar) {
      avatarUrl = supabase.storage.from("trainer-profile-images").getPublicUrl(user.avatar).data.publicUrl;
    }

    userProfile = {
      name: user.name || "Trainer",
      role: user.role || "Trainer",
      avatarUrl,
    };
  } catch (e: any) {
    if (e?.digest?.startsWith("NEXT_REDIRECT")) {
      throw e;
    }
    console.error("[Trainer Layout] Auth resolution error:", e);
    redirect("/login");
  }

  return (
    <div className="role-trainer-container min-h-screen w-full flex flex-col">
      <RoleLayout userProfile={userProfile}>{children}</RoleLayout>
    </div>
  );
}
