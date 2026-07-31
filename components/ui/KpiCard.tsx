"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";
import { LucideIcon } from "lucide-react";

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  bgColor?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  onClick?: () => void;
  className?: string;
}

export default function KpiCard({
  title,
  value,
  icon: Icon,
  color = "text-[#613AF5]",
  bgColor = "bg-[#F5F2FF]",
  onClick,
  className,
}: KpiCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-2xl p-4 border border-[#E2E8F0] flex items-center shadow-xs transition-all duration-300 hover:border-[#613AF5] hover:shadow-md w-full h-[88px] select-none text-left min-w-0 overflow-hidden",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div className="flex items-center gap-3.5 mx-auto min-w-0">
        {/* Left: Icon container */}
        <div
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300",
            bgColor
          )}
        >
          <Icon className={cn("w-5 h-5", color)} />
        </div>

        {/* Right: Value and Label Text Stack */}
        <div className="flex flex-col min-w-0">
          <span className="text-[16px] font-bold text-[#0F172A] leading-tight">
            {value}
          </span>
          <span className="text-[13px] font-medium text-[#64748B] leading-tight block mt-0.5 whitespace-normal break-words">
            {title}
          </span>
        </div>
      </div>
    </div>
  );
}
