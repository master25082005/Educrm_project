"use client";

import React, { useState } from "react";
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
  iconBgHover,
  cardBorderHover = "rgba(108, 59, 255, 0.3)",
  cardShadowHover = "0 4px 12px -2px rgba(108, 59, 255, 0.15)",
  className = "",
}: KpiCardProps) {
  const [hovered, setHovered] = useState(false);

  const currentIconBg = hovered && iconBgHover ? iconBgHover : iconBg;
  const currentBorder = hovered ? cardBorderHover : "#e2e8f0";
  const currentShadow = hovered ? cardShadowHover : "0 1px 3px 0 rgba(0,0,0,0.05)";

  return (
    <div
      className={`group bg-white rounded-2xl p-4 flex flex-col gap-3 cursor-default ${className}`}
      style={{
        border: `1px solid ${currentBorder}`,
        boxShadow: currentShadow,
        transition: "border-color 200ms ease, box-shadow 200ms ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Icon + Title Row */}
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider leading-none">
          {title}
        </p>
        {Icon && (
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: currentIconBg,
              transition: "background 200ms ease",
            }}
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
