"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface DataTableProps {
  children: React.ReactNode;
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  hasData?: boolean;
  className?: string;
}

export default function DataTable({
  children,
  isLoading = false,
  emptyState,
  hasData = true,
  className,
}: DataTableProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden flex flex-col relative transition-all duration-300 hover:border-[#613AF5] w-full",
        className
      )}
    >
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-40 transition-opacity duration-200">
          <div className="w-7 h-7 border-3 border-[#613AF5]/20 border-t-[#613AF5] rounded-full animate-spin" />
        </div>
      )}

      {/* Table Container with scroll support */}
      <div className="overflow-x-auto w-full scroll-smooth no-scrollbar relative min-h-[140px] flex-grow">
        {hasData ? (
          <table className="w-full min-w-max border-collapse text-left">
            {children}
          </table>
        ) : (
          <div className="flex items-center justify-center w-full py-12">
            {emptyState || (
              <span className="text-[12px] font-semibold text-slate-400">
                No records found.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
