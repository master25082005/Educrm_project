"use client";

import React from "react";
import * as Icons from "lucide-react";

export type KPIVariant =
  | "purple"
  | "indigo"
  | "blue"
  | "emerald"
  | "success"
  | "rose"
  | "danger"
  | "red"
  | "teal"
  | "amber"
  | "warning"
  | "orange"
  | "pink"
  | "sky"
  | "slate";

export interface KPICardProps {
  title?: string;
  label?: string;
  value: string | number;
  subtext?: React.ReactNode;
  description?: React.ReactNode;
  growth?: string;
  trend?: string;
  comparison?: string;
  icon?: React.ReactNode | React.ElementType;
  iconName?: string;
  variant?: KPIVariant;
  onClick?: () => void;
  className?: string;
}

const variantStyles: Record<string, { bg: string; text: string; hoverBorder: string }> = {
  purple:  { bg: "bg-indigo-50", text: "text-[#613AF5]", hoverBorder: "hover:border-[#613AF5]/60" },
  indigo:  { bg: "bg-indigo-50", text: "text-indigo-600", hoverBorder: "hover:border-indigo-400" },
  blue:    { bg: "bg-blue-50",   text: "text-blue-600",   hoverBorder: "hover:border-blue-400" },
  emerald: { bg: "bg-emerald-50",text: "text-emerald-600",hoverBorder: "hover:border-emerald-400" },
  success: { bg: "bg-emerald-50",text: "text-emerald-600",hoverBorder: "hover:border-emerald-400" },
  rose:    { bg: "bg-rose-50",   text: "text-rose-600",   hoverBorder: "hover:border-rose-400" },
  danger:  { bg: "bg-rose-50",   text: "text-rose-600",   hoverBorder: "hover:border-rose-400" },
  red:     { bg: "bg-red-50",    text: "text-red-600",    hoverBorder: "hover:border-red-400" },
  teal:    { bg: "bg-teal-50",   text: "text-teal-600",   hoverBorder: "hover:border-teal-400" },
  amber:   { bg: "bg-amber-50",  text: "text-amber-600",  hoverBorder: "hover:border-amber-400" },
  warning: { bg: "bg-amber-50",  text: "text-amber-600",  hoverBorder: "hover:border-amber-400" },
  orange:  { bg: "bg-orange-50", text: "text-orange-600", hoverBorder: "hover:border-orange-400" },
  pink:    { bg: "bg-pink-50",   text: "text-pink-600",   hoverBorder: "hover:border-pink-400" },
  sky:     { bg: "bg-sky-50",    text: "text-sky-600",    hoverBorder: "hover:border-sky-400" },
  slate:   { bg: "bg-slate-100", text: "text-slate-600",  hoverBorder: "hover:border-slate-400" },
};

export default function KPICard({
  title,
  label,
  value,
  subtext,
  description,
  growth,
  trend,
  comparison,
  icon,
  iconName,
  variant = "purple",
  onClick,
  className = ""
}: KPICardProps) {
  const cardTitle = title || label || "";
  const style = variantStyles[variant] || variantStyles.purple;

  // Render Icon
  let IconNode: React.ReactNode = null;
  if (React.isValidElement(icon)) {
    IconNode = icon;
  } else if (typeof icon === "function" || (typeof icon === "object" && icon !== null)) {
    const IconComp = icon as React.ElementType;
    IconNode = <IconComp className="w-4 h-4" />;
  } else if (iconName) {
    const IconComponent = (Icons as any)[iconName] || Icons.TrendingUp;
    IconNode = <IconComponent className="w-4 h-4" />;
  }

  // Render Subtext / Description
  let displaySubtext: React.ReactNode = subtext || description || null;
  if (!displaySubtext && (growth || comparison)) {
    const isUp = trend === "up";
    displaySubtext = (
      <span className="flex items-center gap-1">
        {growth && <span className={isUp ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>{isUp ? "↑" : "↓"} {growth}</span>}
        {comparison && <span>{comparison}</span>}
      </span>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-100 p-3 min-w-0 overflow-hidden flex flex-col justify-between h-[80px] transition-all duration-200 ${style.hoverBorder} ${onClick ? "cursor-pointer hover:scale-[1.01]" : ""} ${className}`}
    >
      <div className="flex justify-between items-start gap-1">
        <div className="flex items-center gap-2 min-w-0 w-full">
          {IconNode && (
            <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.bg} ${style.text}`}>
              {IconNode}
            </span>
          )}
          <div className="flex flex-col min-w-0 text-left flex-1">
            <span className="text-[9.5px] text-slate-450 font-bold uppercase tracking-wider truncate" title={cardTitle}>
              {cardTitle}
            </span>
            <span className="text-[14px] font-black text-slate-800 leading-none mt-0.5 font-sans">
              {value}
            </span>
          </div>
        </div>
      </div>
      {displaySubtext && (
        <span className="text-[10px] text-slate-400 font-medium font-sans block mt-1 leading-none truncate">
          {displaySubtext}
        </span>
      )}
    </div>
  );
}
