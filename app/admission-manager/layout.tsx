"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  LayoutDashboard,
  Users,
  FileText,
  Clock,
  ClipboardList,
  UserCheck,
  Folder,
  Phone,
  MessageCircle,
  Mail,
  MessageSquare,
  TrendingUp,
  FileBarChart,
  LineChart,
  User,
  Shield,
  Settings,
  Menu,
  X,
  ChevronDown,
  Search,
  Bell,
  Calendar,
  LogOut
} from "lucide-react";

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-6 text-slate-400 font-medium">Loading layout...</div>}>
      <LayoutContent>{children}</LayoutContent>
    </Suspense>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isTelecallerUser, setIsTelecallerUser] = useState(false);
  const [displayName, setDisplayName] = useState("Admission Manager");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const crmUserStr = localStorage.getItem("crm_user");
      if (crmUserStr) {
        try {
          const u = JSON.parse(crmUserStr);
          if (u.name) setDisplayName(u.name);
        } catch (e) {}
      }
    }
    import("@/services/messagesService").then((m) => {
      m.getCurrentUser().then((u) => {
        if (u?.name) setDisplayName(u.name);
      });
    });
  }, []);

  React.useEffect(() => {
    const checkRoleGuard = async () => {
      if (typeof window !== "undefined") {
        const crmUserStr = localStorage.getItem("crm_user");
        if (crmUserStr) {
          try {
            const user = JSON.parse(crmUserStr);
            if (user.role === "Student") {
              router.replace("/student/dashboard");
              return;
            }
            // If logged in as Admission Manager, clear stale telecaller session & allow access
            if (user.role === "Admission Manager") {
              localStorage.removeItem("telecaller_session");
              return;
            }
          } catch (e) {}
        }
      }

      // 1. Check local storage telecaller session (only if not an Admission Manager)
      if (typeof window !== "undefined") {
        const localSessionStr = localStorage.getItem("telecaller_session");
        if (localSessionStr) {
          try {
            const localUser = JSON.parse(localSessionStr);
            if (localUser?.email && localUser.email.toLowerCase().trim() !== "rahul.verma@educrm.ai") {
              const { data: dbUser } = await supabase
                .from("telecallers")
                .select("id, status")
                .eq("email", localUser.email.toLowerCase().trim())
                .maybeSingle();

              if (dbUser && dbUser.status === "Active") {
                setIsTelecallerUser(true);
                router.replace("/telecaller/dashboard");
                return;
              }
            }
          } catch (e) {}
        }
      }

      // 2. Check Supabase Auth session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email) {
        const userEmail = session.user.email.toLowerCase().trim();
        const role = session.user.user_metadata?.role;

        if (role === "Student") {
          router.replace("/student/dashboard");
          return;
        }

        if (userEmail !== "rahul.verma@educrm.ai" && role !== "Admission Manager") {
          const { data: dbUser } = await supabase
            .from("telecallers")
            .select("id, status")
            .eq("email", userEmail)
            .maybeSingle();

          if (dbUser && dbUser.status === "Active") {
            setIsTelecallerUser(true);
            router.replace("/telecaller/dashboard");
            return;
          }
        }
      }
    };

    checkRoleGuard();
  }, [router]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Logout error:", e);
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("crm_user");
      localStorage.removeItem("telecaller_session");
      localStorage.removeItem("student_id");
    }
    router.push("/");
  };

  const [searchVal, setSearchVal] = useState(() => searchParams?.get("search") || "");
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setSearchVal(searchParams?.get("search") || "");
  }, [searchParams]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchVal(val);
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const targetPaths = [
    "/admission-manager/leads",
    "/admission-manager/counsellors",
    "/admission-manager/documents",
    "/admission-manager/counsellor-reports",
    "/admission-manager/follow-ups",
    "/admission-manager/enquiries",
    "/admission-manager/users",
    // "/admission-manager/email-campaigns",
    // "/admission-manager/sms-campaigns",
    // "/admission-manager/whatsapp",
    "/admission-manager/telecallers",
    "/admission-manager/telecaller",
    "/admission-manager/offer-letters",
    "/admission-manager/offer-letter",
    "/admission-manager/lead-reports",
    "/admission-manager/lead-report"
  ];
  const showGlobalHeader = targetPaths.includes(pathname);

  const menuGroups: SidebarGroup[] = [
    {
      title: "ADMISSIONS",
      items: [
        { name: "Leads", path: "/admission-manager/leads", icon: Users },
        { name: "Enquiries", path: "/admission-manager/enquiries", icon: FileText },
        { name: "Follow Ups", path: "/admission-manager/follow-ups", icon: Clock },
        { name: "Admissions", path: "/admission-manager/admissions", icon: UserCheck },
        { name: "Batches", path: "/admission-manager/batches", icon: ClipboardList },
      ],
    },
    {
      title: "CRM & COMMUNICATION",
      items: [
        { name: "Telecallers", path: "/admission-manager/telecallers", icon: Phone },
        // { name: "Counsellors", path: "/admission-manager/counsellors", icon: Users },
        { name: "Messages", path: "/admission-manager/messages", icon: MessageCircle },
        // { name: "Email Campaigns", path: "/admission-manager/email-campaigns", icon: Mail },
        // { name: "SMS Campaigns", path: "/admission-manager/sms-campaigns", icon: MessageSquare },
      ],
    },
    {
      title: "REPORTS & ANALYTICS",
      items: [
        { name: "Admission Reports", path: "/admission-manager/admission-reports", icon: FileBarChart },
        // { name: "", path: "/admission-manager/lead-reports", icon: FileBarChart },
        { name: "Conversion Reports", path: "/admission-manager/conversion-reports", icon: TrendingUp },
        // { name: "Counsellor Reports", path: "/admission-manager/counsellor-reports", icon: FileBarChart },
        { name: "Analytics", path: "/admission-manager/analytics", icon: LineChart },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        { name: "Users", path: "/admission-manager/users", icon: User },
        // { name: "Roles & Permissions", path: "/admission-manager/roles-permissions", icon: Shield },
        { name: "Admission Settings", path: "/admission-manager/admission-settings", icon: Settings },
      ],
    },
  ];

  const isActive = (path: string) => {
    if (path === "/admission-manager/telecallers") {
      return pathname === "/admission-manager/telecallers" || pathname === "/admission-manager/telecaller";
    }
    if (path === "/admission-manager/offer-letters") {
      return pathname === "/admission-manager/offer-letters" || pathname === "/admission-manager/offer-letter";
    }
    if (path === "/admission-manager/lead-reports") {
      return pathname === "/admission-manager/lead-reports" || pathname === "/admission-manager/lead-report";
    }
    return pathname === path;
  };

  const SidebarContent = () => (
    
    <div className="flex flex-col h-full bg-white border-r border-slate-100 font-sans">
      {/* Brand Logo Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-50 flex-shrink-0">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-md shadow-violet-200 flex-shrink-0">
          <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path d="M12 14l9-5-9-5-9 5 9 5z" />
            <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
        </div>
        <div>
          <span className="font-sora font-extrabold text-[15px] tracking-tight text-slate-800 block leading-tight">
            EduCRM AI
          </span>
          <p className="text-[8.5px] text-slate-400 font-bold tracking-wide uppercase leading-none mt-0.5">
            Smart Education CRM
          </p>
        </div>
      </div>

      {/* Sidebar Items */}
      <div className="flex-1 overflow-hidden px-3.5 py-2.5 space-y-2">
        {/* Dashboard Item */}
        <div>
          <Link
            href="/admission-manager/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 px-2.5 py-1 rounded-lg text-[12.5px] font-bold transition-all duration-200 ${
              isActive("/admission-manager/dashboard")
                ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Groups */}
        {menuGroups.map((group) => (
          <div key={group.title} className="space-y-[1px]">
            <h3 className="px-2.5 text-[8.5px] font-extrabold tracking-wider text-slate-400 uppercase leading-none pt-1 pb-[1px]">
              {group.title}
            </h3>
            <div className="space-y-[1px]">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-[3px] rounded-md text-[12px] font-semibold transition-all duration-150 ${
                      active
                        ? "bg-violet-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[8px] font-bold px-1.5 py-[0.5px] rounded">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer User Profile */}
      <div className="p-3.5 border-t border-slate-100/80 flex-shrink-0">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 transition-colors duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-8 h-8 rounded-full overflow-hidden bg-violet-100 border border-violet-200 flex-shrink-0 flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-violet-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-extrabold text-slate-800 leading-none truncate">
                {displayName}
              </p>
              <p className="text-[9px] text-slate-400 font-semibold leading-none mt-0.5 truncate">
                Admission Manager
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                <span className="text-[8.5px] text-emerald-600 font-extrabold leading-none">Online</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar (visible on lg+) */}
      <div className="hidden lg:block w-64 flex-shrink-0 h-screen sticky top-0">
        {SidebarContent()}
      </div>

      {/* Mobile Sidebar Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-sora font-extrabold text-md tracking-tight text-slate-800">
            EduCRM AI
          </span>
        </div>

        <div className="relative w-8 h-8 rounded-full overflow-hidden bg-violet-100 flex items-center justify-center border border-violet-200">
          <svg className="w-4.5 h-4.5 text-violet-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        </div>
      </div>

      {/* Mobile Drawer (visible when open) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          ></div>

          {/* Drawer Body */}
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl flex flex-col transform transition-transform duration-300">
            <div className="absolute top-4 right-4 z-50">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {SidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0 h-screen overflow-hidden">
        {showGlobalHeader && (
          <header className="h-12 border-b border-slate-100 bg-white flex items-center justify-between px-4 flex-shrink-0 z-30">
            {/* Left: Search input */}
            <div className="flex items-center gap-4 flex-1">
              <div className="flex-grow max-w-md relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search by application no., student name, email, or phone..."
                  value={searchVal}
                  onChange={handleSearchChange}
                  className="w-full bg-white border border-slate-200 rounded-full pl-9 pr-14 py-1.5 text-[9.5px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors shadow-sm"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-white border border-slate-150 text-slate-400 text-[6.5px] font-semibold px-1 py-0.5 rounded shadow-sm pointer-events-none flex flex-col items-center justify-center leading-none">
                  <span className="text-[5.5px]">ctrl +</span>
                  <span className="text-[7.5px] font-bold mt-0.5">K</span>
                </span>
              </div>
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-3">
               <div className="flex items-center gap-1.5">
              <Link
                href="/admission-manager/whatsapp"
                onClick={() => {
                  alert("Navigating to WhatsApp CRM");
                }}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-emerald-600 hover:bg-slate-50 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
              </Link>
              <button
                onClick={() => alert("Notifications clicked")}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-500 rounded-full"></span>
              </button>
              <button
                onClick={() => alert("Chat widget coming soon!")}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 relative cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-violet-600 rounded-full"></span>
              </button>
</div>
         

              <div className="h-6 w-px bg-slate-200 mx-1"></div>

              {/* User profile widget & Logout */}
              <div className="flex items-center gap-2.5 p-1 rounded-lg">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-violet-100 border border-violet-200 flex items-center justify-center relative flex-shrink-0">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-left leading-none flex-shrink-0 hidden sm:block">
                  <p className="text-[10px] font-extrabold text-slate-800">{displayName}</p>
                  <p className="text-[8px] text-slate-400 font-bold mt-0.5">Admission Manager</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[10px] flex items-center gap-1 transition-colors cursor-pointer border border-rose-200/60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </header>
        )}
        <main className="flex-1 h-full overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
