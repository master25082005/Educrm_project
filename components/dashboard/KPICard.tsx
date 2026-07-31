"use client";

import React from "react";
import * as Icons from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  growth: string;
  trend: string;
  comparison: string;
}

export default function KPICard({ title, value, growth, trend, comparison }: KPICardProps) {
  const isUp = trend === "up";

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[14px] font-semibold text-slate-500 leading-tight truncate">{title}</span>
        <div className={`p-2 rounded-xl flex-shrink-0 ${isUp ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"}`}>
          {isUp ? <Icons.TrendingUp className="w-4 h-4" /> : <Icons.TrendingDown className="w-4 h-4" />}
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
