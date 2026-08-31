"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";
import { Download, Upload } from "lucide-react";
import { jsPDF } from "jspdf";
import EduSelect from "@/components/ui/EduSelect";
import TelecallerMonitoringDrawer from "@/components/admission-manager/TelecallerMonitoringDrawer";
import { getAdmissionManagerTelecallers } from "@/app/admission-manager/actions";
import {
  Search,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  FileText,
  Phone,
  MoreHorizontal,
  MoreVertical,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  ChevronDown,
  Info,
  Users,
  Clock,
  TrendingUp,
  Percent,
  AlertCircle,
  Briefcase,
  Settings,
  HelpCircle,
  PhoneCall,
  UserCheck,
  Award,
  Grid,
  FileSpreadsheet,
  BarChart2,
  ShieldCheck,
  CheckCircle,
  Copy
} from "lucide-react";

// Interfaces
interface Telecaller {
  id: number;
  name: string;
  phone: string;
  email: string;
  avatar?: string;
  team: string;
  zone: string;
  callsThisWeek: number;
  callsTrend: { value: number; type: "up" | "down" };
  connectedCalls: number;
  connectedRate: number;
  leads: number;
  leadsTrend: { value: number; type: "up" | "down" };
  conversionRate: number;
  conversionTrend: { value: number; type: "up" | "down" };
  status: "Active" | "On Leave" | "Inactive";
  dob?: string;
  gender?: string;
  address?: string;
  doj?: string;
  employee_id?: string;
  work_location?: string;
  reporting_manager?: string;
  notes?: string;
  designation?: string;
}

const getAvatarStyle = (name: string) => {
  const char = name ? name[0].toUpperCase() : "A";
  const colors: Record<string, string> = {
    A: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    B: "bg-blue-50 text-blue-600 border-blue-100/80",
    C: "bg-cyan-50 text-cyan-600 border-cyan-100/80",
    D: "bg-teal-50 text-teal-600 border-teal-100/80",
    E: "bg-emerald-50 text-emerald-600 border-emerald-100/80",
    F: "bg-green-50 text-green-600 border-green-100/80",
    H: "bg-yellow-50 text-yellow-600 border-yellow-100/80",
    I: "bg-amber-50 text-amber-600 border-amber-100/80",
    K: "bg-orange-50 text-orange-600 border-orange-100/80",
    M: "bg-rose-50 text-rose-600 border-rose-100/80",
    P: "bg-purple-50 text-purple-600 border-purple-100/80",
    R: "bg-violet-50 text-violet-600 border-violet-100/80",
    S: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    V: "bg-pink-50 text-pink-600 border-pink-100/80",
  };
  return colors[char] || "bg-slate-50 text-slate-600 border-slate-100/80";
};

