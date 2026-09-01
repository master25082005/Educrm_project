"use client";

import React, { useSyncExternalStore, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import { ChevronDown } from "lucide-react";

const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useChartReady() {
  return useSyncExternalStore(subscribeToClient, getClientSnapshot, getServerSnapshot);
}

export function ChartHeader({
  title,
  filter = true,
  filterLabel = "This Month"
}: {
  title: string;
  filter?: boolean;
  filterLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pb-0.5">
      <h3 className="compact-card-title font-semibold text-[var(--color-text)]">{title}</h3>
      {filter && (
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white px-2 py-1 text-[10px] font-semibold text-[var(--color-text-secondary)]"
        >
          {filterLabel} <ChevronDown className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

function DonutLegend({
  items,
  formatValue,
  vertical = false
}: {
  items: { name: string; value: number; color: string }[];
  formatValue?: (v: number) => string;
  vertical?: boolean;
}) {
  const total = items.reduce((s, i) => s + i.value, 0);
  return (
    <div className={vertical ? "w-full space-y-1.5" : "min-w-0 space-y-1.5"}>
      {items.map((item) => {
        const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
        return (
          <div key={item.name} className="grid grid-cols-[1fr_auto] items-center gap-2 text-[10px]">
            <span className="flex min-w-0 items-center gap-1.5 text-[var(--color-text-secondary)]">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="shrink-0 font-semibold text-[var(--color-text)]">
              {formatValue ? formatValue(item.value) : item.value.toLocaleString('en-IN')} ({pct}%)
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function PlatformGrowthChart() {
  const chartReady = useChartReady();
  const [growthData, setGrowthData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchGrowthData() {
      try {
        const { data: insts } = await supabase
          .from("institutes")
          .select("created_at");

        const { data: txs } = await supabase
          .from("transactions")
          .select("created_at, amount")
          .eq("status", "Paid");

        let usersData: any[] = [];
        try {
          const { data: users } = await supabase
            .from("users")
            .select("created_at");
          if (users) usersData = users;
        } catch (e) {}

        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({
            dateStr: d.toISOString().split('T')[0],
            label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            institutes: 0,
            users: 0,
            revenue: 0
          });
        }

        if (insts && txs) {
          days.forEach(day => {
            const instCount = insts.filter(inst => {
              const instDate = new Date(inst.created_at).toISOString().split('T')[0];
              return instDate <= day.dateStr;
            }).length;

            const usrCount = usersData.filter(u => {
              const uDate = new Date(u.created_at).toISOString().split('T')[0];
              return uDate <= day.dateStr;
            }).length;

            const revSum = txs.filter(tx => {
              const txDate = new Date(tx.created_at).toISOString().split('T')[0];
              return txDate <= day.dateStr;
            }).reduce((sum, tx) => sum + Number(tx.amount), 0) / 100000;

            day.institutes = instCount;
            day.users = usrCount;
            day.revenue = parseFloat(revSum.toFixed(2));
          });

          setGrowthData(days.map(d => ({
            day: d.label,
            Institutes: d.institutes,
            Users: d.users,
            Revenue: d.revenue
          })));
        } else {
          setGrowthData(days.map(d => ({
            day: d.label,
            Institutes: 0,
            Users: 0,
            Revenue: 0
          })));
        }
      } catch (err) {
        console.warn("Error generating growth data:", err);
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({
            day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            Institutes: 0,
            Users: 0,
            Revenue: 0
          });
        }
        setGrowthData(days);
      }
    }
    fetchGrowthData();

    const channel = supabase
      .channel("growth-chart-realtime")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchGrowthData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="crm-card crm-card--compact h-full flex flex-col">
      <ChartHeader title="Platform Growth Overview" />
      <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[9px] font-semibold">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
          <span className="text-[var(--color-text-secondary)]">Institutes</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          <span className="text-[var(--color-text-secondary)]">Users</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
          <span className="text-[var(--color-text-secondary)]">Revenue (in Lakh)</span>
        </span>
      </div>
      <div className="flex-1 min-h-[110px]">
        {chartReady && (
          <ResponsiveContainer width="100%" height="100%" minWidth={1}>
            <AreaChart data={growthData} margin={{ top: 2, right: -22, left: -22, bottom: -7 }}>
              <defs>
                <linearGradient id="colorInstitutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECEF" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#6b7280" }} />
              <YAxis yAxisId="left" domain={[0, 200]} tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: "#6b7280" }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 5]}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v > 0 ? `${v}L` : "0")}
                tick={{ fontSize: 9, fill: "#6b7280" }}
              />
              <Tooltip />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="Institutes"
                stroke="#7C3AED"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorInstitutes)"
                dot={{ r: 3.5, stroke: "#7C3AED", strokeWidth: 1.5, fill: "#7C3AED" }}
                activeDot={{ r: 5 }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="Users"
                stroke="#22C55E"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorUsers)"
                dot={{ r: 3.5, stroke: "#22C55E", strokeWidth: 1.5, fill: "#22C55E" }}
                activeDot={{ r: 5 }}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="Revenue"
                stroke="#3B82F6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
                dot={{ r: 3.5, stroke: "#3B82F6", strokeWidth: 1.5, fill: "#3B82F6" }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function InstituteStatusChart() {
  const chartReady = useChartReady();
  const [statusData, setStatusData] = useState<any[]>([
    { name: "Active", value: 0, color: "#22C55E" },
    { name: "Trial", value: 0, color: "#3B82F6" },
    { name: "Pending Approval", value: 0, color: "#F59E0B" },
    { name: "Suspended", value: 0, color: "#EF4444" },
    { name: "Cancelled", value: 0, color: "#94A3B8" }
  ]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    async function fetchStatus() {
      try {
        const { data, error } = await supabase
          .from("institutes")
          .select("status");

        if (error) {
          console.warn("Error fetching status counts:", error);
          setStatusData([
            { name: "Active", value: 0, color: "#22C55E" },
            { name: "Trial", value: 0, color: "#3B82F6" },
            { name: "Pending Approval", value: 0, color: "#F59E0B" },
            { name: "Suspended", value: 0, color: "#EF4444" },
            { name: "Cancelled", value: 0, color: "#94A3B8" }
          ]);
          setTotal(0);
        } else if (data && data.length > 0) {
          const counts = {
            Active: 0,
            Trial: 0,
            Pending: 0,
            Suspended: 0,
            Cancelled: 0
          };
          data.forEach((item: any) => {
            const s = item.status;
            if (s === "Active") counts.Active++;
            else if (s === "Trial") counts.Trial++;
            else if (s === "Pending") counts.Pending++;
            else if (s === "Suspended") counts.Suspended++;
            else counts.Cancelled++;
          });

          setStatusData([
            { name: "Active", value: counts.Active, color: "#22C55E" },
            { name: "Trial", value: counts.Trial, color: "#3B82F6" },
            { name: "Pending Approval", value: counts.Pending, color: "#F59E0B" },
            { name: "Suspended", value: counts.Suspended, color: "#EF4444" },
            { name: "Cancelled", value: counts.Cancelled, color: "#94A3B8" }
          ]);
          setTotal(data.length);
        } else {
          setStatusData([
            { name: "Active", value: 0, color: "#22C55E" },
            { name: "Trial", value: 0, color: "#3B82F6" },
            { name: "Pending Approval", value: 0, color: "#F59E0B" },
            { name: "Suspended", value: 0, color: "#EF4444" },
            { name: "Cancelled", value: 0, color: "#94A3B8" }
          ]);
          setTotal(0);
        }
      } catch (err) {
        console.warn("Unexpected error fetching statuses:", err);
        setStatusData([
          { name: "Active", value: 0, color: "#22C55E" },
          { name: "Trial", value: 0, color: "#3B82F6" },
          { name: "Pending Approval", value: 0, color: "#F59E0B" },
          { name: "Suspended", value: 0, color: "#EF4444" },
          { name: "Cancelled", value: 0, color: "#94A3B8" }
        ]);
        setTotal(0);
      }
    }
    fetchStatus();

    const channel = supabase
      .channel("status-chart-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => {
        fetchStatus();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Safe chart data: prevent blank SVG when all values are 0
  const safeStatusData = statusData.every(d => d.value === 0)
    ? [{ name: "No Data", value: 1, color: "#E2E8F0" }]
    : statusData;

  return (
    <div className="crm-card crm-card--compact flex flex-col gap-3 h-full">
      <ChartHeader title="Institute Status" filter={false} />
      <div className="flex flex-col items-center gap-3 flex-1">
        {/* Donut chart — centered at top */}
        <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
          {chartReady ? (
            <PieChart width={140} height={140}>
              <Pie
                data={safeStatusData}
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={62}
                paddingAngle={2}
                dataKey="value"
              >
                {safeStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <div className="rounded-full border-[7px] border-slate-200" style={{ width: 124, height: 124 }} />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-black text-[var(--color-text)]">{total}</span>
            <span className="text-[9px] font-semibold text-[var(--color-text-secondary)] leading-tight max-w-[68px] text-center">Total Institutes</span>
          </div>
        </div>
        {/* Divider */}
        <div className="w-full border-t border-[var(--color-border)]" />
        {/* Legend — full width below chart */}
        <div className="w-full">
          <DonutLegend items={statusData} vertical />
        </div>
      </div>
    </div>
  );
}

export function RevenueOverviewDonut() {
  const chartReady = useChartReady();
  const [revenueData, setRevenueData] = useState<any[]>([
    { name: "Subscriptions", value: 0, color: "#7C3AED" },
    { name: "Setup Fees", value: 0, color: "#22C55E" },
    { name: "Others", value: 0, color: "#94A3B8" }
  ]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    async function fetchRevenueBreakdown() {
      try {
        const { data, error } = await supabase
          .from("transactions")
          .select("amount, plan_name")
          .eq("status", "Paid");

        if (error) {
          console.warn("Error fetching revenue breakdown:", error);
          setRevenueData([
            { name: "Subscriptions", value: 0, color: "#7C3AED" },
            { name: "Setup Fees", value: 0, color: "#22C55E" },
            { name: "Others", value: 0, color: "#94A3B8" }
          ]);
          setTotalRevenue(0);
        } else if (data && data.length > 0) {
          let subscriptions = 0;
          let setupFees = 0;
          let others = 0;

          data.forEach((item: any) => {
            const amt = Number(item.amount);
            if (item.plan_name === "Professional" || item.plan_name === "Enterprise" || item.plan_name === "Basic") {
              subscriptions += amt;
            } else if (item.plan_name?.toLowerCase().includes("setup")) {
              setupFees += amt;
            } else {
              others += amt;
            }
          });

          const totalSum = subscriptions + setupFees + others;

          setRevenueData([
            { name: "Subscriptions", value: subscriptions, color: "#7C3AED" },
            { name: "Setup Fees", value: setupFees, color: "#22C55E" },
            { name: "Others", value: others, color: "#94A3B8" }
          ]);
          setTotalRevenue(totalSum);
        } else {
          setRevenueData([
            { name: "Subscriptions", value: 0, color: "#7C3AED" },
            { name: "Setup Fees", value: 0, color: "#22C55E" },
            { name: "Others", value: 0, color: "#94A3B8" }
          ]);
          setTotalRevenue(0);
        }
      } catch (err) {
        console.warn("Unexpected error fetching revenue breakdown:", err);
        setRevenueData([
          { name: "Subscriptions", value: 0, color: "#7C3AED" },
          { name: "Setup Fees", value: 0, color: "#22C55E" },
          { name: "Others", value: 0, color: "#94A3B8" }
        ]);
        setTotalRevenue(0);
      }
    }
    fetchRevenueBreakdown();
  }, []);

  return (
    <div className="crm-card crm-card--compact ">
      <ChartHeader title="Revenue Overview" filter={false} />
      <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
        <div className="relative mx-auto flex h-[82px] w-[82px] items-center justify-center rounded-lg bg-slate-50">
          {chartReady ? (
            <PieChart width={82} height={82}>
              <Pie
                data={revenueData}
                cx="50%"
                cy="50%"
                innerRadius={32}
                outerRadius={42}
                paddingAngle={2}
                dataKey="value"
              >
                {revenueData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <div className="h-[82px] w-[82px] rounded-full border-[6px] border-slate-200" />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-1 text-center">
            <span className="text-[9px] font-bold leading-tight text-[var(--color-text)]">₹ {totalRevenue.toLocaleString("en-IN")}</span>
            <span className="text-[9px] text-[var(--color-text-secondary)]">Total Revenue</span>
          </div>
        </div>
        <DonutLegend
          items={revenueData}
          formatValue={(v) => "₹ " + v.toLocaleString("en-IN")}
        />
      </div>
    </div>
  );
}

export function PlatformUsageChart() {
  const chartReady = useChartReady();
  const [usageData, setUsageData] = useState<any[]>([]);

  const [miniStats, setMiniStats] = useState([
    { label: "Daily Active Users", value: "0", growth: "0%" },
    { label: "Page Views", value: "0", growth: "0%" },
    { label: "Storage Used", value: "0 GB", growth: "0%" },
    { label: "API Calls", value: "0", growth: "0%" }
  ]);

  useEffect(() => {
    async function fetchUsage() {
      try {
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({
            day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            usage: 0
          });
        }
        
        setUsageData(days);
      } catch (err) {
        console.warn("Error calculating platform usage:", err);
      }
    }
    fetchUsage();
  }, []);

  return (
    <div className="crm-card crm-card--compact flex min-w-0 flex-col gap-1.5 h-full">
      <ChartHeader title="Platform Usage Overview" />
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {miniStats.map((s) => (
          <div key={s.label} className="rounded-lg border border-[var(--color-border)] bg-slate-50 px-1.5 py-1">
            <p className="text-[9px] leading-tight text-[var(--color-text-secondary)]">{s.label}</p>
            <p className="mt-0.5 text-[13px] font-bold leading-tight text-[var(--color-text)]">{s.value}</p>
            <p className="mt-0.5 flex items-center gap-0.5 text-[9px] font-medium text-[var(--color-success)]">
              <span className="text-[9px]">↑</span> {s.growth}
            </p>
          </div>
        ))}
      </div>
      <div className="h-[96px]">
        {chartReady && (
          <ResponsiveContainer width="100%" height="100%" minWidth={1}>
            <BarChart data={usageData} margin={{ top: 2, right: 2, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECEF" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: "#6b7280" }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                domain={[0, 'auto']}
                tickFormatter={(v) => (v > 0 ? `${v / 1000}K` : "0")}
                tick={{ fontSize: 8, fill: "#6b7280" }}
              />
              <Tooltip />
              <Bar dataKey="usage" fill="#7C3AED" radius={[3, 3, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function SupportTicketSummaryChart() {
  const chartReady = useChartReady();
  const [ticketData, setTicketData] = useState<any[]>([
    { name: "Open", value: 0, color: "#3B82F6" },
    { name: "In Progress", value: 0, color: "#F59E0B" },
    { name: "Pending", value: 0, color: "#EF4444" },
    { name: "Resolved", value: 0, color: "#22C55E" },
    { name: "Closed", value: 0, color: "#94A3B8" }
  ]);
  const [totalTickets, setTotalTickets] = useState(0);

  useEffect(() => {
    async function fetchTickets() {
      try {
        const { data, error } = await supabase
          .from("support_tickets")
          .select("status");

        if (error) {
          console.warn("Error fetching support tickets counts:", error);
          setTicketData([
            { name: "Open", value: 0, color: "#3B82F6" },
            { name: "In Progress", value: 0, color: "#F59E0B" },
            { name: "Pending", value: 0, color: "#EF4444" },
            { name: "Resolved", value: 0, color: "#22C55E" },
            { name: "Closed", value: 0, color: "#94A3B8" }
          ]);
          setTotalTickets(0);
        } else if (data && data.length > 0) {
          const counts = { open: 0, in_progress: 0, pending: 0, resolved: 0, closed: 0 };
          data.forEach((item: any) => {
            const s = item.status?.toLowerCase();
            if (s === "open") counts.open++;
            else if (s === "in_progress") counts.in_progress++;
            else if (s === "resolved") counts.resolved++;
            else if (s === "closed") counts.closed++;
            else counts.pending++;
          });

          setTicketData([
            { name: "Open", value: counts.open, color: "#3B82F6" },
            { name: "In Progress", value: counts.in_progress, color: "#F59E0B" },
            { name: "Pending", value: counts.pending, color: "#EF4444" },
            { name: "Resolved", value: counts.resolved, color: "#22C55E" },
            { name: "Closed", value: counts.closed, color: "#94A3B8" }
          ]);
          setTotalTickets(data.length);
        } else {
          setTicketData([
            { name: "Open", value: 0, color: "#3B82F6" },
            { name: "In Progress", value: 0, color: "#F59E0B" },
            { name: "Pending", value: 0, color: "#EF4444" },
            { name: "Resolved", value: 0, color: "#22C55E" },
            { name: "Closed", value: 0, color: "#94A3B8" }
          ]);
          setTotalTickets(0);
        }
      } catch (err) {
        console.warn("Unexpected error fetching tickets:", err);
        setTicketData([
          { name: "Open", value: 0, color: "#3B82F6" },
          { name: "In Progress", value: 0, color: "#F59E0B" },
          { name: "Pending", value: 0, color: "#EF4444" },
          { name: "Resolved", value: 0, color: "#22C55E" },
          { name: "Closed", value: 0, color: "#94A3B8" }
        ]);
        setTotalTickets(0);
      }
    }
    fetchTickets();

    const channel = supabase
      .channel("tickets-chart-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "support_tickets" }, () => {
        fetchTickets();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Safe chart data: prevent blank SVG when all ticket values are 0
  const safeTicketData = ticketData.every(d => d.value === 0)
    ? [{ name: "No Data", value: 1, color: "#E2E8F0" }]
    : ticketData;

  return (
    <div className="crm-card crm-card--compact flex min-w-0 flex-col gap-1.5 h-full">
      <ChartHeader title="Support Ticket Summary" filter={false} />
      <div className="flex-1 flex flex-col justify-center">
        <div className="grid min-w-0 grid-cols-[106px_minmax(0,1fr)] items-center gap-1.5">
          <div className="relative mx-auto flex h-[100px] w-[100px] items-center justify-center">
            {chartReady ? (
              <PieChart width={100} height={100}>
                <Pie data={safeTicketData} cx="50%" cy="50%" innerRadius={32} outerRadius={46} paddingAngle={2} dataKey="value">
                  {safeTicketData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              <div className="h-[100px] w-[100px] rounded-full border-[6px] border-slate-200" />
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-base font-bold text-[var(--color-text)]">{totalTickets}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Total Tickets</span>
            </div>
          </div>
          <DonutLegend items={ticketData} />
        </div>
      </div>
    </div>
  );
}

/* Legacy exports for backward compatibility */
export const AdmissionOverviewChart = PlatformGrowthChart;
export const RevenueOverviewChart = RevenueOverviewDonut;
export const SystemOverviewChart = InstituteStatusChart;
