import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// ─── Role → Dashboard path mapping ────────────────────────────────────────────
const ROLE_DASHBOARD_MAP: Record<string, string> = {
  trainer: "/trainer/dashboard",
  institute_admin: "/institution-admin/dashboard",
  super_admin: "/super-admin/dashboard",
  student: "/login",
};

export default async function HomePage() {
  const supabase = await createSupabaseServerClient();

  // Check session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Resolve role via the pre-built DB function (no JOIN in app code)
  const { data: role } = await supabase.rpc("current_user_role");

  const dashboardPath =
    (role && ROLE_DASHBOARD_MAP[role as string]) ?? "/login";

  redirect(dashboardPath);
}
