"use client";

import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import ReactDOM from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  TrendingUp,
  TrendingDown,
  Users,
  UserPlus,
  FileText,
  ClipboardList,
  UserCheck,
  Target,
  Search,
  Bell,
  MessageSquare,
  Calendar,
  Filter,
  Download,
  MoreVertical,
  Eye,
  Phone,
  Plus,
  Check,
  X,
  Clock,
  PlusCircle,
  Mail,
  ChevronDown,
  Square,
  CheckSquare,
  Folder,
  MessageCircle,
  Shield,
  Settings,
  LayoutDashboard,
  User,
  FileBarChart,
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
import { exportToCSV } from "@/app/components/csvUtils";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

interface Lead {
  id: number;
  name: string;
  source: string;
  course: string;
  counsellor: string;
  status: "New" | "In Progress" | "Interested" | "Contacted" | "Follow Up" | "New Leads" | "Converted" | "Follow up";
  lastContact: string;
  created_at?: string;
  email?: string;
  phone?: string;
}

interface TaskItem {
  id: number;
  text: string;
  type: string;
  completed: boolean;
  dueDate: string;
}

export default function Page({ defaultTab }: { defaultTab?: string }) {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400 font-medium">Loading page details...</div>}>
      <DashboardPage defaultTab={defaultTab} />
    </Suspense>
  );
}

