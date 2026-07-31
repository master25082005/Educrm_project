"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface ListCardColumn {
  label: string;
  content: React.ReactNode;
  widthClass?: string; // e.g. "w-[180px]", "w-24", etc.
}

export interface ListCardProps {
  icon?: React.ReactNode;
  title: React.ReactNode; // e.g. text heading or element
  subtitle?: React.ReactNode; // e.g. short description/detail
  leftBadge?: React.ReactNode; // e.g. category badge
  columns?: ListCardColumn[];
  actions?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  leftBorderColor?: string; // Default brand purple
}

export default function ListCard({
  icon,
  title,
  subtitle,
  leftBadge,
  columns = [],
  actions,
  onClick,
  className,
  leftBorderColor = "bg-[#613AF5]",
}: ListCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative bg-white border border-[#E2E8F0] hover:border-[#613AF5]/40 hover:bg-[#FAF9FF] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between shadow-xs hover:shadow-sm transition-all duration-200 gap-3 lg:gap-0 cursor-pointer select-none text-left",
        className
      )}
    >
      {/* Absolute Left Accent Line */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl", leftBorderColor)} />

      {/* Left Section: Icon and Titles */}
      <div className="flex items-start lg:items-center w-full lg:w-[320px] xl:w-[380px] lg:flex-shrink-0 pr-3 relative text-left">
        {icon && <div className="flex-shrink-0 mt-0.5 lg:mt-0">{icon}</div>}
        
        <div className={cn("min-w-0 space-y-0.5 lg:space-y-1 flex-1", icon ? "ml-3" : "ml-0")}>
          <div className="flex items-center gap-2 flex-wrap">
            {typeof title === "string" ? (
              <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight truncate leading-tight">
                {title}
              </h3>
            ) : (
              title
            )}
            {leftBadge}
          </div>

          {subtitle && (
            <div className="text-[10px] font-semibold text-[#64748B] line-clamp-1">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {/* Center Section: Columns (functionally a table) */}
      <div className="flex-1 flex flex-wrap lg:flex-nowrap items-center justify-between text-left pl-0 lg:pl-4 gap-4">
        {columns.map((col, idx) => (
          <div key={idx} className={cn("flex flex-col text-left", col.widthClass || "flex-1 min-w-[80px]")}>
            <span className="text-[9.5px] font-bold text-[#64748B] uppercase tracking-wider block mb-1">
              {col.label}
            </span>
            <div className="text-[10.5px] font-bold text-[#1E1B4B]">
              {col.content}
            </div>
          </div>
        ))}

        {/* Actions Menu */}
        {actions && (
          <div className="flex items-center pr-2 flex-shrink-0 self-end lg:self-center" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
