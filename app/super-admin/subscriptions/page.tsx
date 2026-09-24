"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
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
  Sparkles,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Hash,
  DollarSign,
} from "lucide-react";

// ─── KPI card definitions ─────────────────────────────────────────────────────
const KPI_DEFS = [
  {
    key: "total",
    title: "Total Subscriptions",
    icon: ClipboardList,
    iconBg: "bg-purple-50 border-purple-100/60",
    iconText: "text-purple-600",
    hoverBorder: "hover:border-purple-300",
  },
  {
    key: "active",
    title: "Active Subscriptions",
    icon: ShieldCheck,
    iconBg: "bg-emerald-50 border-emerald-100/60",
    iconText: "text-emerald-600",
    hoverBorder: "hover:border-emerald-300",
  },
  {
    key: "expiring",
    title: "Expiring Soon",
    icon: Bell,
    iconBg: "bg-orange-50 border-orange-100/60",
    iconText: "text-orange-500",
    hoverBorder: "hover:border-orange-300",
  },
  {
    key: "expired",
    title: "Expired",
    icon: Clock,
    iconBg: "bg-red-50 border-red-100/60",
    iconText: "text-red-600",
    hoverBorder: "hover:border-red-300",
  },
];

// ─── Status badge colours ─────────────────────────────────────────────────────
const statusBadge: Record<string, string> = {
  Active:          "bg-emerald-50 text-emerald-700 border border-emerald-100",
  "Expiring Soon": "bg-amber-50   text-amber-700   border border-amber-100",
  Expired:         "bg-red-50     text-red-700     border border-red-100",
  Pending:         "bg-orange-50  text-orange-700  border border-orange-100",
  Cancelled:       "bg-slate-100  text-slate-700   border border-slate-200",
  Overdue:         "bg-rose-50    text-rose-700    border border-rose-100",
};

// ─── Plan badge colours ───────────────────────────────────────────────────────
const planStyles: Record<string, string> = {
  Professional: "bg-purple-50 text-purple-600 border border-purple-100",
  Enterprise:   "bg-blue-50   text-blue-600   border border-blue-100",
  Basic:        "bg-slate-50  text-slate-600  border border-slate-200",
  Trial:        "bg-teal-50   text-teal-600   border border-teal-100",
  Standard:     "bg-indigo-50 text-indigo-600 border border-indigo-100",
};

// ─── Institute logo map ───────────────────────────────────────────────────────
const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute":  { icon: Building2,     bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy":       { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute":   { icon: BookOpen,      bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center":   { icon: Award,         bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub":      { icon: Laptop,        bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute":    { icon: Target,        bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy":      { icon: Leaf,          bg: "#eab308", color: "#ffffff" },
  "Learn & Grow Institute":    { icon: TrendingUp,    bg: "#0d9488", color: "#ffffff" },
  "Knowledge Point":           { icon: Compass,       bg: "#0284c7", color: "#ffffff" },
  "Bright Future Institute":   { icon: Sparkles,      bg: "#db2777", color: "#ffffff" },
};

// ─── Helper: Dynamic Next Billing Sub-text ──────────────────────────────────
const getBillingSubtext = (nextBillingDate: Date | null, status: string) => {
  if (!nextBillingDate || isNaN(nextBillingDate.getTime())) {
    return { text: "No billing date", isRed: false };
  }
  const now = new Date();
  const diffTime = nextBillingDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0 || status === "Expired") {
    return { text: "Expired", isRed: true };
  }
  if (diffDays === 0) {
    return { text: "Due today", isRed: true };
  }
  if (diffDays <= 7) {
    return { text: `in ${diffDays} day${diffDays === 1 ? "" : "s"}`, isRed: true };
  }
  return { text: `in ${diffDays} days`, isRed: false };
};

// ─── Payment method renderer ──────────────────────────────────────────────────
const renderPaymentMethod = (method: string) => {
  if (!method || method === "N/A" || method === "—") {
    return <span className="text-slate-400">—</span>;
  }

  const parts = method.trim().split(/\s+/);
  const brand = parts[0] || method;
  const rest  = parts.slice(1).join(" ");

  let iconColor = "text-slate-700 font-medium";
  let brandName = brand;

  const brandLower = brand.toLowerCase();
  if (brandLower === "visa") {
    iconColor = "text-blue-800 font-extrabold italic text-[11px]";
    brandName = "VISA";
  } else if (brandLower === "mastercard") {
    iconColor = "text-amber-600 font-bold italic text-[11px]";
    brandName = "Mastercard";
  } else if (brandLower === "gpay" || brandLower === "googlepay") {
    iconColor = "text-red-500 font-semibold text-[11px]";
    brandName = "G Pay";
  } else if (brandLower === "paytm") {
    iconColor = "text-sky-600 font-extrabold text-[11px]";
    brandName = "Paytm";
  } else if (brandLower === "upi") {
    iconColor = "text-emerald-600 font-bold text-[11px]";
    brandName = "UPI";
  } else if (brandLower === "netbanking" || brandLower === "bank") {
    iconColor = "text-indigo-600 font-medium text-[11px]";
    brandName = "Bank Transfer";
  }

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
      <span className={iconColor}>{brandName}</span>
      {rest && <span className="text-[10px] text-slate-400 shrink-0">{rest}</span>}
    </div>
  );
};

