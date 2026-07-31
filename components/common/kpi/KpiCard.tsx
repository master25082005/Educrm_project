"use client";

import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface KpiCardProps {
  title: string;
  value: string | number;
  growth?: string;
  positive?: boolean;
  icon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  iconColor?: string;
  iconBg?: string;
  iconBgHover?: string;
  cardBgHover?: string;
  cardBorderHover?: string;
  cardShadowHover?: string;
  className?: string;
}

export default function KpiCard({
  title,
  value,
  growth,
  positive = true,
  icon: Icon,
  iconColor = "#6c3bff",
  iconBg = "rgba(108, 59, 255, 0.16)",
  className = "",
}: KpiCardProps) {
  return (
    <div
      className={`group bg-white border border-slate-100 rounded-2xl p-4 flex flex-col gap-3 hover:shadow-md hover:border-slate-200 transition-all duration-200 cursor-default ${className}`}
    >
      {/* Icon + Title Row */}
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider leading-none">
          {title}
        </p>
        {Icon && (
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: iconBg }}
          >
            <Icon className="w-4 h-4" style={{ color: iconColor }} />
          </div>
        )}
      </div>

      {/* Value */}
      <p className="text-xl font-black text-slate-800 leading-none tracking-tight">
        {value}
      </p>

      {/* Growth Badge */}
      {growth && (
        <div
          className={`flex items-center gap-1 text-[10px] font-bold ${
            positive ? "text-emerald-600" : "text-rose-500"
          }`}
        >
          {positive ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          <span>{growth}</span>
        </div>
      )}
    </div>
  );
}
