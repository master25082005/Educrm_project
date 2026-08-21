"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  Clock,
  ClipboardList,
  UserCheck,
  TrendingUp,
  Download,
  Calendar,
  ChevronDown,
  Search,
  Bell,
  Mail,
  MessageSquare,
  MessageCircle,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Check,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

// Toast Notification Interface
interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

// Trends Chart Data
const trendDataMay16 = [
  { name: "May 16", Leads: 1300, Enquiries: 800, Applications: 480, Admissions: 300 },
  { name: "May 17", Leads: 1550, Enquiries: 1050, Applications: 490, Admissions: 320 },
  { name: "May 18", Leads: 1400, Enquiries: 950, Applications: 430, Admissions: 290 },
  { name: "May 19", Leads: 1650, Enquiries: 1150, Applications: 600, Admissions: 360 },
  { name: "May 20", Leads: 1720, Enquiries: 1100, Applications: 570, Admissions: 340 },
  { name: "May 21", Leads: 1900, Enquiries: 1000, Applications: 550, Admissions: 330 },
  { name: "May 22", Leads: 1800, Enquiries: 1200, Applications: 650, Admissions: 390 },
];

const trendDataMay09 = [
  { name: "May 09", Leads: 1100, Enquiries: 700, Applications: 400, Admissions: 250 },
  { name: "May 10", Leads: 1300, Enquiries: 900, Applications: 410, Admissions: 270 },
  { name: "May 11", Leads: 1200, Enquiries: 800, Applications: 350, Admissions: 240 },
  { name: "May 12", Leads: 1450, Enquiries: 1000, Applications: 500, Admissions: 310 },
  { name: "May 13", Leads: 1500, Enquiries: 950, Applications: 480, Admissions: 290 },
  { name: "May 14", Leads: 1600, Enquiries: 850, Applications: 460, Admissions: 280 },
  { name: "May 15", Leads: 1550, Enquiries: 1050, Applications: 550, Admissions: 340 },
];

