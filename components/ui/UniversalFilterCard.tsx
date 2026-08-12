"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, Filter, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface FilterTabItem {
  id: string;
  label: string;
}

export interface FilterDropdownOption {
  id: string;
  label: string;
  sublabel?: string;
}

export interface FilterDropdownProps {
  label: string;
  value: string;
  options: FilterDropdownOption[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  className?: string;
  align?: "left" | "right";
  ariaLabel?: string;
}

export function FilterDropdown({
  label,
  value,
  options,
  onChange,
  icon = <Filter className="w-3.5 h-3.5 text-[#64748B]" />,
  className,
  align = "left",
  ariaLabel,
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const selectedOption = options.find((opt) => opt.id === value);
  const displayLabel = selectedOption ? selectedOption.label : label;

  return (
    <>
      {/* ── Mobile/Tablet Backdrop (Layer 2) ─────────────────────────────── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 xl:hidden animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Dropdown Container & Menu (Layer 3) ─────────────────────────── */}
      <div
        className={cn(
          "relative w-full min-[420px]:w-auto flex-shrink-0",
          isOpen ? "z-50" : "z-auto"
        )}
        ref={dropdownRef}
      >
        <Button
          variant="outline"
          size="md"
          onClick={() => setIsOpen(!isOpen)}
          leftIcon={icon}
          rightIcon={
            <ChevronDown
              className={cn(
                "w-3 h-3 text-[#64748B] transition-transform duration-200",
                isOpen && "rotate-180"
              )}
            />
          }
          className={cn(
            "w-full min-[420px]:w-auto h-10 px-3 sm:px-4 rounded-xl text-[11px] font-bold whitespace-nowrap justify-between min-[420px]:justify-start shadow-xs bg-white",
            isOpen && "relative z-50 border-[#613AF5] ring-2 ring-[#613AF5]/15 text-[#1E1B4B]",
            className
          )}
          aria-label={ariaLabel || label}
          aria-expanded={isOpen}
        >
          <span className="truncate max-w-[130px] sm:max-w-[170px]">{displayLabel}</span>
        </Button>

        {isOpen && (
          <div
            className={cn(
              "absolute top-full mt-1.5 max-h-60 overflow-y-auto bg-white rounded-xl shadow-2xl border border-[#e2e8f0] py-1.5 z-50 animate-in fade-in zoom-in-95",
              "w-[calc(100vw-2.5rem)] max-w-xs sm:w-72",
              align === "right" ? "right-0 left-auto" : "left-0",
              "max-sm:left-0 max-sm:right-auto"
            )}
          >
            {options.map((opt) => {
              const isSelected = opt.id === value;
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    onChange(opt.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full px-3.5 py-2 text-left text-[11px] font-bold transition-colors flex items-center justify-between cursor-pointer",
                    isSelected
                      ? "text-[#613AF5] bg-[#F5F2FF]"
                      : "text-[#1E1B4B] hover:bg-[#F8FAFC]"
                  )}
                >
                  <div className="truncate">
                    <span>{opt.label}</span>
                    {opt.sublabel && (
                      <span className="text-[10px] text-[#64748B] ml-1 font-normal">
                        ({opt.sublabel})
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export interface UniversalFilterCardProps {
  // Tabs
  tabs?: (FilterTabItem | string)[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;

  // Search
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchAriaLabel?: string;

  // Extra filter controls (dropdowns, etc.)
  filters?: React.ReactNode;

  // Result count badge
  count?: number | string;
  countLabel?: string;

  // Optional custom slots / children
  children?: React.ReactNode;
  className?: string;
}

export default function UniversalFilterCard({
  tabs = [],
  activeTab,
  onTabChange,
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  searchAriaLabel = "Search",
  filters,
  count,
  countLabel,
  children,
  className,
}: UniversalFilterCardProps) {
  // Format tabs into uniform objects
  const normalizedTabs: FilterTabItem[] = tabs.map((t) =>
    typeof t === "string" ? { id: t, label: t } : t
  );

  const hasTabs = normalizedTabs.length > 0;
  const hasSearch = onSearchChange !== undefined;
  const hasCount = count !== undefined;

  return (
    <div
      className={cn(
        "mb-6 bg-white rounded-2xl border border-[#e2e8f0] shadow-sm select-none transition-all duration-300 hover:border-[#613AF5] relative w-full max-w-full box-border",
        className
      )}
    >
      <div className="flex flex-col xl:flex-row xl:items-center">
        {/* ── Group 1: Category / Status Tabs ───────────────────────────── */}
        {hasTabs && (
          <div className="overflow-x-auto no-scrollbar w-full xl:w-auto xl:flex-shrink-0 min-w-0 border-b border-[#e2e8f0] xl:border-b-0">
            <div className="flex items-center gap-5 sm:gap-7 xl:gap-6 2xl:gap-8 flex-nowrap min-w-max px-4 sm:px-6 pt-3 pb-0 xl:py-0">
              {normalizedTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange?.(tab.id)}
                    className={cn(
                      "pb-3 text-[11.5px] font-extrabold transition-all relative border-b-2 -mb-[1px] cursor-pointer whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#613AF5]/20 rounded-sm xl:py-4.5 xl:pb-4 xl:border-b-2",
                      isActive
                        ? "text-[#613AF5] border-[#613AF5]"
                        : "text-[#64748B] border-transparent hover:text-[#1E1B4B] hover:border-slate-300"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Group 2: Vertical Divider (Desktop only) ────────────────── */}
        {hasTabs && (
          <div className="hidden xl:block h-8 border-l border-[#e2e8f0] flex-shrink-0 self-center mx-2" />
        )}

        {/* ── Group 3: Filter Controls (Search, Filters, Count) ────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap xl:flex-nowrap gap-2.5 sm:gap-3 p-3.5 sm:p-4 xl:py-3 xl:px-6 flex-1 min-w-0 w-full">
          {/* Search Input (flexible width on desktop/tablet, full width on mobile) */}
          {hasSearch && (
            <div className="relative w-full sm:flex-1 sm:min-w-[180px]">
              <Input
                type="text"
                value={searchValue || ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                leftIcon={<Search className="w-4 h-4 text-[#94A3B8]" />}
                className="h-10 text-[11px] font-semibold w-full"
                aria-label={searchAriaLabel}
              />
            </div>
          )}

          {/* Filters & Count wrapper */}
          {(filters || hasCount || children) && (
            <div className="flex flex-wrap min-[420px]:flex-nowrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto flex-shrink-0">
              {filters}
              {children}

              {/* Dynamic Count Badge */}
              {hasCount && (
                <div className="h-10 px-3.5 rounded-xl bg-[#F5F2FF] border border-[#613AF5]/15 text-[#613AF5] text-[10.5px] font-extrabold flex items-center justify-center whitespace-nowrap flex-shrink-0 ml-auto sm:ml-0 min-w-max">
                  {count}{" "}
                  {countLabel
                    ? typeof count === "number" && count === 1
                      ? countLabel.replace(/s$/, "")
                      : countLabel
                    : ""}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
