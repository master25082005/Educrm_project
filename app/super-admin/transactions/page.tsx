"use client";

import React, { useMemo, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import styles from "./page.module.css";
import {
  IndianRupee,
  Database,
  CheckCircle,
  XCircle,
  CornerDownLeft,
  Download,
  Search,
  Eye,
  RefreshCw,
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
    title: "Total Transactions",
    value: "0",
    growth: "",
    isPositive: true,
    icon: Database,
    iconBgClass: "bg-purple-100",
    iconColorClass: "text-purple-600",
    hoverClass: "hover:border-purple-300 hover:shadow-[0_10px_20px_-5px_rgba(147,51,234,0.15)]",
  },
  {
    title: "Successful",
    value: "0",
    growth: "",
    isPositive: true,
    icon: CheckCircle,
    iconBgClass: "bg-emerald-100",
    iconColorClass: "text-emerald-600",
    hoverClass: "hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.15)]",
  },
  {
    title: "Failed",
    value: "0",
    growth: "",
    isPositive: false,
    icon: XCircle,
    iconBgClass: "bg-red-100",
    iconColorClass: "text-red-600",
    hoverClass: "hover:border-red-300 hover:shadow-[0_10px_20px_-5px_rgba(239,68,68,0.15)]",
  },
  {
    title: "Total Amount (MRR)",
    value: "₹ 0",
    growth: "",
    isPositive: true,
    icon: IndianRupee,
    iconBgClass: "bg-amber-100",
    iconColorClass: "text-amber-500",
    hoverClass: "hover:border-amber-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.15)]",
  },
  {
    title: "Refunded Amount",
    value: "₹ 0",
    growth: "",
    isPositive: false,
    icon: CornerDownLeft,
    iconBgClass: "bg-blue-100",
    iconColorClass: "text-blue-500",
    hoverClass: "hover:border-blue-300 hover:shadow-[0_10px_20px_-5px_rgba(59,130,246,0.15)]",
  },
];

const statusClassMap: Record<string, string> = {
  Success: "bg-emerald-50 text-emerald-600 border border-emerald-100",
  Failed: "bg-rose-50 text-rose-600 border border-rose-100",
  Refunded: "bg-indigo-50 text-indigo-600 border border-indigo-100"
};

const typeClassMap: Record<string, string> = {
  Subscription: "bg-purple-50 text-purple-600 border border-purple-100",
  "Setup Fee": "bg-blue-50 text-blue-600 border border-blue-100",
  Refund: "bg-amber-50 text-amber-600 border border-amber-100",
  "Add-on": "bg-emerald-50 text-emerald-600 border border-emerald-100"
};

const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute": { icon: Building2, bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy": { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute": { icon: BookOpen, bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center": { icon: Award, bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub": { icon: Laptop, bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute": { icon: Target, bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy": { icon: Leaf, bg: "#65a30d", color: "#ffffff" },
  "Learn & Grow Institute": { icon: TrendingUp, bg: "#0d9488", color: "#ffffff" },
  "Knowledge Point": { icon: Compass, bg: "#0284c7", color: "#ffffff" },
  "Bright Future Institute": { icon: Sparkles, bg: "#db2777", color: "#ffffff" }
};

const renderPaymentMethod = (method: string) => {
  const cleanMethod = method.replace("••••", "").trim();
  const parts = cleanMethod.split(/\s+/);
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
  } else if (brand.toLowerCase() === "razorpay") {
    iconColor = "text-blue-500 font-bold text-[11px]";
    brandName = "Razorpay";
  } else if (brand.toLowerCase() === "upi") {
    iconColor = "text-teal-600 font-bold text-[11px]";
    brandName = "UPI";
  }

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
      <span className={iconColor}>{brandName}</span>
      {mask && <span className="text-[10px] text-slate-400 shrink-0">•••• {mask}</span>}
    </div>
  );
};

