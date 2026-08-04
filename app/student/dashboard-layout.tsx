'use client';

import './globals.css';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import {
  GraduationCap,
  LayoutDashboard,
  User,
  BookOpen,
  Calendar,
  Clock,
  ClipboardList,
  FileSpreadsheet,
  BarChart2,
  Award,
  Briefcase,
  FileText,
  FolderOpen,
  LifeBuoy,
  MessageSquare,
  Bell,
  Menu,
  X,
  Search,
  ChevronRight,
  ChevronDown,
  Headphones,
  MessageCircle,
  CalendarDays,
  Home,
  UserCheck,
  CreditCard,
  Megaphone,
  Mail,
  File,
  Download,
  HelpCircle,
  Gift,
  PieChart,
  Paperclip,
  LogOut
} from 'lucide-react';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
}

interface SidebarGroup {
  groupName: string;
  items: SidebarItem[];
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [studentInfo, setStudentInfo] = useState<{ name: string; email: string; avatar: string }>({
    name: "Anjali Verma",
    email: "student@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
  });

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const verifyStudentAccess = async () => {
      // 1. Check local session
      if (typeof window !== "undefined") {
        const crmUserStr = localStorage.getItem("crm_user");
        const studentIdStr = localStorage.getItem("student_id");
        if (crmUserStr) {
          try {
            const user = JSON.parse(crmUserStr);
            if (user.role && user.role !== "Student") {
              if (user.role === "Admission Manager") {
                router.replace("/admission-manager/dashboard");
                return;
              } else if (user.role === "Telecaller") {
                router.replace("/telecaller/dashboard");
                return;
              } else if (user.role === "Accountant") {
                router.replace("/accountant/dashboard");
                return;
              }
            } else if (user.name) {
              if (isMounted) {
                setStudentInfo({
                  name: user.name,
                  email: user.email || "student@educrm.ai",
                  avatar: user.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                });
                setIsCheckingAuth(false);
              }
              return;
            }
          } catch (e) {}
        } else if (studentIdStr) {
          if (isMounted) setIsCheckingAuth(false);
          return;
        }

        const telecallerSession = localStorage.getItem("telecaller_session");
        if (telecallerSession) {
          router.replace("/telecaller/dashboard");
          return;
        }
      }

      // 2. Check Supabase Auth session with a 1.2s timeout to prevent UI hanging
      try {
        const getSessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise<{ data: { session: null } }>((resolve) =>
          setTimeout(() => resolve({ data: { session: null } }), 1200)
        );
        const { data: { session } } = await Promise.race([getSessionPromise, timeoutPromise]);

        if (session?.user) {
          const email = session.user.email?.toLowerCase().trim() || "";
          const role = session.user.user_metadata?.role;

          if (role && role !== "Student") {
            if (role === "Admission Manager") {
              router.replace("/admission-manager/dashboard");
              return;
            } else if (role === "Telecaller") {
              router.replace("/telecaller/dashboard");
              return;
            } else if (role === "Accountant") {
              router.replace("/accountant/dashboard");
              return;
            }
          }

          const { data: studentDb } = await supabase
            .from("students")
            .select("name, email, avatar_url")
            .eq("email", email)
            .maybeSingle();

          if (studentDb && isMounted) {
            setStudentInfo({
              name: studentDb.name,
              email: studentDb.email || email,
              avatar: studentDb.avatar_url && !studentDb.avatar_url.startsWith("PWD:")
                ? studentDb.avatar_url
                : "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
            });
            setIsCheckingAuth(false);
            return;
          }
        }
      } catch (e) {}

      // Fallback: If in dev mode or session verify fails, unblock loading
      if (isMounted) {
        setIsCheckingAuth(false);
      }
    };

