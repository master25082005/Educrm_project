"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import { sidebarConfig } from "@/config/sidebarConfig";
import { ROLES } from "@/config/roles";
import { cn } from "@/lib/utils/cn";
import { LOGO_BASE64 } from "@/config/logo";

interface SidebarProps {
  onLinkClick?: () => void;
}

export default function Sidebar({ onLinkClick }: SidebarProps) {
  const pathname = usePathname();

  // Dynamically match user role based on current pathname
  const rolesList = React.useMemo(() => Object.values(ROLES) as string[], []);
  const matchedRole = React.useMemo(
    () => rolesList.find((role) => pathname.startsWith(`/${role.replace(/_/g, "-")}`)),
    [rolesList, pathname]
  );
  const currentRole = matchedRole || (pathname.startsWith("/student") ? ROLES.ACADEMY_STUDENT : ROLES.ACCOUNTANT);

  // Group menu items by section (memoized)
  const sections = React.useMemo(() => {
    const menuItems = sidebarConfig[currentRole] || [];
    const sec: { [key: string]: typeof menuItems } = {};
    menuItems.forEach((item) => {
      const section = item.section || "OTHER";
      if (!sec[section]) {
        sec[section] = [];
      }
      sec[section].push(item);
    });
    return sec;
  }, [currentRole]);

  // Icon helper function
  const renderIcon = (iconName: string, className: string = "w-5 h-5") => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className={className} /> : <Icons.HelpCircle className={className} />;
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-100/80 shadow-sm overflow-y-auto">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-3.5 border-b border-slate-100/60">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-md border border-slate-100/80 overflow-hidden flex-shrink-0">
          <img src={LOGO_BASE64} alt="EduCRM AI Logo" className="w-8 h-8 object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#1E1B4B] font-inter flex items-center gap-1.5">
            EduCRM <span className="text-violet-600 font-bold text-xs px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-100 font-inter">AI</span>
          </h1>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-inter">Smart Education CRM</p>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 py-3 space-y-4">
        {Object.entries(sections).map(([sectionName, items]) => (
          <div key={sectionName} className="space-y-1">
            <h3 className="px-3 text-[10px] font-black tracking-wider text-slate-400 uppercase">
              {sectionName}
            </h3>
            <div className="space-y-0.5">
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onLinkClick}
                    className={cn(
                      "flex items-center gap-3 px-3 py-1.5 text-xs font-bold rounded-xl transition-all duration-200 group relative",
                      isActive
                        ? "bg-[#4F46E5] text-white shadow-md shadow-indigo-600/10"
                        : "text-[#1E1B4B] hover:text-indigo-600 hover:bg-slate-50"
                    )}
                  >
                    <span className={cn(
                      "transition-transform duration-200 group-hover:scale-110",
                      isActive ? "text-white" : "text-indigo-500/80 group-hover:text-indigo-600"
                    )}>
                      {renderIcon(item.icon, "w-4 h-4")}
                    </span>
                    <span className="truncate">{item.label}</span>
                    {isActive && (
                      <span className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-md bg-white" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Financial Year & Footer */}
      <div className="p-3 border-t border-slate-100/60 space-y-2.5">
        {/* Financial Year Card */}
        <div className="bg-indigo-50/30 border border-slate-100 rounded-xl p-2 flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/10 text-[#4F46E5]">
            <Icons.Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Financial Year</p>
            <p className="text-xs font-black text-[#1E1B4B]">Apr 2025 - Mar 2026</p>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between px-2 text-[10px] text-slate-400 font-bold">
          <p>© 2025 EduCRM AI</p>
          <span className="cursor-pointer hover:text-indigo-600 transition-colors flex items-center gap-0.5">
            <Icons.HelpCircle className="w-3 h-3" /> Help & Support
          </span>
        </div>
      </div>
    </div>
  );
}
