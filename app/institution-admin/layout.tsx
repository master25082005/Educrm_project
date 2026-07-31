"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserPlus,
  MessageSquare,
  FileText,
  ClipboardCheck,
  PhoneCall,
  Mail,
  GraduationCap,
  BookOpen,
  Layers,
  UserCheck,
  CalendarCheck,
  PenLine,
  Wallet,
  Receipt,
  TrendingDown,
  Award,
  MessageCircle,
  Smartphone,
  MessagesSquare,
  BarChart2,
  Shield,
  Settings,
  Sparkles,
  ChevronRight,
  Menu,
  Search,
  Building2,
  ChevronDown,
  Bell,
  Calendar,
  User
} from "lucide-react";

// Map icon name string to Lucide Icon component
const iconMap: Record<string, React.ComponentType<any>> = {
  LayoutDashboard,
  UserPlus,
  MessageSquare,
  FileText,
  ClipboardCheck,
  PhoneCall,
  Mail,
  GraduationCap,
  BookOpen,
  Layers,
  UserCheck,
  CalendarCheck,
  PenLine,
  Wallet,
  Receipt,
  TrendingDown,
  Award,
  MessageCircle,
  Smartphone,
  MessagesSquare,
  BarChart2,
  Shield,
  Settings,
};

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
  isNew?: boolean;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

// Sidebar sections configuration
const sidebarSections: SidebarSection[] = [
  {
    title: "",
    items: [
      { label: "Dashboard", href: "/institution-admin/dashboard", icon: "LayoutDashboard" },
    ]
  },
  {
    title: "ADMISSIONS",
    items: [
      { label: "Leads", href: "/institution-admin/leads", icon: "UserPlus" },
      { label: "Admissions", href: "/institution-admin/admissions", icon: "ClipboardCheck" },
      { label: "Follow Ups", href: "/institution-admin/follow-ups", icon: "PhoneCall" },
    ],
  },
  {
    title: "ACADEMICS",
    items: [
      { label: "Courses", href: "/institution-admin/courses", icon: "BookOpen" },
      { label: "Branches", href: "/institution-admin/branches", icon: "Layers" },
      { label: "Trainers", href: "/institution-admin/trainers", icon: "UserCheck" },
    ],
  },
  {
    title: "FINANCE",
    items: [
      { label: "Fee Collection", href: "/institution-admin/fee-collection", icon: "Wallet" },
      { label: "Expenses", href: "/institution-admin/expenses", icon: "TrendingDown" },
    ],
  },
  {
    title: "CAREER SERVICES",
    items: [
      { label: "Placements", href: "/institution-admin/placements", icon: "paper" },
      { label: "Internships", href: "/institution-admin/internships", icon: "briefcase" },
    ],
  },
  {
    title: "COMMUNICATION",
    items: [
      { label: "Messages", href: "/institution-admin/messages", icon: "MessageCircle" },
    ],
  },
  {
    title: "REPORTS",
    items: [
      { label: "Reports & Analytics", href: "/institution-admin/reports-analytics", icon: "BarChart2" },
    ],
  },
  {
    title: "SETTINGS",
    items: [
      { label: "Users & Roles", href: "/institution-admin/users-roles", icon: "Shield" },
      { label: "General Settings", href: "/institution-admin/general-settings", icon: "Settings" },
    ],
  },
];

interface SidebarProps {
  isOpen?: boolean;
}