    verifyStudentAccess();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {}
    if (typeof window !== "undefined") {
      localStorage.removeItem("crm_user");
      localStorage.removeItem("student_id");
      localStorage.removeItem("telecaller_session");
      localStorage.removeItem("educrm_auth_user");
    }
    window.location.href = "/login";
  };

  const navigationGroups: SidebarGroup[] = [
    {
      groupName: 'ACADEMIC',
      items: [
        { name: 'My Courses', href: '/student/my-courses', icon: BookOpen },
        { name: 'Batch & Schedule', href: '/student/batch-schedule', icon: Calendar },
        { name: 'Assignments', href: '/student/assignments', icon: ClipboardList },
        { name: 'Attendance', href: '/student/attendance', icon: Clock },
      ],
    },
    {
      groupName: 'FINANCE',
      items: [
        { name: 'Fee Invoices', href: '/student/fee-invoices', icon: FileText },
        { name: 'Scholarships', href: '/student/scholarships', icon: Award },
      ],
    },
    {
      groupName: 'COMMUNICATION',
      items: [
        { name: 'Announcements', href: '/student/announcements', icon: Megaphone },
        { name: 'Messages', href: '/student/messages', icon: MessageSquare },
        { name: 'Feedback', href: '/student/feedback', icon: MessageSquare },
      ],
    },
    {
      groupName: 'RESOURCES',
      items: [
        { name: 'Study Materials', href: '/student/study-materials', icon: BookOpen },
        { name: 'Documents', href: '/student/documents', icon: File },
        { name: 'Certificates', href: '/student/certificates', icon: Award },
      ],
    },
    {
      groupName: 'CAREER',
      items: [
        { name: 'Placement', href: '/student/placement', icon: Briefcase },
        { name: 'Internship', href: '/student/internship', icon: GraduationCap },
      ],
    },
    {
      groupName: 'SUPPORT',
      items: [
        { name: 'Support Tickets', href: '/student/support-tickets', icon: MessageCircle },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === '/student/dashboard') {
      return pathname === '/student/dashboard' || pathname === '/student' || pathname === '/';
    }
    return pathname.startsWith(href);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#f8fafc] text-slate-800 flex font-sans overflow-hidden">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center text-indigo-600 rounded-lg bg-indigo-50">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5">
                <path d="M12 3L1 9L12 15L21 10.09V17H23V9L12 3Z" fill="currentColor" />
                <path d="M5 13.18V17.18C5 17.18 8.13401 21 12 21C15.866 21 19 17.18 19 17.18V13.18L12 17L5 13.18Z" fill="currentColor" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 font-sora leading-tight tracking-tight">EduCRM AI</h1>
              <span className="text-[10px] text-indigo-600 font-semibold tracking-wide block">Smart Education CRM</span>
            </div>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-4 select-none sidebar-nav-container [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {/* Dashboard Item (top-level, outside groups) */}
          <div className="mb-3">
            <Link
              href="/student/dashboard"
              onClick={() => setIsSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200 sidebar-nav-link ${isActive('/student/dashboard')
                ? 'bg-indigo-50/90 text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <Home className={`h-4 w-4 ${isActive('/student/dashboard') ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span>Dashboard</span>
            </Link>
          </div>

          {/* Navigation Groups */}
          <div className="space-y-3">
            {navigationGroups.map((group, idx) => (
              <div key={idx} className="flex flex-col space-y-1">
                <h3 className="m-0 px-3 font-bold tracking-wider text-slate-400 uppercase text-[10px]">
                  {group.groupName}
                </h3>
                <ul className="m-0 p-0 list-none space-y-0.5">
                  {group.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <li key={itemIdx} className="m-0 p-0">
                        <Link
                          href={item.href}
                          onClick={() => setIsSidebarOpen(false)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${active
                            ? 'bg-indigo-50/90 text-indigo-700 font-semibold shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                            <span className="leading-tight">{item.name}</span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Refer & Earn Card */}
          <div className="mt-4 rounded-xl bg-indigo-50/60 border border-indigo-100 p-3.5 text-center flex flex-col items-center relative overflow-hidden group hover:bg-indigo-50/90 transition-colors">
            <div className="flex items-center gap-1.5 justify-center mb-1 text-indigo-600">
              <Gift className="h-4 w-4" />
              <h4 className="font-bold text-xs text-indigo-700">Refer & Earn</h4>
            </div>
            <p className="text-xs text-slate-500 font-medium leading-snug mb-2 relative z-10">
              Invite your friends and earn exciting rewards!
            </p>
            <Link
              href="/student/dashboard"
              className="flex items-center justify-center gap-1 text-indigo-700 text-xs font-bold hover:text-indigo-800 transition-colors relative z-10"
            >
              <span>Refer Now</span>
              <span className="text-xs leading-none group-hover:translate-x-1 transition-transform">&rarr;</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Panel Column */}
      <div className="flex flex-1 flex-col md:pl-64 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between bg-white px-5 border-b border-slate-200 shadow-xs flex-shrink-0">
          {/* Left: Mobile trigger & Hamburger for Desktop */}
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-50 transition-colors md:hidden mr-2"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button className="hidden md:flex rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 transition-colors mr-2 font-semibold">
              <Menu className="h-4 w-4" />
            </button>
          </div>

          {/* Center: Search Bar */}
          <div className="hidden sm:flex flex-1 w-full mx-4 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses, assignments, notices..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 py-1.5 pl-9 pr-12 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded bg-indigo-50 px-1.5 py-0.5 text-[9px] font-bold text-indigo-600">
                ⌘K
              </span>
            </div>
          </div>

          {/* Right: Quick actions & User details */}
          <div className="flex items-center gap-2 md:gap-3 ml-auto">
            {/* Search trigger for mobile */}
            <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-50 sm:hidden transition-colors font-semibold">
              <Search className="h-4 w-4" />
            </button>

            {/* Quick Actions */}
            <div className="flex items-center gap-1">
              {/* WhatsApp Icon */}
              <button className="relative rounded-full p-1.5 text-[#25D366] hover:bg-[#25D366]/10 transition-colors font-semibold cursor-pointer">
                <MessageCircle className="h-4 w-4" />
              </button>

              {/* Notification Icon */}
              <button className="relative rounded-full p-1.5 text-slate-600 hover:bg-slate-50 transition-colors font-semibold cursor-pointer">
                <Bell className="h-4 w-4" />
                <span className="absolute top-0.5 right-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-xs">
                  12
                </span>
              </button>

              {/* Email Icon */}
              <button className="relative rounded-full p-1.5 text-slate-600 hover:bg-slate-50 transition-colors font-semibold cursor-pointer">
                <Mail className="h-4 w-4" />
                <span className="absolute top-0.5 right-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-xs">
                  5
                </span>
              </button>

              {/* Calendar Icon */}
              <button className="relative rounded-full p-1 text-slate-600 hover:bg-slate-50 transition-colors hidden sm:block font-semibold">
                <CalendarDays className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Divider */}
            <div className="h-4 w-px bg-slate-200 hidden sm:block mx-0.5" />

            {/* User Profile Dropdown Button & Logout */}
            <div className="flex items-center gap-2">
              <Link href="/student/dashboard" className="flex items-center gap-1.5 rounded-lg hover:bg-slate-50 py-0.5 px-1 text-left transition-all duration-200 cursor-pointer font-semibold">
                <div className="relative h-6 w-6 overflow-hidden rounded-full shadow-sm">
                  <img
                    src={studentInfo.avatar}
                    alt={studentInfo.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="hidden sm:flex flex-col leading-tight justify-center min-w-[60px]">
                  <span className="block text-[10px] font-black text-slate-800 truncate max-w-[100px]">{studentInfo.name}</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    <span className="text-[7.5px] text-emerald-600 font-bold">Student</span>
                  </div>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                title="Log Out"
                className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-[9px] flex items-center gap-1 transition-colors cursor-pointer border border-rose-200/60 ml-1"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col bg-[#f8fafc] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {children}
        </main>
      </div>
    </div>
  );
}
