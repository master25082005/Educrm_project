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
  theme?: "purple" | "green" | "blue" | "orange" | "red" | "indigo" | "sky";
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  onClick?: () => void;
  className?: string;
}

const themeMap: Record<string, "purple" | "green" | "blue" | "orange" | "red" | "indigo" | "sky"> = {
  "text-[#613AF5]": "purple",
  "text-[#5D2DF5]": "purple",
  "text-[#9333EA]": "purple",
  "text-purple-600": "purple",
  "text-purple-500": "purple",
  "text-emerald-600": "green",
  "text-emerald-500": "green",
  "text-[#10B981]": "green",
  "text-green-600": "green",
  "text-green-500": "green",
  "text-blue-600": "blue",
  "text-blue-500": "blue",
  "text-sky-600": "sky",
  "text-sky-500": "sky",
  "text-[#0284C7]": "sky",
  "text-[#0ea5e9]": "sky",
  "text-[#0EA5E9]": "sky",
  "text-[#F59E0B]": "orange",
  "text-amber-600": "orange",
  "text-[#B06000]": "orange",
  "text-[#b06000]": "orange",
  "text-rose-600": "red",
  "text-rose-500": "red",
  "text-[#EF4444]": "red",
  "text-[#ef4444]": "red",
  "text-red-600": "red",
  "text-red-500": "red",
  "text-indigo-600": "indigo",
  "text-indigo-500": "indigo",
};

const hoverClasses = {
  purple: "hover:border-[#613AF5]",
  green: "hover:border-[#10B981]",
  blue: "hover:border-blue-500",
  sky: "hover:border-[#0EA5E9]",
  orange: "hover:border-[#F59E0B]",
  red: "hover:border-[#EF4444]",
  indigo: "hover:border-indigo-600",
};

export default function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "text-[#613AF5]",
  bgColor = "bg-[#F5F2FF]",
  theme,
  trend,
  onClick,
  className,
}: KpiCardProps) {
  const resolvedTheme = theme || themeMap[color] || "purple";
  const hoverClass = hoverClasses[resolvedTheme];

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] flex items-center gap-3.5 sm:gap-4 shadow-xs transition-all duration-200 hover:shadow-md w-full min-w-0 select-none text-left overflow-hidden h-full min-h-[92px]",
        hoverClass,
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
        <span className="text-[11.5px] sm:text-[12px] font-medium text-[#64748B] leading-snug mt-0.5 whitespace-normal break-words [word-break:normal] [overflow-wrap:break-word]">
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
