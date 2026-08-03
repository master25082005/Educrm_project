"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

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
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("crm_user");
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          if (user && user.role) {
            const roleKey = user.role.toLowerCase().replace(/ /g, "_");
            const targetPath = ROLE_DASHBOARD_MAP[roleKey] || "/student/dashboard";
            router.replace(targetPath);
            return;
          }
        } catch (e) {}
      }

      const telecallerSession = localStorage.getItem("telecaller_session");
      if (telecallerSession) {
        router.replace("/telecaller/dashboard");
        return;
      }
    }

    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#090D16] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
