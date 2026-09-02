"use client";

import React, { useState, useEffect } from "react";
import { ResponsiveContainer, AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { formatINR } from "@/lib/utils/formatCurrency";

export interface RevenuePoint {
  month: string;
  revenue: number;
}

interface AreaChartProps {
  data?: RevenuePoint[];
}

export default function AreaChart({ data = [] }: AreaChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalRevenue = data.reduce((sum, item) => sum + (item.revenue || 0), 0);

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left font-sans">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Revenue Trend</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Fee collections over time</p>
      </div>

      <div className="flex-1 w-full h-36 min-h-[140px] mt-4">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-medium">Loading chart...</div>
        ) : data.length === 0 || totalRevenue === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-[12px] font-medium text-slate-400">No revenue data available</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minHeight={140}>
            <RechartsAreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
              <XAxis 
                dataKey="month" 
                tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => val >= 100000 ? `₹${(val / 100000).toFixed(1)}L` : val > 0 ? `₹${val}` : "₹0"}
              />
              <Tooltip 
                formatter={(val: any) => [formatINR(Number(val)), "Revenue"]}
                contentStyle={{
                  backgroundColor: "#1e1b4b",
                  border: "none",
                  borderRadius: "12px",
                  color: "#fff",
                  fontSize: "10px",
                  fontWeight: 700,
                  boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)"
                }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#6366F1" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </RechartsAreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
