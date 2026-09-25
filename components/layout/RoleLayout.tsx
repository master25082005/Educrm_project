"use client";

import React, { useState, useRef, useEffect } from "react";
import * as Icons from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useUIStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { ROLES } from "@/config/roles";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/layout/Sidebar";
import { sidebarConfig } from "@/config/sidebarConfig";

const roleTitles: { [key: string]: string } = {
  super_admin: "Super Admin Dashboard",
  institution_owner: "Institution Owner Dashboard",
  institution_admin: "Institution Admin Dashboard",
  branch_manager: "Branch Manager Dashboard",
  admission_manager: "Admission Manager Dashboard",
  accountant: "Accountant Dashboard",
  telecaller: "Telecaller Dashboard",
  trainer: "Trainer Dashboard",
  staff: "Staff Dashboard",
  academy_student: "Academy Student Dashboard",
  college_student: "College Student Dashboard",
};

const roleOverviewLabels: { [key: string]: string } = {
  super_admin: "platform",
  institution_owner: "institution",
  institution_admin: "portal",
  branch_manager: "branch",
  admission_manager: "admission",
  accountant: "financial",
  telecaller: "calling",
  trainer: "class",
  staff: "portal",
  academy_student: "learning",
  college_student: "academic",
};

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAY_LABELS = ["Mo","Tu","We","Th","Fr","Sa","Su"];

