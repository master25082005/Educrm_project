"use client";

import React from "react";
import { LucideIcon, ArrowUpRight, ArrowDownRight, Download, Pencil, Trash2, X, ChevronLeft, ChevronRight, Search } from "lucide-react";

// CN Helper
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// 1. Finance Page Header
export interface FinancePageHeaderProps {
  title: string;
}

export function FinancePageHeader({ title }: FinancePageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] font-sans">{title}</h1>
      </div>
    </div>
  );
}

// 2. Finance Summary Card (KPI Stats)
export interface FinanceSummaryCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string; // bg, text, and border classes
  hoverBorderClass: string;
  change?: string;
  isUp?: boolean;
  onClick?: () => void;
}

export function FinanceSummaryCard({
  label,
  value,
  icon: IconComponent,
  color,
  hoverBorderClass,
  change,
  isUp = true,
  onClick,
}: FinanceSummaryCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-2xl border border-slate-100 p-3.5 sm:p-4 shadow-sm transition-all duration-200 flex items-center gap-2.5 sm:gap-3 group min-h-[84px] sm:min-h-[96px] h-auto",
        onClick ? "cursor-pointer hover:-translate-y-0.5" : "",
        hoverBorderClass
      )}
    >
      <div className={cn("p-2 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-110", color)}>
        <IconComponent className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center text-left">
        <span className="text-[12px] sm:text-[13px] font-bold text-slate-500 block leading-tight truncate">
          {label}
        </span>
        <h3 className="text-[12px] sm:text-[13px] font-bold text-slate-800 tracking-tight leading-none mt-1 truncate">
          {value}
        </h3>
        {change && (
          <div className="flex items-center gap-1 mt-1">
            <span className={cn(
              "flex items-center gap-0.5 text-[10px] sm:text-[11px] font-medium leading-none truncate",
              isUp ? "text-emerald-600" : "text-rose-600"
            )}>
              {isUp ? (
                <ArrowUpRight className="w-3 h-3 text-emerald-600 flex-shrink-0" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-rose-600 flex-shrink-0" />
              )}
              <span className="truncate">{change}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// 3. Finance Content Card (Wrapper for Table view)
export interface FinanceContentCardProps {
  children: React.ReactNode;
  isSidePanelOpen?: boolean;
  className?: string;
}

export function FinanceContentCard({ children, isSidePanelOpen = false, className }: FinanceContentCardProps) {
  return (
    <div className={cn(
      "bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden transition-all duration-300 flex flex-col min-w-0 max-w-full",
      isSidePanelOpen ? "w-full lg:w-2/3" : "w-full",
      className
    )}>
      {children}
    </div>
  );
}

// 4. Finance Tabs Selection Ribbon
export interface FinanceTabsProps {
  tabs: string[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  className?: string;
}

export function FinanceTabs({ tabs, activeTab, setActiveTab, className }: FinanceTabsProps) {
  return (
    <div className={cn("flex items-center gap-1 overflow-x-auto max-w-full pt-1 pb-0.5", className)}>
      {tabs.map((tab) => {
        const isSelected = activeTab === tab;
        return (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            type="button"
            className={`pb-2 px-3 text-[12px] font-semibold border-b-2 whitespace-nowrap transition-colors flex-shrink-0 cursor-pointer ${
              isSelected ? "border-indigo-650 text-indigo-650 font-bold" : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}

// 5. Finance Search Bar & Input
export interface FinanceSearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export function FinanceSearchBar({ value, onChange, placeholder = "Search...", className }: FinanceSearchBarProps) {
  return (
    <div className={cn("relative w-full sm:w-60 min-w-0", className)}>
      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-800"
      />
    </div>
  );
}

// 6. Finance Status Badge
export interface FinanceStatusBadgeProps {
  status: string;
  className?: string;
}

export function FinanceStatusBadge({ status, className }: FinanceStatusBadgeProps) {
  const getStatusClass = (statusVal: string) => {
    const s = statusVal.trim();
    if (["Received", "Approved", "Paid", "Active", "Balanced", "Completed", "Savings", "Tuition Fee", "Tuition Fees"].includes(s)) {
      return "bg-green-50 text-green-700 border-green-200";
    }
    if (["Pending", "Partial", "Current", "Admission Fee", "Hostel Fee", "Transport Fee", "Course Fee"].includes(s)) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (["Overdue", "Failed", "Rejected", "Overdrawn", "Unbalanced", "Debit"].includes(s)) {
      return "bg-rose-50 text-rose-700 border-rose-200";
    }
    return "bg-slate-100 text-slate-600 border-slate-200";
  };

  return (
    <span className={cn(`px-2 py-0.5 rounded text-[11px] sm:text-[12px] font-semibold border whitespace-nowrap inline-flex items-center`, getStatusClass(status), className)}>
      {status}
    </span>
  );
}

// 7. Finance Action Button
export interface FinanceActionButtonProps {
  label: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  icon?: LucideIcon;
  variant?: "primary" | "success" | "secondary";
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}

export function FinanceActionButton({
  label,
  onClick,
  icon: Icon,
  variant = "primary",
  type = "button",
  className,
  disabled = false,
}: FinanceActionButtonProps) {
  let variantClass = "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/10";
  if (variant === "success") {
    variantClass = "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/10";
  } else if (variant === "secondary") {
    variantClass = "border border-slate-200 hover:bg-slate-50 text-slate-650";
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[36px]",
        variantClass,
        className
      )}
    >
      {Icon && <Icon className="w-3.5 h-3.5 flex-shrink-0" />}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

// 8. Finance Pagination
export interface FinancePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsLabel?: string;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export function FinancePagination({
  currentPage,
  totalPages,
  totalItems,
  itemsLabel = "items",
  itemsPerPage,
  onPageChange,
}: FinancePaginationProps) {
  if (totalPages <= 1) {
    return (
      <div className="p-3 sm:p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2 text-center sm:text-left">
        <div className="text-[11px] sm:text-[12px] font-medium text-slate-500 w-full sm:w-auto">
          Showing <span className="font-semibold text-slate-800">
            {totalItems === 0 ? 0 : 1} to {totalItems}
          </span> of {totalItems} {itemsLabel}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
      <div className="text-[11px] sm:text-[12px] font-medium text-slate-500">
        Showing <span className="font-semibold text-slate-800">
          {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalItems)}
        </span> of {totalItems} {itemsLabel}
      </div>
      <div className="flex items-center flex-wrap justify-center gap-1 sm:gap-1.5">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          type="button"
          aria-label="Previous Page"
          className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            type="button"
            className={cn(
              "px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-[12px] font-semibold cursor-pointer min-w-[32px]",
              currentPage === page ? "bg-indigo-600 text-white" : "border border-slate-200 hover:bg-slate-50 text-slate-650"
            )}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          type="button"
          aria-label="Next Page"
          className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// 9. Form Control Inputs / Labels Standard
export interface FinanceFormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
}

export function FinanceFormField({ label, required = false, className, ...props }: FinanceFormFieldProps) {
  return (
    <div className="space-y-1 text-left">
      <label className="block text-slate-600 font-semibold mb-1 text-[12px]">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        {...props}
        className={cn(
          "w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 text-[12px]",
          className
        )}
      />
    </div>
  );
}
