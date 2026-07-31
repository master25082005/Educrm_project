"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Shield,
  GraduationCap,
  Folder,
  Users,
  UserCheck,
  Building2,
  Target,
  FileText,
  PhoneCall,
  Megaphone,
  Wallet,
  DollarSign,
  TrendingDown,
  BarChart3,
  LineChart,
  TrendingUp,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  Mail,
  FileQuestion,
  FolderOpen,
  Inbox,
  MessageSquare,
  Briefcase
} from "lucide-react";

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
}

interface SidebarGroup {
  category: string;
  items: SidebarItem[];
}

export default function BranchManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [displayName, setDisplayName] = useState("Branch Manager");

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

  const menuGroups: SidebarGroup[] = [
    {
      category: "",
      items: [
        { name: "Dashboard", path: "/branch-manager/dashboard", icon: Home },
        { name: "Leads", path: "/branch-manager/leads", icon: Users },
        { name: "Admissions", path: "/branch-manager/admissions", icon: GraduationCap },
        { name: "Follow Ups", path: "/branch-manager/follow-ups", icon: Calendar },
      ],
    },
    {
      category: "ACADEMICS",
      items: [
        { name: "Batches", path: "/branch-manager/batches", icon: GraduationCap },
        { name: "Students", path: "/branch-manager/students", icon: Users },
        { name: "Staff", path: "/branch-manager/staff", icon: UserCheck },
      ],
    },
    {
      category: "CAREERS",
      items: [
        { name: "Internships", path: "/branch-manager/internship", icon: Briefcase },
        { name: "Placements", path: "/branch-manager/placement", icon: Target },
      ],
    },
    {
      category: "FINANCE",
      items: [
        { name: "Fee Collection", path: "/branch-manager/fee-collection", icon: Wallet },
        { name: "Expenses", path: "/branch-manager/expenses", icon: DollarSign },
      ],
    },
    {
      category: "REPORTS",
      items: [
        { name: "Branch Reports", path: "/branch-manager/branch-reports", icon: FileText },
      ],
    },
    {
      category: "COMMUNICATION",
      items: [
        { name: "Announcements", path: "/branch-manager/announcements", icon: Megaphone },
        { name: "Messages", path: "/branch-manager/messages", icon: MessageSquare },
      ],
    },
    {
      category: "SETTINGS",
      items: [
        { name: "Branch Settings", path: "/branch-manager/branch-settings", icon: Settings },
        { name: "Users & Permissions", path: "/branch-manager/users-permissions", icon: Shield },
      ],
    },
  ];

  const isActive = (path: string) => {
    if (path === "#") return false;
    return pathname === path || (path !== "/branch-manager" && pathname.startsWith(path));
  };

  return (
    <div className="flex h-screen w-screen bg-[#f8fafc] text-slate-800 font-sans overflow-hidden select-none">
      {/* Desktop Sidebar (Completely Static - Zero Scrollbar) */}
      <aside className="hidden lg:flex flex-col w-56 bg-white border-r border-slate-200/85 flex-shrink-0 h-full overflow-hidden print:hidden">
        {/* Compact Logo Area */}
        <div className="h-[46px] px-4 border-b border-slate-100 flex items-center gap-2 flex-shrink-0">
          <div className="bg-[#5c24ff] text-white p-1.5 rounded-lg flex items-center justify-center shadow-xs">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-sora font-extrabold text-[1.05rem] tracking-tight text-indigo-950 leading-none">
              EduCRM AI
            </h1>
            <p className="text-[7.5px] text-slate-400 font-bold tracking-wide mt-0.5">
              Smart Education CRM
            </p>
          </div>
        </div>

        {/* Sidebar Items (Packed tightly to fit 100% on a laptop screen height) */}
        <div 
          className="flex-1 px-2 py-0.5 space-y-[2px] overflow-y-auto min-h-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {menuGroups.map((group) => (
            <div key={group.category || "overview"} className="space-y-[0.5px]">
              {group.category && (
                <h3 className="text-[7.5px] font-bold text-indigo-750 tracking-wider px-2 pt-1 pb-0.5 select-none mt-1 mb-0.5 uppercase">
                  {group.category}
                </h3>
              )}
              <ul className="space-y-[0.5px]">
                {group.items.map((item) => {
                  const active = isActive(item.path);
                  const Icon = item.icon;
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.path}
                        className={`flex items-center justify-between px-2 py-[2.5px] rounded-md text-[11px] transition-all duration-100 ${
                          active
                            ? "bg-[#5c24ff]/10 text-[#5c24ff] font-semibold shadow-2xs"
                            : "text-slate-700 hover:text-slate-950 hover:bg-slate-50 font-medium"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`h-3.5 w-3.5 ${active ? "text-[#5c24ff]" : "text-slate-400"}`} />
                          <span>{item.name}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#10b981] text-white leading-none">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom User Profile Card */}
        <div className="p-1 px-2 border-t border-slate-100 bg-[#f8fafc] flex-shrink-0 font-sans">
          <div className="flex items-center justify-between p-1 bg-white border border-slate-200/60 rounded-lg shadow-3xs hover:border-slate-350 transition-all cursor-pointer">
            <div className="flex items-center gap-1.5">
              <div className="relative h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 text-[#5c24ff] flex items-center justify-center flex-shrink-0 font-bold">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <div className="text-left leading-tight">
                <h4 className="text-[10px] font-extrabold text-indigo-950 leading-none">New Delhi Branch</h4>
                <p className="text-[8px] text-slate-450 mt-[2.5px] leading-none font-[550]">
                  16, Connaught Place,<br />New Delhi - 110001
                </p>
              </div>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400 flex-shrink-0" />
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-40 lg:hidden backdrop-blur-xs transition-opacity duration-200 print:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-56 bg-white border-r border-slate-200 z-50 lg:hidden flex flex-col transform transition-transform duration-150 ease-in-out print:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-[#5c24ff] text-white p-1.5 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="font-sora font-extrabold text-[1rem] tracking-tight text-indigo-950 leading-none">
                EduCRM AI
              </h1>
              <p className="text-[7.5px] text-slate-400 font-bold tracking-wide">
                Smart Education CRM
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
          {menuGroups.map((group) => (
            <div key={group.category || "overview"} className="space-y-0.5">
              {group.category && (
                <h3 className="text-[7.5px] font-extrabold text-slate-400 tracking-wider px-2.5 py-0.5">
                  {group.category}
                </h3>
              )}
              <ul className="space-y-[1px]">
                {group.items.map((item) => {
                  const active = isActive(item.path);
                  const Icon = item.icon;
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.path}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11.5px] transition-all duration-100 ${
                          active
                            ? "bg-[#5c24ff]/10 text-[#5c24ff] font-semibold"
                            : "text-slate-650 hover:text-slate-950 hover:bg-slate-55 font-medium"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${active ? "text-[#5c24ff]" : "text-slate-400"}`} />
                          <span>{item.name}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[8px] font-extrabold px-1.5 py-0.25 rounded bg-[#10b981] text-white">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden h-full">
        {/* Top Header (Taller, premium static height) */}
        <header className="h-[46px] bg-white border-b border-slate-200/80 flex items-center justify-between px-6 flex-shrink-0 z-30 print:hidden">
          <div className="flex items-center gap-4 flex-1">
            {/* Burger Menu for Mobile */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 focus:outline-none"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Search Bar - styled exactly like the screenshot */}
            <div className="relative flex-1 max-w-[580px] hidden md:flex items-center">
              <div
                className={`relative flex items-center h-8 w-full px-4 rounded-full border transition-all duration-155 bg-[#f8fafc]/50 ${
                  isSearchFocused
                    ? "border-indigo-500 ring-4 ring-indigo-50 bg-white"
                    : "border-slate-200 hover:border-slate-350 hover:bg-slate-50"
                }`}
              >
                <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by application no., student name, email, or phone..."
                  className="w-full ml-2 text-xs bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-semibold"
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  suppressHydrationWarning
                />
                <kbd className="hidden lg:flex items-center h-4.5 px-1 text-[8px] font-bold text-slate-400 bg-white border border-slate-200 rounded-md shadow-3xs select-none">
                  Ctrl + K
                </kbd>
              </div>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-5">
            {/* Quick Actions */}
            <div className="flex items-center gap-1.5">
              {/* Notifications */}
              <button className="relative p-2 rounded-full hover:bg-slate-55 text-slate-650 transition-colors">
                <Bell className="h-4.5 w-4.5 text-slate-700" />
                <span className="absolute top-1 right-1 h-3.5 min-w-[14px] px-0.5 bg-red-500 text-white text-[7.5px] font-black rounded-full flex items-center justify-center border border-white">
                  23
                </span>
              </button>

              {/* Chat Messages / Mail */}
              <button className="relative p-2 rounded-full hover:bg-slate-55 text-slate-650 transition-colors">
                <Mail className="h-4.5 w-4.5 text-slate-700" />
                <span className="absolute top-1 right-1 h-3.5 min-w-[14px] px-0.5 bg-indigo-600 text-white text-[7.5px] font-black rounded-full flex items-center justify-center border border-white">
                  16
                </span>
              </button>

              {/* Calendar */}
              <button className="p-2 rounded-full hover:bg-slate-55 text-slate-650 transition-colors hidden sm:block">
                <Calendar className="h-4.5 w-4.5 text-slate-700" />
              </button>
            </div>

            {/* Divider */}
            <div className="h-5 w-px bg-slate-200 hidden sm:block"></div>

            {/* User Profile */}
            <div className="flex items-center gap-2 select-none cursor-pointer">
              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-indigo-100 shadow-3xs bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 font-sans">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="text-left hidden lg:block leading-none">
                <h4 className="text-[11px] font-extrabold text-slate-900">{displayName}</h4>
                <p className="text-[8.5px] text-slate-400 mt-1 font-bold">Admission Manager</p>
              </div>
              <ChevronDown className="h-3 w-3 text-slate-400 hidden lg:block" />
            </div>
          </div>
        </header>

        {/* Dynamic page contents */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc] min-h-0 print:overflow-visible print:h-auto print:bg-white print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
