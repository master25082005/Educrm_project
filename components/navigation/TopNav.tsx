"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useUIStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabase";

export default function TopNav() {
  const router = useRouter();
  const { toggleSidebar } = useUIStore();
  const setUser = useAuthStore((state) => state.setUser);
  const authUser = useAuthStore((state) => state.user);

  const [institute, setInstitute] = useState("Marzelet Institute of Technology");
  const [showInstituteDropdown, setShowInstituteDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [userProfile, setUserProfile] = useState<{
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    avatar?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAuthUserProfile() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser?.id) {
          const { data: profile } = await supabase
            .from("users")
            .select("id, name, email, role, avatar")
            .eq("id", authUser.id)
            .maybeSingle();

          if (isMounted) {
            setUserProfile({
              id: authUser.id,
              name: profile?.name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "User",
              email: profile?.email || authUser.email || "",
              role: profile?.role || authUser.user_metadata?.role || "User",
              avatar: profile?.avatar && (profile.avatar.startsWith("http") || profile.avatar.startsWith("data:")) ? profile.avatar : undefined,
            });
          }
        }
      } catch (err) {
        console.warn("TopNav auth profile fetch notice:", err);
      }
    }

    loadAuthUserProfile();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      loadAuthUserProfile();
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const displayName = userProfile?.name || authUser?.name || "User";
  const shortName = displayName.trim() ? displayName.trim().split(" ")[0] : "User";
  const userEmail = userProfile?.email || authUser?.email || "";
  const userRole = userProfile?.role || authUser?.user_metadata?.role || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("crm_user");
      localStorage.removeItem("telecaller_session");
      localStorage.removeItem("student_id");
    }
    try {
      const currentUserId = authUser?.id;
      if (currentUserId) {
        await supabase.from("user_presence").upsert(
          { user_id: currentUserId, status: "offline", last_seen: new Date().toISOString() },
          { onConflict: "user_id" }
        );
      }
      await supabase.auth.signOut();
    } catch (e) {}
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-20 px-6 bg-white border-b border-slate-100 shadow-sm/5 w-full shrink-0">
      {/* Left section: Hamburger & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none"
        >
          <Icons.Menu className="w-6 h-6" />
        </button>
        <div className="hidden sm:block text-left">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight leading-tight">Dashboard</h2>
          <p className="text-xs text-slate-400 mt-0.5 font-medium">Welcome back, <span className="text-[#4F46E5] font-semibold">{shortName}</span>! Here&apos;s your institution overview.</p>
        </div>
      </div>

      {/* Right section: Filters, Notification, Profile */}
      <div className="flex items-center gap-3">
        {/* Institute Dropdown */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowInstituteDropdown(!showInstituteDropdown)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <Icons.Building2 className="w-4 h-4 text-indigo-500" />
            <span>{institute}</span>
            <Icons.ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          {showInstituteDropdown && (
            <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-100 rounded-xl shadow-xl z-30 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
              {["Marzelet Institute of Technology", "Marzelet College of Arts & Science", "Marzelet School of Excellence"].map((name) => (
                <button
                  key={name}
                  onClick={() => {
                    setInstitute(name);
                    setShowInstituteDropdown(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-xs hover:bg-slate-50 transition-colors font-medium cursor-pointer",
                    institute === name ? "text-indigo-600 font-bold bg-indigo-50/30" : "text-slate-600"
                  )}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Profile Card & Dropdown */}
        <div className="relative flex items-center gap-2 pl-1">
          <div
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 cursor-pointer p-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all duration-200 select-none"
          >
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-100 bg-indigo-50 text-indigo-600 shadow-3xs flex items-center justify-center font-extrabold text-xs">
              {userProfile?.avatar ? (
                <img src={userProfile.avatar} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight">{displayName}</p>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{userRole}</p>
            </div>
            <Icons.ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
          </div>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 top-12 w-56 bg-white border border-slate-100 rounded-xl shadow-xl z-30 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-800">{displayName}</p>
                <p className="text-[10px] text-slate-400 font-medium truncate">{userEmail}</p>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  router.push("/institution-owner/general-settings");
                }}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Icons.Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Account Settings</span>
              </button>
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Icons.LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Direct Logout Button */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50/80 hover:bg-rose-100/80 border border-rose-150 rounded-xl transition-all duration-200 cursor-pointer shadow-3xs"
          >
            <Icons.LogOut className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
