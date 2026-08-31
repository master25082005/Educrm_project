"use client";

import React from "react";
import * as Icons from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  growth: string;
  trend: string;
  comparison: string;
  iconName?: string;
  variant?: "purple" | "blue" | "emerald" | "amber" | "rose" | "indigo";
}

export default function KPICard({
  title,
  value,
  growth,
  trend,
  comparison,
  iconName = "TrendingUp",
  variant = "blue"
}: KPICardProps) {
  const IconComponent = (Icons as any)[iconName] || Icons.TrendingUp;

  const variantStyles: Record<string, { bg: string; text: string; border: string }> = {
    purple: { bg: "bg-purple-50", text: "text-purple-500", border: "hover:border-purple-300" },
    blue: { bg: "bg-blue-50", text: "text-blue-500", border: "hover:border-blue-300" },
    emerald: { bg: "bg-emerald-50", text: "text-emerald-500", border: "hover:border-emerald-300" },
    amber: { bg: "bg-amber-50", text: "text-amber-500", border: "hover:border-amber-300" },
    rose: { bg: "bg-rose-50", text: "text-rose-500", border: "hover:border-rose-300" },
    indigo: { bg: "bg-indigo-50", text: "text-indigo-500", border: "hover:border-indigo-300" }
  };

  const style = variantStyles[variant] || variantStyles.blue;
  const isUp = trend === "up";

  return (
    <div className={`bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden transition-all duration-200 ${style.border}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[14px] font-semibold text-slate-500 leading-tight truncate">{title}</span>
        <div className={`p-2 rounded-xl flex-shrink-0 ${style.bg} ${style.text}`}>
          <IconComponent className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-3">
        <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">{value}</h3>
        <p className={`text-[12px] font-medium mt-1.5 flex items-center flex-wrap gap-x-1 ${isUp ? "text-emerald-500" : "text-rose-500"}`}>
          <span>{isUp ? "↑" : "↓"} {growth}</span>
          <span className="text-slate-400 font-medium">{comparison}</span>
        </p>
      </div>
    </div>
  );
}
