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

const roleUsernames: { [key: string]: { name: string; shortName: string; label: string; initials: string; overviewText: string } } = {
  super_admin: { name: "Admin User", shortName: "Admin", label: "Super Admin", initials: "AD", overviewText: "platform" },
  institution_owner: { name: "Indirani", shortName: "Indirani", label: "Institution Owner", initials: "IN", overviewText: "institution" },
  institution_admin: { name: "Saranya", shortName: "Saranya", label: "Institution Admin", initials: "SA", overviewText: "portal" },
  branch_manager: { name: "Janani", shortName: "Janani", label: "Branch Manager", initials: "JA", overviewText: "branch" },
  admission_manager: { name: "Lokesh", shortName: "Lokesh", label: "Admission Manager", initials: "LO", overviewText: "admission" },
  accountant: { name: "Amit Kumar", shortName: "Amit", label: "Accountant", initials: "AK", overviewText: "financial" },
  telecaller: { name: "Sarvesha", shortName: "Sarvesha", label: "Telecaller", initials: "SR", overviewText: "calling" },
  trainer: { name: "Jaya Priya", shortName: "Jaya", label: "Trainer", initials: "JP", overviewText: "class" },
  staff: { name: "Jaya Priya", shortName: "Jaya", label: "Staff", initials: "JP", overviewText: "portal" },
  academy_student: { name: "Harini", shortName: "Harini", label: "Academy Student", initials: "HA", overviewText: "learning" },
  college_student: { name: "Harini", shortName: "Harini", label: "College Student", initials: "HA", overviewText: "academic" },
};