function TelecallersContent() {
  const router = useRouter();
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get("search") || "";

  // View mode state: "list" or "add"
  const [viewMode, setViewMode] = useState<"list" | "add">("list");

  // Telecallers list state
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [loading, setLoading] = useState(true);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Database-derived metrics
  const [kpiTotalCalls, setKpiTotalCalls] = useState(0);
  const [kpiConnectedCalls, setKpiConnectedCalls] = useState(0);
  const [kpiLeads, setKpiLeads] = useState(0);

  // Live data from server actions (real, scoped by date range)
  const [liveData, setLiveData] = useState<{
    telecallers: any[];
    kpis: {
      totalTelecallers: number;
      activeTelecallers: number;
      totalAssignedLeads: number;
      callsToday: number;
      pendingFollowUps: number;
      totalConversions: number;
    };
  } | null>(null);
  const [liveDataLoading, setLiveDataLoading] = useState(true);
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | undefined>(undefined);
  // Separate state for the live drawer (replaces old viewDetails modal for monitoring)
  const [monitoringTarget, setMonitoringTarget] = useState<any>(null);

  const telecallerFields: FieldDefinition[] = [
    { key: "name", label: "Telecaller Name", required: true },
    { key: "phone", label: "Phone Number", required: true },
    { key: "email", label: "Email Address", required: true },
    { key: "zone", label: "Zone", defaultValue: "North Zone" },
    { key: "team", label: "Team", defaultValue: "Team A" },
    { key: "callsThisWeek", label: "Calls this Week", defaultValue: "0" },
    { key: "connectedCalls", label: "Connected Calls", defaultValue: "0" },
    { key: "connectedRate", label: "Connected Rate (%)", defaultValue: "0" },
    { key: "leads", label: "Leads", defaultValue: "0" },
    { key: "conversionRate", label: "Conversion Rate (%)", defaultValue: "0" },
    { key: "status", label: "Status (Active/On Leave/Inactive)", defaultValue: "Active" }
  ];

  const fetchTelecallers = async () => {
    try {
      setLoading(true);
      const { data: tcData, error: tcError } = await supabase
        .from("telecallers")
        .select("*")
        .order("created_at", { ascending: false });

      if (tcError) throw tcError;

      // Fetch all leads to associate counsellors
      const { data: leadsData, error: leadsError } = await supabase
        .from("leads")
        .select("id, counsellor");

      if (leadsError) throw leadsError;

      // Fetch all calls
      const { data: callsData, error: callsError } = await supabase
        .from("calls")
        .select("id, lead_id, outcome");

      if (callsError) throw callsError;

      // Group leads by counsellor
      const leadsByCounsellor = new Map<string, number[]>();
      (leadsData || []).forEach(lead => {
        const counsellor = lead.counsellor || "";
        if (counsellor) {
          if (!leadsByCounsellor.has(counsellor)) {
            leadsByCounsellor.set(counsellor, []);
          }
          leadsByCounsellor.get(counsellor)!.push(lead.id);
        }
      });

      // Group calls by lead_id
      const callsByLead = new Map<number, { total: number; connected: number }>();
      (callsData || []).forEach(call => {
        const leadId = call.lead_id;
        if (leadId !== null && leadId !== undefined) {
          if (!callsByLead.has(leadId)) {
            callsByLead.set(leadId, { total: 0, connected: 0 });
          }
          const stats = callsByLead.get(leadId)!;
          stats.total++;
          if (call.outcome === "Answered") {
            stats.connected++;
          }
        }
      });

      if (tcData) {
        const mapped: Telecaller[] = tcData.map((row: any) => {
          // Find leads assigned to this telecaller (by matching name or email)
          const nameLeads = leadsByCounsellor.get(row.name) || [];
          const emailLeads = row.email ? (leadsByCounsellor.get(row.email) || []) : [];
          const allLeadIds = Array.from(new Set([...nameLeads, ...emailLeads]));

          // Aggregate calls
          let totalCalls = 0;
          let connectedCalls = 0;
          allLeadIds.forEach(leadId => {
            const callStats = callsByLead.get(leadId);
            if (callStats) {
              totalCalls += callStats.total;
              connectedCalls += callStats.connected;
            }
          });

          const totalLeads = allLeadIds.length;
          const conversionRate = connectedCalls > 0 
            ? Number(((totalLeads / connectedCalls) * 100).toFixed(2))
            : 0;

          const connectedRate = totalCalls > 0
            ? Number(((connectedCalls / totalCalls) * 100).toFixed(2))
            : 0;

          return {
            id: row.id,
            name: row.name,
            phone: row.phone,
            email: row.email,
            avatar: row.avatar || undefined,
            zone: row.zone,
            team: row.team,
            callsThisWeek: totalCalls,
            callsTrend: { value: 0, type: "up" as const },
            connectedCalls: connectedCalls,
            connectedRate: connectedRate,
            leads: totalLeads,
            leadsTrend: { value: 0, type: "up" as const },
            conversionRate: conversionRate,
            conversionTrend: { value: 0, type: "up" as const },
            status: row.status as any,
            dob: row.dob || "",
            gender: row.gender || "",
            address: row.address || "",
            doj: row.doj || "",
            employee_id: row.employee_id || "",
            work_location: row.work_location || "",
            reporting_manager: row.reporting_manager || "",
            notes: row.notes || "",
            designation: row.designation || ""
          };
        });
        setTelecallers(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching telecallers:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchKPIMetrics = async () => {
    try {
      // 1. Total Calls
      const { count: callsCount, error: callsErr } = await supabase
        .from("calls")
        .select("*", { count: "exact", head: true });
      if (!callsErr && callsCount !== null) {
        setKpiTotalCalls(callsCount);
      }

      // 2. Connected Calls
      const { count: connectedCount, error: connectedErr } = await supabase
        .from("calls")
        .select("*", { count: "exact", head: true })
        .eq("outcome", "Answered");
      if (!connectedErr && connectedCount !== null) {
        setKpiConnectedCalls(connectedCount);
      }

      // 3. Leads Generated
      const { count: leadsCount, error: leadsErr } = await supabase
        .from("leads")
        .select("*", { count: "exact", head: true });
      if (!leadsErr && leadsCount !== null) {
        setKpiLeads(leadsCount);
      }
    } catch (err) {
      console.warn("Error fetching KPI metrics:", err);
    }
  };

  // Live data loader from server actions
  const loadLiveData = useCallback(async (dr?: { from: string; to: string }) => {
    setLiveDataLoading(true);
    try {
      const result = await getAdmissionManagerTelecallers(dr);
      if (result.success && result.telecallers && result.kpis) {
        setLiveData({ telecallers: result.telecallers, kpis: result.kpis });
        // Also sync legacy KPI states
        setKpiTotalCalls(result.kpis.callsToday ?? 0);
        setKpiConnectedCalls(result.telecallers.reduce((s: number, t: any) => s + (t.connectedCalls || 0), 0));
        setKpiLeads(result.kpis.totalAssignedLeads ?? 0);
      }
    } catch (err: any) {
      console.warn("[TelecallersPage] Failed to load live data:", err.message);
    } finally {
      setLiveDataLoading(false);
    }
  }, []);

  // Poll sessionStorage for date range (matches dashboard pattern)
  useEffect(() => {
    const readDateRange = () => {
      try {
        const fromVal = sessionStorage.getItem("role_layout_start_date");
        const toVal = sessionStorage.getItem("role_layout_end_date");
        if (fromVal && toVal && fromVal !== "" && toVal !== "") {
          const newRange = { from: fromVal, to: toVal };
          setDateRange(newRange);
          return newRange;
        }
      } catch {}
      return undefined;
    };

    const initialRange = readDateRange();
    loadLiveData(initialRange);

    const interval = setInterval(() => {
      const newRange = readDateRange();
      setDateRange(prev => {
        const prevStr = JSON.stringify(prev);
        const newStr = JSON.stringify(newRange);
        if (prevStr !== newStr) {
          loadLiveData(newRange);
          return newRange;
        }
        return prev;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [loadLiveData]);

  useEffect(() => {
    fetchTelecallers();
    fetchKPIMetrics();

    const readDateRange = () => {
      try {
        const fromVal = sessionStorage.getItem("role_layout_start_date");
        const toVal = sessionStorage.getItem("role_layout_end_date");
        if (fromVal && toVal && fromVal !== "") {
          return { from: fromVal, to: toVal };
        }
      } catch {}
      return undefined;
    };

    const telecallersCh = supabase
      .channel("telecallers-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "telecallers" },
        () => { fetchTelecallers(); loadLiveData(readDateRange()); }
      )
      .subscribe();

    const callsCh = supabase
      .channel("calls-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "calls" },
        () => { fetchKPIMetrics(); loadLiveData(readDateRange()); }
      )
      .subscribe();

    const leadsCh = supabase
      .channel("leads-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        () => { fetchKPIMetrics(); loadLiveData(readDateRange()); }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(telecallersCh);
      supabase.removeChannel(callsCh);
      supabase.removeChannel(leadsCh);
    };
  }, []);

  const handleImportTelecallers = async (data: any[]) => {
    const newTelecallers = data.map((item, idx) => ({
      name: item.name,
      phone: item.phone,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@educrm.ai`,
      avatar: `https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
      zone: item.zone || "North Zone",
      team: item.team || "Team A",
      calls_this_week: Number(item.callsThisWeek) || 0,
      connected_calls: Number(item.connectedCalls) || 0,
      connected_rate: Number(item.connectedRate) || 0,
      leads: Number(item.leads) || 0,
      conversion_rate: Number(item.conversionRate) || 0,
      status: item.status || "Active"
    }));

    try {
      const { error } = await supabase.from("telecallers").insert(newTelecallers);
      if (error) throw error;
      addToast(`${newTelecallers.length} telecallers imported successfully!`);
    } catch (err: any) {
      addToast(`Import error: ${err.message}`, "error");
    }
  };

  const handleExportTelecallers = () => {
    if (!telecallers || telecallers.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
    const exportHeaders = [
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email" },
      { key: "zone", label: "Zone" },
      { key: "team", label: "Team" },
      { key: "callsThisWeek", label: "Calls this Week" },
      { key: "connectedCalls", label: "Connected Calls" },
      { key: "connectedRate", label: "Connected Rate (%)" },
      { key: "leads", label: "Leads" },
      { key: "conversionRate", label: "Conversion Rate (%)" },
      { key: "status", label: "Status" }
    ];
    exportToCSV(telecallers, exportHeaders, "Telecallers_export.csv");
    addToast("Telecallers exported successfully!", "success");
  };

  // Dropdown states
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [downloadingReportId, setDownloadingReportId] = useState<number | null>(null);

  // Table filters & pagination
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [teamFilter, setTeamFilter] = useState<string>("All Teams");
  const [designationFilter, setDesignationFilter] = useState<string>("All Designations");
  const [kpiFilter, setKpiFilter] = useState<string>("Total Telecallers");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(8); // Match showing 1 to 8 default

  // Form Wizard states
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formDOB, setFormDOB] = useState("");
  const [formGender, setFormGender] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formTeam, setFormTeam] = useState("");
  const [formDesignation, setFormDesignation] = useState("");
  const [formEmployeeId, setFormEmployeeId] = useState("");
  const [formDOJ, setFormDOJ] = useState("");
  const [formManager, setFormManager] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formMonthlyCallTarget, setFormMonthlyCallTarget] = useState("");
  const [formMonthlyConnectTarget, setFormMonthlyConnectTarget] = useState("");
  const [formMonthlyLeadTarget, setFormMonthlyLeadTarget] = useState("");
  const [formConversionTarget, setFormConversionTarget] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formLoginEmail, setFormLoginEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formConfirmPassword, setFormConfirmPassword] = useState("");
  const [formSendCredentials, setFormSendCredentials] = useState(true);
  const [formStatus, setFormStatus] = useState<"Active" | "Inactive">("Active");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Multi-step form states
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [phoneCode, setPhoneCode] = useState("+91");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form input refs for focus/scroll on error
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dobRef = useRef<HTMLInputElement>(null);
  const genderRef = useRef<HTMLSelectElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);

  const teamRef = useRef<HTMLSelectElement>(null);
  const designationRef = useRef<HTMLSelectElement>(null);
  const dojRef = useRef<HTMLInputElement>(null);

  const callTargetRef = useRef<HTMLInputElement>(null);
  const connectTargetRef = useRef<HTMLInputElement>(null);
  const loginEmailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  // Popup & Toast states
  const [viewDetails, setViewDetails] = useState<Telecaller | null>(null);
  const [editDetails, setEditDetails] = useState<Telecaller | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);

  // Local search bar
  const [tableSearch, setTableSearch] = useState("");

  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync search query parameter
  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, teamFilter, designationFilter, kpiFilter]);

  const handleTableSearchChange = (val: string) => {
    setTableSearch(val);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  // KPI Summary stats
  const stats = useMemo(() => {
    const total = telecallers.length;
    const totalCalls = kpiTotalCalls;
    const connectedCalls = kpiConnectedCalls;
    const leads = kpiLeads;
    const avgConversion = connectedCalls > 0 
      ? ((leads / connectedCalls) * 100).toFixed(2) + "%" 
      : "0.00%";
    return { total, totalCalls, connectedCalls, leads, avgConversion };
  }, [telecallers, kpiTotalCalls, kpiConnectedCalls, kpiLeads]);

  // Filter telecallers
  const filteredTelecallers = useMemo(() => {
    return telecallers.filter(t => {
      const search = searchQuery.toLowerCase();
      const matchesSearch = t.name.toLowerCase().includes(search) || t.phone.includes(search) || t.email.toLowerCase().includes(search);
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesTeam = teamFilter === "All Teams" || t.team === teamFilter || t.zone === teamFilter;
      
      let matchesKpi = true;
      if (kpiFilter === "Total Calls") {
        matchesKpi = (t.callsThisWeek || 0) > 0;
      } else if (kpiFilter === "Connected Calls") {
        matchesKpi = (t.connectedCalls || 0) > 0;
      } else if (kpiFilter === "Leads Generated") {
        matchesKpi = (t.leads || 0) > 0;
      } else if (kpiFilter === "Conversion Rate") {
        matchesKpi = (t.conversionRate || 0) > 0;
      }

      return matchesSearch && matchesStatus && matchesTeam && matchesKpi;
    });
  }, [telecallers, searchQuery, statusFilter, teamFilter, kpiFilter]);

  // Paginated list
  const paginatedTelecallers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTelecallers.slice(start, start + pageSize);
  }, [filteredTelecallers, currentPage, pageSize]);

  // Step 1 Validation
  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!formName.trim()) {
      errors.fullName = "Full name is required.";
    } else if (!/^[A-Za-z\s.]+$/.test(formName.trim())) {
      errors.fullName = "Enter a valid name using letters and spaces only.";
    }

    if (!formPhone.trim()) {
      errors.phone = "Mobile number is required.";
    } else if (phoneCode === "+91" && !/^\d{10}$/.test(formPhone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number.";
    } else if (!/^\d{7,15}$/.test(formPhone.trim())) {
      errors.phone = "Enter a valid mobile number.";
    }

    if (formEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      errors.email = "Enter a valid email address.";
    }

    if (formDOB) {
      const dobDate = new Date(formDOB);
      const today = new Date();
      if (dobDate > today) {
        errors.dob = "Date of birth cannot be in the future.";
      } else if (dobDate.getFullYear() < 1900) {
        errors.dob = "Please enter a valid calendar year.";
      }
    }

    setFormErrors(errors);
    return errors;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    if (!formTeam) {
      errors.team = "Please select a team.";
    }
    if (!formDesignation) {
      errors.designation = "Please select a designation.";
    }
    if (!formDOJ) {
      errors.doj = "Date of joining is required.";
    }
    setFormErrors(errors);
    return errors;
  };

  // Step 3 Validation
  const validateStep3 = () => {
    const errors: Record<string, string> = {};

    if (!formMonthlyCallTarget) {
      errors.callTarget = "Monthly call target is required.";
    } else if (Number(formMonthlyCallTarget) < 0) {
      errors.callTarget = "Target cannot be negative.";
    }

    if (!formMonthlyConnectTarget) {
      errors.connectTarget = "Monthly connect target is required.";
    } else if (Number(formMonthlyConnectTarget) < 0) {
      errors.connectTarget = "Target cannot be negative.";
    }

    if (formMonthlyLeadTarget && Number(formMonthlyLeadTarget) < 0) {
      errors.leadTarget = "Target cannot be negative.";
    }

    if (formConversionTarget && (Number(formConversionTarget) < 0 || Number(formConversionTarget) > 100)) {
      errors.conversionTarget = "Conversion target must be between 0% and 100%.";
    }

    if (!formLoginEmail.trim()) {
      errors.loginEmail = "Login email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formLoginEmail.trim())) {
      errors.loginEmail = "Enter a valid email address.";
    }

    const isPlaceholderPwd = editDetails && formPassword === "••••••••";
    if (!isPlaceholderPwd) {
      if (!formPassword) {
        errors.password = "Password is required.";
      } else if (formPassword.length < 6) {
        errors.password = "Password must be at least 6 characters long.";
      }

      if (!formConfirmPassword) {
        errors.confirmPassword = "Confirm password is required.";
      } else if (formPassword !== formConfirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
      }
    }

    setFormErrors(errors);
    return errors;
  };

  // Focus and scroll helper
  const focusFirstError = (step: number, errors: Record<string, string>) => {
    if (step === 1) {
      if (errors.fullName && nameRef.current) {
        nameRef.current.focus();
        nameRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.phone && phoneRef.current) {
        phoneRef.current.focus();
        phoneRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.email && emailRef.current) {
        emailRef.current.focus();
        emailRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.dob && dobRef.current) {
        dobRef.current.focus();
        dobRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else if (step === 2) {
      if (errors.team && teamRef.current) {
        teamRef.current.focus();
        teamRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.designation && designationRef.current) {
        designationRef.current.focus();
        designationRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.doj && dojRef.current) {
        dojRef.current.focus();
        dojRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else if (step === 3) {
      if (errors.callTarget && callTargetRef.current) {
        callTargetRef.current.focus();
        callTargetRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.connectTarget && connectTargetRef.current) {
        connectTargetRef.current.focus();
        connectTargetRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.loginEmail && loginEmailRef.current) {
        loginEmailRef.current.focus();
        loginEmailRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.password && passwordRef.current) {
        passwordRef.current.focus();
        passwordRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (errors.confirmPassword && confirmPasswordRef.current) {
        confirmPasswordRef.current.focus();
        confirmPasswordRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image size must be less than 5MB", "warning");
        return;
      }
      setProfileImage(file);
      if (profileImagePreview && !profileImagePreview.startsWith("http")) {
        URL.revokeObjectURL(profileImagePreview);
      }
      setProfileImagePreview(URL.createObjectURL(file));
      addToast("Profile picture selected.", "info");
    }
  };

  const handleRemoveImage = () => {
    if (profileImagePreview && !profileImagePreview.startsWith("http")) {
      URL.revokeObjectURL(profileImagePreview);
    }
    setProfileImagePreview(null);
    setProfileImage(null);
    addToast("Profile picture removed.", "info");
  };

  // Save Telecaller
  const handleSaveTelecaller = async () => {
    // Final defensive validation across all steps
    const errors1 = validateStep1();
    if (Object.keys(errors1).length > 0) {
      setFormStep(1);
      setTimeout(() => focusFirstError(1, errors1), 50);
      return;
    }
    const errors2 = validateStep2();
    if (Object.keys(errors2).length > 0) {
      setFormStep(2);
      setTimeout(() => focusFirstError(2, errors2), 50);
      return;
    }
    const errors3 = validateStep3();
    if (Object.keys(errors3).length > 0) {
      setFormStep(3);
      setTimeout(() => focusFirstError(3, errors3), 50);
      return;
    }

    setIsSaving(true);
    try {
      let uploadedAvatarUrl = null;
      if (profileImage) {
        try {
          const fileExt = profileImage.name.split('.').pop() || 'png';
          const filePath = `telecaller-avatars/${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from("trainer-profile-images")
            .upload(filePath, profileImage, { upsert: true });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage
            .from("trainer-profile-images")
            .getPublicUrl(filePath);

          uploadedAvatarUrl = urlData.publicUrl;
        } catch (uploadExc: any) {
          console.error("Error uploading avatar:", uploadExc);
          addToast("Failed to upload profile picture, saving without avatar.", "warning");
        }
      }

      const calculatedConnectRate = Number(formMonthlyCallTarget) > 0 
        ? Math.max(0, Math.min(100, Math.round((Number(formMonthlyConnectTarget) / Number(formMonthlyCallTarget)) * 100))) 
        : 0;
      const calculatedConversionRate = Math.max(0, Math.min(100, Number(formConversionTarget) || 0));

      if (editDetails) {
        // Edit mode
        const updatedFields: any = {
          name: formName,
          phone: `${phoneCode} ${formPhone}`,
          email: formEmail,
          team: formTeam,
          calls_this_week: Math.round(Number(formMonthlyCallTarget) / 4) || 0,
          connected_calls: Math.round(Number(formMonthlyConnectTarget) / 4) || 0,
          connected_rate: calculatedConnectRate,
          leads: Math.round(Number(formMonthlyLeadTarget) / 4) || 0,
          conversion_rate: calculatedConversionRate,
          status: formStatus,
          dob: formDOB || null,
          gender: formGender || null,
          address: formAddress || null,
          doj: formDOJ || null,
          employee_id: formEmployeeId || null,
          work_location: formLocation || null,
          reporting_manager: formManager || null,
          notes: formNotes || null,
          designation: formDesignation || null
        };
        
        if (uploadedAvatarUrl) {
          updatedFields.avatar = uploadedAvatarUrl;
        } else if (!profileImagePreview) {
          // If picture was removed
          updatedFields.avatar = `PWD:${formPassword.trim()}`;
        }

        const { error } = await supabase
          .from("telecallers")
          .update(updatedFields)
          .eq("id", editDetails.id);

        if (error) throw error;
        
        // Re-fetch list dynamically from database to aggregate metrics
        await fetchTelecallers();

        addToast("Telecaller details updated successfully!", "success");
      } else {
        // Add mode - SignUp logic
        try {
          const { error: authError } = await supabase.auth.signUp({
            email: formLoginEmail.trim(),
            password: formPassword.trim(),
            options: { data: { name: formName, role: "telecaller" } }
          });
          if (authError) {
            console.warn("Auth signup warning (falling back to DB auth):", authError.message);
          }
        } catch (authException: any) {
          console.warn("Auth signup exception:", authException.message);
        }

        const avatarValue = uploadedAvatarUrl || `PWD:${formPassword.trim()}`;

        const { data: newRecord, error } = await supabase
          .from("telecallers")
          .insert({
            name: formName,
            phone: `${phoneCode} ${formPhone}`,
            email: formLoginEmail.trim(),
            avatar: avatarValue,
            zone: "North Zone",
            team: formTeam || "Team A",
            calls_this_week: Math.round(Number(formMonthlyCallTarget) / 4) || 0,
            connected_calls: Math.round(Number(formMonthlyConnectTarget) / 4) || 0,
            connected_rate: calculatedConnectRate,
            leads: Math.round(Number(formMonthlyLeadTarget) / 4) || 0,
            conversion_rate: calculatedConversionRate,
            status: "Active",
            dob: formDOB || null,
            gender: formGender || null,
            address: formAddress || null,
            doj: formDOJ || null,
            employee_id: formEmployeeId || null,
            work_location: formLocation || null,
            reporting_manager: formManager || null,
            notes: formNotes || null,
            designation: formDesignation || null
          })
          .select()
          .single();

        if (error) throw error;

        // Re-fetch list dynamically from database to aggregate metrics
        await fetchTelecallers();

        addToast("Telecaller created successfully with account credentials!", "success");
      }

      resetForm();
      setViewMode("list");
    } catch (err: any) {
      addToast(`Error saving telecaller: ${err.message}`, "error");
      console.log("Error details:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditInit = (caller: Telecaller) => {
    setEditDetails(caller);
    setFormStep(1);
    setFormErrors({});

    // Parse country code if present
    if (caller.phone && caller.phone.includes(" ")) {
      const parts = caller.phone.split(" ");
      setPhoneCode(parts[0]);
      setFormPhone(parts.slice(1).join(" "));
    } else {
      setPhoneCode("+91");
      setFormPhone(caller.phone || "");
    }

    if (caller.avatar && !caller.avatar.startsWith("PWD:")) {
      setProfileImagePreview(caller.avatar);
    } else {
      setProfileImagePreview(null);
    }

    setFormName(caller.name);
    setFormEmail(caller.email);
    setFormDOB(caller.dob || "");
    setFormGender(caller.gender || "");
    setFormAddress(caller.address || "");
    setFormTeam(caller.team || "");
    setFormDesignation(caller.designation || "Telecaller");
    setFormEmployeeId(caller.employee_id || "");
    setFormDOJ(caller.doj || "");
    setFormManager(caller.reporting_manager || "");
    setFormLocation(caller.work_location || "");
    setFormMonthlyCallTarget(String((caller.callsThisWeek || 0) * 4));
    setFormMonthlyConnectTarget(String((caller.connectedCalls || 0) * 4));
    setFormMonthlyLeadTarget(String((caller.leads || 0) * 4));
    setFormConversionTarget(String(caller.conversionRate || ""));
    setFormNotes(caller.notes || "");
    setFormLoginEmail(caller.email || "");

    // If avatar stores the fallback password, read it
    const storedPwd = caller.avatar && caller.avatar.startsWith("PWD:")
      ? caller.avatar.substring(4)
      : "••••••••";
    setFormPassword(storedPwd);
    setFormConfirmPassword(storedPwd);
    setFormSendCredentials(true);
    setFormStatus(caller.status === "Inactive" ? "Inactive" : "Active");
    setViewMode("add");
  };

  const resetForm = () => {
    setEditDetails(null);
    setFormStep(1);
    setFormErrors({});
    setPhoneCode("+91");
    setProfileImage(null);
    if (profileImagePreview && !profileImagePreview.startsWith("http")) {
      URL.revokeObjectURL(profileImagePreview);
    }
    setProfileImagePreview(null);

    setFormName("");
    setFormPhone("");
    setFormEmail("");
    setFormDOB("");
    setFormGender("");
    setFormAddress("");
    setFormTeam("");
    setFormDesignation("");
    setFormEmployeeId("");
    setFormDOJ("");
    setFormManager("");
    setFormLocation("");
    setFormMonthlyCallTarget("");
    setFormMonthlyConnectTarget("");
    setFormMonthlyLeadTarget("");
    setFormConversionTarget("");
    setFormNotes("");
    setFormLoginEmail("");
    setFormPassword("");
    setFormConfirmPassword("");
    setFormSendCredentials(true);
    setFormStatus("Active");
  };

  // Helper styles
  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "Active": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "On Leave": return "bg-amber-50 text-amber-600 border-amber-100";
      case "Inactive": return "bg-slate-100 text-slate-500 border-slate-200";
      default: return "bg-slate-55 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans w-full overflow-x-hidden">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-14 right-4 z-[9999] flex items-center gap-2 px-3 py-2 bg-white border border-slate-150 rounded-xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-200">
          <div className={`w-2 h-2 rounded-full ${toast.type === "success" ? "bg-emerald-500" : toast.type === "error" ? "bg-rose-500" : "bg-blue-500"}`} />
          <span className="text-[10px] font-bold text-slate-700">{toast.message}</span>
        </div>
      )}

            {/* LIST VIEW MODE */}
      {viewMode === "list" && (
        <div className="p-4 flex flex-col space-y-4 w-full text-left">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2">
            <div className="flex-1 min-w-0 text-left">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
                <div className="flex items-center text-[10px] font-bold">
                  <Link href="/admission-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
                </div>
                <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
                <span className="text-[10px] font-bold text-[#64748B]">Telecallers</span>
              </nav>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Telecallers
              </h1>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
                Manage your telecalling team and track their performance.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
              <button
                onClick={() => setIsImportOpen(true)}
                className="h-10 px-4 border border-slate-200 rounded-xl text-slate-655 hover:text-slate-800 hover:bg-slate-50 text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm bg-white active:scale-[0.98] transition-all"
              >
                <Download className="w-4 h-4" /> Import CSV
              </button>
              <button
                onClick={handleExportTelecallers}
                className="h-10 px-4 border border-slate-200 rounded-xl text-slate-655 hover:text-slate-800 hover:bg-slate-50 text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm bg-white active:scale-[0.98] transition-all"
              >
                <Upload className="w-4 h-4" /> Export CSV
              </button>
              <button 
                onClick={() => { resetForm(); setViewMode("add"); }}
                className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" /> Add Telecaller
              </button>
            </div>
          </div>

          {/* KPI Summary Row - sourced from server actions (live, scoped by date) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
            {/* Total Telecallers */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
                <Users className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.totalTelecallers ?? stats.total)}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Total Telecallers</span>
              </div>
            </div>

            {/* Active Telecallers */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
                <UserCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.activeTelecallers ?? 0)}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Active</span>
              </div>
            </div>

            {/* Total Assigned Leads */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
                <TrendingUp className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.totalAssignedLeads ?? stats.leads).toLocaleString()}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Assigned Leads</span>
              </div>
            </div>

            {/* Calls Today */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
                <Phone className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.callsToday ?? 0)}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Calls Today</span>
              </div>
            </div>

            {/* Pending Follow-ups */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
                <Clock className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.pendingFollowUps ?? 0)}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Pending Follow-ups</span>
              </div>
            </div>

            {/* Total Conversions */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
                <Award className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">
                  {liveDataLoading ? <span className="block w-8 h-5 bg-slate-100 animate-pulse rounded" /> : (liveData?.kpis.totalConversions ?? 0)}
                </span>
                <span className="text-[12px] font-semibold text-slate-500 block">Conversions</span>
              </div>
            </div>
          </div>

          {/* SEARCH AND FILTERS BAR */}
          <div className="bg-white border border-slate-200/85 rounded-2xl px-4 py-2.5 flex flex-wrap gap-2.5 items-center justify-between shadow-sm flex-shrink-0">
            <div className="flex flex-wrap gap-2.5 items-center flex-grow sm:flex-grow-0">
              <div className="relative w-full sm:w-72 flex-shrink-0">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input 
                  type="text"
                  placeholder="Search telecaller by name, phone or email..."
                  value={tableSearch}
                  onChange={(e) => handleTableSearchChange(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                />
              </div>

              {/* Filters dropdown button */}
              <div className="w-[180px] flex-shrink-0">
                <EduSelect
                  placeholder="Filters"
                  value={kpiFilter}
                  options={[
                    { value: "Total Telecallers", label: "Total Telecallers" },
                    { value: "Total Calls", label: "Total Calls" },
                    { value: "Connected Calls", label: "Connected Calls" },
                    { value: "Leads Generated", label: "Leads Generated" },
                    { value: "Conversion Rate", label: "Conversion Rate" }
                  ]}
                  onChange={(val) => setKpiFilter(val)}
                  icon={<Filter className="w-3.5 h-3.5 text-slate-400" />}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px] flex-shrink-0">
                {filteredTelecallers.length} Telecallers
              </div>
            </div>
          </div>

          {/* TABLE CONTAINER CARD */}
          <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[13px] font-semibold tracking-wider bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 min-w-[220px]">Telecaller</th>
                    <th className="py-2.5 px-4">Team</th>
                    <th className="py-2.5 px-4">Calls (This Week)</th>
                    <th className="py-2.5 px-4">Connected</th>
                    <th className="py-2.5 px-4">Leads</th>
                    <th className="py-2.5 px-4">Conversion Rate</th>
                    <th className="py-2.5 px-4 w-[100px]">Status</th>
                    <th className="py-2.5 px-4 w-[60px] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedTelecallers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                        No telecallers found matching the filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedTelecallers.map((item) => (
                      <tr 
                        key={item.id}
                        onClick={() => {
                          // Resolve live telecaller entry for monitoring drawer
                          const liveEntry = liveData?.telecallers?.find((t: any) => t.email?.toLowerCase() === item.email?.toLowerCase());
                          if (liveEntry) {
                            setMonitoringTarget(liveEntry);
                          } else {
                            // Fallback: convert old telecaller record shape to live shape
                            setMonitoringTarget({
                              id: item.email,
                              name: item.name,
                              email: item.email,
                              avatar: item.avatar,
                              status: item.status,
                              zone: item.zone,
                              team: item.team,
                              designation: item.designation || "Telecaller",
                              employee_id: item.employee_id || "-",
                              reporting_manager: item.reporting_manager || "-",
                              work_location: item.work_location || "-",
                              doj: item.doj || "-",
                              dob: item.dob || "-",
                              gender: item.gender || "-",
                              notes: item.notes || "",
                              assignedLeads: item.leads || 0,
                              calls: item.callsThisWeek || 0,
                              connectedCalls: item.connectedCalls || 0,
                              pendingFollowUps: 0,
                              conversions: 0,
                              conversionRate: item.conversionRate || 0,
                              workload: (item.leads || 0) > 15 ? "High" : (item.leads || 0) > 5 ? "Medium" : "Low",
                            });
                          }
                        }}
                        className="hover:bg-[#F8FAFC] text-slate-655 transition-colors duration-150 text-[12px] cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {item.avatar ? (
                              <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover border border-slate-100 shadow-xs" />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-violet-50 border border-violet-100 text-violet-750 font-bold flex items-center justify-center text-[11px] flex-shrink-0">
                                {item.name.split(" ").map(n => n[0]).join("")}
                              </div>
                            )}
                            <div className="leading-tight min-w-0 text-left">
                              <span className="font-semibold text-slate-800 block text-[13px] truncate">{item.name}</span>
                              <span className="text-slate-450 text-[11px] font-medium block mt-0.5 truncate">{item.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left font-semibold text-slate-700 text-[12px]">
                          <div className="leading-tight">
                            <span className="font-semibold text-slate-700 block">{item.zone}</span>
                            <span className="text-slate-450 text-[11px] font-medium block mt-0.5">{item.team}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left font-semibold text-slate-500 text-[12px]">
                          <div className="leading-tight">
                            <span className="font-semibold text-slate-500 block">{item.callsThisWeek}</span>
                            <span className={`text-[11px] font-semibold block mt-0.5 ${item.callsTrend.type === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                              {item.callsTrend.type === "up" ? "▲" : "▼"} {item.callsTrend.value}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left font-semibold text-slate-500 text-[12px]">
                          <div className="leading-tight">
                            <span className="font-semibold text-slate-500 block">{item.connectedCalls}</span>
                            <span className="text-slate-455 text-[11px] font-medium block mt-0.5">{item.connectedRate}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left font-semibold text-slate-500 text-[12px]">
                          <div className="leading-tight">
                            <span className="font-semibold text-slate-500 block">{item.leads}</span>
                            <span className={`text-[11px] font-semibold block mt-0.5 ${item.leadsTrend.type === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                              {item.leadsTrend.type === "up" ? "▲" : "▼"} {item.leadsTrend.value}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left font-semibold text-slate-500 text-[12px]">
                          <div className="leading-tight">
                            <span className="font-semibold text-slate-500 block">{item.conversionRate}%</span>
                            <span className={`text-[11px] font-semibold block mt-0.5 ${item.conversionTrend.type === "up" ? "text-emerald-600" : "text-rose-600"}`}>
                              {item.conversionTrend.type === "up" ? "▲" : "▼"} {item.conversionTrend.value}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left text-[12px]">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border inline-block ${
                            item.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-250"
                              : item.status === "On Leave"
                              ? "bg-amber-50 text-amber-700 border-amber-250"
                              : "bg-rose-50 text-rose-700 border-rose-250"
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                              className={`p-1.5 border rounded-lg cursor-pointer bg-white transition-all ${activeDropdownId === item.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>

                            {activeDropdownId === item.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                <div className="absolute right-3 top-10 bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-20 w-40 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                  <button 
                                     onClick={() => {
                                       const liveEntry = liveData?.telecallers?.find((t: any) => t.email?.toLowerCase() === item.email?.toLowerCase());
                                       if (liveEntry) {
                                         setMonitoringTarget(liveEntry);
                                       } else {
                                         setMonitoringTarget({
                                           id: item.email,
                                           name: item.name,
                                           email: item.email,
                                           avatar: item.avatar,
                                           status: item.status,
                                           zone: item.zone,
                                           team: item.team,
                                           designation: item.designation || "Telecaller",
                                           employee_id: item.employee_id || "-",
                                           reporting_manager: item.reporting_manager || "-",
                                           work_location: item.work_location || "-",
                                           doj: item.doj || "-",
                                           dob: item.dob || "-",
                                           gender: item.gender || "-",
                                           notes: item.notes || "",
                                           assignedLeads: item.leads || 0,
                                           calls: item.callsThisWeek || 0,
                                           connectedCalls: item.connectedCalls || 0,
                                           pendingFollowUps: 0,
                                           conversions: 0,
                                           conversionRate: item.conversionRate || 0,
                                           workload: (item.leads || 0) > 15 ? "High" : (item.leads || 0) > 5 ? "Medium" : "Low",
                                         });
                                       }
                                       setActiveDropdownId(null);
                                     }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Eye className="w-4 h-4 text-slate-400" /> View Details
                                  </button>
                                  <button 
                                    onClick={() => {
                                      handleEditInit(item);
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Pencil className="w-4 h-4 text-slate-400" /> Edit Info
                                  </button>
                                  <button 
                                    disabled={downloadingReportId !== null}
                                    onClick={async () => {
                                      setDownloadingReportId(item.id);
                                      try {
                                        // 1. Fetch leads assigned to this telecaller
                                        const { data: leadsData, error: leadsErr } = await supabase
                                          .from("leads")
                                          .select("id, name, phone")
                                          .or(`counsellor.eq."${item.name}",counsellor.eq."${item.email}"`);

                                        if (leadsErr) throw leadsErr;

                                        const leadIds = (leadsData || []).map((l: any) => l.id);
                                        const leadMap = new Map((leadsData || []).map((l: any) => [l.id, l]));

                                        let callsData: any[] = [];
                                        if (leadIds.length > 0) {
                                          const { data: cData, error: callsErr } = await supabase
                                            .from("calls")
                                            .select("id, lead_id, type, outcome, duration, notes, created_at")
                                            .in("lead_id", leadIds)
                                            .order("created_at", { ascending: false });

                                          if (callsErr) throw callsErr;
                                          callsData = cData || [];
                                        }

                                        // 2. Generate PDF Report using jsPDF
                                        const doc = new jsPDF();

                                        // Title & Header
                                        doc.setFont("helvetica", "bold");
                                        doc.setFontSize(20);
                                        doc.setTextColor(97, 58, 245);
                                        doc.text("EduCRM AI - TELECALLER CALL REPORT", 105, 20, { align: "center" });

                                        doc.setFontSize(11);
                                        doc.setTextColor(100, 116, 139);
                                        doc.text("Official Performance & Call logs profile", 105, 27, { align: "center" });

                                        // Divider Line
                                        doc.setDrawColor(226, 232, 240);
                                        doc.setLineWidth(0.5);
                                        doc.line(15, 33, 195, 33);

                                        // Telecaller Details
                                        doc.setFont("helvetica", "bold");
                                        doc.setFontSize(10);
                                        doc.setTextColor(30, 41, 59);

                                        doc.text("Telecaller Name:", 15, 45);
                                        doc.text("Phone Number:", 15, 52);
                                        doc.text("Email Address:", 15, 59);
                                        doc.text("Designation:", 15, 66);
                                        doc.text("Team / Zone:", 15, 73);

                                        doc.text("Total Calls Logged:", 115, 45);
                                        doc.text("Connected Calls:", 115, 52);
                                        doc.text("Leads Assigned:", 115, 59);
                                        doc.text("Conversion Rate:", 115, 66);
                                        doc.text("Report Date:", 115, 73);

                                        // Values
                                        doc.setFont("helvetica", "normal");
                                        doc.text(item.name || "N/A", 48, 45);
                                        doc.text(item.phone || "N/A", 48, 52);
                                        doc.text(item.email || "N/A", 48, 59);
                                        doc.text(item.designation || "Telecaller", 48, 66);
                                        doc.text(`${item.team || "N/A"} / ${item.zone || "N/A"}`, 48, 73);

                                        const totalCalls = callsData.length;
                                        const connectedCalls = callsData.filter(c => c.outcome === "Answered").length;
                                        const totalLeads = leadIds.length;
                                        const convRate = connectedCalls > 0 ? ((totalLeads / connectedCalls) * 100).toFixed(2) + "%" : "0.00%";

                                        doc.text(totalCalls.toString(), 155, 45);
                                        doc.text(connectedCalls.toString(), 155, 52);
                                        doc.text(totalLeads.toString(), 155, 59);
                                        doc.text(convRate, 155, 66);
                                        doc.text(new Date().toLocaleDateString("en-GB"), 155, 73);

                                        doc.line(15, 80, 195, 80);

                                        // Table of Call logs
                                        doc.setFont("helvetica", "bold");
                                        doc.text("RECENT CALL LOGS DETAILS", 15, 90);

                                        doc.setFontSize(9);
                                        doc.setTextColor(71, 85, 105);
                                        
                                        let y = 100;
                                        doc.setFont("helvetica", "bold");
                                        doc.text("Lead Name", 15, y);
                                        doc.text("Phone", 60, y);
                                        doc.text("Type", 95, y);
                                        doc.text("Outcome", 120, y);
                                        doc.text("Date & Time", 150, y);
                                        
                                        doc.line(15, y + 2, 195, y + 2);
                                        y += 8;

                                        doc.setFont("helvetica", "normal");
                                        if (callsData.length === 0) {
                                          doc.text("No call logs found for this telecaller.", 105, y, { align: "center" });
                                        } else {
                                          const limitCalls = callsData.slice(0, 18);
                                          limitCalls.forEach(c => {
                                            const lead = leadMap.get(c.lead_id);
                                            const leadName = lead ? lead.name : "Unknown";
                                            const leadPhone = lead ? lead.phone : "—";
                                            doc.text(leadName.substring(0, 22), 15, y);
                                            doc.text(leadPhone, 60, y);
                                            doc.text(c.type || "Outgoing", 95, y);
                                            doc.text(c.outcome || "Ringing", 120, y);
                                            doc.text(c.created_at ? new Date(c.created_at).toLocaleString("en-GB") : "—", 150, y);
                                            y += 7;
                                          });

                                          if (callsData.length > 18) {
                                            doc.setFont("helvetica", "italic");
                                            doc.text(`* Showing first 18 of ${callsData.length} total call logs.`, 15, y + 2);
                                          }
                                        }

                                        // Footer
                                        doc.setDrawColor(226, 232, 240);
                                        doc.line(15, 275, 195, 275);
                                        
                                        doc.setFontSize(8);
                                        doc.setTextColor(148, 163, 184);
                                        doc.text("Generated via EduCRM AI system portal. Confidential report.", 15, 281);
                                        doc.text(`Page 1 of 1`, 195, 281, { align: "right" });

                                        const safeName = item.name.replace(/\s+/g, "_");
                                        doc.save(`telecaller-call-report-${safeName}.pdf`);

                                        addToast(`Call report PDF downloaded successfully for ${item.name}!`, "success");
                                      } catch (err: any) {
                                        console.error("Error generating call report:", err);
                                        addToast(`Failed to generate call report: ${err.message}`, "error");
                                      } finally {
                                        setDownloadingReportId(null);
                                        setActiveDropdownId(null);
                                      }
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                                    {downloadingReportId === item.id ? "Generating..." : "Call Report"}
                                  </button>
                                  <button 
                                    onClick={async () => {
                                      try {
                                        const { error } = await supabase.from("telecallers").delete().eq("id", item.id);
                                        if (error) throw error;
                                        setTelecallers((prev) => prev.filter((t) => t.id !== item.id));
                                        addToast("Telecaller removed!", "success");
                                      } catch (err: any) {
                                        addToast(`Error removing telecaller: ${err.message}`, "error");
                                      }
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-500" /> Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex items-center justify-between p-4 border-t border-slate-150 bg-[#F8FAFC] flex-shrink-0">
              <span className="text-[13px] text-[#64748B] font-semibold">
                Showing {filteredTelecallers.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredTelecallers.length)} of {filteredTelecallers.length} entries
              </span>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#64748B]" />
                  </button>
                  <span className="text-[13px] font-semibold px-3 py-1 text-slate-700 bg-white border border-slate-200 rounded-xl shadow-xs">
                    {currentPage}
                  </span>
                  <button
                    disabled={currentPage * pageSize >= filteredTelecallers.length}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  </button>
                </div>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-10 bg-white border border-slate-200 rounded-xl px-2.5 text-[13px] font-semibold text-slate-600 focus:outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-xs"
                >
                  <option value={5}>5 / page</option>
                  <option value={8}>8 / page</option>
                  <option value={10}>10 / page</option>
                </select>
              </div>
            </div>
          </div>



        </div>
      )}
            {/* NEW TELECALLER WIZARD FORM MODE */}
      {viewMode === "add" && (
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-4 p-4 lg:p-6 text-[13px] text-slate-700 text-left">
          
          {/* HEADER ACTION BAR */}
          <div className="flex justify-between items-center flex-shrink-0 mb-2">
            <div className="text-left">
              <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider">
                <Link
                  href="/admission-manager/dashboard"
                  className="hover:text-[#613AF5] cursor-pointer transition-colors"
                >
                  Dashboard
                </Link>
                <span>&gt;</span>
                <Link
                  href="/admission-manager/telecallers"
                  className="hover:text-[#613AF5] cursor-pointer transition-colors"
                >
                  Telecallers
                </Link>
                <span>&gt;</span>
                <span className="text-slate-500 font-extrabold">{editDetails ? "Edit Telecaller" : "Add Telecaller"}</span>
              </div>
              <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">
                {editDetails ? "Edit Telecaller Profile" : "Add New Telecaller"}
              </h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide">
                {formStep === 4
                  ? "Review the telecaller details before saving."
                  : "Add telecaller details, assign a team, designation and performance targets."}
              </p>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
            {[
              { num: 1, label: "Personal Info" },
              { num: 2, label: "Work Info" },
              { num: 3, label: "Performance" },
              { num: 4, label: "Preview" }
            ].map((s, idx, arr) => (
              <React.Fragment key={s.num}>
                <div 
                  onClick={() => {
                    if (s.num < formStep) {
                      setFormStep(s.num);
                    }
                  }}
                  className={`flex items-center gap-2 text-left ${s.num < formStep ? "cursor-pointer hover:opacity-80" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors ${
                    formStep === s.num
                      ? "bg-[#613AF5] text-white border-[#613AF5]"
                      : formStep > s.num
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-slate-50 text-slate-400 border-slate-200"
                  }`}>
                    {formStep > s.num ? "✓" : s.num}
                  </div>
                  <span className={`text-[13px] font-semibold hidden sm:inline ${
                    formStep === s.num
                      ? "text-slate-800"
                      : formStep > s.num
                      ? "text-emerald-600"
                      : "text-slate-400"
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${
                    formStep > s.num ? "bg-emerald-200" : "bg-slate-100"
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Form Card Body */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm text-[12px] font-bold text-slate-500">
            
            {/* STEP 1: PERSONAL INFORMATION */}
            {formStep === 1 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">1. Personal Information</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide the telecaller&apos;s identity and contact information.</p>
                </div>

                {/* PROFILE IMAGE UPLOAD */}
                <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150 mb-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                    {profileImagePreview ? (
                      <img src={profileImagePreview} alt="Uploaded Avatar" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <Upload className="w-5 h-5 text-slate-400" />
                    )}
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                      Upload
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  <div className="leading-tight">
                    <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                    <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                    {profileImagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                    <input
                      ref={nameRef}
                      type="text"
                      placeholder="Enter full name"
                      value={formName}
                      onChange={(e) => {
                        setFormName(e.target.value);
                        if (formErrors.fullName) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.fullName; return copy; });
                        }
                      }}
                      className={cn(
                        "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                        formErrors.fullName
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    {formErrors.fullName && (
                      <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.fullName}</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Email Address</label>
                    <input
                      ref={emailRef}
                      type="email"
                      placeholder="Enter email address"
                      value={formEmail}
                      onChange={(e) => {
                        setFormEmail(e.target.value);
                        if (formErrors.email) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                        }
                      }}
                      className={cn(
                        "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                        formErrors.email
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    {formErrors.email && (
                      <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.email}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Phone Number <span className="text-rose-500">*</span></label>
                    <div className="flex gap-2 items-start">
                      <div className="w-[100px] flex-shrink-0">
                        <EduSelect
                          placeholder="+91"
                          value={phoneCode}
                          options={[
                            { value: "+91", label: "+91" },
                            { value: "+1", label: "+1" },
                            { value: "+44", label: "+44" },
                            { value: "+971", label: "+971" }
                          ]}
                          onChange={(val) => {
                            setPhoneCode(val);
                            if (formErrors.phone) {
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                            }
                          }}
                          error={formErrors.phone ? " " : null}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          ref={phoneRef}
                          type="tel"
                          placeholder="Phone number"
                          value={formPhone}
                          onChange={(e) => {
                            setFormPhone(e.target.value.replace(/\D/g, ""));
                            if (formErrors.phone) {
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                            }
                          }}
                          className={cn(
                            "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                            formErrors.phone
                              ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                              : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                          )}
                        />
                      </div>
                    </div>
                    {formErrors.phone && (
                      <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.phone}</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Date of Birth</label>
                    <input
                      ref={dobRef}
                      type="date"
                      value={formDOB}
                      onChange={(e) => {
                        setFormDOB(e.target.value);
                        if (formErrors.dob) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.dob; return copy; });
                        }
                      }}
                      className={cn(
                        "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors",
                        formErrors.dob
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    {formErrors.dob && (
                      <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.dob}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Gender</label>
                    <EduSelect
                      placeholder="Select gender"
                      value={formGender}
                      options={[
                        { value: "Male", label: "Male" },
                        { value: "Female", label: "Female" },
                        { value: "Other", label: "Other" }
                      ]}
                      onChange={(val) => {
                        setFormGender(val);
                        if (formErrors.gender) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.gender; return copy; });
                        }
                      }}
                      error={formErrors.gender}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Address</label>
                  <textarea
                    ref={addressRef}
                    placeholder="Enter address details"
                    value={formAddress}
                    onChange={(e) => {
                      setFormAddress(e.target.value);
                      if (formErrors.address) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.address; return copy; });
                      }
                    }}
                    className={cn(
                      "w-full h-[84px] bg-white border rounded-xl p-3 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none",
                      formErrors.address
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.address && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.address}</span>
                  )}
                </div>

                {/* Next Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => { resetForm(); setViewMode("list"); }}
                    className="h-10 px-6 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[13px] font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const err = validateStep1();
                      if (Object.keys(err).length === 0) {
                        setFormStep(2);
                      } else {
                        focusFirstError(1, err);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    Next Step
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: WORK INFORMATION */}
            {formStep === 2 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">2. Work Information</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">Assign the telecaller to a team and define their work details.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Team <span className="text-rose-500">*</span></label>
                    <EduSelect
                      placeholder="Select team"
                      value={formTeam}
                      options={[
                        { value: "Team A", label: "Team A" },
                        { value: "Team B", label: "Team B" },
                        { value: "Team C", label: "Team C" },
                        { value: "Team D", label: "Team D" }
                      ]}
                      onChange={(val) => {
                        setFormTeam(val);
                        if (formErrors.team) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.team; return copy; });
                        }
                      }}
                      error={formErrors.team}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Designation <span className="text-rose-500">*</span></label>
                    <EduSelect
                      placeholder="Select designation"
                      value={formDesignation}
                      options={[
                        { value: "Telecaller", label: "Telecaller" },
                        { value: "Team Lead", label: "Team Lead" }
                      ]}
                      onChange={(val) => {
                        setFormDesignation(val);
                        if (formErrors.designation) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.designation; return copy; });
                        }
                      }}
                      error={formErrors.designation}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Employee ID</label>
                    <input
                      type="text"
                      placeholder="Enter Employee ID"
                      value={formEmployeeId}
                      onChange={(e) => setFormEmployeeId(e.target.value)}
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Date of Joining <span className="text-rose-500">*</span></label>
                    <input
                      ref={dojRef}
                      type="date"
                      value={formDOJ}
                      onChange={(e) => {
                        setFormDOJ(e.target.value);
                        if (formErrors.doj) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.doj; return copy; });
                        }
                      }}
                      className={cn(
                        "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors",
                        formErrors.doj
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    {formErrors.doj && (
                      <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.doj}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Reporting Manager</label>
                    <EduSelect
                      placeholder="Select manager"
                      value={formManager}
                      options={[
                        { value: "Neha Sharma", label: "Neha Sharma (Team Lead)" },
                        { value: "Rahul Verma", label: "Rahul Verma (Admissions Manager)" },
                        { value: "Pooja Mehta", label: "Pooja Mehta (Team Lead)" }
                      ]}
                      onChange={(val) => setFormManager(val)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Work Location</label>
                    <EduSelect
                      placeholder="Select work location"
                      value={formLocation}
                      options={[
                        { value: "Noida", label: "Noida" },
                        { value: "Delhi", label: "Delhi" },
                        { value: "Mumbai", label: "Mumbai" },
                        { value: "Remote", label: "Remote" }
                      ]}
                      onChange={(val) => setFormLocation(val)}
                    />
                  </div>
                </div>

                {/* Back / Next Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setFormStep(1)}
                    className="h-10 px-6 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[13px] font-bold cursor-pointer transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const err = validateStep2();
                      if (Object.keys(err).length === 0) {
                        setFormStep(3);
                      } else {
                        focusFirstError(2, err);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    Next Step
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PERFORMANCE & ACCESS */}
            {formStep === 3 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">3. Performance & Access</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">Configure performance targets and portal access for the telecaller.</p>
                </div>

                {/* A. Performance Targets */}
                <div className="space-y-4">
                  <h4 className="text-[14px] font-extrabold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-1 mt-2">
                    A. Performance Targets
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Monthly Call Target <span className="text-rose-500">*</span></label>
                      <input
                        ref={callTargetRef}
                        type="number"
                        placeholder="e.g. 1000"
                        value={formMonthlyCallTarget}
                        onChange={(e) => {
                          setFormMonthlyCallTarget(e.target.value);
                          if (formErrors.callTarget) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.callTarget; return copy; });
                          }
                        }}
                        className={cn(
                          "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                          formErrors.callTarget
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        )}
                      />
                      {formErrors.callTarget && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.callTarget}</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Monthly Connect Target <span className="text-rose-500">*</span></label>
                      <input
                        ref={connectTargetRef}
                        type="number"
                        placeholder="e.g. 400"
                        value={formMonthlyConnectTarget}
                        onChange={(e) => {
                          setFormMonthlyConnectTarget(e.target.value);
                          if (formErrors.connectTarget) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.connectTarget; return copy; });
                          }
                        }}
                        className={cn(
                          "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                          formErrors.connectTarget
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        )}
                      />
                      {formErrors.connectTarget && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.connectTarget}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Monthly Lead Target</label>
                      <input
                        type="number"
                        placeholder="e.g. 100"
                        value={formMonthlyLeadTarget}
                        onChange={(e) => setFormMonthlyLeadTarget(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Conversion Target (%)</label>
                      <input
                        type="number"
                        placeholder="e.g. 10"
                        value={formConversionTarget}
                        onChange={(e) => setFormConversionTarget(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Description / Notes</label>
                    <div className="relative">
                      <textarea
                        placeholder="Enter targets description or performance notes"
                        value={formNotes}
                        maxLength={200}
                        onChange={(e) => setFormNotes(e.target.value)}
                        className="w-full h-[84px] bg-white border border-slate-200 rounded-xl p-3 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors resize-none"
                      />
                      <span className="absolute bottom-2 right-3 text-[10px] text-slate-400 font-bold">
                        {formNotes.length}/200
                      </span>
                    </div>
                  </div>
                </div>

                {/* B. Portal Login Credentials */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-[14px] font-extrabold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-1">
                    B. Portal Login Credentials
                  </h4>

                  {/* Info callout banner */}
                  <div className="bg-violet-50 border border-violet-100 p-4 rounded-2xl flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#613AF5] flex-shrink-0 mt-0.5" />
                    <div className="text-left leading-tight">
                      <span className="text-[12px] font-bold text-violet-850 block">Portal Account Auto-Creation</span>
                      <span className="text-[11px] text-violet-600 font-medium block mt-1 leading-snug">
                        The email and password below will create a portal login at <span className="font-extrabold text-[#613AF5]">/telecaller/login</span>. If login creation credentials are not configures here, telecallers cannot open their dashboard.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Login Email <span className="text-rose-500">*</span></label>
                      <input
                        ref={loginEmailRef}
                        type="email"
                        placeholder="telecaller@company.com"
                        value={formLoginEmail}
                        onChange={(e) => {
                          setFormLoginEmail(e.target.value);
                          if (formErrors.loginEmail) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.loginEmail; return copy; });
                          }
                        }}
                        className={cn(
                          "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                          formErrors.loginEmail
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        )}
                      />
                      {formErrors.loginEmail && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.loginEmail}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5 relative">
                      <label className="text-[13px] font-semibold text-slate-700">Password <span className="text-rose-500">*</span></label>
                      <div className="relative">
                        <input
                          ref={passwordRef}
                          type={showPassword ? "text" : "password"}
                          placeholder={editDetails ? "••••••••" : "Min 6 characters"}
                          value={formPassword}
                          onChange={(e) => {
                            setFormPassword(e.target.value);
                            if (formErrors.password) {
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.password; return copy; });
                            }
                          }}
                          className={cn(
                            "w-full h-[42px] bg-white border rounded-xl pl-3.5 pr-10 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                            formErrors.password
                              ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                              : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {formErrors.password && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.password}</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 relative">
                      <label className="text-[13px] font-semibold text-slate-700">Confirm Password <span className="text-rose-500">*</span></label>
                      <div className="relative">
                        <input
                          ref={confirmPasswordRef}
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter password"
                          value={formConfirmPassword}
                          onChange={(e) => {
                            setFormConfirmPassword(e.target.value);
                            if (formErrors.confirmPassword) {
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.confirmPassword; return copy; });
                            }
                          }}
                          className={cn(
                            "w-full h-[42px] bg-white border rounded-xl pl-3.5 pr-10 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                            formErrors.confirmPassword || (formConfirmPassword && formPassword !== formConfirmPassword)
                              ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                              : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {formErrors.confirmPassword && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.confirmPassword}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="sendTelecallerCreds"
                      checked={formSendCredentials}
                      onChange={(e) => setFormSendCredentials(e.target.checked)}
                      className="rounded border-slate-350 text-[#613AF5] focus:ring-[#613AF5] w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="sendTelecallerCreds" className="text-[13px] font-semibold text-slate-600 cursor-pointer select-none">
                      Send login credentials to this email after saving
                    </label>
                  </div>
                </div>

                {/* Back / Next Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setFormStep(2)}
                    className="h-10 px-6 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[13px] font-bold cursor-pointer transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const err = validateStep3();
                      if (Object.keys(err).length === 0) {
                        setFormStep(4);
                      } else {
                        focusFirstError(3, err);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-bold cursor-pointer transition-colors shadow-sm"
                  >
                    Next Step
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: PREVIEW & REVIEW */}
            {formStep === 4 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">4. Preview & Review</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review the telecaller details before saving.</p>
                </div>

                {/* Top Profile Summary Card */}
                <div className="flex items-center gap-4 bg-slate-50 border border-slate-150 p-4 rounded-2xl">
                  {profileImagePreview ? (
                    <img src={profileImagePreview} alt={formName} className="w-16 h-16 rounded-full object-cover border border-white shadow-md flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-violet-100 border border-violet-200 text-[#613AF5] font-black flex items-center justify-center text-[18px] flex-shrink-0">
                      {formName ? formName.split(" ").filter(Boolean).map(n => n[0]).join("").substring(0, 2).toUpperCase() : "TC"}
                    </div>
                  )}
                  <div className="leading-tight text-left">
                    <span className="text-[16px] font-black text-slate-800 block">{formName || "New Telecaller"}</span>
                    <span className="text-[12px] text-slate-400 font-bold block mt-1">{formLoginEmail || "No login email set"}</span>
                  </div>
                </div>

                {/* Detail Categories */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category: Personal Information */}
                  <div className="border border-slate-200/80 rounded-2xl p-4 space-y-3.5 bg-white">
                    <h4 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">
                      Personal Information
                    </h4>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-[12px]">
                      <div>
                        <span className="text-slate-400 font-bold block">Mobile Number</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{phoneCode} {formPhone}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Email ID</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5 truncate">{formEmail || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Date of Birth</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">
                          {formDOB ? new Date(formDOB).toLocaleDateString("en-GB") : "Not Entered"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Gender</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formGender || "Not Entered"}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400 font-bold block">Address</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formAddress || "Not Entered"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Category: Work Information */}
                  <div className="border border-slate-200/80 rounded-2xl p-4 space-y-3.5 bg-white">
                    <h4 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">
                      Work Information
                    </h4>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-[12px]">
                      <div>
                        <span className="text-slate-400 font-bold block">Team</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formTeam || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Designation</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formDesignation || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Employee ID</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formEmployeeId || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Date of Joining</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">
                          {formDOJ ? new Date(formDOJ).toLocaleDateString("en-GB") : "Not Entered"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Reporting Manager</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formManager || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Work Location</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formLocation || "Not Entered"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Category: Targets & Notes */}
                  <div className="border border-slate-200/80 rounded-2xl p-4 space-y-3.5 bg-white">
                    <h4 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">
                      Performance Target metrics
                    </h4>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-[12px]">
                      <div>
                        <span className="text-slate-400 font-bold block">Monthly Calls</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formMonthlyCallTarget}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Monthly Connects</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formMonthlyConnectTarget}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Monthly Leads</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">{formMonthlyLeadTarget || "Not Entered"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Conversion Target</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5">
                          {formConversionTarget ? `${formConversionTarget}%` : "Not Entered"}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400 font-bold block">Performance Notes</span>
                        <span className="text-slate-800 font-extrabold block mt-0.5 whitespace-pre-line">{formNotes || "Not Entered"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Category: Account Security & Status */}
                  <div className="border border-slate-200/80 rounded-2xl p-4 space-y-3.5 bg-white flex flex-col justify-between">
                    <div className="space-y-3.5">
                      <h4 className="text-[11px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1.5">
                        Portal Account & Access
                      </h4>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-[12px]">
                        <div className="col-span-2">
                          <span className="text-slate-400 font-bold block">Login Email ID</span>
                          <span className="text-[#1E293B] font-extrabold block mt-0.5 truncate">{formLoginEmail}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block">Portal Password Status</span>
                          <span className="text-slate-500 font-extrabold block mt-0.5">Configured (••••••••)</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block">Auto-Notification</span>
                          <span className="text-slate-800 font-extrabold block mt-0.5">
                            {formSendCredentials ? "Enabled (Email)" : "Disabled"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3.5 mt-3">
                      <span className="text-slate-400 font-bold block mb-1 text-[11px] uppercase tracking-wide">Telecaller Status</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border inline-block ${
                        formStatus === "Active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}>
                        {formStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Back / Save Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setFormStep(3)}
                    className="h-10 px-6 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[13px] font-bold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveTelecaller}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-bold cursor-pointer transition-colors shadow-sm disabled:bg-[#613AF5]/65 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving Profile...
                      </>
                    ) : (
                      "Save Telecaller"
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Telecallers CSV"
        fields={telecallerFields}
        onImport={handleImportTelecallers}
      />

      {/* Monitoring Drawer - replaces old basic viewDetails modal */}
      {monitoringTarget && (
        <TelecallerMonitoringDrawer
          telecaller={monitoringTarget}
          allTelecallers={(liveData?.telecallers || []).map((t: any) => ({ id: t.id, name: t.name }))}
          dateRange={dateRange}
          onClose={() => setMonitoringTarget(null)}
          onToast={addToast}
          onReassigned={() => loadLiveData(dateRange)}
        />
      )}

    </div>
  );
}

export default function TelecallersPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Telecallers...</div>}>
      <TelecallersContent />
    </React.Suspense>
  );
}
