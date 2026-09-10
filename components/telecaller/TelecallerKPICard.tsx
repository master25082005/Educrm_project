"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface TelecallerKPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon | React.ComponentType<{ className?: string; size?: number }>;
  color?: string; // e.g. "text-indigo-600 bg-indigo-50"
  hoverBorder?: string; // e.g. "hover:border-indigo-500"
  onClick?: () => void;
  className?: string;
  loading?: boolean;
}

const getHoverBorderClass = (colorClass?: string, hoverBorderClass?: string): string => {
  if (hoverBorderClass && !hoverBorderClass.includes("hover:shadow")) {
    // If hoverBorderClass has no shadow, extract border color or use as is
    const borderParts = hoverBorderClass.split(" ").filter(p => p.startsWith("hover:border-"));
    if (borderParts.length > 0) return borderParts.join(" ");
  }

  if (!colorClass) return "hover:border-indigo-400";

  if (
    colorClass.includes("indigo") ||
    colorClass.includes("613AF5") ||
    colorClass.includes("4F46E5") ||
    colorClass.includes("violet") ||
    colorClass.includes("purple")
  ) {
    return "hover:border-[#613AF5]";
  }
  if (colorClass.includes("emerald") || colorClass.includes("green")) {
    return "hover:border-emerald-400";
  }
  if (colorClass.includes("amber") || colorClass.includes("orange")) {
    return "hover:border-amber-400";
  }
  if (colorClass.includes("rose") || colorClass.includes("red")) {
    return "hover:border-rose-400";
  }
  if (colorClass.includes("sky") || colorClass.includes("blue")) {
    return "hover:border-sky-400";
  }

  return "hover:border-indigo-400";
};

export default function TelecallerKPICard({
  title,
  value,
  icon: Icon,
  color = "text-indigo-600 bg-indigo-50",
  hoverBorder,
  onClick,
  className,
  loading = false,
}: TelecallerKPICardProps) {
  const borderHoverClass = getHoverBorderClass(color, hoverBorder);

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-none flex items-center gap-2.5 sm:gap-3 text-left transition-colors duration-200 select-none",
        onClick ? "cursor-pointer" : "cursor-default",
        borderHoverClass,
        className
      )}
    >
      <div className={cn("p-2 sm:p-2.5 rounded-xl flex items-center justify-center shrink-0", color)}>
        <Icon className="w-5 h-5" size={20} />
      </div>
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          {title}
        </span>
        <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">
          {loading ? "..." : value}
        </p>
      </div>
    </div>
  );
}