const roleAvatars: { [key: string]: string } = {
  super_admin: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
  institution_owner: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
  institution_admin: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
  branch_manager: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  admission_manager: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
  accountant: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
  telecaller: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
  trainer: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150",
  staff: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150",
  academy_student: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150",
  college_student: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150",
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
  const [isAuthVerified, setIsAuthVerified] = useState(true);

  // Authentication protection check
  useEffect(() => {
    async function verifyAuth() {
      if (typeof window !== "undefined") {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            console.log("[RoleLayout] No Supabase user found. Clearing credentials and redirecting to login.");
            localStorage.removeItem("crm_user_role");
            localStorage.removeItem("crm_user");
            localStorage.removeItem("educrm_auth_user");
            setIsAuthVerified(false);
            router.replace("/login");
            return;
          }
          setIsAuthVerified(true);
        } catch (e) {
          console.error("[RoleLayout] Auth check failed:", e);
          setIsAuthVerified(false);
          router.replace("/login");
        }
      }
    }
    verifyAuth();
  }, [pathname, router]);

  // States for Date Range Selector
  const [startDate, setStartDate] = useState<Date>(new Date(2025, 4, 16)); // May 16, 2025
  const [endDate, setEndDate] = useState<Date | null>(new Date(2025, 4, 22)); // May 22, 2025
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
  const [dispMonth, setDispMonth] = useState(4); // May
  const [dispYear, setDispYear] = useState(2025);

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
    setUser(null);
    try {
      await supabase.auth.signOut();
    } catch (e) {}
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
  
  const resolvedName = userProfile?.name || roleUsernames[currentRole]?.name || "User";
  const resolvedRole = userProfile?.role || roleUsernames[currentRole]?.label || "Dashboard";

  const userDetails = {
    name: resolvedName,
    shortName: userProfile?.name ? userProfile.name.split(" ")[0] : (roleUsernames[currentRole]?.shortName || "User"),
    label: resolvedRole,
    initials: userProfile?.name
      ? userProfile.name.split(" ").filter(Boolean).map(n => n[0]).join("").substring(0, 2).toUpperCase()
      : (roleUsernames[currentRole]?.initials || "US"),
    overviewText: roleUsernames[currentRole]?.overviewText || "portal"
  };

  const avatarUrl = userProfile?.avatarUrl || roleAvatars[currentRole] || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150";

  if (!isAuthVerified) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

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
        <header className="sticky top-0 z-20 flex items-center justify-between h-[60px] px-6 bg-white border-b border-slate-200/70 shadow-sm/5">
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

            {/* Date Range Dropdown Selector */}
            <div className="relative hidden md:block flex-shrink-0" ref={dateDropdownRef}>
              <button
                onClick={() => setShowDateDropdown(!showDateDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-[#1e1b4b] bg-white border border-slate-200/90 rounded-lg transition-all duration-200 whitespace-nowrap min-w-[170px] justify-between cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Icons.Calendar className="w-3.5 h-3.5 text-indigo-650 flex-shrink-0" />
                  <span>{formatDateRangeLabel()}</span>
                </div>
                <Icons.ChevronDown className="w-3 h-3 text-[#1e1b4b] flex-shrink-0" />
              </button>

              {showDateDropdown && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200/90 rounded-2xl shadow-xl z-50 p-3 w-[250px] animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <div className="flex items-center justify-between mb-3.5 border-b border-slate-50 pb-2">
                    <span className="text-[10px] font-bold text-[#1e1b4b]">{MONTH_NAMES[dispMonth]} {dispYear}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={prevMonth} className="p-1 rounded-lg hover:bg-slate-50 text-slate-500">
                        <Icons.ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={nextMonth} className="p-1 rounded-lg hover:bg-slate-50 text-slate-500">
                        <Icons.ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 mb-1 text-center">
                    {DAY_LABELS.map((d) => (
                      <span key={d} className="text-[9px] font-bold text-slate-400 uppercase py-0.5">{d}</span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-y-0.5 text-center">
                    {grid.map((day, idx) => {
                      if (day === null) return <span key={idx} />;
                      const start = isStart(day);
                      const end = isEnd(day);
                      const inRange = isInRange(day);

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectDay(day)}
                          className={cn(
                            "w-7 h-7 mx-auto flex items-center justify-center rounded-full text-[10px] font-semibold transition-all duration-100",
                            start || end
                              ? "bg-indigo-600 text-white font-bold shadow-xs scale-105"
                              : inRange
                              ? "bg-indigo-50/70 text-indigo-700 font-medium"
                              : "text-slate-650 hover:bg-slate-50"
                          )}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="border-t border-slate-100/70 mt-3 pt-2 flex items-center justify-between text-[9px] text-slate-400 font-bold">
                    <span>Click start & end dates</span>
                    <button
                      onClick={() => {
                        setStartDate(new Date(2025, 4, 16));
                        setEndDate(new Date(2025, 4, 22));
                        setDispMonth(4);
                        setDispYear(2025);
                        setShowDateDropdown(false);
                      }}
                      className="text-indigo-650 hover:text-indigo-850"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Messages Icon */}
            <button className="relative p-2 rounded-full text-[#1e1b4b] hover:bg-slate-55 transition-all duration-200 focus:outline-none flex-shrink-0 flex items-center justify-center">
              <Icons.Mail className="w-4.5 h-4.5" />
              <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-black text-white shadow-sm ring-1 ring-white">
                12
              </span>
            </button>

            {/* Notifications Icon */}
            <button className="relative p-2 rounded-full text-[#1e1b4b] hover:bg-slate-55 transition-all duration-200 focus:outline-none flex-shrink-0 flex items-center justify-center">
              <Icons.Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-black text-white shadow-sm ring-1 ring-white">
                8
              </span>
            </button>

            {/* Divider */}
            <span className="w-px h-5 bg-slate-200 mx-0.5 hidden sm:block flex-shrink-0" />

            {/* User Profile Card */}
            <div className="flex items-center gap-1.5 pl-1.5 flex-shrink-0 relative" ref={userDropdownRef}>
              <button
                type="button"
                onClick={() => setShowUserDropdown((prev) => !prev)}
                className="flex items-center gap-2 focus:outline-none cursor-pointer rounded-xl p-1 hover:bg-slate-100/80 transition-colors"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 flex-shrink-0 flex items-center justify-center bg-slate-50">
                  <img
                    src={avatarUrl}
                    alt={userDetails.name}
                    className="w-full h-full object-cover"
                  />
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
        <main className="flex-grow p-6 max-[430px]:px-[14px]">
          {children}
        </main>
      </div>
    </div>
  );
}