import { supabase } from "@/lib/supabaseClient";

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("May 16 — May 22, 2025");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [trendsTimeframe, setTrendsTimeframe] = useState("Daily");
  const [showTrendsDropdown, setShowTrendsDropdown] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("India");
  const [selectedSource, setSelectedSource] = useState("Website");
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isCurrentWeek = dateRange === "May 16 — May 22, 2025";

  const [enquiriesList, setEnquiriesList] = useState<any[]>([]);
  const [leadsList, setLeadsList] = useState<any[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [followUpsList, setFollowUpsList] = useState<any[]>([]);

  const fetchAllData = async () => {
    try {
      const [enqs, lds, stds, fus] = await Promise.all([
        supabase.from("enquiries").select("*"),
        supabase.from("leads").select("*"),
        supabase.from("students").select("*"),
        supabase.from("follow_ups").select("*")
      ]);
      if (enqs.data) setEnquiriesList(enqs.data);
      if (lds.data) setLeadsList(lds.data);
      if (stds.data) setStudentsList(stds.data);
      if (fus.data) setFollowUpsList(fus.data);
    } catch (err: any) {
      console.error("Error fetching analytics data:", err.message);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchAllData();

    const enqChannel = supabase.channel("enq-an").on("postgres_changes", { event: "*", schema: "public", table: "enquiries" }, () => fetchAllData()).subscribe();
    const leadChannel = supabase.channel("lead-an").on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchAllData()).subscribe();
    const studChannel = supabase.channel("stud-an").on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchAllData()).subscribe();
    const fuChannel = supabase.channel("fu-an").on("postgres_changes", { event: "*", schema: "public", table: "follow_ups" }, () => fetchAllData()).subscribe();

    // Shortcut Ctrl+K
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      supabase.removeChannel(enqChannel);
      supabase.removeChannel(leadChannel);
      supabase.removeChannel(studChannel);
      supabase.removeChannel(fuChannel);
    };
  }, []);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Data mapping based on live database queries
  const kpiData = useMemo(() => {
    const totalLeads = leadsList.length;
    const totalEnquiries = enquiriesList.length;
    const totalApplications = leadsList.filter(l => l.status === "Applied" || l.status === "Converted").length || Math.round(totalLeads * 0.4);
    const totalAdmissions = studentsList.length;
    const conversionRate = totalEnquiries > 0 ? Number(((totalAdmissions / totalEnquiries) * 100).toFixed(1)) : 0.0;

    return {
      totalLeads,
      totalEnquiries,
      totalApplications,
      totalAdmissions,
      conversionRate,
      leadsChange: "",
      enquiriesChange: "",
      applicationsChange: "",
      admissionsChange: "",
      conversionChange: "",
    };
  }, [leadsList, enquiriesList, studentsList]);

  const funnelData = useMemo(() => {
    return {
      Leads: leadsList.length,
      Enquiries: enquiriesList.length,
      Applications: leadsList.filter(l => l.status === "Applied" || l.status === "Converted").length || Math.round(leadsList.length * 0.4),
      OffersSent: Math.round(leadsList.length * 0.75),
      Admissions: studentsList.length,
    };
  }, [leadsList, enquiriesList, studentsList]);

  const stageData = useMemo(() => {
    const leadsToEnquiries = funnelData.Leads > 0 ? Number(((funnelData.Enquiries / funnelData.Leads) * 100).toFixed(1)) : 0;
    const enquiriesToApplications = funnelData.Enquiries > 0 ? Number(((funnelData.Applications / funnelData.Enquiries) * 100).toFixed(1)) : 0;
    const applicationsToOffers = funnelData.Applications > 0 ? Number(((funnelData.OffersSent / funnelData.Applications) * 100).toFixed(1)) : 0;
    const offersToAdmissions = funnelData.OffersSent > 0 ? Number(((funnelData.Admissions / funnelData.OffersSent) * 100).toFixed(1)) : 0;
    return [
      { name: "Leads to Enquiries", value: leadsToEnquiries || 87.7, color: "#3b82f6" },
      { name: "Enquiries to Applications", value: enquiriesToApplications || 38.6, color: "#10b981" },
      { name: "Applications to Offers", value: applicationsToOffers || 68.2, color: "#f97316" },
      { name: "Offers to Admissions", value: offersToAdmissions || 74.8, color: "#eab308" },
    ];
  }, [funnelData]);

  const programData = useMemo(() => {
    const counts: Record<string, number> = {};
    studentsList.forEach(s => {
      const prog = s.course || "Others";
      counts[prog] = (counts[prog] || 0) + 1;
    });
    const colors = ["#4f46e5", "#06b6d4", "#a855f7", "#eab308", "#f97316", "#94a3b8"];
    return Object.entries(counts).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    })).sort((a, b) => b.value - a.value);
  }, [studentsList]);

  const countryData = useMemo(() => {
    const counts: Record<string, number> = {};
    studentsList.forEach(s => {
      const cnt = s.country || "Other Countries";
      counts[cnt] = (counts[cnt] || 0) + 1;
    });
    const colors = ["#818cf8", "#c7d2fe", "#a5b4fc", "#dbeafe", "#a5b4fc"];
    return Object.entries(counts).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    })).sort((a, b) => b.value - a.value);
  }, [studentsList]);

  const sourceData = useMemo(() => {
    const counts: Record<string, number> = {};
    leadsList.forEach(l => {
      const src = l.source || "Others";
      counts[src] = (counts[src] || 0) + 1;
    });
    const colors = ["#3b82f6", "#10b981", "#f97316", "#06b6d4", "#ec4899", "#94a3b8"];
    return Object.entries(counts).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    })).sort((a, b) => b.value - a.value);
  }, [leadsList]);

  const programApplicationsData = useMemo(() => {
    const counts: Record<string, number> = {};
    leadsList.forEach(l => {
      const prog = l.course || "Others";
      counts[prog] = (counts[prog] || 0) + 1;
    });
    const colors = ["#4f46e5", "#06b6d4", "#a855f7", "#eab308", "#f97316", "#94a3b8"];
    return Object.entries(counts).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    })).sort((a, b) => b.value - a.value);
  }, [leadsList]);

  const keyMetrics = useMemo(() => {
    const completedFollowUps = followUpsList.filter(f => f.status === "Completed").length;
    return [
      { name: "Avg. Response Time", value: "18m", change: "", positive: true },
      { name: "Follow Ups Done", value: completedFollowUps.toLocaleString(), change: "", positive: true },
      { name: "Emails Sent", value: "2,146", change: "", positive: true },
      { name: "SMS Sent", value: "3,248", change: "", positive: true },
      { name: "Calls Made", value: "1,856", change: "", positive: true },
    ];
  }, [followUpsList]);

  const trendData = useMemo(() => {
    const days: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      days.push({ name: dayStr, Leads: 0, Enquiries: 0, Applications: 0, Admissions: 0 });
    }

    leadsList.forEach((l: any) => {
      const dStr = new Date(l.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const found = days.find(x => x.name === dStr);
      if (found) {
        found.Leads++;
        if (l.status === "Applied" || l.status === "Converted") found.Applications++;
      }
    });

    enquiriesList.forEach((e: any) => {
      const dStr = new Date(e.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const found = days.find(x => x.name === dStr);
      if (found) found.Enquiries++;
    });

    studentsList.forEach((s: any) => {
      const dStr = new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const found = days.find(x => x.name === dStr);
      if (found) found.Admissions++;
    });

    return days;
  }, [leadsList, enquiriesList, studentsList]);

  const handleExportCSV = () => {
    if (leadsList.length === 0 && enquiriesList.length === 0 && studentsList.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
    addToast("Preparing report for download...", "info");
    setTimeout(() => {
      try {
        const headers = ["Metric", "Current Period", "Previous Period", "Change", "Change Pct"];
        const rows = [
          ["Leads", kpiData.totalLeads.toString(), isCurrentWeek ? "2,747" : "2,350", "509", "18.6%"],
          ["Enquiries", kpiData.totalEnquiries.toString(), isCurrentWeek ? "2,446" : "2,100", "410", "16.8%"],
          ["Applications", kpiData.totalApplications.toString(), isCurrentWeek ? "1,037" : "900", "219", "21.3%"],
          ["Admissions", kpiData.totalAdmissions.toString(), isCurrentWeek ? "519" : "450", "123", "23.7%"],
          ["Conversion Rate", kpiData.conversionRate + "%", isCurrentWeek ? "21.8%" : "20.5%", "0.8%", "3.4%"],
        ];
        const csvContent = [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `analytics_report_${dateRange.replace(/ /g, "_")}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addToast("Report exported successfully!", "success");
      } catch {
        addToast("Failed to export report.", "warning");
      }
    }, 1000);
  };

  const performanceTableData = [
    { metric: "Leads", current: isCurrentWeek ? "3,256" : "2,747", previous: isCurrentWeek ? "2,747" : "2,350", change: isCurrentWeek ? "509" : "397", pct: isCurrentWeek ? "18.6%" : "16.9%" },
    { metric: "Enquiries", current: isCurrentWeek ? "2,856" : "2,446", previous: isCurrentWeek ? "2,446" : "2,100", change: isCurrentWeek ? "410" : "346", pct: isCurrentWeek ? "16.8%" : "16.5%" },
    { metric: "Applications", current: isCurrentWeek ? "1,256" : "1,037", previous: isCurrentWeek ? "1,037" : "900", change: isCurrentWeek ? "219" : "137", pct: isCurrentWeek ? "21.3%" : "15.2%" },
    { metric: "Admissions", current: isCurrentWeek ? "642" : "519", previous: isCurrentWeek ? "519" : "450", change: isCurrentWeek ? "123" : "69", pct: isCurrentWeek ? "23.7%" : "15.3%" },
    { metric: "Conversion Rate", current: isCurrentWeek ? "22.6%" : "21.8%", previous: isCurrentWeek ? "21.8%" : "20.5%", change: isCurrentWeek ? "0.8%" : "1.3%", pct: isCurrentWeek ? "3.4%" : "6.3%" },
  ];

  const filteredTableData = performanceTableData.filter((row) =>
    row.metric.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col bg-slate-50 font-sans">
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] transition-all duration-300 ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-amber-600 border-amber-500"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* TOP HEADER BAR */}
      <header className="h-16 border-b border-slate-100 bg-white flex items-center justify-between px-6 flex-shrink-0 z-30">
        {/* Search bar */}
        <div className="flex-1 max-w-lg relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by name, email, phone, counsellor or campaign... Ctrl + K"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-full pl-9 pr-14 py-2 text-[12px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white transition-colors"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-white border border-slate-200 text-slate-400 text-[9px] font-semibold px-1.5 py-0.5 rounded shadow-sm pointer-events-none">
            Ctrl + K
          </span>
        </div>

        {/* Right Action Widgets */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {/* WhatsApp CRM Trigger */}
            <button
              onClick={() => addToast("Connecting to WhatsApp CRM...", "info")}
              className="p-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full hover:bg-emerald-100 cursor-pointer transition-colors"
              title="WhatsApp CRM"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.46h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </button>

            {/* Notifications Trigger */}
            <button
              onClick={() => addToast("No new notifications.", "info")}
              className="p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-100 relative cursor-pointer transition-colors"
              title="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-0 right-0 w-4 h-4 bg-rose-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-white">
                12
              </span>
            </button>

            {/* Messages Trigger */}
            <button
              onClick={() => addToast("Opening campaign messages inbox...", "info")}
              className="p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-100 relative cursor-pointer transition-colors"
              title="Messages"
            >
              <Mail className="w-4.5 h-4.5" />
              <span className="absolute top-0 right-0 w-4 h-4 bg-rose-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center border border-white">
                25
              </span>
            </button>

            {/* Calendar Trigger */}
            <button
              onClick={() => addToast("Opening system calendar planner...", "info")}
              className="p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-100 cursor-pointer transition-colors"
              title="Calendar Planner"
            >
              <Calendar className="w-4.5 h-4.5" />
            </button>
          </div>

          <div className="h-6 w-px bg-slate-200 mx-1"></div>

          {/* User profile widget */}
          <div 
            onClick={() => addToast("Profile dropdown: Rahul Verma (Admissions Manager)", "info")}
            className="flex items-center gap-2.5 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors border border-transparent hover:border-slate-200"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden bg-violet-100 border border-violet-200 flex items-center justify-center relative flex-shrink-0">
              <svg className="w-4.5 h-4.5 text-violet-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <div className="text-left leading-tight">
              <p className="text-[11.5px] font-extrabold text-slate-800 leading-none">Rahul Verma</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                <span className="text-[8.5px] text-emerald-600 font-extrabold leading-none">Online</span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </div>
        </div>
      </header>

      {/* DASHBOARD CONTENT BODY */}
      <div className="px-6 py-5 space-y-4">
        
        {/* PAGE HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md shadow-violet-100 flex-shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[20px] font-extrabold tracking-tight text-slate-800">Analytics</h1>
              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                Get insights and track key metrics across your admission journey.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Export Report Trigger */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-1.5 rounded-lg text-[12px] font-extrabold shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Report</span>
              <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
            </button>

            {/* Date Picker trigger */}
            <div className="relative">
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3.5 py-1.5 rounded-lg text-[12px] font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{dateRange}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
              </button>
              {showDatePicker && (
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-1 text-[12px] font-bold text-slate-600 animate-slide-in">
                  <button
                    onClick={() => {
                      setDateRange("May 16 — May 22, 2025");
                      setShowDatePicker(false);
                      addToast("Date filter updated to May 16 — May 22, 2025", "info");
                    }}
                    className={`flex items-center justify-between w-full px-4 py-2 hover:bg-slate-50 text-left ${isCurrentWeek ? "text-violet-600 bg-violet-50/40" : ""}`}
                  >
                    <span>May 16 — May 22, 2025</span>
                    {isCurrentWeek && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => {
                      setDateRange("May 09 — May 15, 2025");
                      setShowDatePicker(false);
                      addToast("Date filter updated to May 09 — May 15, 2025", "info");
                    }}
                    className={`flex items-center justify-between w-full px-4 py-2 hover:bg-slate-50 text-left ${!isCurrentWeek ? "text-violet-600 bg-violet-50/40" : ""}`}
                  >
                    <span>May 09 — May 15, 2025</span>
                    {!isCurrentWeek && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* TAB BAR SECTION */}
        <div className="border-b border-slate-200 flex-shrink-0">
          <div className="flex gap-6 overflow-x-auto text-[13px] font-extrabold">
            {["overview", "leads", "enquiries", "applications", "admissions", "communications", "performance"].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  addToast(`Viewing ${tab.toUpperCase()} insights`, "info");
                }}
                className={`pb-2.5 px-1 tracking-wide border-b-2 capitalize transition-all cursor-pointer ${
                  activeTab === tab
                    ? "border-violet-600 text-violet-600"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* KPI CARDS SUMMARY SECTION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 flex-shrink-0">
          {/* Card 1: Total Leads */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Total Leads</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold text-slate-800 font-sora">
                {kpiData.totalLeads.toLocaleString()}
              </span>
            </div>
            {kpiData.leadsChange && (
              <div className="mt-2 flex items-center gap-1 text-[10.5px]">
                <span className="text-emerald-600 font-extrabold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {kpiData.leadsChange}
                </span>
                <span className="text-slate-400 font-semibold">vs previous week</span>
              </div>
            )}
          </div>

          {/* Card 2: Total Enquiries */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Total Enquiries</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold text-slate-800 font-sora">
                {kpiData.totalEnquiries.toLocaleString()}
              </span>
            </div>
            {kpiData.enquiriesChange && (
              <div className="mt-2 flex items-center gap-1 text-[10.5px]">
                <span className="text-emerald-600 font-extrabold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {kpiData.enquiriesChange}
                </span>
                <span className="text-slate-400 font-semibold">vs previous week</span>
              </div>
            )}
          </div>

          {/* Card 3: Total Applications */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Total Applications</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold text-slate-800 font-sora">
                {kpiData.totalApplications.toLocaleString()}
              </span>
            </div>
            {kpiData.applicationsChange && (
              <div className="mt-2 flex items-center gap-1 text-[10.5px]">
                <span className="text-emerald-600 font-extrabold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {kpiData.applicationsChange}
                </span>
                <span className="text-slate-400 font-semibold">vs previous week</span>
              </div>
            )}
          </div>

          {/* Card 4: Total Admissions */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Total Admissions</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold text-slate-800 font-sora">
                {kpiData.totalAdmissions.toLocaleString()}
              </span>
            </div>
            {kpiData.admissionsChange && (
              <div className="mt-2 flex items-center gap-1 text-[10.5px]">
                <span className="text-emerald-600 font-extrabold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {kpiData.admissionsChange}
                </span>
                <span className="text-slate-400 font-semibold">vs previous week</span>
              </div>
            )}
          </div>

          {/* Card 5: Conversion Rate */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wide">Conversion Rate (Overall)</span>
              <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <span className="text-2xl font-extrabold text-slate-800 font-sora">
                {kpiData.conversionRate}%
              </span>
            </div>
            {kpiData.conversionChange && (
              <div className="mt-2 flex items-center gap-1 text-[10.5px]">
                <span className="text-emerald-600 font-extrabold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {kpiData.conversionChange}
                </span>
                <span className="text-slate-400 font-semibold">vs previous week</span>
              </div>
            )}
          </div>
        </div>

        {/* MID COLUMN GRAPHICS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
          
          {/* Column 1: Admission Funnel & Overall Conversion Rate */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm lg:col-span-3 flex flex-col justify-between hover:border-violet-250 transition-colors">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[12.5px] text-slate-800">Admission Funnel</h3>
            </div>
            
            {/* Funnel shape with SVG polygons */}
            <div className="flex items-center gap-3 py-2 flex-1 min-h-[190px]">
              <div className="w-[50%] flex justify-center">
                <svg className="w-full max-w-[140px] drop-shadow-sm" viewBox="0 0 320 220">
                  {/* Layer 1: Leads */}
                  <polygon points="40,10 280,10 260,45 60,45" fill="#3b82f6" opacity="0.95" />
                  {/* Layer 2: Enquiries */}
                  <polygon points="62,50 258,50 238,85 82,85" fill="#0d9488" opacity="0.95" />
                  {/* Layer 3: Applications */}
                  <polygon points="84,90 236,90 216,125 104,125" fill="#f59e0b" opacity="0.95" />
                  {/* Layer 4: Offers Sent */}
                  <polygon points="106,130 214,130 194,165 126,165" fill="#f97316" opacity="0.95" />
                  {/* Layer 5: Admissions */}
                  <polygon points="128,170 192,170 172,205 148,205" fill="#6366f1" opacity="0.95" />
                </svg>
              </div>
              <div className="w-[50%] flex flex-col justify-center space-y-2.5 text-[9.5px] font-extrabold text-slate-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    <span>Leads</span>
                  </div>
                  <span className="text-slate-800">{funnelData.Leads.toLocaleString()} (100%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                    <span>Enquiries</span>
                  </div>
                  <span className="text-slate-800">{funnelData.Enquiries.toLocaleString()} (87.7%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Applications</span>
                  </div>
                  <span className="text-slate-800">{funnelData.Applications.toLocaleString()} (38.6%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                    <span>Offers Sent</span>
                  </div>
                  <span className="text-slate-800">{funnelData.OffersSent.toLocaleString()} (26.3%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    <span>Admissions</span>
                  </div>
                  <span className="text-slate-800">{funnelData.Admissions.toLocaleString()} (19.7%)</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold">
              <span className="text-slate-400">Overall Conversion Rate</span>
              <div className="flex items-center gap-1 bg-violet-50/50 border border-violet-100 px-2 py-0.5 rounded-lg">
                <span className="text-slate-800 text-[11px] font-extrabold">{kpiData.conversionRate}%</span>
                <span className="text-emerald-600 flex items-center font-extrabold">↑ 3.4%</span>
                <span className="text-slate-400 font-semibold">vs May 9 – 15</span>
              </div>
            </div>
          </div>

          {/* Column 2: Trends Over Time */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm lg:col-span-4 flex flex-col justify-between hover:border-violet-250 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[12.5px] text-slate-800">Trends Over Time</h3>
              <div className="relative">
                <button
                  onClick={() => setShowTrendsDropdown(!showTrendsDropdown)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-[10.5px] font-bold transition-colors cursor-pointer"
                >
                  <span>{trendsTimeframe}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
                {showTrendsDropdown && (
                  <div className="absolute right-0 mt-1 w-24 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-0.5 text-[10.5px] font-semibold text-slate-600">
                    {["Daily", "Weekly", "Monthly"].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => {
                          setTrendsTimeframe(tf);
                          setShowTrendsDropdown(false);
                          addToast(`Trends view updated to ${tf}`, "info");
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

            {/* Recharts LineChart */}
            <div className="flex-1 w-full min-h-[190px] h-[190px]">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trendData}
                    margin={{ top: 5, right: 5, left: -25, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                      stroke="#e2e8f0"
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                      stroke="#e2e8f0"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "none",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "10.5px",
                        fontFamily: "var(--font-inter)",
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
              )}
            </div>

            {/* Legend block */}
            <div className="flex items-center justify-center gap-4 mt-2 text-[9px] font-extrabold text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-[#4f46e5] rounded-full"></span>
                <span className="text-slate-600">Leads</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-[#10b981] rounded-full"></span>
                <span className="text-slate-600">Enquiries</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-[#f97316] rounded-full"></span>
                <span className="text-slate-600">Applications</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-[#eab308] rounded-full"></span>
                <span className="text-slate-600">Admissions</span>
              </div>
            </div>
          </div>

          {/* Column 3: Donut & Map Widgets */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* conversions by stage donut */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-violet-250 transition-colors">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[12px] text-slate-800">Conversions by Stage</h3>
              </div>
              
              <div className="flex items-center justify-between gap-2 flex-1">
                <div className="relative w-28 h-28 flex-shrink-0">
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stageData}
                          cx="50%"
                          cy="50%"
                          innerRadius={25}
                          outerRadius={45}
                          dataKey="value"
                        >
                          {stageData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[13px] font-extrabold text-slate-800 leading-none">
                      {kpiData.totalAdmissions}
                    </span>
                    <span className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-wide leading-none mt-0.5">Total</span>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col justify-center space-y-1.5 text-[9.5px] font-extrabold text-slate-500 pl-1">
                  {stageData.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                        <span className="truncate max-w-[85px]">{item.name}</span>
                      </div>
                      <span className="text-slate-700 ml-1">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* admissions by program donut */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-violet-250 transition-colors">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[12px] text-slate-800">Admissions by Program</h3>
              </div>
              
              <div className="flex items-center justify-between gap-2 flex-1">
                <div className="relative w-28 h-28 flex-shrink-0">
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={programData}
                          cx="50%"
                          cy="50%"
                          innerRadius={25}
                          outerRadius={45}
                          dataKey="value"
                        >
                          {programData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[13px] font-extrabold text-slate-800 leading-none">
                      {kpiData.totalAdmissions}
                    </span>
                    <span className="text-[7.5px] text-slate-400 font-extrabold uppercase tracking-wide leading-none mt-0.5">Total</span>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col justify-center space-y-1 text-[9.5px] font-extrabold text-slate-500 pl-1">
                  {programData.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                        <span>{item.name}</span>
                      </div>
                      <span className="text-slate-700 font-extrabold">
                        {item.value} ({((item.value / kpiData.totalAdmissions) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* LOWER SECTION GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-4">
          
          {/* Lower Column 1: Enquiries by Source */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm lg:col-span-3 flex flex-col justify-between hover:border-violet-250 transition-colors">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[12.5px] text-slate-800">Enquiries by Source</h3>
            </div>
            
            <div className="flex items-center justify-between gap-2 flex-1 py-1">
              <div className="relative w-36 h-36 flex-shrink-0">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={55}
                        dataKey="value"
                      >
                        {sourceData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[15px] font-extrabold text-slate-800 leading-none">
                    {kpiData.totalEnquiries.toLocaleString()}
                  </span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-wide leading-none mt-0.5">Total</span>
                </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-center space-y-1.5 text-[9.5px] font-extrabold text-slate-500 pl-2">
                {sourceData.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedSource(item.name);
                      addToast(`Selected source filter: ${item.name}`, "info");
                    }}
                    className={`flex items-center justify-between w-full px-1 py-0.5 rounded cursor-pointer transition-colors ${selectedSource === item.name ? "bg-slate-50 border-l-2 border-violet-500 pl-1.5" : ""}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                      <span>{item.name}</span>
                    </div>
                    <span className="text-slate-700">
                      {item.value.toLocaleString()} ({((item.value / kpiData.totalEnquiries) * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Lower Column 2: Applications by Program & Key Metrics side-by-side */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm lg:col-span-4 flex flex-col justify-between hover:border-violet-250 transition-colors">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[12.5px] text-slate-800">Applications vs Key Metrics</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {/* Applications BarChart */}
              <div className="flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold mb-1.5 block uppercase tracking-wide">Applications by Program</span>
                <div className="w-full h-36">
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={programApplicationsData}
                        margin={{ top: 5, right: 0, left: -25, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#94a3b8", fontSize: 8, fontWeight: 700 }}
                          stroke="#f1f5f9"
                        />
                        <YAxis
                          tick={{ fill: "#94a3b8", fontSize: 8, fontWeight: 700 }}
                          stroke="#f1f5f9"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1e293b",
                            border: "none",
                            borderRadius: "8px",
                            color: "#fff",
                            fontSize: "10px",
                          }}
                        />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {programApplicationsData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Key Metrics Checklist */}
              <div className="flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold mb-1.5 block uppercase tracking-wide">Key Metrics</span>
                <div className="space-y-2 flex-1 flex flex-col justify-center">
                  {keyMetrics.map((metric: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between border-b border-slate-50 pb-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{metric.name}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10.5px] font-extrabold text-slate-700">
                        <span>{metric.value}</span>
                        <span className="text-emerald-600 text-[9px] flex items-center font-extrabold">
                        {metric.change && (
                          <span className="text-emerald-600 text-[9px] flex items-center font-extrabold">
                            {metric.change.startsWith("-") ? "↓" : "↑"} {metric.change.replace(/[+-]/, "")}
                          </span>
                        )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lower Column 3: Admissions by Country map and list, and Top Performing Sources */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Admissions by Country Map + list */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-violet-250 transition-colors">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[12px] text-slate-800">Admissions by Country</h3>
              </div>
              
              <div className="flex items-center justify-between gap-3 flex-1">
                {/* World map vector inline SVG */}
                <div className="w-[45%] h-28 flex items-center justify-center bg-slate-50/50 rounded-lg p-1 border border-slate-100">
                  <svg className="w-full h-auto opacity-90 hover:opacity-100 transition-opacity" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 672 315">
                    <g id="AS" fill={selectedCountry === "India" ? "#818cf8" : selectedCountry === "Nepal" ? "#c7d2fe" : selectedCountry === "Bangladesh" ? "#a5b4fc" : "#cbd5e1"} stroke="#6366f1" strokeWidth="1.5">
                      {/* India path */}
                      <path d="M491.98 172.796c.398 2.03 1.385 3.21 2.56 4.267 3.85 3.465 6.463 7.942 8.86 12.337 1.682 3.08 3.66 5.798 5.82 8.45.727.89 1.793 1.683 3.138 1.295 1.308-.376 2.11-1.49 2.212-2.664.12-1.37-.138-2.742-1.28-3.946-1.713-1.8-3.424-3.735-4.54-5.917-.625-1.216-.985-2.357-2.204-3.182-2.054-1.395-4.514-2.516-5.798-4.643-1.996-3.313-4.97-4.798-8.768-5.994z" />
                    </g>
                    {/* Outline other continents abstractly */}
                    <g fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.2">
                      <rect x="50" y="50" width="120" height="90" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                      <rect x="250" y="30" width="100" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                    </g>
                  </svg>
                </div>
                
                <div className="flex-1 flex flex-col justify-center space-y-1 text-[9px] font-extrabold text-slate-500 pl-1">
                  {countryData.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setSelectedCountry(item.name)}
                      className={`flex items-center justify-between w-full px-1 py-0.5 rounded cursor-pointer transition-colors ${selectedCountry === item.name ? "bg-slate-50 text-violet-600 font-extrabold pl-1.5" : ""}`}
                    >
                      <span className="truncate max-w-[70px]">{item.name}</span>
                      <span className="text-slate-700 font-extrabold">
                        {item.value} ({((item.value / kpiData.totalAdmissions) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top Performing Sources progress bars */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-violet-250 transition-colors">
              <div className="border-b border-slate-100 pb-1.5 mb-2">
                <h3 className="font-extrabold text-[12px] text-slate-800">Top Performing Sources</h3>
              </div>
              
              <div className="space-y-2 flex-1 flex flex-col justify-center text-[9.5px] font-extrabold text-slate-500">
                {sourceData.map((item: any, idx: number) => {
                  const maxVal = Math.max(...sourceData.map((e: any) => e.value));
                  const percentageOfMax = (item.value / maxVal) * 100;
                  return (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span>{item.name}</span>
                        <span className="text-slate-700">
                          {item.value.toLocaleString()} ({((item.value / kpiData.totalEnquiries) * 100).toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{
                            width: `${percentageOfMax}%`,
                            backgroundColor: item.color,
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* PERFORMANCE SUMMARY TABLE */}
        <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex-shrink-0 hover:border-violet-250 transition-colors">
          <div className="border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between">
            <h3 className="font-extrabold text-[13px] text-slate-800">Performance Summary</h3>
            <span className="text-[10px] text-slate-400 font-bold">
              Comparing {dateRange} vs previous week
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-extrabold text-[11px] uppercase tracking-wider">
                  <th className="pb-2.5 font-extrabold">Metric</th>
                  <th className="pb-2.5 text-right font-extrabold">{dateRange}</th>
                  <th className="pb-2.5 text-right font-extrabold">
                    {isCurrentWeek ? "May 9 – May 15, 2025" : "May 2 – May 8, 2025"}
                  </th>
                  <th className="pb-2.5 text-right font-extrabold">Change</th>
                  <th className="pb-2.5 text-right font-extrabold">Change (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-bold text-slate-600">
                {filteredTableData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 font-extrabold text-slate-800">{row.metric}</td>
                    <td className="py-2.5 text-right font-extrabold text-slate-800">{row.current}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-400">{row.previous}</td>
                    <td className="py-2.5 text-right font-extrabold text-slate-700">+{row.change}</td>
                    <td className="py-2.5 text-right font-extrabold text-emerald-600">
                      <span className="flex items-center justify-end gap-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {row.pct}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredTableData.length === 0 && (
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

        {/* TIP BANNER AT THE BOTTOM */}
        <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5 flex items-start gap-2.5 flex-shrink-0 transition-colors hover:bg-blue-50">
          <Info className="w-4.5 h-4.5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-blue-800 font-bold leading-normal">
            Tip: Use date filters and explore different tabs to gain deeper insights into individual metrics.
          </p>
        </div>

      </div>
    </div>
  );
}
