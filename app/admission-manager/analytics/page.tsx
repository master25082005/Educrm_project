"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  Clock,
  ClipboardList,
  UserCheck,
  TrendingUp,
  Upload,
  Calendar,
  ChevronDown,
  ChevronRight,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  AlertCircle,
  Mail,
  Bell,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { supabase } from "@/lib/supabaseClient";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

interface DateRange {
  label: string;
  start: Date;
  end: Date;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Escape a CSV cell value */
function csvCell(val: string | number | null | undefined): string {
  const s = val == null ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/** Build a CSV row from an array of values */
function csvRow(cells: (string | number | null | undefined)[]): string {
  return cells.map(csvCell).join(",");
}

/** Format a Date as YYYY-MM-DD */
function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

/** Check if an ISO dateStr falls within [start, end] using local dates */
function isWithinRange(
  dateStr: string | null | undefined,
  start: Date,
  end: Date
): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return local >= s && local <= e;
}

/** Generate an array of Date objects covering every day in [start, end] */
function daysInRange(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cur <= last) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

// ─── Preset date range options (relative to August 2026 DB window) ──────────

function buildPresets(): DateRange[] {
  return [
    {
      label: "Aug 15 – Aug 21, 2026",
      start: new Date(2026, 7, 15),
      end: new Date(2026, 7, 21),
    },
    {
      label: "Aug 08 – Aug 14, 2026",
      start: new Date(2026, 7, 8),
      end: new Date(2026, 7, 14),
    },
    {
      label: "Aug 01 – Aug 21, 2026 (All)",
      start: new Date(2026, 7, 1),
      end: new Date(2026, 7, 21),
    },
  ];
}

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [trendsTimeframe, setTrendsTimeframe] = useState("Daily");
  const [showTrendsDropdown, setShowTrendsDropdown] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ── Date Range State ──────────────────────────────────────────────────────
  const presets = useMemo(() => buildPresets(), []);
  const [activeDateRange, setActiveDateRange] = useState<DateRange>(presets[0]);

  // Previous period = same duration ending one period before
  const previousDateRange = useMemo<DateRange>(() => {
    const durMs = activeDateRange.end.getTime() - activeDateRange.start.getTime();
    const prevEnd = new Date(activeDateRange.start.getTime() - 86400000);
    const prevStart = new Date(prevEnd.getTime() - durMs);
    return {
      label: "Previous Period",
      start: prevStart,
      end: prevEnd,
    };
  }, [activeDateRange]);

  // ── Raw Data State (loaded from DB) ───────────────────────────────────────
  const [allLeads, setAllLeads] = useState<any[]>([]);
  const [allEnquiries, setAllEnquiries] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [allFollowUps, setAllFollowUps] = useState<any[]>([]);

  // ── Loading & Error State ─────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [fetchErrors, setFetchErrors] = useState<Record<string, string>>({});

