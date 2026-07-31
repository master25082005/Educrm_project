"use client";

import React from "react";
import { Search } from "lucide-react";
import { Input } from "./input";
import { cn } from "@/lib/utils/cn";

export interface TabFilter {
  key: string;
  name: string;
}

export interface SearchToolbarProps {
  searchVal: string;
  onSearchChange: (val: string) => void;
  placeholder?: string;
  tabs?: TabFilter[];
  activeTab?: string;
  onTabChange?: (key: string) => void;
  actions?: React.ReactNode;
  className?: string;
}

export default function SearchToolbar({
  searchVal,
  onSearchChange,
  placeholder = "Search...",
  tabs,
  activeTab,
  onTabChange,
  actions,
  className,
}: SearchToolbarProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col gap-3 p-4 transition-all duration-300 hover:border-[#613AF5]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Input
            type="text"
            value={searchVal}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            leftIcon={<Search className="w-4 h-4 text-[#94A3B8]" />}
          />
        </div>

        {/* Actions slot */}
        {actions && (
          <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
        )}
      </div>

      {/* Tabs list (optional) */}
      {tabs && tabs.length > 0 && onTabChange && (
        <div className="border-t border-[#e2e8f0] pt-3 overflow-x-auto no-scrollbar flex-shrink-0">
          <div className="flex items-center gap-6 flex-nowrap w-max">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={cn(
                  "py-1.5 text-[11px] font-extrabold relative transition-colors cursor-pointer outline-none focus:text-[#613AF5]",
                  activeTab === tab.key
                    ? "text-[#613AF5]"
                    : "text-[#64748B] hover:text-[#1E1B4B]"
                )}
              >
                {tab.name}
                {activeTab === tab.key && (
                  <div className="absolute bottom-[-13.5px] left-0 w-full h-[3px] bg-[#613AF5] rounded-t-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
