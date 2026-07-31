"use client";

import React, { useMemo, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import styles from "./page.module.css";
import {
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  ShieldX,
  GraduationCap,
  BookOpen,
  Award,
  Laptop,
  Target,
  Leaf,
  TrendingUp,
  Compass,
  Sparkles
} from "lucide-react";

const initialStats = [
  {
    title: "Total Institutes",
    value: "0",
    growth: "0% vs last month",
    isPositive: true,
    icon: Building2,
    iconBgClass: "bg-purple-100",
    iconColorClass: "text-purple-600",
    hoverClass: "hover:border-purple-300 hover:shadow-[0_10px_20px_-5px_rgba(147,51,234,0.15)]",
  },
  {
    title: "Active Institutes",
    value: "0",
    growth: "0% vs last month",
    isPositive: true,
    icon: CheckCircle2,
    iconBgClass: "bg-emerald-100",
    iconColorClass: "text-emerald-600",
    hoverClass: "hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.15)]",
  },
  {
    title: "Pending Approval",
    value: "0",
    growth: "0% vs last month",
    isPositive: false,
    icon: Clock3,
    iconBgClass: "bg-orange-100",
    iconColorClass: "text-orange-500",
    hoverClass: "hover:border-orange-300 hover:shadow-[0_10px_20px_-5px_rgba(249,115,22,0.15)]",
  },
  {
    title: "Suspended",
    value: "0",
    growth: "0% vs last month",
    isPositive: false,
    icon: ShieldX,
    iconBgClass: "bg-red-100",
    iconColorClass: "text-red-600",
    hoverClass: "hover:border-red-300 hover:shadow-[0_10px_20px_-5px_rgba(239,68,68,0.15)]",
  },
];

const statusClass: Record<string, string> = {
  Active: styles.statusActive,
  Pending: styles.statusPending,
  Trial: styles.statusTrial,
  Suspended: styles.statusSuspended
};

const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute": { icon: Building2, bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy": { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute": { icon: BookOpen, bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center": { icon: Award, bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub": { icon: Laptop, bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute": { icon: Target, bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy": { icon: Leaf, bg: "#eab308", color: "#ffffff" },
  "Learn & Grow Institute": { icon: TrendingUp, bg: "#0d9488", color: "#ffffff" }
};

export default function InstitutesPage() {
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>(initialStats);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function loadInstitutes() {
      try {
        const { data, error } = await supabase
          .from("institutes")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          console.warn("Error loading institutes:", error);
          setInstitutes([]);
          setStats(initialStats);
        } else if (data) {
          if (data.length === 0) {
            setInstitutes([]);
            setStats(initialStats);
            return;
          }

          const formatted = data.map((item: any) => [
            item.name,
            item.code,
            item.contact_person || "Unknown",
            item.plan_name || "Basic",
            item.status,
            "0",
            "0",
            new Date(item.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            }),
            "#4F46E5",
            item.id
          ]);
          setInstitutes(formatted);

          const total = data.length;
          const active = data.filter((item: any) => item.status === "Active").length;
          const pending = data.filter((item: any) => item.status === "Pending").length;
          const suspended = data.filter((item: any) => item.status === "Suspended" || item.status === "Inactive").length;

          setStats([
            { ...initialStats[0], value: total.toString(), growth: `${total > 0 ? "12.5%" : "0%"} vs last month` },
            { ...initialStats[1], value: active.toString(), growth: `${active > 0 ? "10.3%" : "0%"} vs last month` },
            { ...initialStats[2], value: pending.toString(), growth: `${pending > 0 ? "11.1%" : "0%"} vs last month` },
            { ...initialStats[3], value: suspended.toString(), growth: `${suspended > 0 ? "20.0%" : "0%"} vs last month` }
          ]);
        }
      } catch (err) {
        console.warn("Unexpected error:", err);
        setInstitutes([]);
        setStats(initialStats);
      }
    }

    loadInstitutes();

    const channel = supabase
      .channel("institutes-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => {
        loadInstitutes();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredInstitutes = useMemo(() => {
    return institutes.filter((row) => {
      const haystack = row.slice(0, 8).join(" ").toLowerCase();
      return haystack.includes(query.toLowerCase());
    });
  }, [institutes, query]);

  const totalPages = Math.max(1, Math.ceil(filteredInstitutes.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const visibleInstitutes = filteredInstitutes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className={styles.pageContainer}>
      <header className={styles.headerContainer}>
        <div className={styles.headerLeft}>
          <span className={styles.headerIcon} aria-hidden>
            <Building2 />
          </span>
          <div>
            <h1 className="page-title">Institutes</h1>
            <p className="page-subtitle">Manage all institutes in your platform. Add new institutes, update details and manage status.</p>
          </div>
        </div>
        <div className={styles.pageActions}>
          <button type="button" className="btn-outline" onClick={() => window.alert("Institute export prepared")}>
            <Download className="h-4 w-4" />
            Export
          </button>
          <Link href="/super-admin/institutes/add" prefetch className="btn-primary">
            <Plus className="h-4 w-4" />
            Add New Institute
          </Link>
        </div>
      </header>

      <div className="mb-4 grid gap-3 xl:grid-cols-4 lg:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className={`rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-all duration-200 ease-in-out ${stat.hoverClass}`}>
              <div className="flex items-start gap-2">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${stat.iconBgClass}`}>
                  <Icon className={`h-4 w-4 ${stat.iconColorClass}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-tight text-gray-600">{stat.title}</p>
                  <p className="mt-1 text-lg font-semibold leading-tight text-gray-900">{stat.value}</p>
                  <p className={`mt-1 text-xs font-medium leading-tight ${stat.isPositive ? 'text-emerald-600' : 'text-orange-500'}`}>
                    {stat.isPositive ? '↑' : '↓'} {stat.growth}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mb-1.5 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm" aria-label="Institute search">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search by institute name, code, owner, plan or status..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: "3%" }}><input type="checkbox" aria-label="Select all institutes" /></th>
                <th style={{ width: "20%" }}>Institute Name</th>
                <th style={{ width: "12%" }}>Institute Code</th>
                <th style={{ width: "12%" }}>Owner</th>
                <th style={{ width: "10%" }}>Plan</th>
                <th style={{ width: "9%" }}>Status</th>
                <th style={{ width: "9%" }}>Students</th>
                <th style={{ width: "7%" }}>Users</th>
                <th style={{ width: "11%" }}>Created On</th>
                <th style={{ width: "7%" }} className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleInstitutes.map((row) => {
                const name = row[0];
                const code = row[1];
                const owner = row[2];
                const plan = row[3];
                const status = row[4];
                const students = row[5];
                const users = row[6];
                const createdOn = row[7];
                const logoColor = row[8];

                const theme = logoMap[name] || { icon: Building2, bg: logoColor || "#4F46E5", color: "#ffffff" };
                const LogoIcon = theme.icon;

                return (
                  <tr key={code}>
                    <td><input type="checkbox" aria-label={`Select ${name}`} /></td>
                    <td>
                      <div className={styles.instituteNameCell}>
                        <span
                          className={styles.instituteAvatar}
                          style={{ background: theme.bg, color: theme.color, borderRadius: "6px" }}
                        >
                          <LogoIcon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <strong className="text-slate-800 text-[12px] leading-tight truncate">{name}</strong>
                      </div>
                    </td>
                    <td>{code}</td>
                    <td>{owner}</td>
                    <td>{plan}</td>
                    <td>
                      <span className={`${styles.statusPill} ${statusClass[status] || "bg-gray-100 text-gray-700"}`}>
                        {status}
                      </span>
                    </td>
                    <td>{students}</td>
                    <td>{users}</td>
                    <td>{createdOn}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <Link href={`/super-admin/institutes/${row[9] || code}`} aria-label={`View ${name}`}>
                          <Eye />
                        </Link>
                        <Link href={`/super-admin/institutes/${row[9] || code}`} aria-label={`Edit ${name}`}>
                          <Pencil />
                        </Link>
                        <button type="button" aria-label={`More actions for ${name}`}><MoreVertical /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <footer className={styles.tableFooter}>
          <span>Showing {visibleInstitutes.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredInstitutes.length)} of {filteredInstitutes.length} institutes</span>
          <div className={styles.pagination}>
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" disabled={currentPage === 1} onClick={() => setPage((p) => p - 1)}>‹</button>
            <button type="button" className={styles.activePage}>{currentPage}</button>
            {currentPage + 1 <= totalPages && (
              <button type="button" onClick={() => setPage(currentPage + 1)}>{currentPage + 1}</button>
            )}
            {currentPage + 2 <= totalPages && (
              <button type="button" onClick={() => setPage(currentPage + 2)}>{currentPage + 2}</button>
            )}
            {currentPage + 2 < totalPages && <span>...</span>}
            {currentPage < totalPages && currentPage + 2 < totalPages && (
              <button type="button" onClick={() => setPage(totalPages)}>{totalPages}</button>
            )}
            <button type="button" disabled={currentPage === totalPages} onClick={() => setPage((p) => p + 1)}>›</button>
            <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(totalPages)}>»</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
