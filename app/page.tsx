"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  student: "/student/dashboard",
  super_admin: "/super-admin/dashboard",
  institution_owner: "/institution-owner/dashboard",
  institution_admin: "/institution-admin/dashboard",
  branch_manager: "/branch-manager/dashboard",
  admission_manager: "/admission-manager/dashboard",
  accountant: "/accountant/dashboard",
  telecaller: "/telecaller/dashboard",
  trainer: "/trainer/dashboard",
};

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    async function checkRootAuth() {
      if (typeof window !== "undefined") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: profile } = await supabase
              .from("users")
              .select("role")
              .eq("id", user.id)
              .maybeSingle();

            const roleName = profile?.role || JSON.parse(localStorage.getItem("crm_user_role") || "{}")?.role;
            if (roleName) {
              const roleKey = roleName.toLowerCase().replace(/ /g, "_");
              const targetPath = ROLE_DASHBOARD_MAP[roleKey];
              if (targetPath) {
                router.replace(targetPath);
                return;
              }
            }
          }
        } catch (e) {
          console.error("[HomePage] root auth check failed:", e);
        }
      }
      router.replace("/login");
    }
    checkRootAuth();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
