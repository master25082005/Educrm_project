"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { cn } from "@/lib/utils/cn";
import { DetailedBranchItem } from "@/components/dashboard/mockData";
import { formatINR } from "@/lib/utils/formatCurrency";

interface BranchAnalyticsProps {
  branches: DetailedBranchItem[];
  mounted: boolean;
}

export default function BranchAnalytics({ branches, mounted }: BranchAnalyticsProps) {
  const totalBranches = branches.length;
  const activeCount = branches.filter((b) => b.status === "Active").length;
  const inactiveCount = totalBranches - activeCount;

  // Regional count
  const regionsCount = { North: 0, West: 0, South: 0, East: 0, Central: 0 };
  branches.forEach((b) => {
    if (regionsCount[b.region] !== undefined) {
      regionsCount[b.region]++;
    }
  });

  const distributionData = [
    { name: "North", value: regionsCount.North, color: "#8B5CF6" }, // Purple
    { name: "West", value: regionsCount.West, color: "#F97316" }, // Orange
    { name: "South", value: regionsCount.South, color: "#3B82F6" }, // Blue
    { name: "East/Central", value: regionsCount.East + regionsCount.Central, color: "#10B981" } // Green
  ];

  const statusData = [
    { name: "Active", value: activeCount, color: "#10B981" },
    { name: "Inactive", value: inactiveCount, color: "#F43F5E" }
  ];

  // Top branch by revenue
  const topBranch = [...branches].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="w-full lg:w-[320px] bg-white border border-slate-100 rounded-2xl shadow-xs p-4 flex flex-col gap-5 text-left shrink-0">
      <div>
        <h3 className="text-[14px] font-bold text-slate-800 tracking-tight">Branch Analytics</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Real-time statistics across all locations</p>
      </div>

      {/* Top Branch Card */}
      {topBranch && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top Performing Branch</span>
          <h4 className="text-[13px] font-black text-slate-800 leading-tight">{topBranch.name}</h4>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 pt-1.5 leading-none">
            <span>Revenue: <strong className="text-slate-850">{formatINR(topBranch.revenue)}</strong></span>
            <span className="text-emerald-500">+{topBranch.growth} Growth</span>
          </div>
        </div>
      )}

      {/* Regional Distribution Chart */}
      <div className="space-y-3">
        <h4 className="text-[12px] font-bold text-slate-700 tracking-tight">Regional Distribution</h4>
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28 shrink-0">
            {mounted && totalBranches > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={44}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-sm font-black text-slate-800">{totalBranches}</span>
              <span className="text-[8px] font-bold text-slate-400 uppercase">Branches</span>
            </div>
          </div>

          <div className="flex-grow space-y-1.5 min-w-0">
            {distributionData.map((item) => {
              const pct = totalBranches > 0 ? ((item.value / totalBranches) * 100).toFixed(0) : "0";
              return (
                <div key={item.name} className="flex items-center justify-between text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-500 truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-700 font-bold shrink-0 ml-1.5">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <hr className="border-slate-50" />

      {/* Status Breakdown Chart */}
      <div className="space-y-3">
        <h4 className="text-[12px] font-bold text-slate-700 tracking-tight">Status Summary</h4>
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28 shrink-0">
            {mounted && totalBranches > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={44}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : null}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs font-black text-slate-800">{activeCount}</span>
              <span className="text-[8px] font-bold text-emerald-500 uppercase">Active</span>
            </div>
          </div>

          <div className="flex-grow space-y-1.5 min-w-0">
            {statusData.map((item) => {
              const pct = totalBranches > 0 ? ((item.value / totalBranches) * 100).toFixed(0) : "0";
              return (
                <div key={item.name} className="flex items-center justify-between text-[11px] font-semibold">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-500 truncate">{item.name}</span>
                  </div>
                  <span className="text-slate-700 font-bold shrink-0 ml-1.5">{item.value} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
