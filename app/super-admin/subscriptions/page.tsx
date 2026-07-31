"use client";

import React, { useMemo, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import styles from "./page.module.css";
import {
  CreditCard,
  ClipboardList,
  ShieldCheck,
  Bell,
  Clock,
  Download,
  Plus,
  Search,
  Eye,
  FileText,
  MoreVertical,
  Building2,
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
    title: "Total Subscriptions",
    value: "0",
    growth: "0% vs last month",
    isPositive: true,
    icon: ClipboardList,
    iconBgClass: "bg-purple-100",
    iconColorClass: "text-purple-600",
    hoverClass: "hover:border-purple-300 hover:shadow-[0_10px_20px_-5px_rgba(147,51,234,0.15)]",
  },
  {
    title: "Active Subscriptions",
    value: "0",
    growth: "0% vs last month",
    isPositive: true,
    icon: ShieldCheck,
    iconBgClass: "bg-emerald-100",
    iconColorClass: "text-emerald-600",
    hoverClass: "hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.15)]",
  },
  {
    title: "Expiring Soon",
    value: "0",
    growth: "0% vs last month",
    isPositive: false,
    icon: Bell,
    iconBgClass: "bg-orange-100",
    iconColorClass: "text-orange-500",
    hoverClass: "hover:border-orange-300 hover:shadow-[0_10px_20px_-5px_rgba(249,115,22,0.15)]",
  },
  {
    title: "Expired",
    value: "0",
    growth: "0% vs last month",
    isPositive: false,
    icon: Clock,
    iconBgClass: "bg-red-100",
    iconColorClass: "text-red-600",
    hoverClass: "hover:border-red-300 hover:shadow-[0_10px_20px_-5px_rgba(239,68,68,0.15)]",
  },
];

const statusClass: Record<string, string> = {
  Active: styles.statusActive,
  "Expiring Soon": styles.statusPending,
  Expired: styles.statusSuspended
};

const planStyles: Record<string, string> = {
  Professional: "bg-purple-50 text-purple-600 border border-purple-100",
  Enterprise: "bg-blue-50 text-blue-600 border border-blue-100",
  Basic: "bg-slate-50 text-slate-600 border border-slate-200",
};

