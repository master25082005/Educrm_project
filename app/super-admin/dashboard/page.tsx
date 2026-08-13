"use client";

import React from "react";
import Link from "next/link";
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

import { Calendar, Download, ChevronDown } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="scrollable-dashboard">
      <div className="dashboard-content">
        <header className="page-header dashboard-page-header">
          <div>
            <h1 className="page-title">Super Admin Dashboard 👋</h1>
            <p className="page-subtitle">Welcome back! Here&apos;s what&apos;s happening on the platform today.</p>
          </div>
          <div className="page-actions">
            <button type="button" className="btn-outline flex-row">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[var(--color-text-secondary)]" />
                May 16 - May 22, 2025
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--color-text-secondary)]" />
            </button>
            <Link href="/super-admin/transactions" prefetch className="btn-primary">
              <Download className="h-4 w-4" />
              Transactions Ledger
            </Link>
          </div>
        </header>

        <StatsCards />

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
