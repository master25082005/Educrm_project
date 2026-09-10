"use client";

import React, { useState } from "react";
import StatsCards from "./StatsCards";
import {
  RecentInstituteRegistrations,
  RecentTransactions,
  TopPerformingInstitutes,
  SystemHealth,
  QuickActions
} from "./DashboardDataPanels";

import {
  PlatformGrowthChart,
  InstituteStatusChart,
  PlatformUsageChart,
  SupportTicketSummaryChart
} from "./ChartsSection";

import { Calendar, ChevronDown } from "lucide-react";

export default function DashboardPage() {
  const [selectedPreset, setSelectedPreset] = useState<string>("this_month");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  const presets = [
    { key: "all_time", label: "All Time" },
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday" },
    { key: "last_7_days", label: "Last 7 Days" },
    { key: "this_month", label: "This Month" },
    { key: "last_30_days", label: "Last 30 Days" },
    { key: "last_month", label: "Last Month" },
    { key: "this_year", label: "This Year" }
  ];

  const activeFilter = React.useMemo(() => {
    const now = new Date();
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (selectedPreset === "today") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (selectedPreset === "yesterday") {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      startDate = new Date(y.getFullYear(), y.getMonth(), y.getDate(), 0, 0, 0, 0);
      endDate = new Date(y.getFullYear(), y.getMonth(), y.getDate(), 23, 59, 59, 999);
    } else if (selectedPreset === "last_7_days") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (selectedPreset === "this_month") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (selectedPreset === "last_30_days") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (selectedPreset === "last_month") {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    } else if (selectedPreset === "this_year") {
      startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    }

    const currentPresetObj = presets.find(p => p.key === selectedPreset);
    const label = currentPresetObj ? currentPresetObj.label : "This Month";

    return { startDate, endDate, preset: selectedPreset, label };
  }, [selectedPreset]);

  return (
    <div className="scrollable-dashboard">
      <div className="dashboard-content">
        <header className="page-header dashboard-page-header">
          <div>
            <h1 className="page-title">Super Admin Dashboard 👋</h1>
            <p className="page-subtitle">Welcome back! Here&apos;s what&apos;s happening on the platform today.</p>
          </div>
          <div className="page-actions relative">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="btn-outline flex-row cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[var(--color-text-secondary)]" />
                {activeFilter.label}
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)]" />
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-50">
                {presets.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(p.key);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                      selectedPreset === p.key
                        ? "bg-violet-50 text-violet-700 font-bold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        <StatsCards dateRange={activeFilter} />

        {/* Row 1: Charts & System Health (40% / 40% / 20% split) */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <PlatformGrowthChart />
          </div>
          <div className="lg:col-span-2">
            <InstituteStatusChart />
          </div>
          <div className="lg:col-span-1">
            <SystemHealth />
          </div>
        </div>

        {/* Row 2: Registrations, Transactions & Quick Actions (40% / 40% / 20% split) */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <RecentInstituteRegistrations />
          </div>
          <div className="lg:col-span-2">
            <RecentTransactions />
          </div>
          <div className="lg:col-span-1">
            <QuickActions />
          </div>
        </div>

        {/* Row 3: Platform Usage & Support Tickets (60% / 40% split) */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-3">
            <PlatformUsageChart />
          </div>
          <div className="lg:col-span-2">
            <SupportTicketSummaryChart />
          </div>
        </div>

        {/* Row 4: Top Performing Institutes (100% width) */}
        <div>
          <TopPerformingInstitutes />
        </div>
      </div>
    </div>
  );
}