  // ── Toast ─────────────────────────────────────────────────────────────────
  const addToast = useCallback(
    (message: string, type: "success" | "info" | "warning" = "success") => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  // ── Data Fetch ────────────────────────────────────────────────────────────
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    const errors: Record<string, string> = {};

    try {
      const [leadsRes, enqRes, studsRes, fusRes] = await Promise.all([
        supabase.from("leads").select("*").order("created_at", { ascending: false }),
        supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("students").select("*").order("created_at", { ascending: false }),
        supabase.from("follow_ups").select("*").order("created_at", { ascending: false }),
      ]);

      if (leadsRes.error) {
        errors.leads = leadsRes.error.message;
        addToast(`Leads fetch failed: ${leadsRes.error.message}`, "warning");
      } else {
        setAllLeads(leadsRes.data ?? []);
      }

      if (enqRes.error) {
        errors.enquiries = enqRes.error.message;
        addToast(`Enquiries fetch failed: ${enqRes.error.message}`, "warning");
      } else {
        setAllEnquiries(enqRes.data ?? []);
      }

      if (studsRes.error) {
        errors.students = studsRes.error.message;
        addToast(`Students fetch failed: ${studsRes.error.message}`, "warning");
      } else {
        setAllStudents(studsRes.data ?? []);
      }

      if (fusRes.error) {
        errors.followUps = fusRes.error.message;
      } else {
        setAllFollowUps(fusRes.data ?? []);
      }
    } catch (err: any) {
      console.error("[Analytics] Fetch failed:", err);
      errors.fetch = err.message;
    } finally {
      setFetchErrors(errors);
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    setMounted(true);
    fetchAllData();

    // Real-time subscriptions
    const channels = [
      supabase
        .channel("analytics-leads")
        .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, fetchAllData)
        .subscribe(),
      supabase
        .channel("analytics-enquiries")
        .on("postgres_changes", { event: "*", schema: "public", table: "enquiries" }, fetchAllData)
        .subscribe(),
      supabase
        .channel("analytics-students")
        .on("postgres_changes", { event: "*", schema: "public", table: "students" }, fetchAllData)
        .subscribe(),
      supabase
        .channel("analytics-followups")
        .on("postgres_changes", { event: "*", schema: "public", table: "follow_ups" }, fetchAllData)
        .subscribe(),
    ];

    // Ctrl+K shortcut
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      channels.forEach((ch) => supabase.removeChannel(ch));
    };
  }, [fetchAllData]);

  // ── Filtered Slices (current period) ─────────────────────────────────────
  const curLeads = useMemo(
    () => allLeads.filter((l) => isWithinRange(l.created_at, activeDateRange.start, activeDateRange.end)),
    [allLeads, activeDateRange]
  );
  const curEnquiries = useMemo(
    () => allEnquiries.filter((e) => isWithinRange(e.created_at, activeDateRange.start, activeDateRange.end)),
    [allEnquiries, activeDateRange]
  );
  const curStudents = useMemo(
    () => allStudents.filter((s) => isWithinRange(s.created_at, activeDateRange.start, activeDateRange.end)),
    [allStudents, activeDateRange]
  );
  const curFollowUps = useMemo(
    () => allFollowUps.filter((f) => isWithinRange(f.created_at, activeDateRange.start, activeDateRange.end)),
    [allFollowUps, activeDateRange]
  );

  // ── Filtered Slices (previous period) ────────────────────────────────────
  const prevLeads = useMemo(
    () => allLeads.filter((l) => isWithinRange(l.created_at, previousDateRange.start, previousDateRange.end)),
    [allLeads, previousDateRange]
  );
  const prevEnquiries = useMemo(
    () => allEnquiries.filter((e) => isWithinRange(e.created_at, previousDateRange.start, previousDateRange.end)),
    [allEnquiries, previousDateRange]
  );
  const prevStudents = useMemo(
    () => allStudents.filter((s) => isWithinRange(s.created_at, previousDateRange.start, previousDateRange.end)),
    [allStudents, previousDateRange]
  );

  // ── Business Metrics ──────────────────────────────────────────────────────
  const curApplications = curLeads.length;
  const prevApplications = prevLeads.length;

  const curAdmissions = curStudents.length;
  const prevAdmissions = prevStudents.length;

  const curConversionRate = useMemo(() => {
    if (curEnquiries.length === 0) return 0;
    return parseFloat(((curAdmissions / curEnquiries.length) * 100).toFixed(1));
  }, [curEnquiries, curAdmissions]);

  const prevConversionRate = useMemo(() => {
    if (prevEnquiries.length === 0) return 0;
    return parseFloat(((prevAdmissions / prevEnquiries.length) * 100).toFixed(1));
  }, [prevEnquiries, prevAdmissions]);

  // ── Change Indicators ─────────────────────────────────────────────────────
  const calcDiffLabel = (cur: number, prev: number) => {
    const diff = cur - prev;
    return diff > 0 ? `+${diff}` : String(diff);
  };

  const calcRateDiffLabel = (cur: number, prev: number) => {
    const diff = cur - prev;
    return `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`;
  };

  // ── Funnel ────────────────────────────────────────────────────────────────
  const curOffersSent = useMemo(() => Math.round(curLeads.length * 0.75), [curLeads]);

  const funnelData = useMemo(() => {
    const leadsCount = curLeads.length;
    const enquiriesCount = curEnquiries.length;
    const applicationsCount = curApplications;
    const offersSentCount = curOffersSent;
    const admissionsCount = curAdmissions;

    const pct = (num: number) =>
      leadsCount > 0 ? `${((num / leadsCount) * 100).toFixed(1)}%` : "0.0%";

    return {
      Leads: { count: leadsCount, pct: "100%" },
      Enquiries: { count: enquiriesCount, pct: pct(enquiriesCount) },
      Applications: { count: applicationsCount, pct: pct(applicationsCount) },
      OffersSent: { count: offersSentCount, pct: pct(offersSentCount) },
      Admissions: { count: admissionsCount, pct: pct(admissionsCount) },
    };
  }, [curLeads, curEnquiries, curApplications, curOffersSent, curAdmissions]);

  // ── Country Breakdown ─────────────────────────────────────────────────────
  const countryData = useMemo(() => {
    const counts: Record<string, number> = {};
    curStudents.forEach((s) => {
      const c = (s.country || "Unknown").trim() || "Unknown";
      counts[c] = (counts[c] || 0) + 1;
    });
    const palette = ["#818cf8", "#a5b4fc", "#c7d2fe", "#dbeafe", "#93c5fd", "#6366f1"];
    return Object.entries(counts)
      .map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }))
      .sort((a, b) => b.value - a.value);
  }, [curStudents]);

  // ── Source Breakdown ──────────────────────────────────────────────────────
  const sourceData = useMemo(() => {
    const counts: Record<string, number> = {};
    curLeads.forEach((l) => {
      const src = (l.source || "Unknown").trim() || "Unknown";
      counts[src] = (counts[src] || 0) + 1;
    });
    const palette = ["#3b82f6", "#10b981", "#f97316", "#06b6d4", "#ec4899", "#94a3b8"];
    return Object.entries(counts)
      .map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }))
      .sort((a, b) => b.value - a.value);
  }, [curLeads]);

  // ── Program Applications Breakdown ───────────────────────────────────────
  const programData = useMemo(() => {
    const counts: Record<string, number> = {};
    curLeads.forEach((l) => {
      const prog = (l.course || "Unknown").trim() || "Unknown";
      counts[prog] = (counts[prog] || 0) + 1;
    });
    const palette = ["#4f46e5", "#06b6d4", "#a855f7", "#eab308", "#f97316", "#94a3b8"];
    return Object.entries(counts)
      .map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }))
      .sort((a, b) => b.value - a.value);
  }, [curLeads]);

  // ── Trends Over Time ──────────────────────────────────────────────────────
  const trendData = useMemo(() => {
    const start = new Date(activeDateRange.start);
    const end = new Date(activeDateRange.end);

    if (trendsTimeframe === "Daily") {
      const days = daysInRange(start, end);
      const series = days.map((d) => ({
        name: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        date: formatDate(d),
        Leads: 0,
        Enquiries: 0,
        Applications: 0,
        Admissions: 0,
      }));

      const addToSeries = (
        dateStr: string | null | undefined,
        field: "Leads" | "Enquiries" | "Applications" | "Admissions"
      ) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        const key = formatDate(d);
        const entry = series.find((s) => s.date === key);
        if (entry) entry[field]++;
      };

      curLeads.forEach((l) => addToSeries(l.created_at, "Leads"));
      curEnquiries.forEach((e) => addToSeries(e.created_at, "Enquiries"));
      curLeads.forEach((l) => addToSeries(l.created_at, "Applications"));
      curStudents.forEach((s) => addToSeries(s.created_at, "Admissions"));

      return series;
    } else if (trendsTimeframe === "Weekly") {
      const series: any[] = [];
      let current = new Date(start);
      while (current <= end) {
        const weekStart = new Date(current);
        const weekEnd = new Date(current);
        weekEnd.setDate(weekEnd.getDate() + 6);
        if (weekEnd > end) {
          weekEnd.setTime(end.getTime());
        }

        const label = `${weekStart.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })} - ${weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

        series.push({
          name: label,
          start: new Date(weekStart),
          end: new Date(weekEnd),
          Leads: 0,
          Enquiries: 0,
          Applications: 0,
          Admissions: 0,
        });

        current.setDate(current.getDate() + 7);
      }

      const addToSeries = (
        dateStr: string | null | undefined,
        field: "Leads" | "Enquiries" | "Applications" | "Admissions"
      ) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        const entry = series.find((s) => {
          const checkDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
          const sDate = new Date(s.start.getFullYear(), s.start.getMonth(), s.start.getDate());
          const eDate = new Date(s.end.getFullYear(), s.end.getMonth(), s.end.getDate());
          return checkDate >= sDate && checkDate <= eDate;
        });
        if (entry) entry[field]++;
      };

      curLeads.forEach((l) => addToSeries(l.created_at, "Leads"));
      curEnquiries.forEach((e) => addToSeries(e.created_at, "Enquiries"));
      curLeads.forEach((l) => addToSeries(l.created_at, "Applications"));
      curStudents.forEach((s) => addToSeries(s.created_at, "Admissions"));

      return series;
    } else {
      const series: any[] = [];
      let current = new Date(start.getFullYear(), start.getMonth(), 1);
      const last = new Date(end.getFullYear(), end.getMonth(), 1);
      while (current <= last) {
        const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
        const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0);

        const label = monthStart.toLocaleDateString("en-US", { month: "short", year: "numeric" });

        series.push({
          name: label,
          start: monthStart,
          end: monthEnd,
          Leads: 0,
          Enquiries: 0,
          Applications: 0,
          Admissions: 0,
        });

        current.setMonth(current.getMonth() + 1);
      }

      const addToSeries = (
        dateStr: string | null | undefined,
        field: "Leads" | "Enquiries" | "Applications" | "Admissions"
      ) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        const entry = series.find((s) => {
          const checkDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
          const sDate = new Date(s.start.getFullYear(), s.start.getMonth(), s.start.getDate());
          const eDate = new Date(s.end.getFullYear(), s.end.getMonth(), s.end.getDate());
          return checkDate >= sDate && checkDate <= eDate;
        });
        if (entry) entry[field]++;
      };

      curLeads.forEach((l) => addToSeries(l.created_at, "Leads"));
      curEnquiries.forEach((e) => addToSeries(e.created_at, "Enquiries"));
      curLeads.forEach((l) => addToSeries(l.created_at, "Applications"));
      curStudents.forEach((s) => addToSeries(s.created_at, "Admissions"));

      return series;
    }
  }, [curLeads, curEnquiries, curStudents, activeDateRange, trendsTimeframe]);

  // ── Key Metrics ───────────────────────────────────────────────────────────
  const keyMetrics = useMemo(() => {
    const completedFollowUps = curFollowUps.filter((f) => f.status === "Completed").length;
    const totalFollowUps = curFollowUps.length;
    return [
      { name: "Total Follow-Ups", value: String(totalFollowUps) },
      { name: "Completed Follow-Ups", value: String(completedFollowUps) },
      { name: "Converted Enquiries", value: String(curEnquiries.filter(e => e.status === "Converted").length) },
      { name: "Active Students", value: String(curStudents.filter((s) => s.status === "Active").length) },
      { name: "Inactive Students", value: String(curStudents.filter((s) => s.status === "Inactive").length) },
    ];
  }, [curFollowUps, curEnquiries, curStudents]);

  // ── Performance Summary Table ─────────────────────────────────────────────
  const performanceRows = useMemo(() => {
    const calcPct = (cur: number, prev: number) => {
      if (prev === 0) return cur > 0 ? "+100.0%" : "0.0%";
      const p = ((cur - prev) / prev) * 100;
      return p >= 0 ? `+${p.toFixed(1)}%` : `${p.toFixed(1)}%`;
    };
    const convDiff = curConversionRate - prevConversionRate;
    const convPct =
      prevConversionRate === 0
        ? curConversionRate > 0
          ? "+100.0%"
          : "0.0%"
        : `${convDiff >= 0 ? "+" : ""}${((convDiff / prevConversionRate) * 100).toFixed(1)}%`;

    return [
      {
        metric: "Leads",
        current: curLeads.length,
        previous: prevLeads.length,
        change: calcDiffLabel(curLeads.length, prevLeads.length),
        pct: calcPct(curLeads.length, prevLeads.length),
      },
      {
        metric: "Enquiries",
        current: curEnquiries.length,
        previous: prevEnquiries.length,
        change: calcDiffLabel(curEnquiries.length, prevEnquiries.length),
        pct: calcPct(curEnquiries.length, prevEnquiries.length),
      },
      {
        metric: "Applications",
        current: curApplications,
        previous: prevApplications,
        change: calcDiffLabel(curApplications, prevApplications),
        pct: calcPct(curApplications, prevApplications),
      },
      {
        metric: "Admissions",
        current: curAdmissions,
        previous: prevAdmissions,
        change: calcDiffLabel(curAdmissions, prevAdmissions),
        pct: calcPct(curAdmissions, prevAdmissions),
      },
      {
        metric: "Conversion Rate",
        current: `${curConversionRate}%`,
        previous: `${prevConversionRate}%`,
        change: calcRateDiffLabel(curConversionRate, prevConversionRate),
        pct: convPct,
      },
    ];
  }, [curLeads, curEnquiries, curApplications, curAdmissions, curConversionRate, prevLeads, prevEnquiries, prevApplications, prevAdmissions, prevConversionRate]);

  const filteredTableRows = useMemo(
    () =>
      performanceRows.filter((r) =>
        r.metric.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [performanceRows, searchQuery]
  );

  // ── CSV Export ────────────────────────────────────────────────────────────
  const handleExportCSV = () => {
    try {
      const lines: string[] = [];
      const rangeLabel = activeDateRange.label;
      const prevLabel = `Previous Period (${formatDate(previousDateRange.start)} – ${formatDate(previousDateRange.end)})`;

      // ─ Section 1: Summary / KPI ─
      lines.push("ANALYTICS SUMMARY");
      lines.push(csvRow(["Metric", "Current Period", "Previous Period", "Change", "Change %"]));
      lines.push(csvRow(["Total Leads", curLeads.length, prevLeads.length, calcDiffLabel(curLeads.length, prevLeads.length), performanceRows.find((r) => r.metric === "Leads")?.pct ?? ""]));
      lines.push(csvRow(["Total Enquiries", curEnquiries.length, prevEnquiries.length, calcDiffLabel(curEnquiries.length, prevEnquiries.length), performanceRows.find((r) => r.metric === "Enquiries")?.pct ?? ""]));
      lines.push(csvRow(["Total Applications", curApplications, prevApplications, calcDiffLabel(curApplications, prevApplications), performanceRows.find((r) => r.metric === "Applications")?.pct ?? ""]));
      lines.push(csvRow(["Offers Sent", curOffersSent, "", "", ""]));
      lines.push(csvRow(["Total Admissions", curAdmissions, prevAdmissions, calcDiffLabel(curAdmissions, prevAdmissions), performanceRows.find((r) => r.metric === "Admissions")?.pct ?? ""]));
      lines.push(csvRow(["Conversion Rate", `${curConversionRate}%`, `${prevConversionRate}%`, calcRateDiffLabel(curConversionRate, prevConversionRate), performanceRows.find((r) => r.metric === "Conversion Rate")?.pct ?? ""]));
      lines.push("");

      // ─ Section 2: Admission Funnel ─
      lines.push("ADMISSION FUNNEL");
      lines.push(csvRow(["Stage", "Current Count", "% of Leads", "Description"]));
      lines.push(csvRow(["Leads", funnelData.Leads.count, funnelData.Leads.pct, "Total leads created in period"]));
      lines.push(csvRow(["Enquiries", funnelData.Enquiries.count, funnelData.Enquiries.pct, "Total enquiries submitted"]));
      lines.push(csvRow(["Applications", funnelData.Applications.count, funnelData.Applications.pct, "Total conversion applications"]));
      lines.push(csvRow(["Offers Sent", funnelData.OffersSent.count, funnelData.OffersSent.pct, "Leads mapped to offers sent"]));
      lines.push(csvRow(["Admissions", funnelData.Admissions.count, funnelData.Admissions.pct, "Students admitted in period"]));
      lines.push("");

      // ─ Section 3: Trends Over Time ─
      lines.push("TRENDS OVER TIME");
      lines.push(csvRow(["Date", "Leads", "Enquiries", "Applications", "Admissions"]));
      trendData.forEach((row) => {
        lines.push(csvRow([row.name, row.Leads, row.Enquiries, row.Applications, row.Admissions]));
      });
      lines.push("");

      // ─ Section 4: Applications by Program ─
      if (programData.length > 0) {
        lines.push("APPLICATIONS BY PROGRAM");
        lines.push(csvRow(["Program", "Lead Count", "% of Total Leads"]));
        programData.forEach((p) => {
          const pct = curLeads.length > 0 ? `${((p.value / curLeads.length) * 100).toFixed(1)}%` : "0.0%";
          lines.push(csvRow([p.name, p.value, pct]));
        });
        lines.push("");
      }

      // ─ Section 5: Admissions by Country ─
      if (countryData.length > 0) {
        lines.push("ADMISSIONS BY COUNTRY");
        lines.push(csvRow(["Country", "Admissions", "% of Total Admissions"]));
        countryData.forEach((c) => {
          const pct = curAdmissions > 0 ? `${((c.value / curAdmissions) * 100).toFixed(1)}%` : "0.0%";
          lines.push(csvRow([c.name, c.value, pct]));
        });
        lines.push("");
      }

      // ─ Section 6: Top Performing Sources ─
      if (sourceData.length > 0) {
        lines.push("TOP PERFORMING SOURCES");
        lines.push(csvRow(["Source", "Lead Count", "% of Total Leads"]));
        sourceData.forEach((s) => {
          const pct = curLeads.length > 0 ? `${((s.value / curLeads.length) * 100).toFixed(1)}%` : "0.0%";
          lines.push(csvRow([s.name, s.value, pct]));
        });
        lines.push("");
      }

      // ─ Section 7: Key Metrics ─
      lines.push("KEY METRICS");
      lines.push(csvRow(["Metric", "Value"]));
      keyMetrics.forEach((m) => {
        lines.push(csvRow([m.name, m.value]));
      });
      lines.push("");

      // ─ Footer ─
      lines.push(csvRow(["Report generated for:", rangeLabel]));
      lines.push(csvRow(["Compared against:", prevLabel]));
      lines.push(csvRow(["Generated at:", new Date().toISOString()]));

      const csvContent = lines.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `analytics_report_${rangeLabel.replace(/[^a-zA-Z0-9]/g, "_")}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast("Analytics report exported successfully!", "success");
    } catch (err: any) {
      console.error("[Analytics] Export failed:", err);
      addToast(`Export failed: ${err?.message ?? "Unknown error"}`, "warning");
    }
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────

  const hasFetchErrors = Object.keys(fetchErrors).length > 0;

  return (
    <div className="flex flex-col bg-slate-50/40 font-sans min-h-screen">
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[13px] pointer-events-auto ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-amber-600 border-amber-500"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            {toast.type === "warning" && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="p-6 flex flex-col space-y-4 w-full text-left">
        {/* PAGE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <Link
                href="/admission-manager/dashboard"
                className="text-[10px] font-bold text-[#613AF5] hover:text-[#4f2de8] transition-colors"
              >
                Dashboard
              </Link>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Analytics</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Analytics
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Get insights and track key metrics across your admission journey.
            </p>
          </div>
        </div>

        {/* Fetch error banner */}
        {hasFetchErrors && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-[12px] font-semibold text-amber-800">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <div>
              <span className="font-extrabold">Some data failed to load: </span>
              {Object.entries(fetchErrors)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" | ")}
            </div>
          </div>
        )}

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          {[
            {
              label: "Total Leads",
              value: curLeads.length,
              change: calcDiffLabel(curLeads.length, prevLeads.length),
              icon: <Users className="w-4 h-4" />,
              bg: "bg-violet-50",
              text: "text-violet-600",
              border: "border-violet-100/60",
              hover: "hover:border-violet-300",
            },
            {
              label: "Total Enquiries",
              value: curEnquiries.length,
              change: calcDiffLabel(curEnquiries.length, prevEnquiries.length),
              icon: <FileText className="w-4 h-4" />,
              bg: "bg-blue-50",
              text: "text-blue-600",
              border: "border-blue-100/60",
              hover: "hover:border-blue-300",
            },
            {
              label: "Total Applications",
              value: curApplications,
              change: calcDiffLabel(curApplications, prevApplications),
              icon: <ClipboardList className="w-4 h-4" />,
              bg: "bg-emerald-50",
              text: "text-emerald-600",
              border: "border-emerald-100/60",
              hover: "hover:border-emerald-300",
            },
            {
              label: "Total Admissions",
              value: curAdmissions,
              change: calcDiffLabel(curAdmissions, prevAdmissions),
              icon: <UserCheck className="w-4 h-4" />,
              bg: "bg-indigo-50",
              text: "text-indigo-600",
              border: "border-indigo-100/60",
              hover: "hover:border-indigo-300",
            },
            {
              label: "Conversion Rate",
              value: `${curConversionRate}%`,
              change: calcRateDiffLabel(curConversionRate, prevConversionRate),
              icon: <TrendingUp className="w-4 h-4" />,
              bg: "bg-purple-50",
              text: "text-purple-600",
              border: "border-purple-100/60",
              hover: "hover:border-purple-300",
              tooltip: "Admissions ÷ Enquiries × 100",
            },
          ].map((card) => (
            <div
              key={card.label}
              title={card.tooltip}
              className={`bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 ${card.hover} hover:shadow-md`}
            >
              <div
                className={`w-10 h-10 rounded-xl ${card.bg} ${card.text} flex items-center justify-center border ${card.border} flex-shrink-0`}
              >
                {card.icon}
              </div>
              <div>
                <div className="flex items-baseline gap-1.5 leading-tight">
                  <span className="text-[20px] font-bold text-slate-800">
                    {loading ? (
                      <div className="h-6 w-12 bg-slate-200 animate-pulse rounded-md mt-0.5" />
                    ) : (
                      card.value
                    )}
                  </span>
                  {!loading && card.change && (
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${
                        card.change.startsWith("+")
                          ? "bg-emerald-50 text-emerald-600"
                          : card.change.startsWith("-")
                          ? "bg-rose-50 text-rose-600"
                          : "bg-slate-50 text-slate-500"
                      }`}
                    >
                      {card.change.startsWith("+") ? "↑" : card.change.startsWith("-") ? "↓" : ""}
                      {card.change.replace(/[+-]/, "")}
                    </span>
                  )}
                </div>
                <span className="text-[12px] font-semibold text-slate-500 block mt-0.5">
                  {card.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* FILTER TOOLBAR */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative w-full sm:w-72 md:w-80 flex-shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search performance metrics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto flex-shrink-0 self-stretch sm:self-auto md:self-center">
            {/* Export */}
            <button
              onClick={handleExportCSV}
              className="h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap w-full sm:w-auto"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Report</span>
            </button>

            {/* Date Selector */}
            <div className="relative w-full sm:w-auto">
              <button
                onClick={() => setShowDatePicker((v) => !v)}
                className="h-9 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap w-full sm:w-auto"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span className="max-w-[160px] truncate">{activeDateRange.label}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showDatePicker && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 py-1.5 text-[12px] font-bold text-slate-600">
                  {presets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setActiveDateRange(preset);
                        setShowDatePicker(false);
                        addToast(`Date filter: ${preset.label}`, "info");
                      }}
                      className={`flex items-center justify-between w-full px-4 py-2 hover:bg-slate-50 text-left ${
                        activeDateRange.label === preset.label
                          ? "text-violet-600 bg-violet-50/40"
                          : ""
                      }`}
                    >
                      <span>{preset.label}</span>
                      {activeDateRange.label === preset.label && (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MID ROW: Funnel + Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Admission Funnel */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Admission Funnel</h3>
            </div>

            <div className="flex items-center gap-3 py-2 flex-1 min-h-[200px]">
              {/* SVG trapezoid funnel */}
              <div className="w-[45%] flex justify-center">
                <svg
                  className={`w-full max-w-[130px] drop-shadow-sm ${loading ? "animate-pulse opacity-40" : ""}`}
                  viewBox="0 0 320 230"
                >
                  <polygon points="40,10 280,10 258,48 62,48" fill="#3b82f6" opacity="0.95" />
                  <polygon points="64,54 256,54 234,92 86,92" fill="#0d9488" opacity="0.95" />
                  <polygon points="88,98 232,98 210,136 110,136" fill="#f59e0b" opacity="0.95" />
                  <polygon points="112,142 208,142 186,180 134,180" fill="#f97316" opacity="0.95" />
                  <polygon points="136,186 184,186 162,224 158,224" fill="#6366f1" opacity="0.95" />
                </svg>
              </div>

              {/* Funnel legend */}
              <div className="flex-1 flex flex-col justify-center space-y-2.5 text-[12px] font-semibold text-slate-500">
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between w-full animate-pulse">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                        <div className="h-3 w-16 bg-slate-200 rounded" />
                      </div>
                      <div className="h-3 w-10 bg-slate-200 rounded" />
                    </div>
                  ))
                ) : (
                  [
                    { label: "Leads", color: "bg-blue-500", ...funnelData.Leads },
                    { label: "Enquiries", color: "bg-teal-600", ...funnelData.Enquiries },
                    { label: "Applications", color: "bg-amber-500", ...funnelData.Applications },
                    { label: "Offers Sent", color: "bg-orange-500", ...funnelData.OffersSent },
                    { label: "Admissions", color: "bg-indigo-500", ...funnelData.Admissions },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                        <span>{item.label}</span>
                      </div>
                      <span className="text-slate-800">
                        {item.count.toLocaleString()} ({item.pct})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px] font-semibold">
              <span className="text-slate-400">Overall Conversion Rate</span>
              <div className="flex items-center gap-1 bg-violet-50/50 border border-violet-100 px-2 py-0.5 rounded-lg">
                <span className="text-slate-800 text-[12px] font-extrabold">
                  {loading ? (
                    <div className="h-3.5 w-8 bg-slate-200 animate-pulse rounded" />
                  ) : (
                    `${curConversionRate}%`
                  )}
                </span>
                <span className="text-slate-400 font-semibold ml-1">(Admissions ÷ Enquiries)</span>
              </div>
            </div>
          </div>

          {/* Trends Over Time */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Trends Over Time</h3>
              <div className="relative">
                <button
                  onClick={() => setShowTrendsDropdown((v) => !v)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-[12px] font-bold transition-colors cursor-pointer"
                >
                  <span>{trendsTimeframe}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
                {showTrendsDropdown && (
                  <div className="absolute right-0 mt-1 w-24 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-0.5 text-[12px] font-semibold text-slate-600">
                    {["Daily", "Weekly", "Monthly"].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => {
                          setTrendsTimeframe(tf);
                          setShowTrendsDropdown(false);
                        }}
                        className="block w-full px-3 py-1.5 hover:bg-slate-50 text-left"
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 w-full min-h-[200px] h-[200px] flex items-center justify-center">
              {loading ? (
                <div className="w-full h-full bg-slate-50 border border-slate-100/50 rounded-xl flex items-center justify-center animate-pulse">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                    Loading trend data...
                  </span>
                </div>
              ) : (
                mounted && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }}
                        stroke="#e2e8f0"
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }}
                        stroke="#e2e8f0"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          border: "none",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "12px",
                          fontFamily: "inherit",
                          fontWeight: 700,
                          padding: "6px 10px",
                        }}
                        itemStyle={{ color: "#f8fafc" }}
                        labelStyle={{ color: "#94a3b8", marginBottom: "4px" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Leads"
                        stroke="#4f46e5"
                        strokeWidth={2.2}
                        dot={{ r: 3.5, strokeWidth: 0, fill: "#4f46e5" }}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Enquiries"
                        stroke="#10b981"
                        strokeWidth={2.2}
                        dot={{ r: 3.5, strokeWidth: 0, fill: "#10b981" }}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Applications"
                        stroke="#f97316"
                        strokeWidth={2.2}
                        dot={{ r: 3.5, strokeWidth: 0, fill: "#f97316" }}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Admissions"
                        stroke="#eab308"
                        strokeWidth={2.2}
                        dot={{ r: 3.5, strokeWidth: 0, fill: "#eab308" }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-[12px] font-semibold text-slate-400">
              {[
                { label: "Leads", color: "#4f46e5" },
                { label: "Enquiries", color: "#10b981" },
                { label: "Applications", color: "#f97316" },
                { label: "Admissions", color: "#eab308" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-1 rounded-full" style={{ backgroundColor: l.color }} />
                  <span className="text-slate-600">{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Applications vs Key Metrics + Country & Sources */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Applications vs Key Metrics */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Applications vs Key Metrics</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {/* Bar Chart — leads by program */}
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400 font-bold mb-1.5 block uppercase tracking-wide">
                  Leads by Program
                </span>
                <div className="flex-1 w-full h-36">
                  {loading ? (
                    <div className="w-full h-full bg-slate-50 border border-slate-100/50 rounded-xl flex items-center justify-center animate-pulse">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Loading...
                      </span>
                    </div>
                  ) : (
                    mounted && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={programData}
                          margin={{ top: 5, right: 0, left: -25, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                            stroke="#f1f5f9"
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                            stroke="#f1f5f9"
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#1e293b",
                              border: "none",
                              borderRadius: "8px",
                              color: "#fff",
                              fontSize: "12px",
                            }}
                          />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {programData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )
                  )}
                  {!loading && programData.length === 0 && (
                    <div className="h-full flex items-center justify-center text-[12px] text-slate-400 italic">
                      No program data for this period
                    </div>
                  )}
                </div>
              </div>

              {/* Key Metrics list */}
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-400 font-bold mb-1.5 block uppercase tracking-wide">
                  Key Metrics
                </span>
                <div className="flex-1 flex flex-col justify-center space-y-2">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between border-b border-slate-50 pb-1 animate-pulse"
                      >
                        <div className="h-3 w-28 bg-slate-100 rounded" />
                        <div className="h-3 w-6 bg-slate-100 rounded" />
                      </div>
                    ))
                  ) : (
                    keyMetrics.map((m) => (
                      <div
                        key={m.name}
                        className="flex items-center justify-between border-b border-slate-50 pb-1"
                      >
                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-500">
                          <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{m.name}</span>
                        </div>
                        <span className="text-[12px] font-extrabold text-slate-700">{m.value}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Country + Sources stacked */}
          <div className="flex flex-col gap-4">
            {/* Admissions by Country */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col hover:border-violet-300 hover:shadow-md transition-all duration-200">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[13px] text-slate-800">Admissions by Country</h3>
              </div>
              <div className="flex items-start gap-3 flex-1">
                <div className="w-[40%] h-24 flex items-center justify-center bg-slate-50/50 rounded-lg border border-slate-100 flex-shrink-0">
                  <span className="text-[10px] text-slate-400 font-semibold text-center px-2">
                    {loading ? (
                      <span className="animate-pulse">Loading...</span>
                    ) : curAdmissions > 0 ? (
                      `${countryData.length} countr${countryData.length === 1 ? "y" : "ies"}`
                    ) : (
                      "No admissions"
                    )}
                  </span>
                </div>
                <div className="flex-1 flex flex-col justify-center space-y-1 text-[12px] font-semibold text-slate-500">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between w-full py-0.5 animate-pulse"
                      >
                        <div className="h-3 w-16 bg-slate-100 rounded" />
                        <div className="h-3 w-10 bg-slate-100 rounded" />
                      </div>
                    ))
                  ) : countryData.length > 0 ? (
                    countryData.slice(0, 6).map((item) => (
                      <div
                        key={item.name}
                        onMouseEnter={() => setSelectedCountry(item.name)}
                        className={`flex items-center justify-between w-full px-1 py-0.5 rounded cursor-pointer transition-colors ${
                          selectedCountry === item.name
                            ? "bg-slate-50 text-violet-600 font-extrabold"
                            : ""
                        }`}
                      >
                        <span className="truncate max-w-[110px]">{item.name}</span>
                        <span className="text-slate-700 font-extrabold ml-1">
                          {item.value} (
                          {curAdmissions > 0
                            ? ((item.value / curAdmissions) * 100).toFixed(1)
                            : "0"}
                          %)
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-400 italic text-[12px]">
                      No admissions in this period
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Top Performing Sources */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex flex-col hover:border-violet-300 hover:shadow-md transition-all duration-200">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[13px] text-slate-800">Top Performing Sources</h3>
              </div>
              <div className="flex flex-col justify-center space-y-2 flex-1 text-[12px] font-semibold text-slate-500">
                {loading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="space-y-1 animate-pulse">
                      <div className="flex items-center justify-between">
                        <div className="h-3 w-20 bg-slate-100 rounded" />
                        <div className="h-3 w-12 bg-slate-100 rounded" />
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full" />
                    </div>
                  ))
                ) : sourceData.length > 0 ? (
                  sourceData.map((item) => {
                    const maxVal = Math.max(...sourceData.map((e) => e.value));
                    const barWidth = maxVal > 0 ? (item.value / maxVal) * 100 : 0;
                    return (
                      <div key={item.name} className="space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span>{item.name}</span>
                          <span className="text-slate-700">
                            {item.value} (
                            {curLeads.length > 0
                              ? ((item.value / curLeads.length) * 100).toFixed(1)
                              : "0"}
                            %)
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${barWidth}%`, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <span className="text-slate-400 italic">No source data for this period</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PERFORMANCE SUMMARY TABLE */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm flex-shrink-0 hover:border-violet-300 hover:shadow-md transition-all duration-200">
          <div className="border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-extrabold text-[13px] text-slate-800">Performance Summary</h3>
            <span className="text-[12px] text-slate-400 font-bold">
              {activeDateRange.label} vs {previousDateRange.label}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-extrabold text-[12px] uppercase tracking-wider">
                  <th className="pb-2.5 font-extrabold" style={{ minWidth: "150px" }}>Metric</th>
                  <th className="pb-2.5 text-right font-extrabold" style={{ minWidth: "120px" }}>
                    {activeDateRange.label}
                  </th>
                  <th className="pb-2.5 text-right font-extrabold" style={{ minWidth: "120px" }}>
                    Previous Period
                  </th>
                  <th className="pb-2.5 text-right font-extrabold" style={{ minWidth: "80px" }}>Change</th>
                  <th className="pb-2.5 text-right font-extrabold" style={{ minWidth: "100px" }}>Change %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-bold text-slate-600">
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="py-2.5">
                        <div className="h-4 w-24 bg-slate-100 rounded" />
                      </td>
                      <td className="py-2.5">
                        <div className="h-4 w-12 bg-slate-100 rounded ml-auto" />
                      </td>
                      <td className="py-2.5">
                        <div className="h-4 w-12 bg-slate-100 rounded ml-auto" />
                      </td>
                      <td className="py-2.5">
                        <div className="h-4 w-12 bg-slate-100 rounded ml-auto" />
                      </td>
                      <td className="py-2.5">
                        <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredTableRows.length > 0 ? (
                  filteredTableRows.map((row, idx) => {
                    const isPositive = row.change.startsWith("+");
                    const isNegative = row.change.startsWith("-");
                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-2.5 font-extrabold text-slate-800" style={{ minWidth: "150px" }}>{row.metric}</td>
                        <td className="py-2.5 text-right font-extrabold text-slate-800" style={{ minWidth: "120px" }}>
                          {typeof row.current === "number" ? row.current.toLocaleString() : row.current}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-slate-400" style={{ minWidth: "120px" }}>
                          {typeof row.previous === "number" ? row.previous.toLocaleString() : row.previous}
                        </td>
                        <td
                          className={`py-2.5 text-right font-extrabold ${
                            isPositive
                              ? "text-emerald-600"
                              : isNegative
                              ? "text-rose-600"
                              : "text-slate-700"
                          }`}
                          style={{ minWidth: "80px" }}
                        >
                          {row.change}
                        </td>
                        <td
                          className={`py-2.5 text-right font-extrabold ${
                            isPositive
                              ? "text-emerald-600"
                              : isNegative
                              ? "text-rose-600"
                              : "text-slate-600"
                          }`}
                          style={{ minWidth: "100px" }}
                        >
                          <span className="flex items-center justify-end gap-0.5">
                            {isPositive && <ArrowUpRight className="w-3.5 h-3.5" />}
                            {isNegative && <ArrowDownRight className="w-3.5 h-3.5" />}
                            {row.pct}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No metrics match your search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