// ─── Status filter options ────────────────────────────────────────────────────
const STATUS_FILTER_OPTIONS = [
  { value: "All",            label: "All Statuses" },
  { value: "Active",         label: "Active" },
  { value: "Expiring Soon",  label: "Expiring Soon" },
  { value: "Expired",        label: "Expired" },
  { value: "Pending",        label: "Pending" },
  { value: "Cancelled",      label: "Cancelled" },
];

// ─── Initial stats ────────────────────────────────────────────────────────────
const initialStats = { total: 0, active: 0, expiring: 0, expired: 0 };

// ─── Subscription Details Modal ──────────────────────────────────────────────
function SubscriptionModal({ subscription, onClose }: { subscription: any; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const badgeCls = statusBadge[subscription.status] || "bg-slate-100 text-slate-700 border border-slate-200";

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-black text-slate-900 leading-tight">
                Subscription Details #{subscription.id}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">{subscription.institute}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-[13px]">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Institute</span>
              <span className="font-semibold text-slate-800">{subscription.institute}</span>
              <span className="text-[11px] text-slate-400 block">{subscription.code}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Plan</span>
              <span className="font-semibold text-slate-800">{subscription.plan}</span>
              <span className="text-[11px] text-slate-400 block">{subscription.billingCycle}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</span>
              <span className={`inline-flex items-center rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${badgeCls}`}>
                {subscription.status}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Amount</span>
              <span className="font-bold text-slate-900">{subscription.amount}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Start Date</span>
              <span className="font-medium text-slate-700">{subscription.startDate}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Next Billing Date</span>
              <span className="font-medium text-slate-700">{subscription.nextBillingDate}</span>
              <span className={`text-[10px] font-bold block ${subscription.billingSubText?.isRed ? "text-red-500" : "text-emerald-500"}`}>
                {subscription.billingSubText?.text}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Payment Method</span>
              {renderPaymentMethod(subscription.paymentMethod)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end px-6 py-4 bg-slate-50/50 border-t border-slate-100">
          <button onClick={onClose} className="h-9 px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function SuperAdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [kpi, setKpi]                     = useState(initialStats);
  const [query, setQuery]                 = useState("");
  const [page, setPage]                   = useState(1);
  const itemsPerPage                      = 10;

  // Selected subscription for View modal
  const [viewSub, setViewSub]             = useState<any | null>(null);

  // Filter state
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [statusFilter, setStatusFilter]       = useState("All");
  const [tempStatus, setTempStatus]           = useState("All");
  const filterRef                             = useRef<HTMLDivElement>(null);

  // Close filter on outside click
  useEffect(() => {
    if (!showFilterPanel) return;
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node))
        setShowFilterPanel(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showFilterPanel]);

  // ── Data load ────────────────────────────────────────────────────────────────
  async function loadSubscriptions() {
    try {
      // 1. Fetch subscriptions with FK relationship to institutes
      let { data: subData, error: subError } = await supabase
        .from("subscriptions")
        .select(`
          *,
          institutes (
            id,
            name,
            code
          )
        `)
        .order("created_at", { ascending: false });

      if (subError && (subError.code === "42703" || subError.message?.includes("created_at"))) {
        const fallback = await supabase
          .from("subscriptions")
          .select(`
            *,
            institutes (
              id,
              name,
              code
            )
          `);
        subData  = fallback.data;
        subError = fallback.error;
      }

      // 2. Fetch institutes to build secondary lookup map in case FK relation object isn't expanded
      const { data: instData } = await supabase.from("institutes").select("id, name, code");
      const instMap = new Map<number | string, { name: string; code: string }>();
      if (instData) {
        instData.forEach((inst: any) => {
          instMap.set(inst.id, { name: inst.name, code: inst.code });
          instMap.set(String(inst.id), { name: inst.name, code: inst.code });
        });
      }

      if (subError) {
        console.warn("Error loading subscriptions:", subError);
        setSubscriptions([]);
        setKpi(initialStats);
      } else if (subData) {
        if (subData.length === 0) { setSubscriptions([]); setKpi(initialStats); return; }

        const now = new Date();
        let activeCount   = 0;
        let expiringCount = 0;
        let expiredCount  = 0;

        const formatted = subData.map((item: any) => {
          const joinedInst = Array.isArray(item.institutes) ? item.institutes[0] : item.institutes;
          const mappedInst = joinedInst || (item.institute_id ? instMap.get(item.institute_id) : null);

          // Real institute name join from institutes table
          const instituteName = mappedInst?.name || item.institute_name || "Unknown Institute";
          const instituteCode = mappedInst?.code || item.institute_code || "N/A";

          const startD = item.start_date        ? new Date(item.start_date)        : null;
          const nextD  = item.next_billing_date ? new Date(item.next_billing_date) : null;
          const isValidDate = (d: any) => d instanceof Date && !isNaN(d.getTime());

          const validStart = isValidDate(startD) ? startD : null;
          const validNext  = isValidDate(nextD)  ? nextD  : null;

          const rawStatus = item.status || "Active";
          const subtext   = getBillingSubtext(validNext, rawStatus);

          // Determine status for KPI count
          const diffDays = validNext ? Math.ceil((validNext.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;

          if (rawStatus === "Expired" || (diffDays !== null && diffDays < 0)) {
            expiredCount++;
          } else if (rawStatus === "Expiring Soon" || (diffDays !== null && diffDays >= 0 && diffDays <= 7)) {
            expiringCount++;
          } else if (rawStatus === "Active") {
            activeCount++;
          }

          return {
            id:              item.id,
            institute_id:    item.institute_id,
            institute:       instituteName,
            code:            instituteCode,
            plan:            item.plan_name       || "Basic",
            billingCycle:    item.billing_cycle   || "Monthly",
            status:          rawStatus,
            startDate:       validStart ? validStart.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A",
            nextBillingDate: validNext  ? validNext.toLocaleDateString("en-US",  { month: "short", day: "numeric", year: "numeric" }) : "N/A",
            nextBillingDateObj: validNext,
            billingSubText:  subtext,
            amount:          "₹ " + Number(item.amount || 0).toLocaleString("en-IN"),
            paymentMethod:   item.payment_method  || "UPI",
          };
        });

        setSubscriptions(formatted);

        setKpi({
          total:    subData.length,
          active:   activeCount,
          expiring: expiringCount,
          expired:  expiredCount,
        });
      }
    } catch (err) {
      console.warn("Unexpected error loading subscriptions:", err);
      setSubscriptions([]);
      setKpi(initialStats);
    }
  }

  useEffect(() => {
    loadSubscriptions();

    const channel = supabase
      .channel("subscriptions-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "subscriptions" }, loadSubscriptions)
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, loadSubscriptions)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // ── Filtering + pagination ────────────────────────────────────────────────────
  const filteredSubscriptions = useMemo(() => {
    const q = query.toLowerCase();
    return subscriptions.filter((record) => {
      const matchesQuery =
        q === "" ||
        [record.institute, record.code, record.plan, record.paymentMethod, record.status].some(
          (v) => v && v.toLowerCase().includes(q)
        );
      const matchesStatus = statusFilter === "All" || record.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [subscriptions, query, statusFilter]);

  const totalPages       = Math.max(1, Math.ceil(filteredSubscriptions.length / itemsPerPage));
  const currentPage      = Math.min(page, totalPages);
  const visibleRows      = filteredSubscriptions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const firstItem        = filteredSubscriptions.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const lastItem         = Math.min(currentPage * itemsPerPage, filteredSubscriptions.length);

  const handlePageChange = (p: number) => {
    if (p < 1 || p > totalPages) return;
    setPage(p);
  };

  // ── Pagination buttons ────────────────────────────────────────────────────────
  const renderPageButtons = () => {
    const buttons: React.ReactNode[] = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end   = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

    if (start > 1) {
      buttons.push(<button key={1} onClick={() => handlePageChange(1)} className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">1</button>);
      if (start > 2) buttons.push(<span key="ell-s" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
    }
    for (let i = start; i <= end; i++) {
      buttons.push(
        <button key={i} onClick={() => handlePageChange(i)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {i}
        </button>
      );
    }
    if (end < totalPages) {
      if (end < totalPages - 1) buttons.push(<span key="ell-e" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      buttons.push(<button key={totalPages} onClick={() => handlePageChange(totalPages)} className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">{totalPages}</button>);
    }
    return buttons;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-4 p-1">

      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-purple-50 text-purple-600 border border-purple-100/60 rounded-xl flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="page-title">Subscriptions</h1>
            <p className="page-subtitle">Manage all institute subscriptions, plans, and billing status.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button type="button" className="btn-outline" onClick={() => window.alert("Subscription export prepared")}>
            <Download className="h-4 w-4" />
            Export
          </button>
          <Link href="/super-admin/subscriptions/new" prefetch className="btn-primary">
            <Plus className="h-4 w-4" />
            New Subscription
          </Link>
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPI_DEFS.map((kpiDef) => {
          const Icon  = kpiDef.icon;
          const value = kpi[kpiDef.key as keyof typeof kpi];
          return (
            <div
              key={kpiDef.key}
              className={`bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:shadow-md ${kpiDef.hoverBorder} cursor-default`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${kpiDef.iconBg} ${kpiDef.iconText}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{value}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">{kpiDef.title}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Filter / Search Card ──────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search by institute name, code, plan or payment method..."
            className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
          />
        </div>

        {/* Filter button + popover */}
        <div className="relative" ref={filterRef}>
          <button
            type="button"
            onClick={() => { if (!showFilterPanel) setTempStatus(statusFilter); setShowFilterPanel(!showFilterPanel); }}
            className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${showFilterPanel || statusFilter !== "All" ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20" : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"}`}
          >
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Filter {statusFilter !== "All" ? `(${statusFilter})` : ""}
          </button>

          {showFilterPanel && (
            <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-64 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Subscriptions</h4>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                <EduSelect value={tempStatus} onChange={setTempStatus} placeholder="All Statuses" options={STATUS_FILTER_OPTIONS} className="w-full" />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                <button type="button" onClick={() => { setTempStatus("All"); setStatusFilter("All"); setShowFilterPanel(false); setPage(1); }} className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer transition-colors">
                  Clear Filters
                </button>
                <button type="button" onClick={() => { setStatusFilter(tempStatus); setShowFilterPanel(false); setPage(1); }} className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer">
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Count badge */}
        <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px] whitespace-nowrap">
          {filteredSubscriptions.length} Subscriptions
        </div>
      </div>

      {/* ── Table Card ───────────────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                <th className="py-2.5 px-4 rounded-tl-2xl min-w-[200px]">Institute</th>
                <th className="py-2.5 px-4 min-w-[130px]">Plan</th>
                <th className="py-2.5 px-4 min-w-[110px]">Billing Cycle</th>
                <th className="py-2.5 px-4 min-w-[120px]">Status</th>
                <th className="py-2.5 px-4 min-w-[110px]">Start Date</th>
                <th className="py-2.5 px-4 min-w-[140px]">Next Billing Date</th>
                <th className="py-2.5 px-4 min-w-[90px]">Amount</th>
                <th className="py-2.5 px-4 min-w-[130px]">Payment Method</th>
                <th className="py-2.5 px-4 text-center min-w-[90px] rounded-tr-2xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[13px] text-slate-400 font-medium">
                    {subscriptions.length === 0 ? "No subscriptions found." : "No subscriptions match your search."}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const theme          = logoMap[row.institute] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                  const LogoIcon       = theme.icon;
                  const badgeCls       = statusBadge[row.status] || "bg-slate-100 text-slate-700 border border-slate-200";
                  const planBadgeCls   = planStyles[row.plan]    || "bg-gray-100 text-gray-700 border border-gray-200";
                  const planShort      = row.plan === "Professional" ? "Pro" : row.plan === "Enterprise" ? "Ent" : row.plan === "Trial" ? "Trial" : "Basic";
                  const billingSubText = row.billingSubText;
                  const isExpired      = row.status === "Expired";

                  return (
                    <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                      {/* Institute */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                            style={{ background: theme.bg, color: theme.color }}
                          >
                            <LogoIcon className="h-3.5 w-3.5" />
                          </span>
                          <div className="flex flex-col min-w-0 gap-0.5">
                            <strong className="text-slate-800 text-[12px] leading-tight truncate max-w-[160px]">{row.institute}</strong>
                            <span className="text-[10px] text-slate-400 leading-tight">{row.code}</span>
                          </div>
                        </div>
                      </td>

                      {/* Plan */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-medium text-slate-800">{row.plan}</span>
                          <span className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[9px] font-bold border ${planBadgeCls}`}>
                            {planShort}
                          </span>
                        </div>
                      </td>

                      {/* Billing Cycle */}
                      <td className="py-3 px-4 text-slate-600">{row.billingCycle}</td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className={`inline-flex items-center rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${badgeCls}`}>
                            {row.status}
                          </span>
                          <span className="text-[9px] text-slate-400 font-semibold leading-none">
                            {isExpired ? "Auto-renew Off" : "Auto-renew"}
                          </span>
                        </div>
                      </td>

                      {/* Start Date */}
                      <td className="py-3 px-4 text-slate-600">{row.startDate}</td>

                      {/* Next Billing Date */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[12px] font-medium text-slate-700 leading-tight">{row.nextBillingDate}</span>
                          <span className={`text-[10px] font-bold leading-tight ${billingSubText.isRed ? "text-red-500" : "text-emerald-500"}`}>
                            {billingSubText.text}
                          </span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4 font-bold text-slate-800">{row.amount}</td>

                      {/* Payment Method */}
                      <td className="py-3 px-4">
                        {renderPaymentMethod(row.paymentMethod)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            aria-label={`View ${row.institute}`}
                            onClick={() => setViewSub(row)}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-[#613AF5] hover:bg-violet-50 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Invoice ${row.institute}`}
                            onClick={() => window.alert(`Invoice #${row.id} for ${row.institute}`)}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination footer ──────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 bg-white flex-wrap">
          <span className="text-[11px] font-semibold text-slate-500">
            Showing {firstItem}–{lastItem} of {filteredSubscriptions.length} subscriptions
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {renderPageButtons()}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Subscription View Modal ───────────────────────────────────────────── */}
      {viewSub && (
        <SubscriptionModal
          subscription={viewSub}
          onClose={() => setViewSub(null)}
        />
      )}
    </div>
  );
}