function buildGrid(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function RoleLayout({
  children,
  userProfile
}: {
  children: React.ReactNode;
  userProfile?: {
    name: string;
    role: string;
    avatarUrl?: string;
  };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(true);

  // States for Date Range Selector
  const [startDate, setStartDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d;
  });
  const [endDate, setEndDate] = useState<Date | null>(() => new Date());
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("role_layout_start_date", startDate.toISOString());
      if (endDate) {
        sessionStorage.setItem("role_layout_end_date", endDate.toISOString());
      } else {
        sessionStorage.removeItem("role_layout_end_date");
      }
    }
  }, [startDate, endDate]);
  
  // Navigation for calendar grid month/year
  const [dispMonth, setDispMonth] = useState(() => new Date().getMonth());
  const [dispYear, setDispYear] = useState(() => new Date().getFullYear());

  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const dateDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target as Node)) {
        setShowDateDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const [currentUserData, setCurrentUserData] = useState<{
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    avatarUrl?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchAuthProfile() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser?.id) {
          const { data: profile } = await supabase
            .from("users")
            .select("id, name, email, role, avatar")
            .eq("id", authUser.id)
            .maybeSingle();

          if (isMounted) {
            setCurrentUserData({
              id: authUser.id,
              name: profile?.name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "User",
              email: profile?.email || authUser.email || "",
              role: profile?.role || authUser.user_metadata?.role || "User",
              avatarUrl: profile?.avatar && (profile.avatar.startsWith("http") || profile.avatar.startsWith("data:")) ? profile.avatar : undefined,
            });

            // Update user_presence to online
            await supabase.from("user_presence").upsert(
              { user_id: authUser.id, status: "online", last_seen: new Date().toISOString() },
              { onConflict: "user_id" }
            );
          }
        }
      } catch (err) {
        console.warn("RoleLayout auth profile error:", err);
      }
    }

    fetchAuthProfile();

    const { data: authSub } = supabase.auth.onAuthStateChange(() => {
      fetchAuthProfile();
    });

    // Heartbeat online status update every 30 seconds
    const heartbeatInterval = setInterval(async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser?.id) {
          await supabase.from("user_presence").upsert(
            { user_id: authUser.id, status: "online", last_seen: new Date().toISOString() },
            { onConflict: "user_id" }
          );
        }
      } catch (e) {}
    }, 30000);

    return () => {
      isMounted = false;
      authSub.subscription.unsubscribe();
      clearInterval(heartbeatInterval);
    };
  }, []);

  // Client-side fallback authentication check
  useEffect(() => {
    async function checkClientAuth() {
      if (typeof window !== "undefined") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            router.replace("/login");
          }
        } catch (e) {
          router.replace("/login");
        }
      }
    }
    if (!userProfile && !currentUserData) {
      checkClientAuth();
    }
  }, [userProfile, currentUserData, router]);

  // Lock body scrolling when mobile sidebar is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {

      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Clean up mobile menu state on resize to desktop & track large screen state
  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsLargeScreen(window.innerWidth >= 1024);
    }
    const handleResize = () => {
      const isLg = window.innerWidth >= 1024;
      setIsLargeScreen(isLg);
      if (isLg) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("crm_user_role");
      localStorage.removeItem("crm_user");
      localStorage.removeItem("telecaller_session");
      localStorage.removeItem("student_id");
      localStorage.removeItem("educrm_auth_user");
      document.cookie = "is_logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
      document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    }
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser?.id) {
        await supabase.from("user_presence").upsert(
          { user_id: authUser.id, status: "offline", last_seen: new Date().toISOString() },
          { onConflict: "user_id" }
        );
      }
      await supabase.auth.signOut();
    } catch (e) {}
    setUser(null);
    window.location.href = "/login";
  };

  // Format helper for display range
  const formatDateRangeLabel = () => {
    const optShort: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
    const optLong: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
    
    if (!startDate) return "Select Date Range";
    if (!endDate) {
      return `${startDate.toLocaleDateString("en-US", optShort)} - Select End Date`;
    }
    if (startDate.getFullYear() === endDate.getFullYear()) {
      return `${startDate.toLocaleDateString("en-US", optShort)} - ${endDate.toLocaleDateString("en-US", optLong)}`;
    }
    return `${startDate.toLocaleDateString("en-US", optLong)} - ${endDate.toLocaleDateString("en-US", optLong)}`;
  };

  const grid = buildGrid(dispYear, dispMonth);

  const handleSelectDay = (day: number) => {
    const clicked = new Date(dispYear, dispMonth, day);
    if (!startDate || (startDate && endDate)) {
      setStartDate(clicked);
      setEndDate(null);
    } else {
      if (clicked < startDate) {
        setStartDate(clicked);
      } else {
        setEndDate(clicked);
        setShowDateDropdown(false); // Auto-close when range completed
      }
    }
  };

  // Check state helpers for calendar day cells
  const isStart = (day: number) => {
    if (!startDate) return false;
    return startDate.getDate() === day && startDate.getMonth() === dispMonth && startDate.getFullYear() === dispYear;
  };
  const isEnd = (day: number) => {
    if (!endDate) return false;
    return endDate.getDate() === day && endDate.getMonth() === dispMonth && endDate.getFullYear() === dispYear;
  };
  const isInRange = (day: number) => {
    if (!startDate || !endDate) return false;
    const current = new Date(dispYear, dispMonth, day);
    return current > startDate && current < endDate;
  };

  const prevMonth = () => {
    if (dispMonth === 0) {
      setDispMonth(11);
      setDispYear(dispYear - 1);
    } else {
      setDispMonth(dispMonth - 1);
    }
  };

  const nextMonth = () => {
    if (dispMonth === 11) {
      setDispMonth(0);
      setDispYear(dispYear + 1);
    } else {
      setDispMonth(dispMonth + 1);
    }
  };

  // Get current role details dynamically
  const rolesList = Object.values(ROLES) as string[];
  const matchedRole = rolesList.find((role) => pathname.startsWith(`/${role.replace(/_/g, "-")}`));
  const currentRole = matchedRole || (pathname.startsWith("/student") ? ROLES.ACADEMY_STUDENT : ROLES.ACCOUNTANT);

  // Dynamic route for role's Settings page
  const menuItems = sidebarConfig[currentRole] || [];
  const settingsItem = menuItems.find((item) => item.label.toLowerCase().includes("settings"));
  const settingsHref = settingsItem ? settingsItem.href : `/${currentRole.replace(/_/g, "-")}/general-settings`;

  const dashboardTitle = roleTitles[currentRole] || "Dashboard";
  
  const resolvedName = currentUserData?.name || userProfile?.name || "User";
  const resolvedRole = currentUserData?.role || userProfile?.role || currentRole.replace(/_/g, " ").toUpperCase();

  const userDetails = {
    name: resolvedName,
    shortName: resolvedName.split(" ")[0] || "User",
    label: resolvedRole,
    initials: resolvedName
      .split(" ")
      .filter(Boolean)
      .map(n => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "U",
    overviewText: roleOverviewLabels[currentRole] || "portal"
  };

  const avatarUrl = currentUserData?.avatarUrl || userProfile?.avatarUrl;



  const isExpanded = isLargeScreen ? sidebarOpen : mobileMenuOpen;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:block fixed inset-y-0 left-0 z-20 w-64 desktop-sidebar",
        sidebarOpen ? "sidebar-open" : "sidebar-closed"
      )}>
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <div 
        className={cn(
          "lg:hidden fixed inset-0 z-40 bg-indigo-950/60 transition-opacity duration-300 ease-in-out",
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Sidebar */}
      <aside className={cn(
        "lg:hidden fixed inset-y-0 left-0 z-50 w-64 mobile-sidebar",
        mobileMenuOpen ? "sidebar-open" : "sidebar-closed"
      )}>
        <Sidebar onLinkClick={() => setMobileMenuOpen(false)} />
      </aside>

      {/* Main Content Wrapper */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 min-h-screen content-wrapper",
        sidebarOpen ? "content-sidebar-open" : "content-sidebar-closed"
      )}>
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between h-[60px] px-3 sm:px-6 bg-white border-b border-slate-200/70 shadow-sm/5">
          {/* Left section: Hamburger & Breadcrumbs */}
          <div className="flex items-center gap-[16px]">
            <button
              type="button"
              onClick={() => {
                if (isLargeScreen) {
                  toggleSidebar();
                } else {
                  setMobileMenuOpen(!mobileMenuOpen);
                }
              }}
              aria-label={isExpanded ? "Close navigation menu" : "Open navigation menu"}
              className="p-1.5 rounded-lg text-[#1e1b4b] hover:bg-slate-55 transition-colors focus:outline-none flex-shrink-0 flex items-center justify-center"
            >
              <Icons.Menu className="w-5 h-5 text-[#1e1b4b]" />
            </button>

            <div className="hidden sm:flex flex-col justify-center text-left">
              <h2 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">{dashboardTitle}</h2>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 leading-none font-sans">
                Welcome back, {userDetails.shortName}! Here&apos;s your {userDetails.overviewText} overview.
              </p>
            </div>
          </div>

          {/* Right section: Filters, Notification, Profile */}
          <div className="flex items-center gap-[16px]">
            {/* Company/Institute Label */}
            <div className="relative hidden xl:block flex-shrink-0">
              <button
                className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-[#1e1b4b] bg-white border border-slate-200/90 rounded-lg whitespace-nowrap min-w-[210px] justify-between cursor-default"
              >
                <div className="flex items-center gap-1.5">
                  <Icons.Building2 className="w-3.5 h-3.5 text-indigo-650 flex-shrink-0" />
                  <span>Marzelet Institute of Technology</span>
                </div>
                <Icons.ChevronDown className="w-3 h-3 text-[#1e1b4b] flex-shrink-0" />
              </button>
            </div>

            {/* User Profile Card */}
            <div className="flex items-center gap-1.5 pl-1.5 flex-shrink-0 relative" ref={userDropdownRef}>
              <button
                type="button"
                data-testid="user-profile-menu-button"
                onClick={() => setShowUserDropdown((prev) => !prev)}
                className="flex items-center gap-2 focus:outline-none cursor-pointer rounded-xl p-1 hover:bg-slate-100/80 transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 flex items-center justify-center bg-indigo-50 text-indigo-700 font-extrabold text-xs">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userDetails.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    userDetails.initials
                  )}
                </div>
                <div className="hidden xl:flex flex-col text-left leading-none justify-center">
                  <span className="text-[11px] font-bold text-[#1e1b4b] leading-tight">{userDetails.name}</span>
                  <span className="text-[9px] text-slate-400 font-semibold mt-0.5">{userDetails.label}</span>
                </div>
                <Icons.ChevronDown className={cn("w-3 h-3 text-[#1e1b4b] hidden xl:block flex-shrink-0 transition-transform duration-200", showUserDropdown && "rotate-180")} />
              </button>

              {/* Dropdown Menu on Click */}
              {showUserDropdown && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-[#1e1b4b] leading-tight">{userDetails.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">{userDetails.label}</p>
                  </div>
                  <button
                    data-testid="logout-button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Icons.LogOut className="w-4 h-4 text-rose-500" />
                    Logout
                  </button>
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      router.push(settingsHref);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-2 transition-colors cursor-pointer border-t border-slate-100"
                  >
                    <Icons.Settings className="w-4 h-4 text-slate-500" />
                    Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-grow p-3 sm:p-6 min-w-0 max-w-full">
          {children}
        </main>
      </div>
    </div>
  );
}