export default function SuperAdminTransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>(initialStats);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function loadTransactions() {
      try {
        const { data, error } = await supabase
          .from("transactions")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          console.warn("Error loading transactions:", error);
          setTransactions([]);
          setStats(initialStats);
        } else if (data) {
          if (data.length === 0) {
            setTransactions([]);
            setStats(initialStats);
            return;
          }

          const formatted = data.map((item: any) => {
            const d = new Date(item.created_at);
            const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + 
                            " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

            let statusVal = item.status;
            if (statusVal === "Paid") statusVal = "Success";

            return {
              id: item.id,
              transactionId: item.invoice_id || `TXN-${item.id.substring(0, 8)}`,
              institute: item.institute_name || "N/A",
              type: item.plan_name === "Setup Fee" ? "Setup Fee" : "Subscription",
              description: `${item.plan_name || 'Standard'} Plan Subscription`,
              amount: (statusVal === "Refunded" ? "- " : "") + "₹ " + Number(item.amount || 0).toLocaleString("en-IN"),
              paymentMethod: item.payment_method || "UPI",
              status: statusVal || "Success",
              date: dateStr
            };
          });
          setTransactions(formatted);

          const total = data.length;
          const successful = data.filter((item: any) => item.status === "Paid" || item.status === "Success").length;
          const failed = data.filter((item: any) => item.status === "Failed").length;
          const totalRevenue = data
            .filter((item: any) => item.status === "Paid" || item.status === "Success")
            .reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
          const refunded = data
            .filter((item: any) => item.status === "Refunded")
            .reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);

          setStats([
            { ...initialStats[0], value: total.toString(), growth: "" },
            { ...initialStats[1], value: successful.toString(), growth: "" },
            { ...initialStats[2], value: failed.toString(), growth: "" },
            { ...initialStats[3], value: `₹ ${totalRevenue.toLocaleString("en-IN")}`, growth: "" },
            { ...initialStats[4], value: `₹ ${refunded.toLocaleString("en-IN")}`, growth: "" }
          ]);
        }
      } catch (err) {
        console.error("Unexpected error:", err);
        setTransactions([]);
        setStats(initialStats);
      }
    }

    loadTransactions();

    const channel = supabase
      .channel("transactions-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => {
        loadTransactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    const searchStr = query.toLowerCase();
    return transactions.filter((transaction) => {
      return (
        searchStr === "" ||
        [transaction.transactionId, transaction.institute, transaction.description, transaction.amount].some((value) =>
          value && value.toLowerCase().includes(searchStr)
        )
      );
    });
  }, [transactions, query]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const visibleTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className={styles.pageContainer}>
      <header className={styles.headerContainer}>
        <div className={styles.headerLeft}>
          <span className={styles.headerIcon} aria-hidden>
            <IndianRupee />
          </span>
          <div>
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">Track and monitor all transactions, billing statements, and subscription receipts.</p>
          </div>
        </div>
        <div className={styles.pageActions}>
          <button type="button" className="btn-outline" onClick={() => window.alert("Transaction report export prepared")}>
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </header>

      <div className="mb-4 grid gap-3 xl:grid-cols-5 lg:grid-cols-3 md:grid-cols-2">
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
                  {stat.growth && (
                    <p className={`mt-1 text-xs font-medium leading-tight ${stat.isPositive ? 'text-emerald-600' : 'text-orange-500'}`}>
                      {stat.isPositive ? '↑' : '↓'} {stat.growth}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mb-1.5 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm" aria-label="Transaction search">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search by transaction ID, institute name, plan or description..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: "3%" }}><input type="checkbox" aria-label="Select all transactions" /></th>
                <th style={{ width: "11%" }}>Transaction ID</th>
                <th style={{ width: "19%" }}>Institute</th>
                <th style={{ width: "9%" }}>Type</th>
                <th style={{ width: "19%" }}>Description</th>
                <th style={{ width: "9%" }}>Amount</th>
                <th style={{ width: "11%" }}>Payment Method</th>
                <th style={{ width: "9%" }}>Status</th>
                <th style={{ width: "12%" }}>Date & Time</th>
                <th style={{ width: "8%" }} className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleTransactions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-3 py-8 text-center text-sm text-gray-500">
                    No transactions found. Adjust filters or search terms.
                  </td>
                </tr>
              ) : (
                visibleTransactions.map((row) => {
                  const parts = row.date.split(" ");
                  const datePart = parts.slice(0, 3).join(" ");
                  const timePart = parts.slice(3).join(" ");

                  const isRefund = row.amount.startsWith("-") || row.type === "Refund";
                  const cleanAmount = isRefund && !row.amount.startsWith("-") ? `-${row.amount}` : row.amount;

                  const theme = logoMap[row.institute] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                  const LogoIcon = theme.icon;

                  const code = row.code || "INST-1000";
                  const invoice = row.invoice || row.transactionId || "INV-2025-0000";

                  return (
                    <tr key={row.id}>
                      <td><input type="checkbox" aria-label={`Select ${row.transactionId}`} /></td>
                      <td className="text-slate-800 font-medium">{row.transactionId}</td>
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
                            <span className="text-[10px] text-slate-400 leading-tight">{code}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-bold border ${typeClassMap[row.type] || "bg-gray-100 text-gray-700"}`}>
                          {row.type}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-col min-w-0 gap-1">
                          <span className="text-[12px] font-medium text-slate-800 leading-tight truncate">{row.description}</span>
                          <span className="text-[10px] text-slate-400 leading-tight">{invoice}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`font-bold text-[12px] ${isRefund ? "text-red-500" : "text-slate-800"}`}>
                          {cleanAmount}
                        </span>
                      </td>
                      <td>{renderPaymentMethod(row.paymentMethod)}</td>
                      <td>
                        <span className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-bold border ${statusClassMap[row.status] || "bg-gray-100 text-gray-700"}`}>
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-col gap-1">
                          <span className="text-[12px] font-medium text-slate-700 leading-tight">{datePart}</span>
                          <span className="text-[10px] text-slate-400 leading-tight">{timePart}</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            aria-label={`View ${row.transactionId}`}
                            onClick={() => window.alert(`Viewing transaction ${row.transactionId}`)}
                          >
                            <Eye />
                          </button>
                          {row.status === "Failed" ? (
                            <button
                              type="button"
                              aria-label={`Retry transaction ${row.transactionId}`}
                              onClick={() => window.alert(`Retrying transaction ${row.transactionId}`)}
                            >
                              <RefreshCw />
                            </button>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Download receipt for ${row.transactionId}`}
                              onClick={() => window.alert(`Downloading receipt for ${row.transactionId}`)}
                            >
                              <Download />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <footer className={styles.tableFooter}>
          <span>Showing {visibleTransactions.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length} transactions</span>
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
