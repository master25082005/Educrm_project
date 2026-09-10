"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface AdmissionManagerKPICardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon | React.ComponentType<{ className?: string; size?: number }>;
  color?: string; // e.g. "bg-violet-50 text-violet-600" or "text-violet-600"
  hoverBorder?: string; // e.g. "hover:border-violet-300"
  onClick?: () => void;
  className?: string;
  loading?: boolean;
  subtext?: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  isActive?: boolean;
}

const getHoverBorderClass = (colorClass?: string, hoverBorderProp?: string): string => {
  if (hoverBorderProp && !hoverBorderProp.includes("hover:shadow")) {
    const borderParts = hoverBorderProp.split(" ").filter(p => p.startsWith("hover:border-"));
    if (borderParts.length > 0) return borderParts.join(" ");
  }

  if (!colorClass) return "hover:border-violet-400";

  const c = colorClass.toLowerCase();

  if (c.includes("violet") || c.includes("purple") || c.includes("613af5") || c.includes("7c3aed")) {
    return "hover:border-violet-400";
  }
  if (c.includes("indigo") || c.includes("4f46e5")) {
    return "hover:border-indigo-400";
  }
  if (c.includes("emerald") || c.includes("green") || c.includes("10b981")) {
    return "hover:border-emerald-400";
  }
  if (c.includes("amber") || c.includes("orange") || c.includes("f59e0b")) {
    return "hover:border-amber-400";
  }
  if (c.includes("rose") || c.includes("red") || c.includes("ef4444")) {
    return "hover:border-rose-400";
  }
  if (c.includes("sky") || c.includes("blue") || c.includes("2563eb")) {
    return "hover:border-blue-400";
  }
  if (c.includes("cyan") || c.includes("teal")) {
    return "hover:border-cyan-400";
  }

  return "hover:border-violet-400";
};

export default function AdmissionManagerKPICard({
  title,
  value,
  icon: Icon,
  color = "bg-violet-50 text-violet-600",
  hoverBorder,
  onClick,
  className,
  loading = false,
  subtext,
  subtitle,
  badge,
  badgeColor,
  isActive = false,
}: AdmissionManagerKPICardProps) {
  const borderHoverClass = getHoverBorderClass(color, hoverBorder);
  const displaySubtext = subtitle || subtext;

  // Compute container icon colors if color is passed as Tailwind bg/text classes
  const isClassString = color.includes(" ");
  const iconContainerClass = isClassString
    ? color
    : "bg-slate-50 text-slate-600";

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200 select-none",
        isActive ? "border-[#613AF5] bg-violet-50/20" : borderHoverClass,
        onClick ? "cursor-pointer" : "cursor-default",
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
            iconContainerClass
          )}
        >
          <Icon className="w-5 h-5" size={20} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <span className="text-[12px] font-semibold text-slate-500 block truncate">
          {title}
        </span>
        <div className="flex items-baseline gap-2 mt-0.5">
          <p className="text-xl font-black text-slate-800 leading-tight">
            {loading ? "..." : value}
          </p>
          {badge && (
            <span
              className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded",
                badgeColor || "bg-slate-100 text-slate-600"
              )}
            >
              {badge}
            </span>
          )}
        </div>
        {displaySubtext && (
          <p className="text-[10px] font-medium text-slate-400 mt-0.5 truncate">
            {displaySubtext}
          </p>
        )}
      </div>
    </div>
  );
}
