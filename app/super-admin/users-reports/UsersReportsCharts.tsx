"use client";

import React, { useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import { Info, ChevronDown } from "lucide-react";

// Mock Data matching the reference image values
const userGrowthData = [
  { name: "Apr 23", Users: 1500 },
  { name: "Apr 30", Users: 1750 },
  { name: "May 7", Users: 2100 },
  { name: "May 14", Users: 2300 },
  { name: "May 21", Users: 2543 }
];

const usersByRoleData = [
  { name: "Students", value: 1245, percentage: "48.9%", color: "#6366f1" }, // Violet-blue
  { name: "Teachers", value: 642, percentage: "25.2%", color: "#10b981" }, // Emerald
  { name: "Institute Admins", value: 312, percentage: "12.3%", color: "#f59e0b" }, // Amber
  { name: "Parents", value: 208, percentage: "8.2%", color: "#3b82f6" }, // Blue
  { name: "Others", value: 136, percentage: "5.4%", color: "#94a3b8" } // Slate
];

const usersByStatusData = [
  { name: "Active", value: 1842, percentage: "72.5%", color: "#10b981" }, // Emerald
  { name: "Inactive", value: 701, percentage: "27.5%", color: "#f59e0b" }, // Amber
  { name: "Banned", value: 23, percentage: "0.9%", color: "#ef4444" } // Red
];

// Hydration guard helper
function useChartReady() {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    setReady(true);
  }, []);
  return ready;
}

// User Growth Line/Area Chart Component
export function UserGrowthChart() {
  const chartReady = useChartReady();

  return (
    <div className="flex h-full flex-col min-h-0 text-left">
      <div className="mb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-bold text-slate-800">User Growth</h3>
          <Info className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />
        </div>
      </div>

      <div className="mb-2 flex items-center gap-2 shrink-0">
        <span className="h-2 w-2 rounded-xs bg-[#6366f1]" />
        <span className="text-[10px] font-semibold text-slate-500">Total Users</span>
      </div>

      <div className="flex-1 min-h-0 w-full relative">
        {chartReady && (
          <ResponsiveContainer width="100%" height="100%" minWidth={1}>
            <AreaChart data={userGrowthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUserGrowth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECEF" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                domain={[0, 3000]}
                ticks={[0, 1000, 2000, 3000]}
                tickFormatter={(v) => (v > 0 ? `${v / 1000}K` : "0")}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 10,
                  borderRadius: 8,
                  borderColor: "#f1f5f9",
                  boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05)"
                }}
              />
              <Area
                type="monotone"
                dataKey="Users"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorUserGrowth)"
                dot={{ r: 3, stroke: "#6366f1", strokeWidth: 1.5, fill: "#fff" }}
                activeDot={{ r: 4, stroke: "#6366f1", strokeWidth: 2, fill: "#fff" }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

// Users by Role Donut Chart Component
export function UsersByRoleChart() {
  const chartReady = useChartReady();

  return (
    <div className="flex h-full flex-col min-h-0 text-left">
      <div className="mb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-bold text-slate-800">Users by Role</h3>
          <Info className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-[1.1fr_1.3fr] items-center gap-2">
        {/* Pie graphic */}
        <div className="relative mx-auto flex h-[100px] w-[100px] items-center justify-center rounded-lg bg-slate-50/50">
          {chartReady && (
            <PieChart width={100} height={100}>
              <Pie
                data={usersByRoleData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={42}
                paddingAngle={2}
                dataKey="value"
                isAnimationActive={false}
              >
                {usersByRoleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[14px] font-extrabold text-slate-800 leading-none">2,543</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Total</span>
          </div>
        </div>

        {/* Custom Legend layout */}
        <div className="space-y-1 overflow-y-auto max-h-[110px] pr-1">
          {usersByRoleData.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-[10px]">
              <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 font-semibold text-slate-700 ml-1.5">
                {item.value.toLocaleString("en-US")} ({item.percentage})
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-2 text-center shrink-0">
        <button className="text-[10px] font-bold text-[#6366f1] hover:underline cursor-pointer">
          View full report →
        </button>
      </div>
    </div>
  );
}

// Users by Status Donut Chart Component
export function UsersByStatusChart() {
  const chartReady = useChartReady();

  return (
    <div className="flex h-full flex-col min-h-0 text-left">
      <div className="mb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-bold text-slate-800">Users by Status</h3>
          <Info className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-[1.1fr_1.3fr] items-center gap-2">
        {/* Pie graphic */}
        <div className="relative mx-auto flex h-[100px] w-[100px] items-center justify-center rounded-lg bg-slate-50/50">
          {chartReady && (
            <PieChart width={100} height={100}>
              <Pie
                data={usersByStatusData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={42}
                paddingAngle={2}
                dataKey="value"
                isAnimationActive={false}
              >
                {usersByStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[14px] font-extrabold text-slate-800 leading-none">2,543</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Total</span>
          </div>
        </div>

        {/* Custom Legend layout */}
        <div className="space-y-1.5 overflow-y-auto max-h-[110px] pr-1">
          {usersByStatusData.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-[10px]">
              <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 font-semibold text-slate-700 ml-1.5">
                {item.value.toLocaleString("en-US")} ({item.percentage})
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-2 text-center shrink-0">
        <button className="text-[10px] font-bold text-[#6366f1] hover:underline cursor-pointer">
          View full report →
        </button>
      </div>
    </div>
  );
}
