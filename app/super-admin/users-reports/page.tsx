"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import {
  Calendar,
  Download,
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  ShieldCheck,
  UserX,
  ChevronDown,
  Info,
  Eye,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";

import {
  UserGrowthChart,
  UsersByRoleChart,
  UsersByStatusChart
} from "./UsersReportsCharts";

// KPI Card Sub-component
function AnalyticsKpiCard({
  title,
  value,
  subtext,
  positive = true,
  icon: Icon,
  iconColor,
  iconBg,
  noTrendColor = false
}: {
  title: string;
  value: string;
  subtext: string;
  positive?: boolean;
  icon: any;
  iconColor: string;
  iconBg: string;
  noTrendColor?: boolean;
}) {
  const isUp = subtext.startsWith("▲");
  const isDown = subtext.startsWith("▼");

  return (
    <div className="flex items-center gap-3 bg-white rounded-2xl border border-slate-100 p-2.5 shadow-xs hover:shadow-sm hover:border-slate-200 transition duration-200">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition duration-300"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">{title}</p>
        <p className="text-[17px] font-extrabold text-slate-800 leading-none mt-1">{value}</p>
        <div className="flex items-center gap-0.5 mt-1 text-[9px] font-semibold leading-none">
          {noTrendColor ? (
            <span className="text-slate-400">{subtext}</span>
          ) : isUp ? (
            <span className="text-emerald-500">{subtext}</span>
          ) : isDown ? (
            <span className="text-rose-500">{subtext}</span>
          ) : subtext.includes("of total") ? (
            <span className={title.includes("Inactive") ? "text-amber-500" : "text-slate-400"}>
              {subtext}
            </span>
          ) : (
            <span className="text-slate-400">{subtext}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// Top Active User Row Sub-component
function ActiveUserRow({
  initials,
  name,
  email,
  role,
  roleColor,
  roleBg,
  activeTime,
  sessions
}: {
  initials: string;
  name: string;
  email: string;
  role: string;
  roleColor: string;
  roleBg: string;
  activeTime: string;
  sessions: number;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-b-0 hover:bg-slate-50/50 px-1 rounded transition duration-150">
      <div className="flex items-center gap-2 min-w-0">
        {/* Profile Avatar fallback using initials */}
        <div
          className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
          style={{ backgroundColor: roleBg, color: roleColor }}
        >
          {initials}
        </div>
        <div className="min-w-0 text-left">
          <p className="text-[11px] font-bold text-slate-800 leading-tight">{name}</p>
          <p className="text-[9.5px] text-slate-400 truncate leading-none mt-0.5">{email}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Role Badge */}
        <span
          className="shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-bold leading-none"
          style={{ backgroundColor: roleBg, color: roleColor }}
        >
          {role}
        </span>
        {/* Active Time */}
        <span className="text-[10px] font-semibold text-slate-600 w-14 text-center">{activeTime}</span>
        {/* Sessions */}
        <span className="text-[10px] font-bold text-slate-700 w-8 text-right pr-1">{sessions}</span>
      </div>
    </div>
  );
}

export default function UsersReportsPage() {
  const [activeTab, setActiveTab] = useState("Overview");

  return (
    <div className="flex h-[calc(100vh-var(--header-height)-4px)] min-h-0 w-full flex-col gap-3 bg-slate-50/50 p-4.5 overflow-hidden">
      {/* Page Header */}
      <header className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <Users className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-bold text-slate-800 leading-tight">Users Reports</h1>
            <p className="text-[11px] font-semibold text-slate-400">
              Comprehensive insights and analytics about your platform users.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Datepicker button */}
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-xs hover:bg-slate-50 transition cursor-pointer">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>May 16, 2025</span>
            <span className="text-slate-400 font-normal">→</span>
            <span>May 22, 2025</span>
            <ChevronDown className="ml-1 h-3.5 w-3.5 text-slate-400" />
          </button>
          {/* Export button */}
          <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-xs hover:bg-slate-50 transition cursor-pointer">
            <Download className="h-3.5 w-3.5 text-slate-400" />
            <span>Export Report</span>
          </button>
        </div>
      </header>

      {/* Navigation Tab Bar */}
      <div className="border-b border-slate-200 shrink-0">
        <div className="flex gap-6 -mb-px">
          {[
            "Overview",
            "User Growth",
            "User Activity",
            "User Engagement",
            "User Retention",
            "User Demographics",
            "Custom Reports",
          ].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2.5 text-[11px] font-bold transition cursor-pointer relative ${
                activeTab === tab
                  ? "text-violet-600 border-b-2 border-violet-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "Overview" ? (
        <>
          {/* Stat Cards (6 columns) */}
          <div className="grid grid-cols-6 gap-3 shrink-0">
            <AnalyticsKpiCard
              title="Total Users"
              value="2,543"
              subtext="All time"
              noTrendColor={true}
              icon={Users}
              iconColor="#6366f1"
              iconBg="rgba(99, 102, 241, 0.12)"
            />
            <AnalyticsKpiCard
              title="Active Users"
              value="1,842"
              subtext="72.5% of total"
              icon={UserCheck}
              iconColor="#10b981"
              iconBg="rgba(16, 185, 129, 0.12)"
            />
            <AnalyticsKpiCard
              title="New Users"
              value="342"
              subtext="▲ 15.3% vs May 9 - May 15"
              icon={UserPlus}
              iconColor="#3b82f6"
              iconBg="rgba(59, 130, 246, 0.12)"
            />
            <AnalyticsKpiCard
              title="Inactive Users"
              value="701"
              subtext="27.5% of total"
              icon={UserMinus}
              iconColor="#f59e0b"
              iconBg="rgba(245, 158, 11, 0.12)"
            />
            <AnalyticsKpiCard
              title="Verified Users"
              value="2,156"
              subtext="84.8% of total"
              icon={ShieldCheck}
              iconColor="#10b981"
              iconBg="rgba(16, 185, 129, 0.12)"
            />
            <AnalyticsKpiCard
              title="Banned Users"
              value="23"
              subtext="▼ 4 vs May 9 - May 15"
              icon={UserX}
              iconColor="#ef4444"
              iconBg="rgba(239, 68, 68, 0.12)"
            />
          </div>

          {/* Main Grid containing Charts */}
          <div className="flex-1 min-h-0 grid grid-rows-[1.1fr_1fr] gap-3">
            {/* Row 1: Three Charts side-by-side */}
            <div className="grid grid-cols-12 gap-3 min-h-0">
              <div className="col-span-4 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-xs flex flex-col min-h-0">
                <UserGrowthChart />
              </div>
              <div className="col-span-4 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-xs flex flex-col min-h-0">
                <UsersByRoleChart />
              </div>
              <div className="col-span-4 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-xs flex flex-col min-h-0">
                <UsersByStatusChart />
              </div>
            </div>

            {/* Row 2: User Overview Table & Top Active Users */}
            <div className="grid grid-cols-12 gap-3 min-h-0">
              {/* User Overview Table */}
              <div className="col-span-8 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-xs flex flex-col min-h-0 text-left">
                <div className="mb-2.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1">
                    <h3 className="text-sm font-bold text-slate-800">User Overview</h3>
                    <Info className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto">
                  <table className="w-full text-[10.5px]">
                    <thead>
                      <tr className="border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-1 text-left font-bold">User Role</th>
                        <th className="py-1 text-center font-bold">Total Users</th>
                        <th className="py-1 text-center font-bold">Active Users</th>
                        <th className="py-1 text-center font-bold">New Users</th>
                        <th className="py-1 text-center font-bold">Inactive Users</th>
                        <th className="py-1 text-center font-bold">Verified Users</th>
                        <th className="py-1 text-right font-bold pr-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {[
                        { role: "Students", total: "1,245", active: "985 (79.1%)", newU: "168 (13.5%)", inactive: "252 (20.2%)", verified: "1,102 (88.5%)" },
                        { role: "Teachers", total: "642", active: "512 (79.8%)", newU: "76 (11.8%)", inactive: "130 (20.2%)", verified: "598 (93.1%)" },
                        { role: "Institute Admins", total: "312", active: "278 (89.1%)", newU: "34 (10.9%)", inactive: "34 (10.9%)", verified: "309 (99.0%)" },
                        { role: "Parents", total: "208", active: "142 (68.3%)", newU: "42 (20.2%)", inactive: "66 (31.7%)", verified: "156 (75.0%)" },
                        { role: "Others", total: "136", active: "82 (60.3%)", newU: "22 (16.2%)", inactive: "54 (39.7%)", verified: "91 (66.9%)" }
                      ].map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="py-2 font-bold text-slate-700">{item.role}</td>
                          <td className="py-2 text-center font-semibold text-slate-600">{item.total}</td>
                          <td className="py-2 text-center font-bold text-emerald-500">{item.active}</td>
                          <td className="py-2 text-center font-bold text-blue-500">{item.newU}</td>
                          <td className="py-2 text-center font-bold text-amber-500">{item.inactive}</td>
                          <td className="py-2 text-center font-bold text-emerald-500">{item.verified}</td>
                          <td className="py-2 text-right pr-2">
                            <button className="h-6 w-6 inline-flex items-center justify-center rounded-lg border border-slate-100 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer text-slate-400">
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="border-t border-slate-100 pt-2 flex items-center justify-between shrink-0">
                  <span className="text-[10px] font-semibold text-slate-400">Showing 1 to 5 of 5 roles</span>
                  <div className="flex items-center gap-1">
                    <button className="flex h-5 w-5 items-center justify-center rounded border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 transition cursor-pointer disabled:opacity-40" disabled>
                      <ChevronsLeft className="h-3 w-3" />
                    </button>
                    <button className="flex h-5 w-5 items-center justify-center rounded border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 transition cursor-pointer disabled:opacity-40" disabled>
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <button className="flex h-5 w-5 items-center justify-center rounded bg-violet-600 text-white font-bold text-[10px] transition">
                      1
                    </button>
                    <button className="flex h-5 w-5 items-center justify-center rounded border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 transition cursor-pointer disabled:opacity-40" disabled>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                    <button className="flex h-5 w-5 items-center justify-center rounded border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 transition cursor-pointer disabled:opacity-40" disabled>
                      <ChevronsRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Top Active Users Card */}
              <div className="col-span-4 bg-white rounded-2xl border border-slate-100 p-3.5 shadow-xs flex flex-col min-h-0 text-left">
                <div className="mb-2 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1">
                    <h3 className="text-sm font-bold text-slate-800">Top Active Users</h3>
                    <Info className="h-3.5 w-3.5 text-slate-400 cursor-pointer" />
                  </div>
                  <button className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer">
                    <span>Last 7 Days</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>

                {/* Table Header mock for alignments */}
                <div className="flex justify-between border-b border-slate-100 pb-1 text-[8.5px] font-bold text-slate-400 uppercase tracking-wider mb-1 shrink-0">
                  <span className="pl-1">User</span>
                  <div className="flex gap-3">
                    <span className="w-14 text-center">Role</span>
                    <span className="w-14 text-center">Active Time</span>
                    <span className="w-8 text-right pr-1">Sessions</span>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto space-y-1">
                  <ActiveUserRow
                    initials="EJ"
                    name="Emma Johnson"
                    email="emma.johnson@greenfield.edu"
                    role="Student"
                    roleColor="#6366f1"
                    roleBg="rgba(99, 102, 241, 0.08)"
                    activeTime="12h 45m"
                    sessions={18}
                  />
                  <ActiveUserRow
                    initials="MB"
                    name="Dr. Michael Brown"
                    email="michael.brown@sunrise.edu"
                    role="Teacher"
                    roleColor="#10b981"
                    roleBg="rgba(16, 185, 129, 0.08)"
                    activeTime="10h 32m"
                    sessions={14}
                  />
                  <ActiveUserRow
                    initials="SD"
                    name="Sarah Davis"
                    email="sarah.davis@apex.edu"
                    role="Inst. Admin"
                    roleColor="#f59e0b"
                    roleBg="rgba(245, 158, 11, 0.08)"
                    activeTime="8h 21m"
                    sessions={11}
                  />
                  <ActiveUserRow
                    initials="JW"
                    name="James Wilson"
                    email="james.wilson@student.edu"
                    role="Student"
                    roleColor="#6366f1"
                    roleBg="rgba(99, 102, 241, 0.08)"
                    activeTime="7h 18m"
                    sessions={9}
                  />
                  <ActiveUserRow
                    initials="OM"
                    name="Olivia Martinez"
                    email="olivia.martinez@futurevision.edu"
                    role="Teacher"
                    roleColor="#10b981"
                    roleBg="rgba(16, 185, 129, 0.08)"
                    activeTime="6h 47m"
                    sessions={8}
                  />
                </div>

                <div className="border-t border-slate-100 pt-2 text-center shrink-0">
                  <button className="text-[10px] font-bold text-[#6366f1] hover:underline cursor-pointer">
                    View full report →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Info Notice Footer */}
          <div className="flex items-center gap-2 rounded-xl bg-blue-50/50 border border-blue-100 px-3.5 py-1.5 text-[10.5px] text-blue-700 font-semibold shrink-0 text-left">
            <Info className="h-4 w-4 text-blue-500 shrink-0" />
            <span>
              All times are shown in your local time zone. Report data is updated every 30 minutes.
            </span>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-xs">
          <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100 shadow-xs">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">{activeTab}</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
            This section is currently under development. User details will be populated shortly.
          </p>
        </div>
      )}
    </div>
  );
}