function DashboardPage({ defaultTab }: { defaultTab?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const searchParams = useSearchParams();
  const currentTab = defaultTab || searchParams?.get("tab") || "dashboard";

  // Hotkey Search Focus
  const searchInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const s = searchParams?.get("search") || "";
    setSearchQuery(s);
  }, [searchParams]);
  const [filterSource, setFilterSource] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCourse, setFilterCourse] = useState("All");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Core Data States
  const [leads, setLeads] = useState<Lead[]>([]);

  const [counsellors, setCounsellors] = useState<{ id?: number; name: string; leads: number; enquiries: number; applications: number; admissions: number; rate: string }[]>([]);

  const [activities, setActivities] = useState<{ id: number; text: string; time: string; type: string }[]>([]);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [followUpsState, setFollowUpsState] = useState<any[]>([]);
  const [enquiriesState, setEnquiriesState] = useState<any[]>([]);
  const [studentsState, setStudentsState] = useState<any[]>([]);
  const [telecallersState, setTelecallersState] = useState<any[]>([]);
  const [usersState, setUsersState] = useState<any[]>([]);

  // Auth, Loading & Error States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dynamic subordinates mapping
  const reportingCounsellorNames = React.useMemo(() => {
    if (!currentUser) return [];
    // Restrict to subordinates reporting to the user or belonging to same branch/institute
    const subordinates = usersState.filter(u => 
      u.reporting_to_id === currentUser.id || 
      u.created_by_id === currentUser.id ||
      (currentUser.branch_id && u.branch_id === currentUser.branch_id) ||
      (currentUser.institute_id && u.institute_id === currentUser.institute_id)
    );
    return subordinates.map(u => u.name);
  }, [currentUser, usersState]);

  // Leads Overview Chart Date Range States
  const presetRanges = React.useMemo(() => {
    const now = new Date();
    
    // Today
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    // Yesterday
    const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
    
    // This Week
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const thisWeekStart = new Date(now.setDate(diff));
    thisWeekStart.setHours(0, 0, 0, 0);
    const thisWeekEnd = new Date();
    
    const refNow = new Date();
    
    // Last Week
    const lastWeekMonday = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - refNow.getDay() - 6);
    lastWeekMonday.setHours(0, 0, 0, 0);
    const lastWeekSunday = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - refNow.getDay());
    lastWeekSunday.setHours(23, 59, 59, 999);
    
    // This Month
    const thisMonthStart = new Date(refNow.getFullYear(), refNow.getMonth(), 1);
    const thisMonthEnd = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate(), 23, 59, 59, 999);
    
    // Last Month
    const lastMonthStart = new Date(refNow.getFullYear(), refNow.getMonth() - 1, 1);
    const lastMonthEnd = new Date(refNow.getFullYear(), refNow.getMonth(), 0, 23, 59, 59, 999);
    
    // Last 7 Days
    const last7DaysStart = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - 6);
    last7DaysStart.setHours(0, 0, 0, 0);
    const last7DaysEnd = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate(), 23, 59, 59, 999);
    
    // Last 30 Days
    const last30DaysStart = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - 29);
    last30DaysStart.setHours(0, 0, 0, 0);
    const last30DaysEnd = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate(), 23, 59, 59, 999);

    return [
      { label: "Today", start: todayStart, end: todayEnd },
      { label: "Yesterday", start: yesterdayStart, end: yesterdayEnd },
      { label: "This Week", start: thisWeekStart, end: thisWeekEnd },
      { label: "Last Week", start: lastWeekMonday, end: lastWeekSunday },
      { label: "This Month", start: thisMonthStart, end: thisMonthEnd },
      { label: "Last Month", start: lastMonthStart, end: lastMonthEnd },
      { label: "Last 7 Days", start: last7DaysStart, end: last7DaysEnd },
      { label: "Last 30 Days", start: last30DaysStart, end: last30DaysEnd }
    ];
  }, []);

  const [chartDateRangeLabel, setChartDateRangeLabel] = useState("This Week");
  const [chartDateRange, setChartDateRange] = useState<{ start: Date; end: Date }>(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const thisWeekStart = new Date(now.setDate(diff));
    thisWeekStart.setHours(0, 0, 0, 0);
    return { start: thisWeekStart, end: new Date() };
  });

  const [showChartDatePicker, setShowChartDatePicker] = useState(false);
  const [showFunnelDatePicker, setShowFunnelDatePicker] = useState(false);
  const [customChartStart, setCustomChartStart] = useState("");
  const [customChartEnd, setCustomChartEnd] = useState("");
  const [chartLoading, setChartLoading] = useState(false);
  
  const chartDatePickerRef = useRef<HTMLDivElement>(null);
  const funnelDatePickerRef = useRef<HTMLDivElement>(null);

  // Close calendar popover on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (chartDatePickerRef.current && !chartDatePickerRef.current.contains(e.target as Node)) {
        setShowChartDatePicker(false);
      }
      if (funnelDatePickerRef.current && !funnelDatePickerRef.current.contains(e.target as Node)) {
        setShowFunnelDatePicker(false);
      }
    };
    if (showChartDatePicker || showFunnelDatePicker) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showChartDatePicker, showFunnelDatePicker]);

  const handleSelectPreset = (preset: { label: string; start: Date; end: Date }) => {
    setChartLoading(true);
    setChartDateRange({ start: preset.start, end: preset.end });
    setChartDateRangeLabel(preset.label);
    setShowChartDatePicker(false);
    setTimeout(() => {
      setChartLoading(false);
    }, 250);
    addToast(`Date filter: ${preset.label}`, "info");
  };

  const handleApplyCustomRange = () => {
    if (!customChartStart || !customChartEnd) {
      addToast("Please select both start and end dates", "warning");
      return;
    }
    const start = new Date(customChartStart);
    start.setHours(0, 0, 0, 0);
    const end = new Date(customChartEnd);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      addToast("Start date must be before end date", "warning");
      return;
    }

    setChartLoading(true);
    setChartDateRange({ start, end });
    setChartDateRangeLabel("Custom Range");
    setShowChartDatePicker(false);
    setTimeout(() => {
      setChartLoading(false);
    }, 250);
    addToast(`Date filter: Custom Range`, "info");
  };

  const getChartRangeLabel = () => {
    if (chartDateRangeLabel !== "Custom Range") {
      return chartDateRangeLabel;
    }
    const startStr = chartDateRange.start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const endStr = chartDateRange.end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${startStr} – ${endStr}`;
  };

  const getChartFooterLabel = () => {
    if (chartDateRangeLabel === "Today") return "Today's Performance Overview";
    if (chartDateRangeLabel === "Yesterday") return "Yesterday's Performance Overview";
    if (chartDateRangeLabel === "This Week" || chartDateRangeLabel === "Last Week" || chartDateRangeLabel === "Last 7 Days") {
      return "7 Days Performance Overview";
    }
    if (chartDateRangeLabel === "This Month" || chartDateRangeLabel === "Last Month" || chartDateRangeLabel === "Last 30 Days") {
      return "30 Days Performance Overview";
    }
    return "Custom Range Performance Overview";
  };

  // Recent Leads Row Action Menu Dropdown States
  const [leadMenuOpenId, setLeadMenuOpenId] = useState<number | null>(null);
  const [leadMenuPosition, setLeadMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const leadMenuRef = useRef<HTMLDivElement>(null);

  const openLeadMenu = useCallback((id: number, triggerEl: HTMLElement) => {
    const rect = triggerEl.getBoundingClientRect();
    const menuWidth = 120;
    const menuHeight = 76; // approx 2 items
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const showAbove = spaceBelow < menuHeight && spaceAbove > menuHeight;
    setLeadMenuPosition({
      top: showAbove ? rect.top - menuHeight - 4 : rect.bottom + 4,
      left: Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8),
    });
    setLeadMenuOpenId(id);
  }, []);

  useEffect(() => {
    if (leadMenuOpenId === null) return;
    const handleOutside = (e: MouseEvent) => {
      if (leadMenuRef.current && !leadMenuRef.current.contains(e.target as Node)) {
        setLeadMenuOpenId(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLeadMenuOpenId(null);
    };
    const handleScroll = () => {
      setLeadMenuOpenId(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, { capture: true });
    };
  }, [leadMenuOpenId]);

  // View All Popup Modals States
  const [isCounsellorsModalOpen, setIsCounsellorsModalOpen] = useState(false);
  const [isTasksModalOpen, setIsTasksModalOpen] = useState(false);
  const [isTrafficReportModalOpen, setIsTrafficReportModalOpen] = useState(false);

  // Lead Details Modal States & Call Actions
  const [showLeadDetailsCard, setShowLeadDetailsCard] = useState(false);
  const [selectedLeadDetails, setSelectedLeadDetails] = useState<any>(null);

  const handleCallLead = useCallback((lead: any) => {
    setLeadMenuOpenId(null);
    if (!lead || !lead.phone) {
      addToast("Phone number is not available for this lead.", "warning");
      return;
    }
    const cleanedPhone = lead.phone.replace(/[^\d+]/g, "");
    if (!cleanedPhone) {
      addToast("Phone number is not available for this lead.", "warning");
      return;
    }
    addToast(`Calling ${lead.name}...`, "success");
    window.location.href = `tel:${cleanedPhone}`;
  }, []);

  // Dynamic Metrics computed from Supabase
  const kpiTotals = React.useMemo(() => {
    const getRecordDate = (rec: any) => {
      const dateStr = rec.created_at || rec.enquiry_date || rec.admission_date;
      return dateStr ? new Date(dateStr) : new Date();
    };

    const isWithinRange = (rec: any) => {
      if (!chartDateRange) return false;
      const d = getRecordDate(rec);
      const start = new Date(chartDateRange.start);
      start.setHours(0, 0, 0, 0);
      const end = new Date(chartDateRange.end);
      end.setHours(23, 59, 59, 999);
      return d >= start && d <= end;
    };

    const isManagerOrAdmin = (user: any) => {
      if (!user) return true;
      const r = String(user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
      return !r || r.includes("admin") || r.includes("manager") || r.includes("owner") || r.includes("super");
    };

    const subordinateNames = reportingCounsellorNames;
    const leadsFiltered = (currentUser && !isManagerOrAdmin(currentUser))
      ? leads.filter(l => subordinateNames.length === 0 || subordinateNames.includes(l.counsellor) || l.counsellor === currentUser.name || !l.counsellor)
      : leads;
      
    const enquiriesFiltered = (currentUser && !isManagerOrAdmin(currentUser))
      ? enquiriesState.filter(e => subordinateNames.length === 0 || subordinateNames.includes(e.counsellor) || e.counsellor === currentUser.name || !e.counsellor)
      : enquiriesState;

    const studentsFiltered = (currentUser && !isManagerOrAdmin(currentUser))
      ? studentsState.filter(student => {
          const matchingLead = leads.find(l => 
            (l.email && student.email && l.email.toLowerCase() === student.email.toLowerCase()) || 
            (l.phone && student.phone && l.phone.replace(/[\s+\-]/g, '') === student.phone.replace(/[\s+\-]/g, ''))
          );
          return matchingLead ? (subordinateNames.includes(matchingLead.counsellor) || matchingLead.counsellor === currentUser.name) : true;
        })
      : studentsState;

    const leadsThisWeek = leadsFiltered.filter(isWithinRange);
    const enquiriesThisWeek = enquiriesFiltered.filter(isWithinRange);
    const studentsThisWeek = studentsFiltered.filter(isWithinRange);

    const totalLeads = leadsFiltered.length;
    const newLeads = leadsFiltered.filter((l) => {
      if (!l.status) return false;
      const s = String(l.status).toLowerCase().trim().replace(/[\s_\-]/g, "");
      return s === "new" || s === "newleads" || s === "newlead";
    }).length;
    const enquiries = enquiriesFiltered.length;
    const applications = enquiriesFiltered.filter(e => e.status && String(e.status).toLowerCase().trim() !== "new").length;
    const admissions = studentsFiltered.length;
    const conversionRate = totalLeads > 0
      ? parseFloat(((admissions / totalLeads) * 100).toFixed(1))
      : 0;

    return {
      totalLeads,
      newLeads,
      enquiries,
      applications,
      admissions,
      conversionRate,
      leadsThisWeek,
      enquiriesThisWeek,
      studentsThisWeek,
      leadsFiltered,
      enquiriesFiltered,
      studentsFiltered
    };
  }, [leads, enquiriesState, studentsState, currentUser, reportingCounsellorNames, chartDateRange]);

  const courseEnquiries = React.useMemo(() => {
    const enquiries = kpiTotals.enquiriesFiltered;
    if (!enquiries || enquiries.length === 0) return [];

    const totals = enquiries.length;
    
    // Group by course name
    const courseMap: Record<string, number> = {};
    enquiries.forEach((e) => {
      const courseName = e.course || "Others";
      courseMap[courseName] = (courseMap[courseName] || 0) + 1;
    });

    const colors = [
      "bg-violet-600",
      "bg-indigo-600",
      "bg-blue-600",
      "bg-sky-600",
      "bg-teal-600",
      "bg-emerald-600",
      "bg-amber-600",
      "bg-rose-600",
    ];

    const courseCounts = Object.entries(courseMap).map(([name, count], index) => {
      const percent = totals ? parseFloat(((count / totals) * 100).toFixed(1)) : 0;
      const color = colors[index % colors.length];
      return {
        name,
        count,
        percent,
        color
      };
    });

    return courseCounts.sort((a, b) => b.count - a.count);
  }, [kpiTotals.enquiriesFiltered]);

  const sourceData = React.useMemo(() => {
    const sources = [
      { name: "Website", color: "#6d28d9" },
      { name: "Walk-in", color: "#2563eb" },
      { name: "Referral", color: "#10b981" },
      { name: "WhatsApp", color: "#06b6d4" },
      { name: "Call", color: "#f59e0b" },
    ];

    const allLeads = kpiTotals.leadsFiltered;
    const totals = allLeads.length;

    const normSource = (src?: string) => {
      if (!src) return "Others";
      const s = String(src).toLowerCase().trim().replace(/[\s_\-]/g, "");
      if (s.includes("website") || s.includes("site") || s.includes("web")) return "Website";
      if (s.includes("referral") || s.includes("ref")) return "Referral";
      if (s.includes("walkin") || s.includes("walk")) return "Walk-in";
      if (s.includes("whatsapp") || s.includes("wa")) return "WhatsApp";
      if (s.includes("call") || s.includes("phone")) return "Call";
      return "Others";
    };

    const counts: Record<string, number> = {
      "Website": 0,
      "Walk-in": 0,
      "Referral": 0,
      "WhatsApp": 0,
      "Call": 0,
      "Others": 0
    };

    allLeads.forEach(l => {
      const cat = normSource(l.source);
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const sourceCounts = sources.map((src) => {
      const value = counts[src.name] || 0;
      const percent = totals > 0 ? `${((value / totals) * 100).toFixed(1)}%` : "0.0%";
      return {
        name: src.name,
        value,
        percent,
        color: src.color,
      };
    });

    const othersVal = counts["Others"] || 0;
    const othersPct = totals > 0 ? `${((othersVal / totals) * 100).toFixed(1)}%` : "0.0%";
    sourceCounts.push({
      name: "Others",
      value: othersVal,
      percent: othersPct,
      color: "#64748b",
    });

    return sourceCounts;
  }, [kpiTotals.leadsFiltered]);

  const sourceAdmissions = React.useMemo(() => {
    const sources = [
      { name: "Website", color: "#6d28d9" },
      { name: "Walk-in", color: "#2563eb" },
      { name: "Referral", color: "#10b981" },
      { name: "WhatsApp", color: "#06b6d4" },
      { name: "Call", color: "#f59e0b" },
    ];

    const definedNames = sources.map(s => s.name);

    const counts: Record<string, number> = {
      "Website": 0,
      "Walk-in": 0,
      "Referral": 0,
      "WhatsApp": 0,
      "Call": 0,
      "Others": 0
    };

    let totalAdmissions = 0;

    kpiTotals.studentsFiltered.forEach((student) => {
      const matchingLead = leads.find((l) =>
        (l.email && student.email && l.email.toLowerCase() === student.email.toLowerCase()) || 
        (l.phone && student.phone && l.phone.replace(/[\s+\-]/g, '') === student.phone.replace(/[\s+\-]/g, ''))
      );
      if (matchingLead) {
        const sourceName = matchingLead.source || "Others";
        if (definedNames.includes(sourceName)) {
          counts[sourceName]++;
        } else {
          counts["Others"]++;
        }
        totalAdmissions++;
      }
    });

    const results = sources.map((s) => {
      const admissions = counts[s.name];
      const percent = totalAdmissions ? parseFloat(((admissions / totalAdmissions) * 100).toFixed(1)) : 0;
      return {
        name: s.name,
        admissions,
        percent,
        color: s.color
      };
    });

    const othersAdmissions = counts["Others"];
    const othersPercent = totalAdmissions ? parseFloat(((othersAdmissions / totalAdmissions) * 100).toFixed(1)) : 0;
    results.push({
      name: "Others",
      admissions: othersAdmissions,
      percent: othersPercent,
      color: "#64748b"
    });

    return results.sort((a, b) => b.admissions - a.admissions);
  }, [kpiTotals.studentsFiltered, leads]);

  const lineChartData = React.useMemo(() => {
    if (!chartDateRange) return [];
    const start = new Date(chartDateRange.start);
    start.setHours(0, 0, 0, 0);
    const end = new Date(chartDateRange.end);
    end.setHours(23, 59, 59, 999);

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const parseLeadDate = (dateVal: any): Date | null => {
      if (!dateVal) return null;
      if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal;
      let str = String(dateVal).trim();
      if (!str) return null;
      if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}/.test(str)) {
        str = str.replace(" ", "T");
      }
      const d = new Date(str);
      if (!isNaN(d.getTime())) return d;
      return null;
    };

    const getLeadDateLocal = (l: any): Date | null => {
      const dateVal = l.created_at || (l as any).created || (l as any).date;
      const d = parseLeadDate(dateVal);
      if (!d) return null;
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    };

    const isNewLead = (st?: string) => {
      if (!st) return false;
      const s = String(st).toLowerCase().trim().replace(/[\s_\-]/g, "");
      return s === "new" || s === "newleads" || s === "newlead";
    };

    const isConvertedLead = (st?: string) => {
      if (!st) return false;
      const s = String(st).toLowerCase().trim().replace(/[\s_\-]/g, "");
      return s === "converted" || s === "convertedlead" || s === "convertedleads" || s === "admitted";
    };

    if (diffDays <= 31) {
      // Daily grouping
      const days = [];
      const cur = new Date(start);
      while (cur <= end) {
        const dMidnight = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate());
        days.push(dMidnight);
        cur.setDate(cur.getDate() + 1);
      }

      return days.map(d => {
        const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        const targetTime = d.getTime();
        const dayLeads = kpiTotals.leadsFiltered.filter(l => {
          const leadDate = getLeadDateLocal(l);
          if (!leadDate) return false;
          return leadDate.getTime() === targetTime;
        });

        return {
          date: dateStr,
          "Total Leads": dayLeads.length,
          "New Leads": dayLeads.filter(l => isNewLead(l.status)).length,
          "Converted Leads": dayLeads.filter(l => isConvertedLead(l.status)).length
        };
      });
    } else if (diffDays <= 90) {
      // Weekly grouping
      const weeks = [];
      const cur = new Date(start);
      while (cur <= end) {
        const weekStart = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate(), 0, 0, 0, 0);
        const weekEnd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 6, 23, 59, 59, 999);
        if (weekEnd > end) {
          weekEnd.setTime(end.getTime());
        }
        weeks.push({ start: weekStart, end: weekEnd });
        cur.setDate(cur.getDate() + 7);
      }

      return weeks.map((w, idx) => {
        const label = `Wk ${idx + 1} (${w.start.toLocaleDateString("en-US", { month: "short", day: "numeric" })})`;
        const weekLeads = kpiTotals.leadsFiltered.filter(l => {
          const leadDate = getLeadDateLocal(l);
          if (!leadDate) return false;
          return leadDate >= w.start && leadDate <= w.end;
        });

        return {
          date: label,
          "Total Leads": weekLeads.length,
          "New Leads": weekLeads.filter(l => isNewLead(l.status)).length,
          "Converted Leads": weekLeads.filter(l => isConvertedLead(l.status)).length
        };
      });
    } else {
      // Monthly grouping
      const months = [];
      const cur = new Date(start.getFullYear(), start.getMonth(), 1);
      const targetEnd = new Date(end.getFullYear(), end.getMonth(), 1);
      
      while (cur <= targetEnd) {
        const mStart = new Date(cur.getFullYear(), cur.getMonth(), 1, 0, 0, 0, 0);
        const mEnd = new Date(cur.getFullYear(), cur.getMonth() + 1, 0, 23, 59, 59, 999);
        
        // clamp boundary
        const actualStart = mStart < start ? start : mStart;
        const actualEnd = mEnd > end ? end : mEnd;
        
        months.push({ start: actualStart, end: actualEnd, monthLabel: cur.toLocaleDateString("en-US", { month: "short", year: "2-digit" }) });
        cur.setMonth(cur.getMonth() + 1);
      }

      return months.map(m => {
        const monthLeads = kpiTotals.leadsFiltered.filter(l => {
          const leadDate = getLeadDateLocal(l);
          if (!leadDate) return false;
          return leadDate >= m.start && leadDate <= m.end;
        });

        return {
          date: m.monthLabel,
          "Total Leads": monthLeads.length,
          "New Leads": monthLeads.filter(l => isNewLead(l.status)).length,
          "Converted Leads": monthLeads.filter(l => isConvertedLead(l.status)).length
        };
      });
    }
  }, [kpiTotals.leadsFiltered, chartDateRange]);

  const dynamicCounsellors = React.useMemo(() => {
    const counsellorMap = new Map<string, { id?: string; name: string }>();

    if (counsellors && counsellors.length > 0) {
      counsellors.forEach(c => {
        if (c.name) counsellorMap.set(c.name, { id: c.id ? String(c.id) : undefined, name: c.name });
      });
    }

    if (usersState && usersState.length > 0) {
      usersState.forEach(u => {
        const normRole = String(u.role || "").toLowerCase().replace(/[\s_\-]/g, "");
        if ((normRole.includes("counsellor") || normRole.includes("telecaller")) && u.name) {
          if (!counsellorMap.has(u.name)) {
            counsellorMap.set(u.name, { id: u.id ? String(u.id) : undefined, name: u.name });
          }
        }
      });
    }

    kpiTotals.leadsFiltered.forEach(l => {
      const name = l.counsellor || (l as any).assigned;
      if (name && name !== "Unassigned" && !counsellorMap.has(name)) {
        counsellorMap.set(name, { name });
      }
    });

    const activeList = Array.from(counsellorMap.values());
    if (activeList.length === 0) return [];

    return activeList.map((c) => {
      const cLeads = kpiTotals.leadsFiltered.filter(l => l.counsellor === c.name || (l as any).assigned === c.name).length;
      const cEnquiries = kpiTotals.enquiriesFiltered.filter(e => e.counsellor === c.name).length;
      const cApplications = kpiTotals.enquiriesFiltered.filter(e => e.counsellor === c.name && e.status && String(e.status).toLowerCase().trim() !== "new").length;
      const cAdmissions = kpiTotals.studentsFiltered.filter(student => {
        const matchingLead = kpiTotals.leadsFiltered.find(l => 
          (l.email && student.email && l.email.toLowerCase() === student.email.toLowerCase()) || 
          (l.phone && student.phone && l.phone.replace(/[\s+\-]/g, '') === student.phone.replace(/[\s+\-]/g, ''))
        );
        return matchingLead ? (matchingLead.counsellor === c.name || (matchingLead as any).assigned === c.name) : false;
      }).length;
      
      const rateVal = cLeads ? (cAdmissions / cLeads) * 100 : 0;
      const rate = `${rateVal.toFixed(1)}%`;
      
      return {
        id: c.id || c.name,
        name: c.name,
        leads: cLeads,
        enquiries: cEnquiries,
        applications: cApplications,
        admissions: cAdmissions,
        rate
      };
    }).sort((a, b) => b.admissions - a.admissions || b.leads - a.leads);
  }, [counsellors, usersState, kpiTotals.leadsFiltered, kpiTotals.enquiriesFiltered, kpiTotals.studentsFiltered]);

  // Modal Open States
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddEnquiryOpen, setIsAddEnquiryOpen] = useState(false);
  const [isAddCounsellorOpen, setIsAddCounsellorOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // WhatsApp CRM Simulator States
  interface ChatMessage {
    sender: "client" | "agent";
    text: string;
    time: string;
  }

  interface WhatsappChat {
    id: number;
    name: string;
    avatar: string;
    lastMsg: string;
    time: string;
    unread: boolean;
    phone: string;
    messages: ChatMessage[];
  }

  const [whatsappChats, setWhatsappChats] = useState<WhatsappChat[]>([]);
  const [activeChatId, setActiveChatId] = useState(1);
  const [chatInputText, setChatInputText] = useState("");

  // Role Permissions States
  interface RolePermission {
    id?: number;
    role: string;
    leads: boolean;
    apps: boolean;
    reports: boolean;
    settings: boolean;
  }

  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);

  // Admission Settings States
  const [admissionSettings, setAdmissionSettings] = useState({
    currentIntake: "June 2025",
    intakeEndDate: "2025-06-30",
    assignmentRule: "Round Robin (Equal Distribution)",
    autoAssignTelecallers: true, // Auto-Assign New Leads
    reAssignUnresponsiveLeads: false, // Re-Assign Unresponsive Leads
    dailyCallGoal: 100, // Telecaller Daily Call Goal
    hotLeadThreshold: 70,
    warmLeadThreshold: 40,
    coldLeadThreshold: 0,
    enableEmailNotifications: true, // Enable Email Campaigns
    enableWhatsappNotifications: true, // Enable WhatsApp Alerts
    dailyGoalReminder: true, // Daily Goal Reminder
    courses: [
      { id: "1", name: "Python Full Stack Developer", code: "PYFS", duration: "6 Months", status: "Active" },
      { id: "2", name: "Java Full Stack Developer", code: "JFS", duration: "6 Months", status: "Active" },
      { id: "3", name: "Data Science", code: "DS", duration: "6 Months", status: "Active" },
      { id: "4", name: "UI/UX Designing", code: "UIUX", duration: "3 Months", status: "Active" },
      { id: "5", name: "Digital Marketing", code: "DM", duration: "3 Months", status: "Active" }
    ] as any[],
    batches: [
      { id: "1", name: "Morning A1", course: "Python Full Stack Developer", time: "9:00 AM - 12:00 PM", capacity: 30, status: "Active" },
      { id: "2", name: "Afternoon A2", course: "Python Full Stack Developer", time: "1:00 PM - 4:00 PM", capacity: 30, status: "Active" },
      { id: "3", name: "Evening E1", course: "Java Full Stack Developer", time: "5:00 PM - 8:00 PM", capacity: 30, status: "Active" },
      { id: "4", name: "Evening E2", course: "Data Science", time: "5:00 PM - 8:00 PM", capacity: 30, status: "Active" },
      { id: "5", name: "Weekend W1", course: "UI/UX Designing", time: "10:00 AM - 1:00 PM", capacity: 25, status: "Active" }
    ] as any[],
  });

  // Modal forms states
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [isAddBatchModalOpen, setIsAddBatchModalOpen] = useState(false);

  // Form helpers
  const [courseFormName, setCourseFormName] = useState("");
  const [courseFormCode, setCourseFormCode] = useState("");
  const [courseFormDuration, setCourseFormDuration] = useState("6 Months");
  const [courseFormStatus, setCourseFormStatus] = useState<"Active" | "Inactive">("Active");

  const [batchFormName, setBatchFormName] = useState("");
  const [batchFormCourse, setBatchFormCourse] = useState("");
  const [batchFormTime, setBatchFormTime] = useState("");
  const [batchFormCapacity, setBatchFormCapacity] = useState(30);
  const [batchFormStatus, setBatchFormStatus] = useState<"Active" | "Inactive">("Active");

  // Fetch initial data and setup realtime subscriptions
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get currently authenticated user first to establish multi-tenant security
        const { data: authData } = await supabase.auth.getUser();
        let activeProfile = null;
        if (authData?.user) {
          const { data: profile } = await supabase
            .from("users")
            .select("*")
            .eq("id", authData.user.id)
            .maybeSingle();
          if (profile) {
            activeProfile = profile;
            setCurrentUser(profile);
          } else {
            activeProfile = {
              id: authData.user.id,
              name: authData.user.email?.split("@")[0] || "Admission Manager",
              role: "Admission Manager"
            };
            setCurrentUser(activeProfile);
          }
        }

        const [
          leadsRes,
          counsellorsRes,
          activitiesRes,
          tasksRes,
          chatsRes,
          permissionsRes,
          settingsRes,
          enquiriesRes,
          studentsRes,
          telecallersRes,
          usersRes,
          followUpsRes
        ] = await Promise.all([
          supabase.from("leads").select("*").order("created_at", { ascending: false }),
          supabase.from("counsellors").select("*").order("created_at", { ascending: true }),
          supabase.from("activities").select("*").order("created_at", { ascending: false }),
          supabase.from("tasks").select("*").order("created_at", { ascending: false }),
          supabase.from("whatsapp_chats").select("*").order("created_at", { ascending: true }),
          supabase.from("role_permissions").select("*").order("created_at", { ascending: true }),
          supabase.from("admission_settings").select("*").eq("id", 1).maybeSingle(),
          supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
          supabase.from("students").select("*").order("created_at", { ascending: false }),
          supabase.from("telecallers").select("*").order("created_at", { ascending: false }),
          supabase.from("users").select("*").order("created_at", { ascending: false }),
          supabase.from("follow_ups").select("*").order("created_at", { ascending: false })
        ]);

        const leadsData = leadsRes.data;
        const counsellorsData = counsellorsRes.data;
        const activitiesData = activitiesRes.data;
        const tasksData = tasksRes.data;
        const chatsData = chatsRes.data;
        const permissionsData = permissionsRes.data;
        const settingsData = settingsRes.data;
        const enquiriesData = enquiriesRes.data;
        const studentsData = studentsRes.data;
        const telecallersData = telecallersRes.data;
        const usersData = usersRes.data;
        const followUpsData = followUpsRes.data;

      if (leadsData) {
        setLeads(leadsData.map((l: any) => ({
          ...l,
          id: l.id,
          name: l.name,
          source: l.source,
          course: l.course,
          counsellor: l.counsellor,
          status: l.status,
          lastContact: l.last_contact,
          created_at: l.created_at,
          email: l.email,
          phone: l.phone,
          dob: l.dob || "",
          gender: l.gender || "",
          altPhone: l.alt_phone || "",
          address: l.address || "",
          city: l.city || "",
          state: l.state || "",
          country: l.country || "",
          pincode: l.pincode || "",
          batch: l.batch || "",
          score: l.score || "",
          hearAboutUs: l.hear_about_us || "",
          preferredContactTime: l.preferred_contact_time || "",
          nextFollowUpDate: l.next_follow_up_date || "",
          notes: l.notes || "",
          assigned: l.counsellor || ""
        })));
      }

      if (counsellorsData) {
        setCounsellors(counsellorsData);
      }

      if (activitiesData && activitiesData.length > 0) {
        setActivities(activitiesData.map((a: any) => ({
          id: a.id,
          text: a.text,
          type: a.type,
          time: a.created_at || "Just now"
        })));
      } else {
        const dynamicActs: { id: number; text: string; type: string; time: string }[] = [];
        (leadsData || []).slice(0, 3).forEach((l: any, idx: number) => {
          dynamicActs.push({
            id: 1000 + idx,
            text: `New lead created: ${l.name} (${l.course || 'Course'}) via ${l.source || 'Website'}`,
            type: l.source || "website",
            time: l.created_at ? new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"
          });
        });
        (studentsData || []).slice(0, 2).forEach((s: any, idx: number) => {
          dynamicActs.push({
            id: 2000 + idx,
            text: `Admission confirmed: ${s.name} enrolled in ${s.course || 'Course'}`,
            type: "application",
            time: s.created_at ? new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently"
          });
        });
        setActivities(dynamicActs);
      }

      if (tasksData) {
        setTasks(tasksData.map((t: any) => ({
          id: t.id,
          text: t.text,
          type: t.type,
          completed: t.completed,
          dueDate: t.due_date,
          created_at: t.created_at
        })));
      }

      if (chatsData && chatsData.length > 0) {
        setWhatsappChats(chatsData.map((c: any) => ({
          id: c.id,
          name: c.name,
          avatar: c.avatar,
          lastMsg: c.last_msg,
          time: c.time,
          unread: c.unread,
          phone: c.phone,
          messages: c.messages,
          created_at: c.created_at
        })));
        setActiveChatId(chatsData[0].id);
      }

      if (permissionsData && permissionsData.length > 0) {
        setRolePermissions(permissionsData);
      }

      if (settingsData) {
        let parsedCourses = [] as any[];
        if (settingsData.courses) {
          if (settingsData.courses.trim().startsWith("[")) {
            try {
              parsedCourses = JSON.parse(settingsData.courses);
            } catch (e) {
              console.error("Error parsing courses JSON:", e);
            }
          }
          if (parsedCourses.length === 0) {
            parsedCourses = settingsData.courses.split(",").map((s: string, idx: number) => ({
              id: `c-${idx}`,
              name: s.trim(),
              code: s.trim().slice(0, 4).toUpperCase(),
              duration: "6 Months",
              status: "Active"
            }));
          }
        }
        if (parsedCourses.length === 0) {
          parsedCourses = [
            { id: "1", name: "Python Full Stack Developer", code: "PYFS", duration: "6 Months", status: "Active" },
            { id: "2", name: "Java Full Stack Developer", code: "JFS", duration: "6 Months", status: "Active" },
            { id: "3", name: "Data Science", code: "DS", duration: "6 Months", status: "Active" },
            { id: "4", name: "UI/UX Designing", code: "UIUX", duration: "3 Months", status: "Active" },
            { id: "5", name: "Digital Marketing", code: "DM", duration: "3 Months", status: "Active" }
          ];
        }

        let parsedBatches = [] as any[];
        if (settingsData.batches) {
          if (settingsData.batches.trim().startsWith("[")) {
            try {
              parsedBatches = JSON.parse(settingsData.batches);
            } catch (e) {
              console.error("Error parsing batches JSON:", e);
            }
          }
          if (parsedBatches.length === 0) {
            parsedBatches = settingsData.batches.split(",").map((s: string, idx: number) => ({
              id: `b-${idx}`,
              name: s.trim(),
              course: parsedCourses[0]?.name || "Python Full Stack Developer",
              time: "9:00 AM - 12:00 PM",
              capacity: 30,
              status: "Active"
            }));
          }
        }
        if (parsedBatches.length === 0) {
          parsedBatches = [
            { id: "1", name: "Morning A1", course: "Python Full Stack Developer", time: "9:00 AM - 12:00 PM", capacity: 30, status: "Active" },
            { id: "2", name: "Afternoon A2", course: "Python Full Stack Developer", time: "1:00 PM - 4:00 PM", capacity: 30, status: "Active" },
            { id: "3", name: "Evening E1", course: "Java Full Stack Developer", time: "5:00 PM - 8:00 PM", capacity: 30, status: "Active" },
            { id: "4", name: "Evening E2", course: "Data Science", time: "5:00 PM - 8:00 PM", capacity: 30, status: "Active" },
            { id: "5", name: "Weekend W1", course: "UI/UX Designing", time: "10:00 AM - 1:00 PM", capacity: 25, status: "Active" }
          ];
        }

        setAdmissionSettings({
          currentIntake: settingsData.current_intake || "June 2025",
          intakeEndDate: settingsData.intake_end_date || "2025-06-30",
          assignmentRule: settingsData.assignment_rule || "Round Robin (Equal Distribution)",
          autoAssignTelecallers: settingsData.auto_assign_telecallers !== undefined ? settingsData.auto_assign_telecallers : true,
          reAssignUnresponsiveLeads: settingsData.re_assign_unresponsive_leads !== undefined ? settingsData.re_assign_unresponsive_leads : false,
          dailyCallGoal: settingsData.daily_call_goal || 100,
          hotLeadThreshold: settingsData.hot_lead_threshold !== undefined ? settingsData.hot_lead_threshold : 70,
          warmLeadThreshold: settingsData.warm_lead_threshold !== undefined ? settingsData.warm_lead_threshold : 40,
          coldLeadThreshold: settingsData.cold_lead_threshold !== undefined ? settingsData.cold_lead_threshold : 0,
          enableEmailNotifications: settingsData.enable_email_notifications !== undefined ? settingsData.enable_email_notifications : true,
          enableWhatsappNotifications: settingsData.enable_whatsapp_notifications !== undefined ? settingsData.enable_whatsapp_notifications : true,
          dailyGoalReminder: settingsData.daily_goal_reminder !== undefined ? settingsData.daily_goal_reminder : true,
          courses: parsedCourses,
          batches: parsedBatches
        });
      }

      if (enquiriesData) {
        setEnquiriesState(enquiriesData);
      }

      if (studentsData) {
        setStudentsState(studentsData);
      }

      if (telecallersData) {
        setTelecallersState(telecallersData);
      }

      if (usersData) {
        setUsersState(usersData);
      }

      if (followUpsData) {
        setFollowUpsState(followUpsData);
      }
      } catch (err: any) {
        console.error("Error loading dashboard data:", err);
        setError("Unable to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();

    // Subscribe to leads
    const leadsChannel = supabase
      .channel("leads_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, (payload) => {
        const mapLead = (l: any) => ({
          ...l,
          id: l.id,
          name: l.name,
          source: l.source,
          course: l.course,
          counsellor: l.counsellor,
          status: l.status,
          lastContact: l.last_contact,
          created_at: l.created_at,
          email: l.email,
          phone: l.phone,
          dob: l.dob || "",
          gender: l.gender || "",
          altPhone: l.alt_phone || "",
          address: l.address || "",
          city: l.city || "",
          state: l.state || "",
          country: l.country || "",
          pincode: l.pincode || "",
          batch: l.batch || "",
          score: l.score || "",
          hearAboutUs: l.hear_about_us || "",
          preferredContactTime: l.preferred_contact_time || "",
          nextFollowUpDate: l.next_follow_up_date || "",
          notes: l.notes || "",
          assigned: l.counsellor || ""
        });
        if (payload.eventType === "INSERT") {
          setLeads((prev) => [mapLead(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setLeads((prev) => prev.map((item) => item.id === payload.new.id ? mapLead(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setLeads((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to tasks
    const tasksChannel = supabase
      .channel("tasks_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, (payload) => {
        const mapTask = (t: any) => ({
          id: t.id,
          text: t.text,
          type: t.type,
          completed: t.completed,
          dueDate: t.due_date,
          created_at: t.created_at
        });
        if (payload.eventType === "INSERT") {
          setTasks((prev) => [mapTask(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setTasks((prev) => prev.map((item) => item.id === payload.new.id ? mapTask(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setTasks((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to activities
    const activitiesChannel = supabase
      .channel("activities_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "activities" }, (payload) => {
        const mapActivity = (a: any) => ({
          id: a.id,
          text: a.text,
          type: a.type,
          time: a.created_at || "Just now"
        });
        if (payload.eventType === "INSERT") {
          setActivities((prev) => [mapActivity(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setActivities((prev) => prev.map((item) => item.id === payload.new.id ? mapActivity(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setActivities((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to counsellors
    const counsellorsChannel = supabase
      .channel("counsellors_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "counsellors" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setCounsellors((prev) => [...prev, payload.new as any]);
        } else if (payload.eventType === "UPDATE") {
          setCounsellors((prev) => prev.map((item) => item.id === payload.new.id ? (payload.new as any) : item));
        } else if (payload.eventType === "DELETE") {
          setCounsellors((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to whatsapp_chats
    const chatsChannel = supabase
      .channel("chats_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "whatsapp_chats" }, (payload) => {
        const mapChat = (c: any) => ({
          id: c.id,
          name: c.name,
          avatar: c.avatar,
          lastMsg: c.last_msg,
          time: c.time,
          unread: c.unread,
          phone: c.phone,
          messages: c.messages,
          created_at: c.created_at
        });
        if (payload.eventType === "INSERT") {
          setWhatsappChats((prev) => [...prev, mapChat(payload.new)]);
        } else if (payload.eventType === "UPDATE") {
          setWhatsappChats((prev) => prev.map((item) => item.id === payload.new.id ? mapChat(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setWhatsappChats((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to role_permissions
    const permissionsChannel = supabase
      .channel("permissions_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "role_permissions" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setRolePermissions((prev) => [...prev, payload.new as any]);
        } else if (payload.eventType === "UPDATE") {
          setRolePermissions((prev) => prev.map((item) => item.id === payload.new.id ? (payload.new as any) : item));
        } else if (payload.eventType === "DELETE") {
          setRolePermissions((prev) => prev.filter((item) => item.id !== payload.old.id));
        }
      })
      .subscribe();

    // Subscribe to admission_settings
    const settingsChannel = supabase
      .channel("settings_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "admission_settings" }, (payload) => {
        if (payload.eventType === "UPDATE" || payload.eventType === "INSERT") {
          let parsedCourses = [] as any[];
          if (payload.new.courses) {
            if (payload.new.courses.trim().startsWith("[")) {
              try {
                parsedCourses = JSON.parse(payload.new.courses);
              } catch (e) {
                console.error("Error parsing realtime courses:", e);
              }
            }
            if (parsedCourses.length === 0) {
              parsedCourses = payload.new.courses.split(",").map((s: string, idx: number) => ({
                id: `c-${idx}`,
                name: s.trim(),
                code: s.trim().slice(0, 4).toUpperCase(),
                duration: "6 Months",
                status: "Active"
              }));
            }
          }

          let parsedBatches = [] as any[];
          if (payload.new.batches) {
            if (payload.new.batches.trim().startsWith("[")) {
              try {
                parsedBatches = JSON.parse(payload.new.batches);
              } catch (e) {
                console.error("Error parsing realtime batches:", e);
              }
            }
            if (parsedBatches.length === 0) {
              parsedBatches = payload.new.batches.split(",").map((s: string, idx: number) => ({
                id: `b-${idx}`,
                name: s.trim(),
                course: parsedCourses[0]?.name || "Python Full Stack Developer",
                time: "9:00 AM - 12:00 PM",
                capacity: 30,
                status: "Active"
              }));
            }
          }

          setAdmissionSettings({
            currentIntake: payload.new.current_intake || "June 2025",
            intakeEndDate: payload.new.intake_end_date || "2025-06-30",
            assignmentRule: payload.new.assignment_rule || "Round Robin (Equal Distribution)",
            autoAssignTelecallers: payload.new.auto_assign_telecallers !== undefined ? payload.new.auto_assign_telecallers : true,
            reAssignUnresponsiveLeads: payload.new.re_assign_unresponsive_leads !== undefined ? payload.new.re_assign_unresponsive_leads : false,
            dailyCallGoal: payload.new.daily_call_goal || 100,
            hotLeadThreshold: payload.new.hot_lead_threshold !== undefined ? payload.new.hot_lead_threshold : 70,
            warmLeadThreshold: payload.new.warm_lead_threshold !== undefined ? payload.new.warm_lead_threshold : 40,
            coldLeadThreshold: payload.new.cold_lead_threshold !== undefined ? payload.new.cold_lead_threshold : 0,
            enableEmailNotifications: payload.new.enable_email_notifications !== undefined ? payload.new.enable_email_notifications : true,
            enableWhatsappNotifications: payload.new.enable_whatsapp_notifications !== undefined ? payload.new.enable_whatsapp_notifications : true,
            dailyGoalReminder: payload.new.daily_goal_reminder !== undefined ? payload.new.daily_goal_reminder : true,
            courses: parsedCourses,
            batches: parsedBatches
          });
        }
      })
      .subscribe();

    // Subscribe to enquiries
    const enquiriesChannel = supabase
      .channel("enquiries_realtime_dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "enquiries" }, async () => {
        const { data } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false });
        if (data) setEnquiriesState(data);
      })
      .subscribe();

    // Subscribe to students
    const studentsChannel = supabase
      .channel("students_realtime_dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, async () => {
        const { data } = await supabase.from("students").select("*").order("created_at", { ascending: false });
        if (data) setStudentsState(data);
      })
      .subscribe();

    // Subscribe to telecallers
    const telecallersChannel = supabase
      .channel("telecallers_realtime_dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "telecallers" }, async () => {
        const { data } = await supabase.from("telecallers").select("*").order("created_at", { ascending: false });
        if (data) setTelecallersState(data);
      })
      .subscribe();

    // Subscribe to users
    const usersChannel = supabase
      .channel("users_realtime_dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, async () => {
        const { data } = await supabase.from("users").select("*").order("created_at", { ascending: false });
        if (data) setUsersState(data);
      })
      .subscribe();

    // Subscribe to follow_ups
    const followUpsChannel = supabase
      .channel("follow_ups_realtime_dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "follow_ups" }, async () => {
        const { data } = await supabase.from("follow_ups").select("*").order("created_at", { ascending: false });
        if (data) setFollowUpsState(data);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
      supabase.removeChannel(tasksChannel);
      supabase.removeChannel(activitiesChannel);
      supabase.removeChannel(counsellorsChannel);
      supabase.removeChannel(chatsChannel);
      supabase.removeChannel(permissionsChannel);
      supabase.removeChannel(settingsChannel);
      supabase.removeChannel(enquiriesChannel);
      supabase.removeChannel(studentsChannel);
      supabase.removeChannel(telecallersChannel);
      supabase.removeChannel(usersChannel);
      supabase.removeChannel(followUpsChannel);
    };
  }, []);


  // Toast State
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Form States
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    source: "Website",
    course: "Full Stack Development",
    counsellor: "Neha Sharma",
    status: "New" as Lead["status"],
  });

  const [newEnquiryForm, setNewEnquiryForm] = useState({
    name: "",
    course: "Full Stack Development",
    source: "Website",
    notes: "",
  });

  const [newCounsellorForm, setNewCounsellorForm] = useState({
    name: "",
    leads: "0",
    enquiries: "0",
    applications: "0",
    admissions: "0",
    rate: "0.00%",
  });

  // Handle Add Lead
  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.name.trim()) return;

    const { data: leadData, error: leadErr } = await supabase
      .from("leads")
      .insert({
        name: newLeadForm.name,
        source: newLeadForm.source,
        course: newLeadForm.course,
        counsellor: newLeadForm.counsellor,
        status: newLeadForm.status,
        last_contact: "Just now"
      })
      .select();

    if (leadErr) {
      addToast(`Error adding lead: ${leadErr.message}`, "warning");
      return;
    }

    await supabase.from("activities").insert({
      text: `New lead ${newLeadForm.name} created via ${newLeadForm.source}`,
      type: newLeadForm.source
    });

    const matchingCounsellor = counsellors.find(c => c.name === newLeadForm.counsellor);
    if (matchingCounsellor) {
      const isAdmitted = newLeadForm.status === "Contacted";
      const newAdmissions = isAdmitted ? matchingCounsellor.admissions + 1 : matchingCounsellor.admissions;
      const totalLeads = matchingCounsellor.leads + 1;
      const rate = `${((newAdmissions / totalLeads) * 100).toFixed(2)}%`;
      await supabase
        .from("counsellors")
        .update({
          leads: totalLeads,
          admissions: newAdmissions,
          rate
        })
        .eq("id", matchingCounsellor.id);
    }

    addToast(`Lead "${newLeadForm.name}" added successfully!`);
    setIsAddLeadOpen(false);
    setNewLeadForm({
      name: "",
      source: "Website",
      course: "Full Stack Development",
      counsellor: "Neha Sharma",
      status: "New",
    });
  };

  // Handle Add Enquiry
  const handleAddEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEnquiryForm.name.trim()) return;

    const { error: err } = await supabase
      .from("leads")
      .insert({
        name: newEnquiryForm.name,
        source: newEnquiryForm.source,
        course: newEnquiryForm.course,
        counsellor: "Neha Sharma",
        status: "Interested",
        last_contact: "Just now"
      });

    if (err) {
      addToast(`Error adding enquiry: ${err.message}`, "warning");
      return;
    }

    await supabase.from("activities").insert({
      text: `New enquiry by ${newEnquiryForm.name} for ${newEnquiryForm.course}`,
      type: "Enquiry"
    });

    addToast(`Enquiry for "${newEnquiryForm.name}" registered!`);
    setIsAddEnquiryOpen(false);
    setNewEnquiryForm({ name: "", course: "Full Stack Development", source: "Website", notes: "" });
  };

  // Handle Add Counsellor
  const handleAddCounsellorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCounsellorForm.name.trim()) return;

    const { error: err } = await supabase
      .from("counsellors")
      .insert({
        name: newCounsellorForm.name,
        leads: parseInt(newCounsellorForm.leads) || 0,
        enquiries: parseInt(newCounsellorForm.enquiries) || 0,
        applications: parseInt(newCounsellorForm.applications) || 0,
        admissions: parseInt(newCounsellorForm.admissions) || 0,
        rate: newCounsellorForm.rate,
      });

    if (err) {
      addToast(`Error adding counsellor: ${err.message}`, "warning");
      return;
    }

    addToast(`Counsellor "${newCounsellorForm.name}" registered.`);
    setIsAddCounsellorOpen(false);
    setNewCounsellorForm({ name: "", leads: "0", enquiries: "0", applications: "0", admissions: "0", rate: "0.00%" });
  };

  const handleExportCSV = () => {
    if (!leads || leads.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Lead Name,Source,Course Interested,Counsellor,Status,Last Contact"]
        .concat(leads.map((l) => `"${l.name}","${l.source}","${l.course}","${l.counsellor}","${l.status}","${l.lastContact}"`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EduCRM_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("Export complete!", "success");
  };

  const toggleTaskCompletion = async (taskId: number) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newCompleted = !task.completed;
    const { error: err } = await supabase
      .from("tasks")
      .update({ completed: newCompleted })
      .eq("id", taskId);

    if (err) {
      addToast(`Error updating task: ${err.message}`, "warning");
      return;
    }

    addToast(newCompleted ? "Task marked completed" : "Task set to pending", "info");
  };

  // Filters mapping
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.counsellor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSource = filterSource === "All" || lead.source === filterSource;
    const matchesStatus = filterStatus === "All" || lead.status === filterStatus;
    const matchesCourse = filterCourse === "All" || lead.course === filterCourse;
    return matchesSearch && matchesSource && matchesStatus && matchesCourse;
  });

  // lineChartData is computed dynamically via useMemo at the top

  // =========================================================================
  // RENDER DYNAMIC VIEW BASED ON TAB
  // =========================================================================

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case "leads": return <Users className="w-5 h-5 text-violet-600" />;
      case "enquiries": return <FileText className="w-5 h-5 text-violet-600" />;
      case "follow-ups": return <Clock className="w-5 h-5 text-violet-600" />;
      case "applications": return <ClipboardList className="w-5 h-5 text-violet-600" />;
      case "admissions": return <UserCheck className="w-5 h-5 text-violet-600" />;
      case "offer-letters": return <FileText className="w-5 h-5 text-violet-600" />;
      case "documents": return <Folder className="w-5 h-5 text-violet-600" />;
      case "telecallers": return <Phone className="w-5 h-5 text-violet-600" />;
      case "counsellors": return <Users className="w-5 h-5 text-violet-600" />;
      case "whatsapp": return <MessageCircle className="w-5 h-5 text-violet-600" />;
      case "email-campaigns": return <Mail className="w-5 h-5 text-violet-600" />;
      case "sms-campaigns": return <MessageSquare className="w-5 h-5 text-violet-600" />;
      case "admission-reports":
      case "lead-reports":
      case "counsellor-reports":
        return <FileBarChart className="w-5 h-5 text-violet-600" />;
      case "conversion-reports":
      case "analytics":
        return <TrendingUp className="w-5 h-5 text-violet-600" />;
      case "users": return <User className="w-5 h-5 text-violet-600" />;
      case "roles-permissions": return <Shield className="w-5 h-5 text-violet-600" />;
      case "admission-settings": return <Settings className="w-5 h-5 text-violet-600" />;
      default: return <LayoutDashboard className="w-5 h-5 text-violet-600" />;
    }
  };

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case "leads": return "Leads Database";
      case "enquiries": return "Enquiries Management";
      case "follow-ups": return "Follow Ups & Tasks Checklist";
      case "applications": return "Applications Tracking Center";
      case "admissions": return "Confirmed Admissions List";
      case "offer-letters": return "Offer Letters Management";
      case "documents": return "Uploaded Documents Center";
      case "telecallers": return "Telecallers Directory";
      case "counsellors": return "Counsellors ranking Performance";
      case "whatsapp": return "WhatsApp CRM Inbox";
      case "email-campaigns": return "Email Campaigns Panel";
      case "sms-campaigns": return "SMS Campaigns Panel";
      case "admission-reports": return "Admissions Progress Report";
      case "lead-reports": return "Lead Performance Report";
      case "conversion-reports": return "Conversion Funnel Report";
      case "counsellor-reports": return "Counsellor Conversions Report";
      case "analytics": return "Recent Activities";
      case "users": return "Staff Directory Users";
      case "roles-permissions": return "Access Roles & Permissions Configuration";
      case "admission-settings": return "CRM & Admission Settings Config";
      default: return "Dashboard Detail View";
    }
  };

  const renderGenericTable = (tab: string) => {
    let headers: string[] = [];
    let rows: React.ReactNode = null;

    if (tab === "leads") {
      headers = ["Student Name", "Source", "Course Interested", "Counsellor", "Status", "Last Contact"];
      rows = filteredLeads.map((lead) => (
        <tr key={lead.id} className="hover:bg-slate-50/40">
          <td className="py-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-600 font-bold flex items-center justify-center text-[11px] flex-shrink-0">
              {lead.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <span className="font-bold text-slate-700">{lead.name}</span>
          </td>
          <td className="py-3 text-slate-500 font-semibold">{lead.source}</td>
          <td className="py-3 text-slate-500 font-semibold">{lead.course}</td>
          <td className="py-3 text-slate-600 font-extrabold">{lead.counsellor}</td>
          <td className="py-3">
            <span className={`px-2 py-0.5 border rounded text-[10px] font-bold ${
              lead.status === "New" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
              lead.status === "In Progress" ? "bg-amber-50 text-amber-700 border-amber-100" :
              lead.status === "Interested" ? "bg-blue-50 text-blue-700 border-blue-100" :
              lead.status === "Contacted" ? "bg-violet-50 text-violet-700 border-violet-100" :
              "bg-rose-50 text-rose-700 border-rose-100"
            }`}>{lead.status}</span>
          </td>
          <td className="py-3 text-right text-slate-400 font-bold">{lead.lastContact}</td>
        </tr>
      ));
    } else if (tab === "applications") {
      headers = ["Student Name", "Applied Course", "Reviewer Staff", "Status Badge", "Submit Date"];
      rows = enquiriesState.map((app, idx) => (
        <tr key={app.id || idx} className="hover:bg-slate-50/40">
          <td className="py-3 font-bold text-slate-700">{app.name}</td>
          <td className="py-3 text-slate-500 font-semibold">{app.course || "B.Tech (CSE)"}</td>
          <td className="py-3 text-slate-600 font-extrabold">{app.counsellor || "Neha Sharma"}</td>
          <td className="py-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
              app.status === "Approved" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
              app.status === "Submitted" ? "bg-blue-50 text-blue-700 border-blue-100" :
              app.status?.includes("Pending") ? "bg-rose-50 text-rose-700 border-rose-100" :
              "bg-amber-50 text-amber-700 border-amber-100"
            }`}>{app.status || "New"}</span>
          </td>
          <td className="py-3 text-right text-slate-400 font-bold">
            {app.enquiry_date ? new Date(app.enquiry_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : app.created_at ? new Date(app.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Today"}
          </td>
        </tr>
      ));
    } else if (tab === "admissions") {
      headers = ["Student Name", "Allocated Course", "Enrollment ID", "Fee Paid Progress", "Admit Date"];
      rows = studentsState.map((adm, idx) => (
        <tr key={adm.id || idx} className="hover:bg-slate-50/40">
          <td className="py-3 font-bold text-slate-700">{adm.name}</td>
          <td className="py-3 text-slate-500 font-semibold">{adm.course || "B.Tech (CSE)"}</td>
          <td className="py-3 text-slate-600 font-extrabold">{adm.username || `ENR-2025-${adm.id}`}</td>
          <td className="py-3">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-100">{adm.fees_progress || "Fully Paid"}</span>
          </td>
          <td className="py-3 text-right text-slate-400 font-bold">
            {adm.admission_date ? adm.admission_date : adm.created_at ? new Date(adm.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Today"}
          </td>
        </tr>
      ));
    } else if (tab === "telecallers") {
      headers = ["Telecaller Staff", "Leads Allocated", "Total Calls Made", "Conversions Out", "Target Success"];
      rows = telecallersState.map((tc, idx) => (
        <tr key={tc.id || idx} className="hover:bg-slate-50/40">
          <td className="py-3 font-bold text-slate-700 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-[10px]">{tc.name ? tc.name[0].toUpperCase() : "T"}</div>
            <span>{tc.name}</span>
          </td>
          <td className="py-3 text-right font-semibold text-slate-500">{tc.leads || 0}</td>
          <td className="py-3 text-right font-semibold text-slate-500">{tc.callsThisWeek || 0}</td>
          <td className="py-3 text-right font-bold text-slate-800">{tc.connectedCalls || 0}</td>
          <td className="py-3 text-right font-extrabold text-emerald-600">{tc.conversionRate || 0}%</td>
        </tr>
      ));
    } else if (tab === "users") {
      headers = ["Staff User Name", "Account Email", "Assigned System Role", "Status Badge"];
      rows = usersState.map((usr, idx) => (
        <tr key={usr.id || idx} className="hover:bg-slate-50/40">
          <td className="py-3 font-bold text-slate-700 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 font-bold flex items-center justify-center text-[10px]">{usr.name ? usr.name.split(" ").map((n: string) => n[0]).join("").toUpperCase() : "U"}</div>
            <span>{usr.name}</span>
          </td>
          <td className="py-3 text-slate-500 font-medium">{usr.email}</td>
          <td className="py-3 text-slate-600 font-extrabold">{usr.role || "Counsellor"}</td>
          <td className="py-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
              usr.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
            }`}>{usr.status || "Active"}</span>
          </td>
        </tr>
      ));
    }

    return (
      <div className="flex flex-col h-full space-y-4">
        {/* Table Search & Filter */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
          <div className="relative w-full sm:w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Filter list..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-lg text-[12.5px] focus:outline-none"
            />
          </div>
          {tab === "leads" && (
            <>
              <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} className="bg-white border px-2.5 py-1.5 rounded-lg text-[12.5px]">
                <option value="All">All Sources</option>
                <option value="Website">Website</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Referral">Referral</option>
                <option value="Call">Call</option>
                <option value="Others">Others</option>
              </select>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white border px-2.5 py-1.5 rounded-lg text-[12.5px]">
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Interested">Interested</option>
                <option value="Contacted">Contacted</option>
                <option value="Follow Up">Follow Up</option>
              </select>
            </>
          )}
        </div>

        
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="text-slate-400 font-bold border-b pb-2">
                {headers.map((h, i) => (
                  <th key={i} className={`pb-3 font-extrabold ${i === headers.length - 1 && h !== "Status Badge" ? "text-right" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTabDetails = (tab: string) => {
    switch (tab) {
      case "leads":
      case "applications":
      case "admissions":
      case "telecallers":
      case "users":
        return renderGenericTable(tab);

      case "enquiries":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
              <span className="text-[13px] font-bold text-slate-700">Enquiries Records ({courseEnquiries.reduce((acc, c) => acc + c.count, 0)} items)</span>
              <button onClick={() => setIsAddEnquiryOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[12px] px-3 py-1.5 rounded-lg flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> New Enquiry
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 min-h-0 flex-1">
              <div className="col-span-2 overflow-y-auto border border-slate-100 rounded-xl p-4 bg-white">
                <h5 className="font-bold text-[13px] text-slate-800 mb-3">Recent Inbound Queries</h5>
                <div className="space-y-3">
                  {enquiriesState.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 font-semibold text-[12px]">No enquiries found.</div>
                  ) : enquiriesState.slice(0, 5).map((enq, idx) => (
                    <div key={enq.id || idx} className="p-3 bg-slate-50 border rounded-xl hover:border-violet-100">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-700 text-[12px]">{enq.name}</span>
                        <span className="text-[9px] bg-violet-50 text-violet-700 font-semibold px-2 py-0.5 rounded border border-violet-100">
                          {enq.course || "B.Tech (CSE)"}
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-500 leading-normal">{enq.notes || "No notes provided"}</p>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">
                        {enq.enquiry_date ? new Date(enq.enquiry_date).toLocaleDateString("en-GB") : enq.created_at ? new Date(enq.created_at).toLocaleDateString("en-GB") : "Today"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="overflow-y-auto border border-slate-100 rounded-xl p-4 bg-white space-y-4">
                <h5 className="font-bold text-[13px] text-slate-800">Enquiries Statistics</h5>
                {courseEnquiries.map((c) => (
                  <div key={c.name} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 truncate max-w-[120px]">{c.name}</span>
                      <span className="font-bold text-slate-800">{c.count}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${c.color}`} style={{ width: `${c.percent}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "follow-ups":
      case "documents":
      case "offer-letters":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
              <span className="text-[13px] font-bold text-slate-700">Checklist Items ({tab === "follow-ups" ? tasks.length : 0} items)</span>
              <button
                onClick={() => {
                  if (tab === "follow-ups") {
                    setTasks((prev) => [
                      { id: Date.now(), text: "Review status of documents uploaded for Rohit Kumar", type: "Today's Task", completed: false, dueDate: "Today" },
                      ...prev,
                    ]);
                    addToast("New follow up task added!");
                  } else {
                    addToast("Action not available in demo", "warning");
                  }
                }}
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[12px] px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> {tab === "follow-ups" ? "New Task" : tab === "documents" ? "Upload Doc" : "Create Offer"}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 p-1">
              {tab === "follow-ups" ? (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => toggleTaskCompletion(t.id)}
                    className="flex items-start gap-3.5 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-violet-200 transition-colors cursor-pointer"
                  >
                    <button className="text-slate-400 hover:text-violet-600 flex-shrink-0 mt-0.5">
                      {t.completed ? <CheckSquare className="w-4 h-4 text-violet-600" /> : <Square className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`font-semibold text-slate-700 leading-tight text-[13px] ${t.completed ? "line-through text-slate-400" : ""}`}>{t.text}</p>
                      <div className="flex gap-2 items-center mt-1">
                        <span className="text-[9px] text-slate-400 font-bold">{t.type}</span>
                        <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">{t.dueDate}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-slate-400 font-semibold text-[12px]">
                  {tab === "documents" ? "No document records found." : "No offer letter records found."}
                </div>
              )}
            </div>
          </div>
        );

      case "counsellors":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
              <span className="text-[13px] font-bold text-slate-700">Counsellor Conversion Rankings ({counsellors.length} active)</span>
              <button onClick={() => setIsAddCounsellorOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[12px] px-3 py-1.5 rounded-lg flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Counsellor
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="text-slate-400 font-bold border-b pb-2">
                    <th className="pb-3 font-extrabold">Counsellor Name</th>
                    <th className="pb-3 text-right font-extrabold">Leads Assigned</th>
                    <th className="pb-3 text-right font-extrabold">Enquiries</th>
                    <th className="pb-3 text-right font-extrabold">Applications</th>
                    <th className="pb-3 text-right font-bold">Admissions</th>
                    <th className="pb-3 text-right font-extrabold text-[14px]">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {counsellors.map((c) => (
                    <tr key={c.id || c.name} className="hover:bg-slate-50/30">
                      <td className="py-3.5 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 font-extrabold flex items-center justify-center text-[12px] flex-shrink-0">
                          {c.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <span className="font-bold text-slate-700">{c.name}</span>
                      </td>
                      <td className="py-3.5 text-right font-semibold text-slate-500">{c.leads.toLocaleString()}</td>
                      <td className="py-3.5 text-right font-semibold text-slate-500">{c.enquiries}</td>
                      <td className="py-3.5 text-right font-semibold text-slate-500">{c.applications}</td>
                      <td className="py-3.5 text-right font-bold text-slate-700">{c.admissions}</td>
                      <td className="py-3.5 text-right font-extrabold text-emerald-600">{c.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case "whatsapp":
        return (
          <div className="flex h-full border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50 min-h-[440px]">
            {/* Chats list */}
            <div className="w-1/3 bg-white border-r border-slate-100 flex flex-col">
              <div className="p-3 border-b">
                <input
                  type="text"
                  placeholder="Search chats..."
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] focus:outline-none"
                />
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                {whatsappChats.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => setActiveChatId(chat.id)}
                    className={`p-3 flex items-center gap-3 cursor-pointer transition-colors ${activeChatId === chat.id ? "bg-violet-50/70" : "hover:bg-slate-50/50"}`}
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-extrabold flex items-center justify-center text-[12px] flex-shrink-0">
                      {chat.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-bold text-slate-700 text-[12px] truncate">{chat.name}</span>
                        <span className="text-[9px] text-slate-400 font-semibold">{chat.time}</span>
                      </div>
                      <p className={`text-[11px] truncate ${chat.unread ? "font-bold text-slate-800" : "text-slate-400"}`}>{chat.lastMsg}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat conversation area */}
            <div className="flex-1 flex flex-col bg-white">
              {whatsappChats.length > 0 ? (() => {
                const currentChat = whatsappChats.find(c => c.id === activeChatId) || whatsappChats[0];
                return (
                  <>
                    {/* Header */}
                    <div className="px-4 py-3 border-b flex items-center justify-between flex-shrink-0">
                      <div>
                        <span className="font-bold text-slate-800 text-[13px]">{currentChat.name}</span>
                        <p className="text-[10px] text-slate-400 font-semibold">{currentChat.phone}</p>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white"></span>
                    </div>

                    {/* Chat log */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#efeae2] scrollbar-thin">
                      {currentChat.messages && currentChat.messages.map((m, idx) => (
                        <div key={idx} className={`flex ${m.sender === "agent" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[70%] p-2 rounded-xl text-[12px] shadow-sm ${
                            m.sender === "agent" ? "bg-[#d9fdd3] text-slate-800 rounded-tr-none" : "bg-white text-slate-800 rounded-tl-none"
                          }`}>
                            <p className="leading-normal">{m.text}</p>
                            <span className="text-[8px] text-slate-400 font-semibold block text-right mt-1">{m.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Sender Form */}
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!chatInputText.trim()) return;
                        const messageText = chatInputText;
                        
                        const updatedMessages = [...(currentChat.messages || []), { sender: "agent", text: messageText, time: "Just now" }];
                        
                        const { error: err } = await supabase
                          .from("whatsapp_chats")
                          .update({
                            last_msg: messageText,
                            time: "Just now",
                            unread: false,
                            messages: updatedMessages
                          })
                          .eq("id", currentChat.id);

                        if (err) {
                          addToast(`Error sending message: ${err.message}`, "warning");
                          return;
                        }

                        setChatInputText("");
                        addToast(`WhatsApp message sent to ${currentChat.name}!`);
                      }}
                      className="p-3 border-t flex items-center gap-2 flex-shrink-0"
                    >
                      <input
                        type="text"
                        placeholder="Type a message..."
                        value={chatInputText}
                        onChange={(e) => setChatInputText(e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[12.5px] focus:outline-none"
                      />
                      <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[12px] px-4 py-2 rounded-lg">
                        Send
                      </button>
                    </form>
                  </>
                );
              })() : (
                <div className="flex-1 flex items-center justify-center text-slate-400 text-[13px] font-medium bg-[#efeae2]">
                  No active chats.
                </div>
              )}
            </div>
          </div>
        );

      case "email-campaigns":
      case "sms-campaigns":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
              <span className="text-[13px] font-bold text-slate-700">Outbound Campaigns History</span>
              <button
                onClick={() => addToast("Campaign templates opened", "info")}
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[12px] px-3 py-1.5 rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Launch New
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="text-slate-400 font-bold border-b pb-2">
                    <th className="pb-3 font-extrabold">{tab === "email-campaigns" ? "Campaign Subject" : "Campaign Name"}</th>
                    <th className="pb-3 font-extrabold">Status</th>
                    <th className="pb-3 text-right font-extrabold">Recipients</th>
                    {tab === "email-campaigns" && <th className="pb-3 text-right font-extrabold">Open Rate</th>}
                    {tab === "email-campaigns" && <th className="pb-3 text-right font-extrabold">Click Rate</th>}
                    <th className="pb-3 text-right font-extrabold">Launch Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[12px]">
                      No campaigns found.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );

      case "admission-reports":
      case "lead-reports":
      case "conversion-reports":
      case "counsellor-reports":
      case "analytics":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100 flex-shrink-0">
              <span className="text-[13px] font-bold text-slate-700">Timeline of all system activities</span>
              <button onClick={handleExportCSV} className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-[12px] px-3.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Export Logs
              </button>
            </div>
            
            <div className="flex-1 bg-white border border-slate-100 rounded-xl p-5 overflow-y-auto min-h-0 relative">
              {/* Vertical timeline line */}
              <div className="absolute left-[29px] top-6 bottom-6 w-[2px] bg-slate-100"></div>
              
              <div className="space-y-4">
                {activities.map((act) => {
                  let colorClass = "bg-blue-500 border-blue-200";
                  if (act.type === "Follow Up") colorClass = "bg-violet-600 border-violet-200";
                  else if (act.type === "Application") colorClass = "bg-emerald-500 border-emerald-200";
                  else if (act.type === "Offer") colorClass = "bg-cyan-500 border-cyan-200";
                  else if (act.type === "Admission") colorClass = "bg-pink-500 border-pink-200";
                  else if (act.type === "Call") colorClass = "bg-amber-500 border-amber-200";
                  else if (act.type === "Documents") colorClass = "bg-teal-500 border-teal-200";
                  
                  return (
                    <div key={act.id} className="relative pl-10">
                      <span className={`absolute left-[25px] top-1 w-2.5 h-2.5 rounded-full border-2 ${colorClass} z-10`}></span>
                      <div>
                        <p className="font-semibold text-slate-700 text-[12.5px] leading-tight">{act.text}</p>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-0.5">{act.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case "roles-permissions":
        return (
          <div className="flex flex-col h-full space-y-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[12px] text-slate-500 font-medium">
              Toggle checkboxes to modify CRM accessibility rules dynamically. Click will update the memory state.
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="text-slate-400 font-bold border-b pb-2">
                    <th className="pb-3 font-extrabold">Staff Role</th>
                    <th className="pb-3 text-center font-extrabold">Manage Leads</th>
                    <th className="pb-3 text-center font-extrabold">Manage Apps</th>
                    <th className="pb-3 text-center font-extrabold">View Reports</th>
                    <th className="pb-3 text-center font-extrabold">System Settings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {rolePermissions.map((rp, idx) => (
                    <tr key={rp.role} className="hover:bg-slate-50/30">
                      <td className="py-4 font-bold text-slate-700">{rp.role}</td>
                      <td className="py-4 text-center">
                        <input
                          type="checkbox"
                          checked={rp.leads}
                          onChange={async () => {
                            const { error: err } = await supabase
                              .from("role_permissions")
                              .update({ leads: !rp.leads })
                              .eq("id", rp.id);
                            if (err) {
                              addToast(`Error updating permission: ${err.message}`, "warning");
                            } else {
                              addToast(`Modified leads permission for ${rp.role}`, "info");
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                      <td className="py-4 text-center">
                        <input
                          type="checkbox"
                          checked={rp.apps}
                          onChange={async () => {
                            const { error: err } = await supabase
                              .from("role_permissions")
                              .update({ apps: !rp.apps })
                              .eq("id", rp.id);
                            if (err) {
                              addToast(`Error updating permission: ${err.message}`, "warning");
                            } else {
                              addToast(`Modified applications permission for ${rp.role}`, "info");
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                      <td className="py-4 text-center">
                        <input
                          type="checkbox"
                          checked={rp.reports}
                          onChange={async () => {
                            const { error: err } = await supabase
                              .from("role_permissions")
                              .update({ reports: !rp.reports })
                              .eq("id", rp.id);
                            if (err) {
                              addToast(`Error updating permission: ${err.message}`, "warning");
                            } else {
                              addToast(`Modified reports permission for ${rp.role}`, "info");
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                      <td className="py-4 text-center">
                        <input
                          type="checkbox"
                          checked={rp.settings}
                          onChange={async () => {
                            const { error: err } = await supabase
                              .from("role_permissions")
                              .update({ settings: !rp.settings })
                              .eq("id", rp.id);
                            if (err) {
                              addToast(`Error updating permission: ${err.message}`, "warning");
                            } else {
                              addToast(`Modified settings permission for ${rp.role}`, "info");
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case "admission-settings":
        return (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const { error: err } = await supabase
                .from("admission_settings")
                .upsert({
                  id: 1,
                  current_intake: admissionSettings.currentIntake,
                  intake_end_date: admissionSettings.intakeEndDate,
                  assignment_rule: admissionSettings.assignmentRule,
                  auto_assign_telecallers: admissionSettings.autoAssignTelecallers,
                  re_assign_unresponsive_leads: admissionSettings.reAssignUnresponsiveLeads,
                  daily_call_goal: admissionSettings.dailyCallGoal,
                  daily_goal_reminder: admissionSettings.dailyGoalReminder,
                  hot_lead_threshold: admissionSettings.hotLeadThreshold,
                  warm_lead_threshold: admissionSettings.warmLeadThreshold,
                  cold_lead_threshold: admissionSettings.coldLeadThreshold,
                  enable_email_notifications: admissionSettings.enableEmailNotifications,
                  enable_whatsapp_notifications: admissionSettings.enableWhatsappNotifications,
                  courses: JSON.stringify(admissionSettings.courses),
                  batches: JSON.stringify(admissionSettings.batches),
                });
              if (err) {
                addToast(`Error saving settings: ${err.message}`, "warning");
              } else {
                addToast("Admissions configurations saved successfully!");
              }
            }}
            className="flex flex-col gap-5 max-w-6xl pb-10"
          >
            {/* Top Cards Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Card 1: General & Assignment */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3 pb-3 border-b border-slate-50 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center flex-shrink-0 text-violet-600">
                      <Settings className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-[13.5px] font-extrabold text-slate-800 tracking-tight leading-none">General & Assignment</h3>
                      <p className="text-[9.5px] text-slate-400 font-bold tracking-wide mt-1.5">Configure intake, lead assignment rules and auto-assign preferences.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Current Intake & Expiry Date */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9.5px] font-extrabold text-slate-500 mb-1.5 uppercase tracking-wider">
                          Current Intake <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={admissionSettings.currentIntake}
                          onChange={(e) => setAdmissionSettings({ ...admissionSettings, currentIntake: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11.5px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="June 2025">June 2025</option>
                          <option value="Fall 2025">Fall 2025</option>
                          <option value="Spring 2026">Spring 2026</option>
                          <option value="Summer 2026">Summer 2026</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-extrabold text-slate-500 mb-1.5 uppercase tracking-wider">
                          Expiration Date <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={admissionSettings.intakeEndDate}
                          onChange={(e) => setAdmissionSettings({ ...admissionSettings, intakeEndDate: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11.5px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Lead Assignment Rule */}
                    <div>
                      <label className="block text-[9.5px] font-extrabold text-slate-500 mb-1.5 uppercase tracking-wider">
                        Lead Assignment Rule <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={admissionSettings.assignmentRule}
                        onChange={(e) => setAdmissionSettings({ ...admissionSettings, assignmentRule: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11.5px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                      >
                        <option value="Round Robin (Equal Distribution)">Round Robin (Equal Distribution)</option>
                        <option value="Performance Weighted">Performance Weighted</option>
                        <option value="Manual Allocation">Manual Allocation</option>
                        <option value="Geographic Routing">Geographic Routing</option>
                      </select>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">Select how new leads will be assigned to telecallers.</span>
                    </div>

                    {/* Auto-Assign New Leads Switch */}
                    <div className="flex items-center justify-between p-3.5 bg-slate-50/20 border border-slate-100 rounded-xl">
                      <div>
                        <label className="block text-[11.5px] font-extrabold text-slate-700 leading-none">Auto-Assign New Leads</label>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-1.5">Automatically assign newly created leads.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdmissionSettings({ ...admissionSettings, autoAssignTelecallers: !admissionSettings.autoAssignTelecallers })}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          admissionSettings.autoAssignTelecallers ? "bg-violet-600" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            admissionSettings.autoAssignTelecallers ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Re-Assign Unresponsive Leads Switch */}
                    <div className="flex items-center justify-between p-3.5 bg-slate-50/20 border border-slate-100 rounded-xl">
                      <div>
                        <label className="block text-[11.5px] font-extrabold text-slate-700 leading-none">Re-Assign Unresponsive Leads</label>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-1.5">Re-assign leads not contacted in 24 hrs.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdmissionSettings({ ...admissionSettings, reAssignUnresponsiveLeads: !admissionSettings.reAssignUnresponsiveLeads })}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          admissionSettings.reAssignUnresponsiveLeads ? "bg-violet-600" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            admissionSettings.reAssignUnresponsiveLeads ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Goals & Notifications */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3 pb-3 border-b border-slate-50 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center flex-shrink-0 text-violet-600">
                      <Bell className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-[13.5px] font-extrabold text-slate-800 tracking-tight leading-none">Goals & Notifications</h3>
                      <p className="text-[9.5px] text-slate-400 font-bold tracking-wide mt-1.5">Set daily goals, lead score thresholds and notification preferences.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Telecaller Daily Call Goal */}
                    <div>
                      <label className="block text-[9.5px] font-extrabold text-slate-500 mb-1.5 uppercase tracking-wider">
                        Telecaller Daily Call Goal <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={admissionSettings.dailyCallGoal}
                        onChange={(e) => setAdmissionSettings({ ...admissionSettings, dailyCallGoal: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11.5px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                      />
                      <span className="text-[9px] text-slate-400 font-bold block mt-1.5">Total calls expected per telecaller per day.</span>
                    </div>

                    {/* Lead Score Thresholds */}
                    <div>
                      <label className="block text-[9.5px] font-extrabold text-slate-500 mb-1.5 uppercase tracking-wider">
                        Lead Score Thresholds
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <input
                            type="number"
                            value={admissionSettings.hotLeadThreshold}
                            onChange={(e) => setAdmissionSettings({ ...admissionSettings, hotLeadThreshold: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 text-center focus:outline-none focus:border-violet-500"
                          />
                          <span className="text-[8.5px] text-slate-400 font-bold block text-center mt-1">Hot Lead <span className="text-[7.5px] uppercase">(Score)</span></span>
                        </div>
                        <div>
                          <input
                            type="number"
                            value={admissionSettings.warmLeadThreshold}
                            onChange={(e) => setAdmissionSettings({ ...admissionSettings, warmLeadThreshold: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 text-center focus:outline-none focus:border-violet-500"
                          />
                          <span className="text-[8.5px] text-slate-400 font-bold block text-center mt-1">Warm Lead <span className="text-[7.5px] uppercase">(Score)</span></span>
                        </div>
                        <div>
                          <input
                            type="number"
                            value={admissionSettings.coldLeadThreshold}
                            onChange={(e) => setAdmissionSettings({ ...admissionSettings, coldLeadThreshold: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 text-center focus:outline-none focus:border-violet-500"
                          />
                          <span className="text-[8.5px] text-slate-400 font-bold block text-center mt-1">Cold Lead <span className="text-[7.5px] uppercase">(Score)</span></span>
                        </div>
                      </div>
                    </div>

                    {/* Enable Email Campaigns Switch */}
                    <div className="flex items-center justify-between p-2.5 bg-slate-50/20 border border-slate-100 rounded-xl">
                      <div>
                        <label className="block text-[11.5px] font-extrabold text-slate-700 leading-none">Enable Email Campaigns</label>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-1.5">Send promotional emails to interested leads.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdmissionSettings({ ...admissionSettings, enableEmailNotifications: !admissionSettings.enableEmailNotifications })}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          admissionSettings.enableEmailNotifications ? "bg-violet-600" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            admissionSettings.enableEmailNotifications ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Enable WhatsApp Alerts Switch */}
                    <div className="flex items-center justify-between p-2.5 bg-slate-50/20 border border-slate-100 rounded-xl">
                      <div>
                        <label className="block text-[11.5px] font-extrabold text-slate-700 leading-none">Enable WhatsApp Alerts</label>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-1.5">Send WhatsApp alerts for new assignments.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdmissionSettings({ ...admissionSettings, enableWhatsappNotifications: !admissionSettings.enableWhatsappNotifications })}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          admissionSettings.enableWhatsappNotifications ? "bg-violet-600" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            admissionSettings.enableWhatsappNotifications ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Daily Goal Reminder Switch */}
                    <div className="flex items-center justify-between p-2.5 bg-slate-50/20 border border-slate-100 rounded-xl">
                      <div>
                        <label className="block text-[11.5px] font-extrabold text-slate-700 leading-none">Daily Goal Reminder</label>
                        <span className="text-[9.5px] text-slate-400 font-bold block mt-1.5">Notify telecallers about daily goals.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdmissionSettings({ ...admissionSettings, dailyGoalReminder: !admissionSettings.dailyGoalReminder })}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          admissionSettings.dailyGoalReminder ? "bg-violet-600" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            admissionSettings.dailyGoalReminder ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row - Course Portfolio & Batches */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Card 3: Course Portfolio */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between pb-3 border-b border-slate-50 mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center flex-shrink-0 text-violet-600">
                        <Folder className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h3 className="text-[13.5px] font-extrabold text-slate-800 tracking-tight leading-none">Course Portfolio</h3>
                        <p className="text-[9.5px] text-slate-400 font-bold tracking-wide mt-1.5">Manage all courses offered by your academy.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCourseFormName("");
                        setCourseFormCode("");
                        setCourseFormDuration("6 Months");
                        setCourseFormStatus("Active");
                        setIsAddCourseModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[10.5px] rounded-lg shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Course
                    </button>
                  </div>

                  <div className="border border-slate-100 rounded-xl overflow-hidden min-h-[220px]">
                    <table className="w-full text-left border-collapse text-[10.5px] font-bold text-slate-500">
                      <thead>
                        <tr className="bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[8px] font-extrabold border-b border-slate-100">
                          <th className="py-2.5 px-4 w-[6%]">#</th>
                          <th className="py-2.5 px-4 w-[42%]">Course Name</th>
                          <th className="py-2.5 px-4 w-[18%]">Course Code</th>
                          <th className="py-2.5 px-4 w-[18%]">Duration</th>
                          <th className="py-2.5 px-4 w-[10%]">Status</th>
                          <th className="py-2.5 px-4 w-[6%] text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {admissionSettings.courses.map((course, idx) => (
                          <tr key={course.id || idx} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                            <td className="py-2.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                            <td className="py-2.5 px-4 text-slate-700 font-extrabold">{course.name}</td>
                            <td className="py-2.5 px-4 text-slate-500 font-bold">{course.code}</td>
                            <td className="py-2.5 px-4 text-slate-400 font-bold">{course.duration}</td>
                            <td className="py-2.5 px-4">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[8.5px] font-extrabold ${
                                course.status === "Active"
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                  : "bg-slate-100 text-slate-500 border border-slate-200"
                              }`}>
                                {course.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdmissionSettings({
                                    ...admissionSettings,
                                    courses: admissionSettings.courses.filter((c) => c.name !== course.name)
                                  });
                                  addToast(`Removed ${course.name} from list (unsaved)`, "info");
                                }}
                                className="p-1 hover:bg-rose-50 text-rose-500 rounded cursor-pointer transition-colors inline-flex items-center"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="pt-2 text-center border-t border-slate-50 mt-1">
                    <button type="button" className="text-[10px] text-violet-600 hover:text-violet-700 font-extrabold cursor-pointer transition-colors">View all courses</button>
                  </div>
                </div>
              </div>

              {/* Card 4: Batches Allocation */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between pb-3 border-b border-slate-50 mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center flex-shrink-0 text-violet-600">
                        <Calendar className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h3 className="text-[13.5px] font-extrabold text-slate-800 tracking-tight leading-none">Batches Allocation</h3>
                        <p className="text-[9.5px] text-slate-400 font-bold tracking-wide mt-1.5">Manage all allocated batches.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBatchFormName("");
                        setBatchFormCourse(admissionSettings.courses[0]?.name || "");
                        setBatchFormTime("9:00 AM - 12:00 PM");
                        setBatchFormCapacity(30);
                        setBatchFormStatus("Active");
                        setIsAddBatchModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[10.5px] rounded-lg shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Batch
                    </button>
                  </div>

                  <div className="border border-slate-100 rounded-xl overflow-hidden min-h-[220px]">
                    <table className="w-full text-left border-collapse text-[10.5px] font-bold text-slate-500">
                      <thead>
                        <tr className="bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[8px] font-extrabold border-b border-slate-100">
                          <th className="py-2.5 px-4 w-[6%]">#</th>
                          <th className="py-2.5 px-4 w-[20%]">Batch Name</th>
                          <th className="py-2.5 px-4 w-[34%]">Course</th>
                          <th className="py-2.5 px-4 w-[24%]">Time</th>
                          <th className="py-2.5 px-4 w-[8%]">Capacity</th>
                          <th className="py-2.5 px-4 w-[8%] text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {admissionSettings.batches.map((batch, idx) => (
                          <tr key={batch.id || idx} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                            <td className="py-2.5 px-4 text-slate-400 font-bold">{idx + 1}</td>
                            <td className="py-2.5 px-4 text-slate-700 font-extrabold">{batch.name}</td>
                            <td className="py-2.5 px-4 text-slate-500 font-bold">{batch.course}</td>
                            <td className="py-2.5 px-4 text-slate-400 font-bold">{batch.time}</td>
                            <td className="py-2.5 px-4 text-slate-500 font-bold text-center">{batch.capacity}</td>
                            <td className="py-2.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdmissionSettings({
                                    ...admissionSettings,
                                    batches: admissionSettings.batches.filter((b) => b.name !== batch.name)
                                  });
                                  addToast(`Removed ${batch.name} from list (unsaved)`, "info");
                                }}
                                className="p-1 hover:bg-rose-50 text-rose-500 rounded cursor-pointer transition-colors inline-flex items-center"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="pt-2 text-center border-t border-slate-50 mt-1">
                    <button type="button" className="text-[10px] text-violet-600 hover:text-violet-700 font-extrabold cursor-pointer transition-colors">View all batches</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Floating Bar */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 px-5 flex items-center justify-between mt-3">
              <span className="text-[9.5px] text-slate-400 font-bold tracking-wide">
                * Note: Course portfolio and batch allocation modifications will only take effect on the live forms after saving.
              </span>
              <button
                type="submit"
                className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[12.5px] rounded-lg shadow-md shadow-violet-100 hover:shadow-violet-200 transition-all cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </form>
        );

      default:
        return <div className="p-4 text-slate-400 font-medium">Coming soon...</div>;
    }
  };

  const renderDashboardView = () => {
    return (
      <div className="flex-grow flex flex-col space-y-4 pb-6">
        {/* ROW 1: 6 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 flex-shrink-0">
          {[
            { title: "Total Leads", val: kpiTotals.totalLeads.toLocaleString(), bg: "bg-violet-50 text-violet-600 border-violet-100/60", icon: Users, hoverBorder: "hover:border-violet-300" },
            { title: "New Leads", val: kpiTotals.newLeads.toLocaleString(), bg: "bg-blue-50 text-blue-600 border-blue-100/60", icon: UserPlus, hoverBorder: "hover:border-blue-300" },
            { title: "Enquiries", val: kpiTotals.enquiries.toLocaleString(), bg: "bg-blue-50 text-blue-600 border-blue-100/60", icon: FileText, hoverBorder: "hover:border-blue-300" },
            { title: "Applications", val: kpiTotals.applications.toLocaleString(), bg: "bg-amber-50 text-amber-600 border-amber-100/60", icon: ClipboardList, hoverBorder: "hover:border-amber-300" },
            { title: "Admissions", val: kpiTotals.admissions.toLocaleString(), bg: "bg-emerald-50 text-emerald-700 border-emerald-100/60", icon: UserCheck, hoverBorder: "hover:border-emerald-300" },
            { title: "Conversion Rate", val: `${kpiTotals.conversionRate}%`, bg: "bg-rose-50 text-rose-600 border-rose-100/60", icon: Target, hoverBorder: "hover:border-rose-300" },
          ].map((k, i) => {
            const Icon = k.icon;
            const total = kpiTotals.totalLeads;
            const valNum = k.title === "New Leads" ? kpiTotals.newLeads
                         : k.title === "Enquiries" ? kpiTotals.enquiries
                         : k.title === "Applications" ? kpiTotals.applications
                         : kpiTotals.admissions;
            const pctVal = total > 0 ? ((valNum / total) * 100).toFixed(1) : "0.0";
            return (
              <div key={i} className={`bg-white border border-slate-200/60 py-3 px-3.5 rounded-2xl flex items-center gap-3 shadow-sm transition-all duration-200 ${k.hoverBorder} hover:shadow-md`}>
                <div className={`w-10 h-10 rounded-xl ${k.bg} border flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <span className="text-[12px] font-semibold text-slate-500 block leading-none">{k.title}</span>
                  <div className="flex items-baseline gap-1 mt-1 leading-none">
                    <span className="text-[20px] font-bold text-slate-800 leading-none">{k.val}</span>
                    {k.title !== "Total Leads" && k.title !== "Conversion Rate" && (
                      <span className={`text-[9.5px] font-extrabold px-1 py-0.5 rounded-full ${
                        k.title === "New Leads" || k.title === "Enquiries" ? "bg-blue-50 text-blue-600" :
                        k.title === "Applications" ? "bg-amber-50 text-amber-600" :
                        "bg-emerald-50 text-emerald-600"
                      }`}>
                        {pctVal}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ROW 2: 3 Charts Row */}
        {/* ROW 1: Leads Overview, Lead Source, Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Leads Overview Line Chart */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between hover:border-violet-300 hover:shadow-md transition-all duration-200 min-h-[350px]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3 flex-shrink-0">
              <h3 className="font-extrabold text-[13px] text-slate-800">Leads Overview</h3>
              <div className="flex items-center gap-3 text-[10px] font-bold text-slate-455">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-violet-600"></span>Leads</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>New</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Conv</span>
                <div ref={chartDatePickerRef} className="relative z-30">
                  <button 
                    onClick={() => setShowChartDatePicker(v => !v)}
                    className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-extrabold cursor-pointer hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                  >
                    <span>{getChartRangeLabel()}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>
                  {showChartDatePicker && (
                    <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 text-[11.5px] font-bold text-slate-600 flex flex-col gap-2.5">
                      <div className="flex flex-col gap-0.5 max-h-[160px] overflow-y-auto pr-0.5">
                        {presetRanges.map((preset) => (
                          <button
                            key={preset.label}
                            onClick={() => handleSelectPreset(preset)}
                            className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-left transition-colors ${
                              chartDateRangeLabel === preset.label ? "text-violet-650 bg-violet-50/40" : "text-slate-650"
                            }`}
                          >
                            <span>{preset.label}</span>
                            {chartDateRangeLabel === preset.label && <Check className="w-3 h-3" />}
                          </button>
                        ))}
                      </div>
                      
                      <div className="border-t border-slate-100 pt-2 flex flex-col gap-2">
                        <span className="text-[9.5px] text-slate-400 font-extrabold uppercase tracking-wide">Custom Date Range</span>
                        <div className="grid grid-cols-2 gap-2 text-left">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8.5px] text-slate-400 font-semibold">Start</span>
                            <input
                              type="date"
                              value={customChartStart}
                              onChange={(e) => setCustomChartStart(e.target.value)}
                              className="px-2 py-1 border border-slate-200 rounded-lg text-[10.5px] focus:outline-none focus:border-violet-600 w-full font-sans text-slate-800 bg-white"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8.5px] text-slate-400 font-semibold">End</span>
                            <input
                              type="date"
                              value={customChartEnd}
                              onChange={(e) => setCustomChartEnd(e.target.value)}
                              className="px-2 py-1 border border-slate-200 rounded-lg text-[10.5px] focus:outline-none focus:border-violet-600 w-full font-sans text-slate-800 bg-white"
                            />
                          </div>
                        </div>
                        <button
                          onClick={handleApplyCustomRange}
                          className="w-full bg-violet-600 hover:bg-violet-750 text-white font-extrabold py-1.5 rounded-lg text-[10.5px] transition-colors cursor-pointer text-center"
                        >
                          Apply Range
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex-1 w-full relative min-h-0 flex flex-col justify-center py-2">
              {chartLoading ? (
                <div className="w-full h-[240px] bg-slate-50/50 border border-slate-100 rounded-xl flex flex-col items-center justify-center gap-2 animate-pulse">
                  <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Updating chart data...</span>
                </div>
              ) : mounted ? (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={lineChartData} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }} />
                    <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8, padding: "4px 8px" }} />
                    <Line type="monotone" dataKey="Total Leads" stroke="#6d28d9" strokeWidth={2.2} dot={false} />
                    <Line type="monotone" dataKey="New Leads" stroke="#10b981" strokeWidth={2.2} dot={false} />
                    <Line type="monotone" dataKey="Converted Leads" stroke="#3b82f6" strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : null}
            </div>
            <div className="text-center flex-shrink-0 mt-2 border-t border-slate-50 pt-2">
              <span className="text-[10px] font-bold text-slate-400">{getChartFooterLabel()}</span>
            </div>
          </div>

          {/* Lead Source Doughnut Chart */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between hover:border-violet-300 hover:shadow-md transition-all duration-200 min-h-[350px]">
            <div className="border-b border-slate-100 pb-2 mb-3 flex-shrink-0">
              <h3 className="font-extrabold text-[13px] text-slate-800">Lead Source</h3>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-4 min-h-0 py-2">
              <div className="w-[120px] h-[120px] relative flex-shrink-0">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={sourceData} cx="50%" cy="50%" innerRadius={36} outerRadius={50} paddingAngle={2} dataKey="value">
                        {sourceData.map((e, idx) => (
                          <Cell key={idx} fill={e.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                ) : null}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[13px] font-black text-slate-800">{kpiTotals.totalLeads.toLocaleString()}</span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase leading-none mt-0.5">Total</span>
                </div>
              </div>
              <div className="w-full grid grid-cols-2 gap-x-3 gap-y-1.5 text-[9.5px]">
                {sourceData.map((s) => (
                  <div key={s.name} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }}></span>
                    <span className="font-bold text-slate-500 truncate">{s.name}</span>
                    <span className="font-extrabold text-slate-700 ml-auto">{s.percent} <span className="text-slate-400 font-semibold">({s.value.toLocaleString()})</span></span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Recent Activities */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[350px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3 flex-shrink-0">
              <h3 className="font-extrabold text-[13px] text-slate-800">Recent Activities</h3>
            </div>
            <div className="flex-1 overflow-hidden relative text-[11px] pr-1 py-1 flex flex-col justify-center">
              <div className="absolute left-[5px] top-2 bottom-2 w-[2px] bg-slate-100"></div>
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 font-semibold text-[11px]">No activities.</div>
                ) : activities.slice(0, 3).map((act, i) => {
                  const getColors = (type: string) => {
                    const t = String(type).toLowerCase();
                    if (t.includes("website") || t.includes("inbound")) return "bg-blue-500 border-blue-200";
                    if (t.includes("follow") || t.includes("call")) return "bg-violet-600 border-violet-200";
                    if (t.includes("application") || t.includes("enquiry")) return "bg-emerald-500 border-emerald-200";
                    if (t.includes("offer")) return "bg-cyan-500 border-cyan-200";
                    return "bg-pink-500 border-pink-200";
                  };
                  const formatTime = (time: string) => {
                    if (!time) return "Just now";
                    if (time.includes("ago") || time.includes("Yesterday") || time.includes("PM") || time.includes("AM")) return time;
                    try {
                      const date = new Date(time);
                      if (isNaN(date.getTime())) return time;
                      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    } catch {
                      return time;
                    }
                  };
                  return (
                    <div key={act.id || i} className="relative pl-4.5 py-0.5">
                      <span className={`absolute left-[1px] top-1.5 w-2.5 h-2.5 rounded-full border-2 ${getColors(act.type)} z-10`}></span>
                      <p className="font-bold text-slate-700 leading-tight truncate">{act.text}</p>
                      <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5">{formatTime(act.time)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* ROW 2: Top Counsellors, Lead Funnel, Tasks & Follow Ups */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Top Counsellors */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[340px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3 flex-shrink-0">
              <h3 className="font-extrabold text-[13px] text-slate-800">Top Counsellors (By Conversions)</h3>
            </div>
            <div className="flex-1 overflow-hidden min-h-0 flex flex-col justify-center">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] font-extrabold tracking-wider bg-slate-50/40">
                    <th className="py-2 px-2.5">Counsellor</th>
                    <th className="py-2 px-2.5 text-right">Leads</th>
                    <th className="py-2 px-2.5 text-right">Enq</th>
                    <th className="py-2 px-2.5 text-right">App</th>
                    <th className="py-2 px-2.5 text-right">Adm</th>
                    <th className="py-2 px-2.5 text-right">Conv Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[11.5px] font-medium text-slate-500">
                  {dynamicCounsellors.slice(0, 3).map((c) => (
                    <tr key={c.id || c.name} className="hover:bg-slate-55/40 transition-colors">
                      <td className="py-2.5 px-2.5 flex items-center gap-2 font-bold text-slate-700">
                        <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-655 font-black flex items-center justify-center text-[10px] flex-shrink-0 border border-violet-200/50">
                          {c.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="truncate max-w-[120px]">{c.name}</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right">{c.leads.toLocaleString()}</td>
                      <td className="py-2.5 px-2.5 text-right">{c.enquiries}</td>
                      <td className="py-2.5 px-2.5 text-right">{c.applications}</td>
                      <td className="py-2.5 px-2.5 text-right font-bold text-slate-800">{c.admissions}</td>
                      <td className="py-2.5 px-2.5 text-right font-extrabold text-emerald-600 bg-emerald-50/20">{c.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

          {/* Lead Funnel Chart (SVG) */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[340px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3 flex-shrink-0">
              <h3 className="font-extrabold text-[13px] text-slate-800">Lead Funnel</h3>
              <div ref={funnelDatePickerRef} className="relative z-30">
                <button 
                  onClick={() => setShowFunnelDatePicker(v => !v)}
                  className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-extrabold cursor-pointer hover:bg-slate-100 flex items-center gap-1.5 transition-colors text-[9.5px]"
                >
                  <span>{getChartRangeLabel()}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
                {showFunnelDatePicker && (
                  <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 text-[11.5px] font-bold text-slate-600 flex flex-col gap-2.5">
                    <div className="flex flex-col gap-0.5 max-h-[160px] overflow-y-auto pr-0.5">
                      {presetRanges.map((preset) => (
                        <button
                          key={preset.label}
                          onClick={() => {
                            handleSelectPreset(preset);
                            setShowFunnelDatePicker(false);
                          }}
                          className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-left transition-colors ${
                            chartDateRangeLabel === preset.label ? "text-violet-650 bg-violet-50/40" : "text-slate-650"
                          }`}
                        >
                          <span>{preset.label}</span>
                          {chartDateRangeLabel === preset.label && <Check className="w-3 h-3" />}
                        </button>
                      ))}
                    </div>
                    
                    <div className="border-t border-slate-100 pt-2 flex flex-col gap-2">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase tracking-wide">Custom Date Range</span>
                      <div className="grid grid-cols-2 gap-2 text-left">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[8.5px] text-slate-400 font-semibold">Start</span>
                          <input
                            type="date"
                            value={customChartStart}
                            onChange={(e) => setCustomChartStart(e.target.value)}
                            className="px-2 py-1 border border-slate-200 rounded-lg text-[10.5px] focus:outline-none focus:border-violet-600 w-full font-sans text-slate-800 bg-white"
                          />
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[8.5px] text-slate-400 font-semibold">End</span>
                          <input
                            type="date"
                            value={customChartEnd}
                            onChange={(e) => setCustomChartEnd(e.target.value)}
                            className="px-2 py-1 border border-slate-200 rounded-lg text-[10.5px] focus:outline-none focus:border-violet-600 w-full font-sans text-slate-800 bg-white"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          handleApplyCustomRange();
                          setShowFunnelDatePicker(false);
                        }}
                        className="w-full bg-violet-600 hover:bg-violet-750 text-white font-extrabold py-1.5 rounded-lg text-[10.5px] transition-colors cursor-pointer text-center"
                      >
                        Apply Range
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-3.5 min-h-0 py-2">
              <div className="flex justify-center items-center flex-shrink-0">
                <svg className="w-[65px] h-[105px] flex-shrink-0" viewBox="0 0 100 120" fill="none">
                  <polygon points="5,5 95,5 85,25 15,25" fill="#8b5cf6" />
                  <polygon points="17,28 83,28 75,48 25,48" fill="#6366f1" />
                  <polygon points="27,51 73,51 67,71 33,71" fill="#3b82f6" />
                  <polygon points="35,74 65,74 61,94 39,94" fill="#06b6d4" />
                  <polygon points="41,97 59,97 55,117 45,117" fill="#ec4899" />
                </svg>
              </div>
              <div className="w-full space-y-1 text-[9px] font-semibold text-slate-500">
                <div className="flex justify-between border-b border-slate-50 pb-0.5">
                  <span className="font-bold text-slate-500">Total Leads</span>
                  <span className="text-slate-800 font-extrabold">{kpiTotals.totalLeads.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 py-0.5">
                  <span className="font-bold text-slate-500">Enquiries</span>
                  <span className="text-slate-800 font-extrabold font-sans">
                    {kpiTotals.enquiries.toLocaleString()}{" "}
                    <span className="text-violet-600 font-bold ml-0.5">
                      ({kpiTotals.totalLeads > 0 ? ((kpiTotals.enquiries / kpiTotals.totalLeads) * 100).toFixed(1) : "0.0"}%)
                    </span>
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-50 py-0.5">
                  <span className="font-bold text-slate-500">Applications</span>
                  <span className="text-slate-800 font-extrabold font-sans">
                    {kpiTotals.applications.toLocaleString()}{" "}
                    <span className="text-violet-600 font-bold ml-0.5">
                      ({kpiTotals.totalLeads > 0 ? ((kpiTotals.applications / kpiTotals.totalLeads) * 100).toFixed(1) : "0.0"}%)
                    </span>
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="font-bold text-slate-500">Admissions</span>
                  <span className="text-slate-800 font-extrabold font-sans">
                    {kpiTotals.admissions.toLocaleString()}{" "}
                    <span className="text-violet-600 font-bold ml-0.5">
                      ({kpiTotals.totalLeads > 0 ? ((kpiTotals.admissions / kpiTotals.totalLeads) * 100).toFixed(1) : "0.0"}%)
                    </span>
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Tasks & Follow Ups */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[340px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Tasks & Follow Ups</h3>
            </div>
            <div className="flex-1 overflow-hidden space-y-2.5 min-h-0 text-[11px] pr-1 flex flex-col justify-center">
              {(() => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const todayStr = today.toISOString().split("T")[0];

                const todayFollowUps = followUpsState.filter((f: any) => {
                  const d = f.scheduled_at || f.date || f.created_at;
                  if (!d) return false;
                  return new Date(d).toISOString().split("T")[0] === todayStr;
                }).length;

                const pendingFollowUps = followUpsState.filter((f: any) =>
                  f.status === "Pending" || f.status === "Upcoming"
                ).length;

                const overdueFollowUps = followUpsState.filter((f: any) => {
                  if (f.status === "Overdue") return true;
                  if (f.status === "Completed") return false;
                  const d = f.scheduled_at || f.date;
                  if (!d) return false;
                  return new Date(d) < today;
                }).length;

                const items = [
                  { label: "Today's Follow Ups", val: todayFollowUps, bg: "bg-blue-50 text-blue-700 border-blue-100", icon: UserCheck },
                  { label: "Pending Follow Ups", val: pendingFollowUps, bg: "bg-amber-50 text-amber-700 border-amber-100", icon: Clock },
                  { label: "Overdue Follow Ups", val: overdueFollowUps, bg: "bg-rose-50 text-rose-700 border-rose-100", icon: Clock },
                ];

                return items.map((t, idx) => {
                  const Icon = t.icon;
                  return (
                    <div key={idx} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded-md ${t.bg} border flex items-center justify-center`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-slate-600">{t.label}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${t.bg} border`}>{t.val}</span>
                    </div>
                  );
                });
              })()}
            </div>

          </div>
        </div>

        {/* ROW 3: Recent Leads, Enquiries by Course */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Recent Leads */}
          <div className="lg:col-span-8 bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[220px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Recent Leads</h3>
            </div>
            <div className="flex-1 overflow-hidden min-h-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] font-extrabold tracking-wider bg-slate-50/40">
                    <th className="py-2 px-2.5">Lead Name</th>
                    <th className="py-2 px-2.5">Source</th>
                    <th className="py-2 px-2.5">Course</th>
                    <th className="py-2 px-2.5">Counsellor</th>
                    <th className="py-2 px-2.5">Status</th>
                    <th className="py-2 px-2.5 text-right w-[60px]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[11.5px] font-medium text-slate-500">
                  {kpiTotals.leadsFiltered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold text-[11.5px]">No leads found.</td>
                    </tr>
                  ) : kpiTotals.leadsFiltered.slice(0, 3).map((l) => (
                    <tr key={l.id} className="hover:bg-slate-55/40 transition-colors">
                      <td className="py-2.5 px-2.5 flex items-center gap-2 font-bold text-slate-700">
                        <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-black flex items-center justify-center text-[10px] flex-shrink-0 border border-indigo-200/50">
                          {l.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="truncate max-w-[90px]">{l.name}</span>
                      </td>
                      <td className="py-2.5 px-2.5">{l.source}</td>
                      <td className="py-2.5 px-2.5 truncate max-w-[100px]">{l.course}</td>
                      <td className="py-2.5 px-2.5">{l.counsellor}</td>
                      <td className="py-2.5 px-2.5">
                        <span className={`inline-block px-1.5 py-0.5 rounded-full text-[9.5px] font-extrabold border ${
                          l.status === "New" || l.status === "New Leads" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                          l.status === "In Progress" || l.status === "Follow up" ? "bg-amber-50 text-amber-700 border-amber-100" :
                          l.status === "Interested" ? "bg-blue-50 text-blue-700 border-blue-100" :
                          l.status === "Contacted" ? "bg-violet-50 text-violet-700 border-violet-100" :
                          "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              openLeadMenu(l.id, e.currentTarget); 
                            }} 
                            className="p-1 hover:text-violet-600 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-lg cursor-pointer transition-colors inline-flex items-center animate-in duration-100"
                          >
                            <MoreVertical className="w-4 h-4 text-slate-450" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

          {/* Enquiries by Course */}
          <div className="lg:col-span-4 bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[220px] hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="border-b border-slate-100 pb-2 mb-3">
              <h3 className="font-extrabold text-[13px] text-slate-800">Enquiries by Course</h3>
            </div>
            <div className="flex-1 overflow-hidden space-y-3.5 min-h-0 text-[11px] flex flex-col justify-center">
              {courseEnquiries.length === 0 ? (
                <div className="text-center text-slate-400 font-semibold py-4">No enquiry data available.</div>
              ) : (
                courseEnquiries.slice(0, 3).map((course) => (
                  <div key={course.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600 truncate max-w-[130px]">{course.name}</span>
                      <span className="font-extrabold text-slate-800 ml-auto">{course.count} <span className="text-slate-400 font-normal">({course.percent}%)</span></span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${course.color}`} style={{ width: `${course.percent}%` }}></div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6 min-h-screen bg-slate-50/40 text-slate-500 text-left">
        <div className="flex flex-col items-center gap-3 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-[12px] font-bold text-slate-650 animate-pulse">Loading real-time dashboard data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-6 min-h-screen bg-slate-50/40 text-slate-500 text-left">
        <div className="flex flex-col items-center gap-3 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm max-w-sm text-center">
          <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-[18px] font-black">!</div>
          <span className="text-[13px] font-bold text-slate-800">{error}</span>
          <button onClick={() => window.location.reload()} className="mt-2 px-4 py-1.5 bg-violet-600 hover:bg-violet-750 text-white rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer">
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col p-6 space-y-4 font-sans text-slate-700 bg-slate-50/40 text-left min-h-screen">
      {/* Toast notifications */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] animate-slide-in ${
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



      {/* FILTER & DATE ACTIONS BAR */}
      {/* {currentTab !== "documents" && (
        <div className="flex items-center justify-between gap-4 flex-shrink-0 bg-white border border-slate-100 p-2 rounded-xl shadow-sm">
          <div className="flex items-center gap-2 text-[12px] text-slate-400 font-medium">
            <span>Filters:</span>
            {filterSource !== "All" && (
              <span className="bg-violet-50 text-violet-700 px-2 py-0.5 rounded-md font-semibold border border-violet-100">Source: {filterSource}</span>
            )}
            {filterStatus !== "All" && (
              <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-semibold border border-blue-100">Status: {filterStatus}</span>
            )}
            {filterSource === "All" && filterStatus === "All" && (
              <span className="text-slate-500 font-bold bg-slate-50 border px-2 py-0.5 rounded-md">None active</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-3 py-1 rounded-lg text-[12px] font-semibold border cursor-pointer">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>May 16 - May 22, 2025</span>
            </button>
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-3 py-1 rounded-lg text-[12px] font-semibold border cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Filters</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded-lg text-[12px] font-semibold shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      )} */}

      {/* DYNAMIC CONTENT AREA */}
      <div className="flex flex-col">
        {currentTab === "dashboard" ? renderDashboardView() : (
          <div className="bg-white border border-slate-100 p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-50 flex-shrink-0">
              <h4 className="text-[13px] font-bold text-slate-800 flex items-center gap-2.5">
                {getTabIcon(currentTab)}
                <span>{getTabTitle(currentTab)}</span>
              </h4>
              <Link
                href="/admission-manager/dashboard"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1 text-[10px] font-bold"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </Link>
            </div>
            <div className="pt-3 pr-1 overflow-y-auto max-h-[70vh]">
              {renderTabDetails(currentTab)}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ADD/ACTION MODALS */}
      {/* ========================================================================= */}

      {/* 1. ADD NEW LEAD FORM MODAL */}
      {isAddLeadOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Add New Lead</h4>
              <button onClick={() => setIsAddLeadOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddLeadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Student Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Source</label>
                  <select
                    value={newLeadForm.source}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  >
                    <option>Website</option>
                    <option>WhatsApp</option>
                    <option>Walk-in</option>
                    <option>Referral</option>
                    <option>Call</option>
                    <option>Others</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Status</label>
                  <select
                    value={newLeadForm.status}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, status: e.target.value as Lead["status"] })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  >
                    <option>New</option>
                    <option>In Progress</option>
                    <option>Interested</option>
                    <option>Contacted</option>
                    <option>Follow Up</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Course Interested</label>
                <select
                  value={newLeadForm.course}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, course: e.target.value })}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                >
                  <option>Full Stack Development</option>
                  <option>Digital Marketing</option>
                  <option>Data Science</option>
                  <option>UI/UX Design</option>
                  <option>Python Programming</option>
                  <option>Others</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Assigned Counsellor</label>
                <select
                  value={newLeadForm.counsellor}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, counsellor: e.target.value })}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                >
                  {counsellors.map((c) => (
                    <option key={c.id || c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddLeadOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[13px] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[13px] rounded-lg shadow-sm"
                >
                  Add Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD ENQUIRY FORM MODAL */}
      {isAddEnquiryOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Add Enquiry</h4>
              <button onClick={() => setIsAddEnquiryOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEnquirySubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Enquirer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  value={newEnquiryForm.name}
                  onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Source</label>
                  <select
                    value={newEnquiryForm.source}
                    onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, source: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  >
                    <option>Website</option>
                    <option>WhatsApp</option>
                    <option>Walk-in</option>
                    <option>Call</option>
                    <option>Others</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Course interested</label>
                  <select
                    value={newEnquiryForm.course}
                    onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, course: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  >
                    <option>Full Stack Development</option>
                    <option>Digital Marketing</option>
                    <option>Data Science</option>
                    <option>UI/UX Design</option>
                    <option>Python Programming</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Notes / Query Details</label>
                <textarea
                  rows={2}
                  placeholder="Query notes..."
                  value={newEnquiryForm.notes}
                  onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddEnquiryOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[13px] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[13px] rounded-lg"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ADD NEW COUNSELLOR FORM MODAL */}
      {isAddCounsellorOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Add New Counsellor</h4>
              <button onClick={() => setIsAddCounsellorOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCounsellorSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Counsellor Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name"
                  value={newCounsellorForm.name}
                  onChange={(e) => setNewCounsellorForm({ ...newCounsellorForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Leads</label>
                  <input
                    type="number"
                    value={newCounsellorForm.leads}
                    onChange={(e) => setNewCounsellorForm({ ...newCounsellorForm, leads: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Confirmed Adm</label>
                  <input
                    type="number"
                    value={newCounsellorForm.admissions}
                    onChange={(e) => setNewCounsellorForm({ ...newCounsellorForm, admissions: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Conversion Rate</label>
                <input
                  type="text"
                  placeholder="e.g. 7.50%"
                  value={newCounsellorForm.rate}
                  onChange={(e) => setNewCounsellorForm({ ...newCounsellorForm, rate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCounsellorOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[13px] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[13px] rounded-lg"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. ADVANCED FILTERS MODAL */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Advanced Filters</h4>
              <button onClick={() => setIsFilterModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Source Filter</label>
                <select
                  value={filterSource}
                  onChange={(e) => setFilterSource(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                >
                  <option>All</option>
                  <option>Website</option>
                  <option>WhatsApp</option>
                  <option>Walk-in</option>
                  <option>Referral</option>
                  <option>Call</option>
                  <option>Others</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Status Filter</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[13px]"
                >
                  <option>All</option>
                  <option>New</option>
                  <option>In Progress</option>
                  <option>Interested</option>
                  <option>Contacted</option>
                  <option>Follow Up</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  onClick={() => {
                    setFilterSource("All");
                    setFilterStatus("All");
                    addToast("Filters reset", "info");
                  }}
                  className="text-[12px] font-bold text-rose-600 hover:underline"
                >
                  Reset All
                </button>
                <button
                  onClick={() => {
                    setIsFilterModalOpen(false);
                    addToast("Filters applied", "success");
                  }}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[13px] rounded-lg"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. NOTIFICATIONS MODAL */}
      {isNotificationOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Notifications</h4>
              <button onClick={() => setIsNotificationOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
              {activities.length === 0 ? (
                <div className="p-4 text-center text-slate-400 font-semibold text-[12px]">No notifications available.</div>
              ) : activities.slice(0, 5).map((act) => {
                const formatTime = (t: string) => {
                  if (!t) return "Just now";
                  try {
                    const d = new Date(t);
                    if (isNaN(d.getTime())) return t;
                    const diff = (Date.now() - d.getTime()) / 1000;
                    if (diff < 60) return "Just now";
                    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
                    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
                    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
                  } catch { return t; }
                };
                return (
                  <div key={act.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[12px]">
                    <span className="font-bold text-slate-800 block">{act.type || "Activity"}</span>
                    <p className="text-slate-600 mt-0.5">{act.text}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{formatTime(act.time)}</span>
                  </div>
                );
              })}
            </div>
            <div className="p-3 border-t bg-slate-50 text-center">
              <button
                onClick={() => {
                  setIsNotificationOpen(false);
                  addToast("All marked read", "success");
                }}
                className="text-[12px] font-bold text-violet-600"
              >
                Mark all read
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. CHATS MODAL */}
      {isChatOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[15px] font-bold text-slate-800">Inbox</h4>
              <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
              {whatsappChats.length === 0 ? (
                <div className="p-4 text-center text-slate-400 font-semibold text-[12px]">No messages available.</div>
              ) : whatsappChats.slice(0, 5).map((chat) => (
                <div key={chat.id} className="flex gap-2.5 p-2.5 bg-slate-50 rounded-lg text-[12px]">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-[10px] flex-shrink-0">
                    {chat.avatar || chat.name?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">{chat.name}</span>
                    <p className="text-slate-600 truncate">{chat.lastMsg || "No messages yet"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* 7. ADD COURSE MODAL */}
      {isAddCourseModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[14px] font-extrabold text-slate-800">Add New Course</h4>
              <button type="button" onClick={() => setIsAddCourseModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Course Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Python Full Stack Developer"
                  value={courseFormName}
                  onChange={(e) => setCourseFormName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Course Code *</label>
                <input
                  type="text"
                  placeholder="e.g. PYFS"
                  value={courseFormCode}
                  onChange={(e) => setCourseFormCode(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Duration *</label>
                <select
                  value={courseFormDuration}
                  onChange={(e) => setCourseFormDuration(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="1 Year">1 Year</option>
                  <option value="2 Years">2 Years</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Status</label>
                <select
                  value={courseFormStatus}
                  onChange={(e) => setCourseFormStatus(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCourseModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11.5px] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!courseFormName.trim() || !courseFormCode.trim()) {
                      addToast("Please fill in all required fields", "warning");
                      return;
                    }
                    if (admissionSettings.courses.some((c) => c.name.toLowerCase() === courseFormName.trim().toLowerCase())) {
                      addToast("A course with this name already exists", "warning");
                      return;
                    }
                    const newCourse = {
                      id: `c-${Date.now()}`,
                      name: courseFormName.trim(),
                      code: courseFormCode.trim().toUpperCase(),
                      duration: courseFormDuration,
                      status: courseFormStatus,
                    };
                    setAdmissionSettings({
                      ...admissionSettings,
                      courses: [...admissionSettings.courses, newCourse],
                    });
                    setIsAddCourseModalOpen(false);
                    addToast(`Added ${courseFormName.trim()} to list (unsaved)`, "info");
                  }}
                  className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[11.5px] rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. ADD BATCH MODAL */}
      {isAddBatchModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h4 className="text-[14px] font-extrabold text-slate-800">Add New Batch</h4>
              <button type="button" onClick={() => setIsAddBatchModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Batch Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Morning A1"
                  value={batchFormName}
                  onChange={(e) => setBatchFormName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Course *</label>
                <select
                  value={batchFormCourse}
                  onChange={(e) => setBatchFormCourse(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  {admissionSettings.courses.map((course) => (
                    <option key={course.id} value={course.name}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Time *</label>
                <input
                  type="text"
                  placeholder="e.g. 9:00 AM - 12:00 PM"
                  value={batchFormTime}
                  onChange={(e) => setBatchFormTime(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Capacity *</label>
                <input
                  type="number"
                  placeholder="e.g. 30"
                  value={batchFormCapacity}
                  onChange={(e) => setBatchFormCapacity(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1 uppercase tracking-wider">Status</label>
                <select
                  value={batchFormStatus}
                  onChange={(e) => setBatchFormStatus(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-slate-700 focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBatchModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11.5px] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!batchFormName.trim() || !batchFormTime.trim() || !batchFormCourse) {
                      addToast("Please fill in all required fields", "warning");
                      return;
                    }
                    if (admissionSettings.batches.some((b) => b.name.toLowerCase() === batchFormName.trim().toLowerCase())) {
                      addToast("A batch with this name already exists", "warning");
                      return;
                    }
                    const newBatch = {
                      id: `b-${Date.now()}`,
                      name: batchFormName.trim(),
                      course: batchFormCourse,
                      time: batchFormTime.trim(),
                      capacity: batchFormCapacity,
                      status: batchFormStatus,
                    };
                    setAdmissionSettings({
                      ...admissionSettings,
                      batches: [...admissionSettings.batches, newBatch],
                    });
                    setIsAddBatchModalOpen(false);
                    addToast(`Added batch ${batchFormName.trim()} to list (unsaved)`, "info");
                  }}
                  className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[11.5px] rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEAD DETAILS DIALOG MODAL */}
      {showLeadDetailsCard && selectedLeadDetails && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          {/* Background overlay */}
          <div 
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setShowLeadDetailsCard(false)}
          />
          
          {/* Modal Container */}
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex-shrink-0">
              <span className="font-extrabold text-[13px] text-slate-800">Lead Details</span>
              <button 
                type="button"
                onClick={() => setShowLeadDetailsCard(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-5 overflow-y-auto flex-grow no-scrollbar text-left text-[12px] font-bold text-slate-600">
              {/* Profile summary */}
              <div className="flex items-center gap-3.5 pb-3.5 border-b border-slate-100">
                <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-[13px] font-black shadow-xs bg-indigo-50 text-indigo-600">
                  {selectedLeadDetails.name ? selectedLeadDetails.name.split(" ").map((n: string) => n[0]).join("") : "L"}
                </div>
                <div>
                  <h3 className="text-[14px] font-extrabold text-slate-800 leading-tight">{selectedLeadDetails.name}</h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-1">{selectedLeadDetails.email || "No email provided"}</p>
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">{selectedLeadDetails.phone || "No phone provided"}</p>
                </div>
              </div>

              {/* Grid values */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50/50 border border-slate-100 rounded-xl p-4">
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Lead Name</span>
                  <span className="text-slate-800">{selectedLeadDetails.name || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Email Address</span>
                  <span className="text-slate-800">{selectedLeadDetails.email || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Phone Number</span>
                  <span className="text-slate-800">{selectedLeadDetails.phone || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Alternate Phone</span>
                  <span className="text-slate-800">{selectedLeadDetails.altPhone || selectedLeadDetails.alt_phone || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Date of Birth</span>
                  <span className="text-slate-800">
                    {selectedLeadDetails.dob ? new Date(selectedLeadDetails.dob).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Gender</span>
                  <span className="text-slate-800">{selectedLeadDetails.gender || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Lead Source</span>
                  <span className="text-slate-800">{selectedLeadDetails.source || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Course Interested In</span>
                  <span className="text-slate-800">{selectedLeadDetails.course || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Counsellor</span>
                  <span className="text-slate-800">{selectedLeadDetails.counsellor || selectedLeadDetails.assigned || "N/A"}</span>
                </div>
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Status</span>
                  <span className="text-slate-800">{selectedLeadDetails.status || "N/A"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Address</span>
                  <span className="text-slate-800">
                    {[
                      selectedLeadDetails.address,
                      selectedLeadDetails.city,
                      selectedLeadDetails.state,
                      selectedLeadDetails.pincode ? `PIN: ${selectedLeadDetails.pincode}` : null,
                      selectedLeadDetails.country
                    ].filter(Boolean).join(", ") || "N/A"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wide block">Notes / Remarks</span>
                  <p className="text-slate-800 font-medium whitespace-pre-wrap">{selectedLeadDetails.notes || "No notes available."}</p>
                </div>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
              <button
                type="button"
                onClick={() => handleCallLead(selectedLeadDetails)}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" /> Call Lead
              </button>
              <button
                type="button"
                onClick={() => setShowLeadDetailsCard(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW ALL COUNSELLORS MODAL */}
      {isCounsellorsModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setIsCounsellorsModalOpen(false)}
          />
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh]">
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex-shrink-0">
              <span className="font-extrabold text-[13.5px] text-slate-800">Counsellors Ranking Performance</span>
              <button 
                type="button"
                onClick={() => setIsCounsellorsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-grow no-scrollbar">
              <table className="w-full text-left text-[12.5px] border-collapse font-bold text-slate-550">
                <thead>
                  <tr className="text-slate-400 font-extrabold border-b border-slate-100 pb-2.5 uppercase tracking-wider text-[9px] bg-slate-50/30">
                    <th className="py-2.5 px-3">Counsellor Name</th>
                    <th className="py-2.5 px-3 text-right">Leads Assigned</th>
                    <th className="py-2.5 px-3 text-right">Enquiries</th>
                    <th className="py-2.5 px-3 text-right">Applications</th>
                    <th className="py-2.5 px-3 text-right">Admissions</th>
                    <th className="py-2.5 px-3 text-right">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {dynamicCounsellors.map((c) => (
                    <tr key={c.id || c.name} className="hover:bg-slate-50/30 transition-colors">
                      <td className="py-3 px-3 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-650 font-black flex items-center justify-center text-[10.5px] flex-shrink-0 border border-violet-200/40">
                          {c.name.split(" ").map((n: string) => n[0]).join("")}
                        </div>
                        <span className="font-extrabold text-slate-705 truncate max-w-[150px]">{c.name}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-500">{c.leads.toLocaleString()}</td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-500">{c.enquiries}</td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-500">{c.applications}</td>
                      <td className="py-3 px-3 text-right font-bold text-slate-700">{c.admissions}</td>
                      <td className="py-3 px-3 text-right font-extrabold text-emerald-600 bg-emerald-50/15">{c.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsCounsellorsModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW ALL TASKS MODAL */}
      {isTasksModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setIsTasksModalOpen(false)}
          />
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh]">
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex-shrink-0">
              <span className="font-extrabold text-[13.5px] text-slate-800">Follow Ups &amp; Tasks</span>
              <button 
                type="button"
                onClick={() => setIsTasksModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-grow no-scrollbar space-y-2.5 text-left">
              {tasks.length === 0 ? (
                <div className="py-8 text-center text-slate-400 font-semibold text-[12px]">No tasks found.</div>
              ) : (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => toggleTaskCompletion(t.id)}
                    className="flex items-start gap-3.5 p-3 bg-slate-50 border border-slate-250 rounded-xl hover:border-violet-200 hover:bg-violet-50/10 transition-all cursor-pointer"
                  >
                    <div className="text-slate-400 hover:text-violet-600 flex-shrink-0 mt-0.5">
                      {t.completed ? <CheckSquare className="w-4.5 h-4.5 text-violet-600" /> : <Square className="w-4.5 h-4.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-semibold text-slate-700 leading-tight text-[12.5px] ${t.completed ? "line-through text-slate-400" : ""}`}>{t.text}</p>
                      <div className="flex gap-2 items-center mt-1">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{t.type}</span>
                        <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600">{t.dueDate}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsTasksModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED TRAFFIC SOURCE REPORT MODAL */}
      {isTrafficReportModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          {/* Background overlay */}
          <div 
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setIsTrafficReportModalOpen(false)}
          />
          
          {/* Modal Container */}
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-slate-100 flex-shrink-0">
              <span className="font-extrabold text-[13.5px] text-slate-800">Detailed Traffic Source Report</span>
              <button 
                type="button"
                onClick={() => setIsTrafficReportModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto flex-grow no-scrollbar">
              <table className="w-full text-left text-[12px] border-collapse font-bold text-slate-550">
                <thead>
                  <tr className="text-slate-400 font-extrabold border-b border-slate-100 pb-2 bg-slate-50/20 text-[9px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Traffic Source</th>
                    <th className="py-2.5 px-3 text-right">Admissions</th>
                    <th className="py-2.5 px-3 text-right">Pct Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sourceAdmissions.map((s) => (
                    <tr key={s.name} className="hover:bg-slate-50/30 transition-colors">
                      <td className="py-3.5 px-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }}></span>
                        <span className="font-extrabold text-slate-700">{s.name}</span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold text-slate-500">{s.admissions.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-right font-extrabold text-violet-650 bg-violet-50/15">{s.percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsTrafficReportModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const csvHeaders = [
                    { key: "name", label: "Traffic Source" },
                    { key: "admissions", label: "Admissions" },
                    { key: "percent", label: "Pct Contribution" }
                  ];
                  const exportData = sourceAdmissions.map((s) => ({
                    name: s.name,
                    admissions: s.admissions,
                    percent: `${s.percent}%`
                  }));
                  exportToCSV(exportData, csvHeaders, "Traffic_Source_Report.csv");
                  addToast("Exporting Traffic Source Report...", "success");
                }}
                className="px-4 py-1.5 bg-violet-600 hover:bg-violet-750 text-white font-extrabold text-[11px] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. RECENT LEADS ACTION MENU PORTAL */}
      {leadMenuOpenId !== null && mounted && (
        ReactDOM.createPortal(
          <div 
            ref={leadMenuRef}
            style={{
              position: "fixed",
              top: `${leadMenuPosition.top}px`,
              left: `${leadMenuPosition.left}px`,
            }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1 z-[9999] w-32 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
          >
            {(() => {
              const activeLead = kpiTotals.leadsFiltered.find(l => l.id === leadMenuOpenId);
              if (!activeLead) return null;
              return (
                <>
                  <button 
                    onClick={() => {
                      setLeadMenuOpenId(null);
                      setSelectedLeadDetails(activeLead);
                      setShowLeadDetailsCard(true);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[11px] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-450" /> View
                  </button>
                  <button 
                    onClick={() => {
                      handleCallLead(activeLead);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[11px] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-455" /> Call
                  </button>
                </>
              );
            })()}
          </div>,
          document.body
        )
      )}
    </div>
  );
}
