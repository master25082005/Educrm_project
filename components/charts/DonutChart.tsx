"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface DonutChartProps {
  title: string;
  data: Array<{ name: string; value: number; color?: string }>;
  centerLabel: string;
  centerSublabel: string;
  centerLabelClass?: string;
  valueFormatter?: (value: number) => string;
  showPercentage?: boolean;
  chartClassName?: string;
  chartSize?: number;
  footerLink?: { label: string; href: string };
}

export default function DonutChart({
  title,
  data,
  centerLabel,
  centerSublabel,
  centerLabelClass,
  valueFormatter,
  showPercentage = true,
  chartClassName,
  chartSize = 160,
  footerLink
}: DonutChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalValue = useMemo(() => {
    return data.reduce((sum, item) => sum + item.value, 0);
  }, [data]);

  // Safe chart data handling for zero values
  const chartData = useMemo(() => {
    if (totalValue === 0) {
      return [{ name: "No Data", value: 1, color: "#E2E8F0" }];
    }
    return data.filter(item => item.value > 0);
  }, [data, totalValue]);

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">{title}</h3>
      </div>

      <div className={cn("flex flex-col sm:flex-row items-center justify-center gap-4 flex-1 my-3 min-w-0 w-full", chartClassName)}>
        <div className="relative shrink-0" style={{ width: chartSize, height: chartSize }}>
          {mounted && (
            <ResponsiveContainer width="100%" height="100%" minWidth={chartSize} minHeight={chartSize}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={chartSize / 2 - 18}
                  outerRadius={chartSize / 2 - 4}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || "#6366F1"} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
          {/* Inner absolute content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center pointer-events-none">
            <span className={cn("text-[16px] font-black text-slate-800 leading-tight", centerLabelClass)}>
              {centerLabel}
            </span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5 max-w-[80px] truncate">
              {centerSublabel}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5 min-w-0 w-full sm:w-auto">
          {data.map((item, index) => {
            const percentage = totalValue > 0 ? ((item.value / totalValue) * 100).toFixed(1) : "0";
            return (
              <div key={item.name} className="flex items-center justify-between text-[11px] font-medium">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color || "#6366F1" }} />
                  <span className="text-slate-600 truncate">{item.name}</span>
                </div>
                <span className="text-slate-800 font-bold shrink-0 ml-1.5">
                  {valueFormatter ? valueFormatter(item.value) : showPercentage ? `${percentage}%` : item.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {footerLink && (
        <div className="border-t border-slate-50 pt-2.5 mt-1">
          <Link 
            href={footerLink.href} 
            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors inline-flex items-center gap-1"
          >
            <span>{footerLink.label}</span>
            <span>→</span>
          </Link>
        </div>
      )}
    </div>
  );
}
