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
  subtitle,
  icon: Icon,
  color = "text-[#613AF5]",
  bgColor = "bg-[#F5F2FF]",
  trend,
  onClick,
  className,
}: KpiCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] flex items-center gap-3.5 sm:gap-4 shadow-xs transition-all duration-300 hover:border-[#613AF5] hover:shadow-md w-full min-w-0 select-none text-left overflow-hidden h-auto min-h-[84px] sm:min-h-[88px]",
        onClick && "cursor-pointer",
        className
      )}
    >
      {/* Left: Icon container with fixed dimensions */}
      <div
        className={cn(
          "w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300",
          bgColor
        )}
      >
        <Icon className={cn("w-5 h-5 sm:w-5.5 sm:h-5.5", color)} />
      </div>

      {/* Right: Value and Label Text Stack */}
      <div className="flex flex-col min-w-0 flex-1 justify-center">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-[17px] sm:text-[18px] font-extrabold text-[#0F172A] leading-tight tracking-tight truncate">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                "text-[10px] font-bold",
                trend.isPositive !== false ? "text-emerald-600" : "text-rose-600"
              )}
            >
              {trend.value}
            </span>
          )}
        </div>
        <span className="text-[12px] sm:text-[12.5px] font-medium text-[#64748B] leading-snug mt-0.5 whitespace-normal break-words [word-break:normal] [overflow-wrap:break-word]">
          {title}
        </span>
        {subtitle && (
          <span className="text-[10.5px] text-[#94A3B8] font-normal mt-0.5 truncate">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