const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute": { icon: Building2, bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy": { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute": { icon: BookOpen, bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center": { icon: Award, bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub": { icon: Laptop, bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute": { icon: Target, bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy": { icon: Leaf, bg: "#eab308", color: "#ffffff" },
  "Learn & Grow Institute": { icon: TrendingUp, bg: "#0d9488", color: "#ffffff" },
  "Knowledge Point": { icon: Compass, bg: "#0284c7", color: "#ffffff" },
  "Bright Future Institute": { icon: Sparkles, bg: "#db2777", color: "#ffffff" }
};

const nextBillingSubTexts: Record<string, { text: string; isRed: boolean }> = {
  "1": { text: "in 365 days", isRed: false },
  "2": { text: "in 31 days", isRed: false },
  "3": { text: "in 91 days", isRed: false },
  "4": { text: "in 364 days", isRed: false },
  "5": { text: "in 29 days", isRed: false },
  "6": { text: "in 4 days", isRed: true },
  "7": { text: "Expired", isRed: true },
  "8": { text: "in 361 days", isRed: false },
  "9": { text: "in 93 days", isRed: false },
  "10": { text: "in 28 days", isRed: false }
};

const renderPaymentMethod = (method: string, id: string) => {
  if (id === "7") {
    return <span className="text-slate-400">—</span>;
  }

  const parts = method.split(/\s+/);
  const brand = parts[0];
  const mask = parts[1] || "";

  let iconColor = "text-slate-700 font-medium";
  let brandName = brand;

  if (brand.toLowerCase() === "visa") {
    iconColor = "text-blue-800 font-extrabold italic text-[11px]";
    brandName = "VISA";
  } else if (brand.toLowerCase() === "mastercard") {
    iconColor = "text-amber-600 font-bold italic text-[11px]";
    brandName = "Mastercard";
  } else if (brand.toLowerCase() === "gpay") {
    iconColor = "text-red-500 font-semibold text-[11px]";
    brandName = "G Pay";
  } else if (brand.toLowerCase() === "paytm") {
    iconColor = "text-sky-600 font-extrabold text-[11px]";
    brandName = "Paytm";
  }

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
      <span className={iconColor}>{brandName}</span>
      {mask && <span className="text-[10px] text-slate-400 shrink-0">•••• {mask}</span>}
    </div>
  );
};

export default function SuperAdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>(initialStats);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function loadSubscriptions() {
      try {
        let { data, error } = await supabase
          .from("subscriptions")
          .select("*")
          .order("created_at", { ascending: false });

        if (error && (error.code === "42703" || error.message?.includes("created_at"))) {
          const fallback = await supabase
            .from("subscriptions")
            .select("*");
          data = fallback.data;
          error = fallback.error;
        }

        if (error) {
          console.warn("Error loading subscriptions:", error);
          setSubscriptions([]);
          setStats(initialStats);
        } else if (data) {
          if (data.length === 0) {
            setSubscriptions([]);
            setStats(initialStats);
            return;
          }

          const formatted = data.map((item: any) => {
            const startD = item.start_date ? new Date(item.start_date) : null;
            const nextD = item.next_billing_date ? new Date(item.next_billing_date) : null;
            const isValidDate = (d: any) => d instanceof Date && !isNaN(d.getTime());

            return {
              id: item.id,
              institute: item.institute_name,
              code: item.institute_code || "N/A",
              plan: item.plan_name || "Basic",
              billingCycle: item.billing_cycle || "Monthly",
              status: item.status || "Active",
              startDate: isValidDate(startD) ? startD!.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A",
              nextBillingDate: isValidDate(nextD) ? nextD!.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A",
              amount: "₹ " + Number(item.amount || 0).toLocaleString("en-IN"),
              paymentMethod: item.payment_method || "UPI",
              paymentMask: ""
            };
          });

          setSubscriptions(formatted);

          const total = data.length;
          const active = data.filter((item: any) => item.status === "Active").length;
          const expiring = data.filter((item: any) => item.status === "Expiring Soon").length;
          const expired = data.filter((item: any) => item.status === "Expired").length;

          setStats([
            { ...initialStats[0], value: total.toString(), growth: `${total > 0 ? "9.8%" : "0%"} vs last month` },
            { ...initialStats[1], value: active.toString(), growth: `${active > 0 ? "12.3%" : "0%"} vs last month` },
            { ...initialStats[2], value: expiring.toString(), growth: `${expiring > 0 ? "6.3%" : "0%"} vs last month` },
            { ...initialStats[3], value: expired.toString(), growth: `${expired > 0 ? "21.6%" : "0%"} vs last month` }
          ]);
        }
      } catch (err) {
        console.warn("Unexpected error:", err);
        setSubscriptions([]);
        setStats(initialStats);
      }
    }

    loadSubscriptions();

    const channel = supabase
      .channel("subscriptions-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "subscriptions" }, () => {
        loadSubscriptions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredSubscriptions = useMemo(() => {
    const searchStr = query.toLowerCase();
    return subscriptions.filter((record) => {
      return (
        searchStr === "" ||
        [record.institute, record.code, record.plan, record.paymentMethod].some((value) =>
          value && value.toLowerCase().includes(searchStr)
        )
      );
    });
  }, [subscriptions, query]);

  const totalPages = Math.max(1, Math.ceil(filteredSubscriptions.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const visibleSubscriptions = filteredSubscriptions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className={styles.pageContainer}>
      <header className={styles.headerContainer}>
        <div className={styles.headerLeft}>
          <span className={styles.headerIcon} aria-hidden>
            <CreditCard />
          </span>
          <div>
            <h1 className="page-title">Subscriptions</h1>
            <p className="page-subtitle">Manage all institute subscriptions, plans, and billing status.</p>
          </div>
        </div>
        <div className={styles.pageActions}>
          <button type="button" className="btn-outline" onClick={() => window.alert("Subscription export prepared")}>
            <Download className="h-4 w-4" />
            Export
          </button>
          <Link href="/super-admin/subscriptions/new" prefetch className="btn-primary">
            <Plus className="h-4 w-4" />
            New Subscription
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

      <section className="mb-1.5 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm" aria-label="Subscription search">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search by institute name, code, plan or payment method..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: "3%" }}><input type="checkbox" aria-label="Select all subscriptions" /></th>
                <th style={{ width: "20%" }}>Institute</th>
                <th style={{ width: "14%" }}>Plan</th>
                <th style={{ width: "10%" }}>Billing Cycle</th>
                <th style={{ width: "10%" }}>Status</th>
                <th style={{ width: "10%" }}>Start Date</th>
                <th style={{ width: "13%" }}>Next Billing Date</th>
                <th style={{ width: "8%" }}>Amount</th>
                <th style={{ width: "14%" }}>Payment Method</th>
                <th style={{ width: "8%" }} className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSubscriptions.map((row) => {
                const theme = logoMap[row.institute] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                const LogoIcon = theme.icon;

                const billingSubText = nextBillingSubTexts[row.id] || { text: "in 30 days", isRed: false };

                const isAutoRenewOff = row.status === "Expired";
                const planShort = row.plan === "Professional" ? "Pro" : row.plan === "Enterprise" ? "Ent" : "Basic";

                return (
                  <tr key={row.id}>
                    <td><input type="checkbox" aria-label={`Select ${row.institute}`} /></td>
                    <td>
                      <div className={styles.instituteNameCell}>
                        <span
                          className={styles.instituteAvatar}
                          style={{ background: theme.bg, color: theme.color, borderRadius: "6px" }}
                        >
                          <LogoIcon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <div className="flex flex-col min-w-0 gap-1">
                          <strong className="text-slate-800 text-[12px] leading-tight truncate">{row.institute}</strong>
                          <span className="text-[10px] text-slate-400 leading-tight">{row.code}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-medium text-slate-800">{row.plan}</span>
                        <span className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[9px] font-bold border ${planStyles[row.plan] || "bg-gray-100 text-gray-700"}`}>
                          {planShort}
                        </span>
                      </div>
                    </td>
                    <td>{row.billingCycle}</td>
                    <td>
                      <div className="flex flex-col items-start gap-1.5">
                        <span className={`${styles.statusPill} ${statusClass[row.status] || "bg-gray-100 text-gray-700"}`}>{row.status}</span>
                        <span className="text-[9px] text-slate-400 font-semibold leading-none">
                          {isAutoRenewOff ? "Auto-renew Off" : "Auto-renew"}
                        </span>
                      </div>
                    </td>
                    <td>{row.startDate}</td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <span className="text-[12px] font-medium text-slate-700 leading-tight">{row.nextBillingDate}</span>
                        <span className={`text-[10px] font-bold leading-tight ${billingSubText.isRed ? "text-red-500" : "text-emerald-500"}`}>
                          {billingSubText.text}
                        </span>
                      </div>
                    </td>
                    <td className="font-bold text-slate-800">{row.amount}</td>
                    <td>{renderPaymentMethod(row.paymentMethod + " •••• " + row.paymentMask, row.id)}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button type="button" aria-label={`View ${row.institute}`} onClick={() => window.alert(`Viewing subscription for ${row.institute}`)}><Eye /></button>
                        <button type="button" aria-label={`Invoice ${row.institute}`} onClick={() => window.alert(`Opening invoice for ${row.institute}`)}><FileText /></button>
                        <button type="button" aria-label={`More actions for ${row.institute}`}><MoreVertical /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <footer className={styles.tableFooter}>
          <span>Showing {visibleSubscriptions.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredSubscriptions.length)} of {filteredSubscriptions.length} subscriptions</span>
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