function Sidebar({ isOpen = true }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`w-52 bg-white border-r border-slate-100 flex flex-col h-screen max-h-screen overflow-hidden lg:static fixed left-0 top-0 z-30 transition-transform duration-300 lg:translate-x-0 flex-shrink-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
    >
      {/* Brand area */}
      <div className="p-3 pb-2 flex items-center gap-2 flex-shrink-0">
        <div className="w-6.5 h-6.5 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm flex-shrink-0">
          <GraduationCap className="w-3.5 h-3.5" />
        </div>
        <div>
          <h1 className="logo-text text-indigo-955 text-[11px] leading-none tracking-tight">EduCRM AI</h1>
          <span className="text-[7.5px] text-slate-400 font-bold tracking-wider block mt-0.5 uppercase leading-none">
            Smart Education CRM
          </span>
        </div>
      </div>

      {/* Navigation Area: Flexible, tightly spaced, and non-scroll compression layout */}
      <div className="flex-1 min-h-0 px-2 pt-1 pb-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 space-y-2">
        {sidebarSections.map((section, idx) => (
          <div key={idx} className="space-y-0.5">
            {section.title && (
              <div className="text-[7.5px] font-black text-slate-400 tracking-wider px-2 py-0.5 uppercase select-none">
                {section.title}
              </div>
            )}

            <nav className="flex flex-col gap-[1px]">
              {section.items.map((item, itemIdx) => {
                const IconComponent = iconMap[item.icon] || LayoutDashboard;
                const isActive = item.label === "Dashboard"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={itemIdx}
                    href={item.href}
                    className={`flex items-center gap-2 px-2 py-1 rounded-md text-[10px] font-medium transition-all group relative ${isActive
                      ? "bg-indigo-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 hover:bg-slate-50 hover:text-indigo-950"
                      }`}
                  >
                    <IconComponent className={`w-3 h-3 flex-shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-indigo-600"}`} />
                    <span className="truncate">{item.label}</span>

                    {item.isNew && (
                      <span className="ml-auto text-[6px] bg-emerald-100 text-emerald-700 font-extrabold px-1 py-0.2 rounded uppercase tracking-wide scale-90 origin-right">
                        New
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Profile Active Plan Footer Block */}
      <div className="p-2 border-t border-slate-100 bg-white flex-shrink-0">
        <div className="bg-indigo-50/40 border border-indigo-100/30 rounded-xl p-2 flex flex-col gap-1 relative overflow-hidden">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-white shadow-sm flex-shrink-0">
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </div>
            <div className="leading-none">
              <p className="text-[7px] text-slate-400 font-bold tracking-wider uppercase">Active Plan</p>
              <h3 className="text-[11px] font-bold text-slate-800 mt-0.5">Professional</h3>
            </div>
          </div>
          <div className="text-[8px] text-slate-400 font-medium pl-0.5">
            Valid till: <span className="font-bold text-slate-600">30 Nov, 2025</span>
          </div>
          <Link
            href="/institution-admin/general-settings"
            className="flex items-center justify-between text-[9px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors pt-0.5 pl-0.5"
          >
            <span>Plan Details</span>
            <ChevronRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

interface TopbarProps {
  onMenuToggle?: () => void;
}

function Topbar({ onMenuToggle }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between gap-4">
      {/* Title & Greeting */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Institute Admin Dashboard
          </h1>
          <span className="text-lg sm:text-xl animate-bounce">👋</span>
        </div>
        <p className="text-xs font-semibold text-slate-400 mt-0.5 hidden sm:block">
          Welcome back, Rohit Sharma! Here's what's happening in your institute.
        </p>
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

      </div>

      {/* Utilities Section */}
      <div className="flex items-center gap-2 sm:gap-3.5 ml-auto flex-shrink-0">
        {/* Institution Selector */}
        <div className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
          <Building2 className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-700">
            Marzelet Institute of Technology
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>

        {/* Universal Search Bar */}
        <div className="relative hidden md:block w-36 lg:w-48 xl:w-56 flex-shrink">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
          />
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-2.5">
          {/* WhatsApp */}
          <button
            className="w-9 h-9 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-all relative"
            aria-label="WhatsApp"
          >
            {/* WhatsApp Logo SVG */}
            <svg
              className="w-4.5 h-4.5 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.46h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </button>

          {/* Notifications Bell */}
          <button
            className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all relative text-slate-600"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-full ring-2 ring-white scale-90">
              12
            </span>
          </button>

          {/* Messages */}
          <button
            className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all relative text-slate-600"
            aria-label="Messages"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-full ring-2 ring-white scale-90">
              25
            </span>
          </button>

          {/* Calendar */}
          <button
            className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-slate-600"
            aria-label="Calendar"
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-6 w-[1px] bg-slate-200"></div>

        {/* User Profile Info */}
        <div className="flex items-center gap-3 pl-1">
          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center text-slate-500 hover:border-slate-300 transition-colors cursor-pointer">
            {/* Standard high-quality placeholder profile image */}
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
              alt="Rohit Sharma"
              className="w-full h-full object-cover"
              onError={(e) => {
                // fallback to lucide user icon if load fails
                (e.target as HTMLElement).style.display = "none";
              }}
            />
          </div>
          <div className="hidden sm:block leading-tight">
            <h4 className="text-xs font-bold text-slate-800">Rohit Sharma</h4>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
              Institute Admin
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} />

      {/* Mobile Backdrop overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 p-4 overflow-y-auto no-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}

