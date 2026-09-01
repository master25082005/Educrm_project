import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import {
  Building2,
  Megaphone,
  Users,
  Settings,
  BarChart3,
  ArrowUp,
  Headphones,
  Shield
} from "lucide-react";

const statusStyles = {
  Active: "bg-emerald-100 text-emerald-700",
  Trial: "bg-blue-100 text-blue-700",
  Pending: "bg-amber-100 text-amber-700",
  Success: "bg-emerald-100 text-emerald-700",
  PendingTx: "bg-amber-100 text-amber-700"
} as const;

export function RecentInstituteRegistrations() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRegistrations() {
      try {
        const { data, error } = await supabase
          .from("institutes")
          .select("name, contact_person, plan_name, status, created_at")
          .order("created_at", { ascending: false })
          .limit(5);

        if (error) {
          console.warn("Error fetching registrations:", error);
          setRegistrations([]);
        } else {
          setRegistrations((data || []).map((item: any) => ({
            name: item.name,
            owner: item.contact_person || "Unknown",
            plan: item.plan_name || "Basic",
            status: item.status === "Suspended" ? "Pending" : item.status,
            date: new Date(item.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })
          })));
        }
      } catch (err) {
        console.warn("Unexpected error fetching registrations:", err);
        setRegistrations([]);
      } finally {
        setLoading(false);
      }
    }

    fetchRegistrations();

    const channel = supabase
      .channel("recent-institutes-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => {
        fetchRegistrations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="crm-card p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
        <h3 className="compact-card-title font-semibold text-[12px] text-[var(--color-text)]">Recent Institute Registrations</h3>
        <Link href="/super-admin/institutes" className="text-[10px] font-semibold text-[var(--color-primary)] hover:underline">View All</Link>
      </div>
      <div className="w-full overflow-hidden">
        <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[10px]">
          <thead>
            <tr className="text-[9px] uppercase tracking-wider text-[var(--color-text-secondary)]">
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[30%]">Institute Name</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[20%]">Owner</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[17%]">Plan</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[15%]">Status</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[18%]">Registered On</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-2.5 py-4 text-center text-slate-400">Loading registrations...</td>
              </tr>
            ) : registrations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2.5 py-4 text-center text-slate-400">No registrations found.</td>
              </tr>
            ) : (
              registrations.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] font-semibold text-[var(--color-text)] truncate">{row.name}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.owner}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.plan}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)]">
                    <span className={`inline-flex rounded px-1.5 py-0.5 text-[8px] font-bold ${statusStyles[row.status as keyof typeof statusStyles] || 'bg-slate-100 text-slate-700'}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RecentTransactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const { data, error } = await supabase
          .from("transactions")
          .select("invoice_id, institute_name, amount, plan_name, status")
          .order("created_at", { ascending: false })
          .limit(5);

        if (error) {
          console.warn("Error fetching transactions:", error);
          setTransactions([]);
        } else {
          setTransactions((data || []).map((item: any) => ({
            id: item.invoice_id,
            institute: item.institute_name,
            amount: "₹ " + Number(item.amount).toLocaleString("en-IN"),
            type: item.plan_name || "Subscription",
            status: item.status === "Paid" ? "Success" : "Pending"
          })));
        }
      } catch (err) {
        console.warn("Unexpected error fetching transactions:", err);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    }

    fetchTransactions();

    const channel = supabase
      .channel("recent-tx-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => {
        fetchTransactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="crm-card p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
        <h3 className="compact-card-title font-semibold text-[12px] text-[var(--color-text)]">Recent Transactions</h3>
        <Link href="/super-admin/transactions" className="text-[10px] font-semibold text-[var(--color-primary)] hover:underline">View All</Link>
      </div>
      <div className="w-full overflow-hidden">
        <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[10px]">
          <thead>
            <tr className="text-[9px] uppercase tracking-wider text-[var(--color-text-secondary)]">
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[20%]">Transaction ID</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[35%]">Institute</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[15%]">Amount</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[15%]">Type</th>
              <th className="px-2.5 py-2 bg-slate-50 border-b border-[var(--color-border)] font-semibold w-[15%]">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-2.5 py-4 text-center text-slate-400">Loading transactions...</td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2.5 py-4 text-center text-slate-400">No transactions found.</td>
              </tr>
            ) : (
              transactions.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.id}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.institute}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] font-bold text-[var(--color-text)] truncate">{row.amount}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)] truncate">{row.type}</td>
                  <td className="px-2.5 py-2.5 border-b border-[var(--color-border)]">
                    <span className={`inline-flex rounded px-1.5 py-0.5 text-[8px] font-bold ${
                      row.status === "Success" ? statusStyles.Success : statusStyles.PendingTx
                    }`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TopPerformingInstitutes() {
  const [topInsts, setTopInsts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTop() {
      try {
        const { data: insts } = await supabase.from("institutes").select("id, name, status");
        const { data: txs } = await supabase.from("transactions").select("institute_id, amount").eq("status", "Paid");

        if (insts) {
          const instRevenueMap: Record<string, number> = {};
          txs?.forEach(tx => {
            if (tx.institute_id) {
              instRevenueMap[tx.institute_id] = (instRevenueMap[tx.institute_id] || 0) + Number(tx.amount || 0);
            }
          });

          const colors = ["#10b981", "#3b82f6", "#374151", "#2563eb", "#0f172a"];
          const bgs = [
            "rgba(16, 185, 129, 0.08)",
            "rgba(59, 130, 246, 0.08)",
            "rgba(55, 65, 81, 0.08)",
            "rgba(37, 99, 235, 0.08)",
            "rgba(15, 23, 42, 0.08)"
          ];

          const computed = insts.map((inst, index) => {
            const rev = instRevenueMap[inst.id] || 0;
            return {
              name: inst.name,
              students: "0",
              revenue: "₹ " + rev.toLocaleString("en-IN"),
              revVal: rev,
              growth: inst.status === "Active" ? "0%" : "0%",
              color: colors[index % 5],
              bg: bgs[index % 5]
            };
          })
          .sort((a, b) => b.revVal - a.revVal)
          .slice(0, 5);

          setTopInsts(computed);
        }
      } catch (err) {
        console.warn("Error fetching top performing institutes:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTop();

    const channel = supabase
      .channel("top-institutes-realtime")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchTop();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm/5 overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
        <h3 className="text-[13px] font-bold text-slate-800 tracking-tight">Top Performing Institutes</h3>
        <Link href="/super-admin/institutes" className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
          View All →
        </Link>
      </div>
      {/* Responsive table wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">Institute</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 text-right">Students</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 text-right">Revenue</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 text-right">Growth</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-[11px] text-slate-400">Loading institutes...</td>
              </tr>
            ) : topInsts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-[11px] text-slate-400">No active institutes found.</td>
              </tr>
            ) : (
              topInsts.map((item) => (
                <tr
                  key={item.name}
                  className="hover:bg-slate-50/60 transition-colors group"
                >
                  <td className="px-4 py-3 border-b border-slate-100">
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{ background: item.bg, color: item.color }}
                      >
                        <Building2 className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-800 truncate max-w-[200px]">{item.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-right">
                    <span className="text-[11px] text-slate-500">{item.students}</span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-right">
                    <span className="text-[11px] font-semibold text-slate-800">{item.revenue}</span>
                  </td>
                  <td className="px-4 py-3 border-b border-slate-100 text-right">
                    <span className="inline-flex items-center justify-end gap-0.5 text-[11px] font-bold text-emerald-600">
                      <ArrowUp className="h-3 w-3" />
                      {item.growth}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const healthItems = [
  "Web Server",
  "Database",
  "API Services",
  "Email Service",
  "Backup System",
  "Storage",
  "Security"
];

const quickActions = [
  { label: "Add New Institute", icon: Building2, href: "/super-admin/institutes/add", color: "#7c3aed", bg: "rgba(124, 58, 237, 0.08)" },
  { label: "Subscriptions", icon: BarChart3, href: "/super-admin/subscriptions", color: "#0d9488", bg: "rgba(13, 148, 136, 0.08)" },
  { label: "Transactions Ledger", icon: BarChart3, href: "/super-admin/transactions", color: "#2563eb", bg: "rgba(37, 99, 235, 0.08)" },
  { label: "System Settings", icon: Settings, href: "/super-admin/system-settings", color: "#475569", bg: "rgba(71, 85, 105, 0.08)" },
  { label: "Support Tickets", icon: Headphones, href: "/super-admin/support-tickets", color: "#db2777", bg: "rgba(219, 39, 119, 0.08)" },
  { label: "Security", icon: Shield, href: "/super-admin/security", color: "#e11d48", bg: "rgba(225, 29, 72, 0.08)" }
];

export function SystemHealth() {
  return (
    <div className="crm-card p-4 flex flex-col gap-3 max-w-[285px] h-full">
      <div className="border-b border-[var(--color-border)] pb-2">
        <h3 className="compact-card-title font-semibold text-[12px] text-[var(--color-text)]">System Health</h3>
      </div>
      <ul className="flex flex-col gap-2 py-0.5">
        {healthItems.map((item) => (
          <li key={item} className="flex items-center justify-between gap-2 text-[10px]">
            <span className="text-[var(--color-text)] font-semibold">{item}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
              <span className="h-1 w-1 rounded-full bg-emerald-500" />
              Operational
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuickActions() {
  return (
    <div className="crm-card p-4 flex flex-col gap-3 h-full">
      <div className="border-b border-[var(--color-border)] pb-2">
        <h3 className="compact-card-title font-semibold text-[12px] text-[var(--color-text)]">Quick Actions</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              prefetch
              className="quick-action-premium-card"
            >
              <span
                className="quick-action-premium-icon"
                style={{ background: action.bg, color: action.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-semibold leading-tight text-[var(--color-text)]">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
