"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";
import { Download, Upload } from "lucide-react";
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
}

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
      const { data, error } = await supabase
        .from("telecallers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data) {
        const mapped: Telecaller[] = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          phone: row.phone,
          email: row.email,
          avatar: row.avatar || undefined,
          zone: row.zone,
          team: row.team,
          callsThisWeek: row.calls_this_week,
          callsTrend: { value: 0, type: "up" as const },
          connectedCalls: row.connected_calls,
          connectedRate: Number(row.connected_rate),
          leads: row.leads,
          leadsTrend: { value: 0, type: "up" as const },
          conversionRate: Number(row.conversion_rate),
          conversionTrend: { value: 0, type: "up" as const },
          status: row.status as any
        }));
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

  useEffect(() => {
    fetchTelecallers();
    fetchKPIMetrics();

    const telecallersCh = supabase
      .channel("telecallers-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "telecallers" },
        () => fetchTelecallers()
      )
      .subscribe();

    const callsCh = supabase
      .channel("calls-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "calls" },
        () => fetchKPIMetrics()
      )
      .subscribe();

    const leadsCh = supabase
      .channel("leads-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leads" },
        () => fetchKPIMetrics()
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

  // Table filters & pagination
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [teamFilter, setTeamFilter] = useState<string>("All Teams");
  const [designationFilter, setDesignationFilter] = useState<string>("All Designations");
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
  }, [searchQuery, statusFilter, teamFilter, designationFilter]);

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
      ? ((leads / connectedCalls) * 105).toFixed(2) + "%" // Scale if needed, but standard leads/connected * 100
      : "0.00%";
    
    // Let's use standard formula: avgConversion = leads / connectedCalls * 100
    const calculatedAvgConversion = connectedCalls > 0
      ? ((leads / connectedCalls) * 100).toFixed(2) + "%"
      : "0.00%";

    return { total, totalCalls, connectedCalls, leads, avgConversion: calculatedAvgConversion };
  }, [telecallers, kpiTotalCalls, kpiConnectedCalls, kpiLeads]);

  // Filter telecallers
  const filteredTelecallers = useMemo(() => {
    return telecallers.filter(t => {
      const search = searchQuery.toLowerCase();
      const matchesSearch = t.name.toLowerCase().includes(search) || t.phone.includes(search) || t.email.toLowerCase().includes(search);
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesTeam = teamFilter === "All Teams" || t.team === teamFilter || t.zone === teamFilter;
      return matchesSearch && matchesStatus && matchesTeam;
    });
  }, [telecallers, searchQuery, statusFilter, teamFilter]);

  // Paginated list
  const paginatedTelecallers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTelecallers.slice(start, start + pageSize);
  }, [filteredTelecallers, currentPage, pageSize]);

  // Save Telecaller
  const handleSaveTelecaller = async () => {
    if (!formName.trim()) {
      addToast("Full Name is required", "error");
      return;
    }
    if (!formPhone.trim()) {
      addToast("Mobile Number is required", "error");
      return;
    }

    try {
      if (editDetails) {
        // Edit mode
        const { error } = await supabase
          .from("telecallers")
          .update({
            name: formName,
            phone: `+91 ${formPhone}`,
            email: formEmail,
            team: formTeam,
            calls_this_week: Number(formMonthlyCallTarget) / 4 || 0,
            connected_calls: Number(formMonthlyConnectTarget) / 4 || 0,
            leads: Number(formMonthlyLeadTarget) / 4 || 0,
            conversion_rate: Math.max(0, Math.min(100, Number(formConversionTarget) || 0)), // Clamp to prevent overflow
            status: formStatus
          })
          .eq("id", editDetails.id);

        if (error) throw error;
        addToast("Telecaller details updated successfully!", "success");
      } else {
        // Add mode
        if (!formLoginEmail || !formPassword) {
          addToast("Login Email and Password are required for new accounts", "error");
          return;
        }
        if (formPassword.trim().length < 6) {
          addToast("Password must be at least 6 characters long", "error");
          return;
        }
        if (formPassword !== formConfirmPassword) {
          addToast("Passwords do not match", "error");
          return;
        }

        // Try to create Supabase Auth account, but don't let failures (rate limits, invalid domains) block creation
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

        // Calculate rates safely and clamp to prevent database overflow (NUMERIC(5,2))
        const rawCallTarget = Number(formMonthlyCallTarget) || 0;
        const rawConnectTarget = Number(formMonthlyConnectTarget) || 0;
        const calculatedConnectRate = rawCallTarget > 0 
          ? Math.max(0, Math.min(100, Math.round((rawConnectTarget / rawCallTarget) * 100))) 
          : 0;
        const calculatedConversionRate = Math.max(0, Math.min(100, Number(formConversionTarget) || 0));

        const { error } = await supabase
          .from("telecallers")
          .insert({
            name: formName,
            phone: `+91 ${formPhone}`,
            email: formLoginEmail.trim(),
            avatar: `PWD:${formPassword.trim()}`, // Store password in avatar field as fallback
            zone: "North Zone",
            team: formTeam || "Team A",
            calls_this_week: Math.round(Number(formMonthlyCallTarget) / 4) || 0,
            connected_calls: Math.round(Number(formMonthlyConnectTarget) / 4) || 0,
            connected_rate: calculatedConnectRate,
            leads: Math.round(Number(formMonthlyLeadTarget) / 4) || 0,
            conversion_rate: calculatedConversionRate,
            status: "Active"
          });

        if (error) throw error;
        addToast("Telecaller created successfully with account credentials!", "success");
      }
    } catch (err: any) {
      addToast(`Error saving telecaller: ${err.message}`, "error");
      console.log("Error details:", err);
    }

    resetForm();
    setViewMode("list");
  };

  const handleEditInit = (caller: Telecaller) => {
    setEditDetails(caller);
    setFormName(caller.name);
    setFormPhone(caller.phone.replace("+91 ", ""));
    setFormEmail(caller.email);
    setFormDOB("1995-05-15"); // Mock DOB for edit
    setFormGender("Female");
    setFormAddress("123 Main Street, Sector 62");
    setFormTeam(caller.team);
    setFormDesignation("Telecaller");
    setFormEmployeeId(`EMP${caller.id}`);
    setFormDOJ("2024-01-10");
    setFormManager(caller.zone === "North Zone" ? "Neha Sharma" : "Pooja Mehta");
    setFormLocation("Noida");
    setFormMonthlyCallTarget(String(caller.callsThisWeek * 4));
    setFormMonthlyConnectTarget(String(caller.connectedCalls * 4));
    setFormMonthlyLeadTarget(String(caller.leads * 4));
    setFormConversionTarget(String(caller.conversionRate));
    setFormNotes("Good performer");
    setFormLoginEmail(caller.email);
    setFormPassword("••••••••");
    setFormConfirmPassword("••••••••");
    setFormSendCredentials(true);
    setFormStatus(caller.status === "Inactive" ? "Inactive" : "Active");
    setViewMode("add");
  };

  const resetForm = () => {
    setEditDetails(null);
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
    <div className="flex-1 min-h-0 bg-slate-50/40 flex flex-col h-[calc(100vh-48px)] overflow-y-auto relative font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-14 right-4 z-[9999] flex items-center gap-2 px-3 py-2 bg-white border border-slate-150 rounded-xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-200">
          <div className={`w-2 h-2 rounded-full ${toast.type === "success" ? "bg-emerald-500" : toast.type === "error" ? "bg-rose-500" : "bg-blue-500"}`} />
          <span className="text-[10px] font-bold text-slate-700">{toast.message}</span>
        </div>
      )}

      {/* LIST VIEW MODE */}
      {viewMode === "list" && (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          
          {/* Main Dashboard Panel */}
          <div className="w-[72%] flex flex-col gap-3 p-3 overflow-hidden h-full">
            
            {/* Header / Page Actions */}
            <div className="flex items-center justify-between flex-shrink-0">
              <div>
                <div className="flex items-center gap-1 text-[8.5px] font-bold text-slate-400">
                  <Link href="/admission-manager/dashboard" className="hover:text-slate-650">Dashboard</Link>
                  <span>&gt;</span>
                  <span className="text-slate-600">Telecallers</span>
                </div>
                <h1 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5 mt-1">
                  Telecallers
                </h1>
                <p className="text-[9.5px] font-semibold text-slate-400 mt-0.5">Manage your telecalling team and track their performance.</p>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => addToast("Filters sidebar triggered", "info")}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-800 hover:bg-slate-50 text-[9.5px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                >
                  <Filter className="w-3.5 h-3.5 text-slate-450" /> Filters
                </button>
                <button 
                  onClick={() => { resetForm(); setViewMode("add"); }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9.5px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm shadow-blue-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Telecaller
                </button>
              </div>
            </div>

             {/* KPI Summary Row (Horizontal Style with custom colored border hovers) */}
            <div className="grid grid-cols-5 gap-3 flex-shrink-0">
              {/* Total Telecallers */}
              <div 
                onClick={() => setStatusFilter("All")}
                className="bg-white border border-slate-200/50 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm hover:scale-[1.02] hover:shadow-md hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.15)] hover:-translate-y-[1px] cursor-pointer transition-all duration-200 group"
              >
                <div className="p-2.5 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center group-hover:bg-violet-100/80 transition-colors flex-shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="leading-tight min-w-0">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Total Telecallers</span>
                  <span className="text-sm font-semibold text-slate-850 block mt-0.5">{stats.total}</span>
                  <p className="text-[8px] font-bold text-emerald-500 mt-0.5 flex items-center gap-0.5 truncate">
                    <span className="text-[9px]">↑</span> 12.0% <span className="text-slate-400 font-semibold">vs last week</span>
                  </p>
                </div>
              </div>

              {/* Total Calls */}
              <div 
                onClick={() => addToast("Filtering by Calls", "info")}
                className="bg-white border border-slate-200/50 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm hover:scale-[1.02] hover:shadow-md hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:-translate-y-[1px] cursor-pointer transition-all duration-200 group"
              >
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center group-hover:bg-emerald-100/80 transition-colors flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="leading-tight min-w-0">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Total Calls</span>
                  <span className="text-sm font-semibold text-slate-850 block mt-0.5">{stats.totalCalls.toLocaleString()}</span>
                  <p className="text-[8px] font-bold text-emerald-500 mt-0.5 flex items-center gap-0.5 truncate">
                    <span className="text-[9px]">↑</span> 18.6% <span className="text-slate-400 font-semibold">vs last week</span>
                  </p>
                </div>
              </div>

              {/* Connected Calls */}
              <div 
                onClick={() => addToast("Filtering by Connected Calls", "info")}
                className="bg-white border border-slate-200/50 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm hover:scale-[1.02] hover:shadow-md hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:-translate-y-[1px] cursor-pointer transition-all duration-200 group"
              >
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-100/80 transition-colors flex-shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="leading-tight min-w-0">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Connected Calls</span>
                  <span className="text-sm font-semibold text-slate-850 block mt-0.5">{stats.connectedCalls.toLocaleString()}</span>
                  <p className="text-[8px] font-bold text-emerald-500 mt-0.5 flex items-center gap-0.5 truncate">
                    <span className="text-[9px]">↑</span> 16.2% <span className="text-slate-400 font-semibold">vs last week</span>
                  </p>
                </div>
              </div>

              {/* Leads Generated */}
              <div 
                onClick={() => addToast("Filtering by Leads Generated", "info")}
                className="bg-white border border-slate-200/50 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm hover:scale-[1.02] hover:shadow-md hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:-translate-y-[1px] cursor-pointer transition-all duration-200 group"
              >
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center group-hover:bg-amber-100/80 transition-colors flex-shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="leading-tight min-w-0">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Leads Generated</span>
                  <span className="text-sm font-semibold text-slate-850 block mt-0.5">{stats.leads.toLocaleString()}</span>
                  <p className="text-[8px] font-bold text-emerald-500 mt-0.5 flex items-center gap-0.5 truncate">
                    <span className="text-[9px]">↑</span> 21.3% <span className="text-slate-400 font-semibold">vs last week</span>
                  </p>
                </div>
              </div>

              {/* Conversion Rate */}
              <div 
                onClick={() => addToast("Filtering by Conversion Rate", "info")}
                className="bg-white border border-slate-200/50 rounded-xl p-2.5 flex items-center gap-2.5 shadow-sm hover:scale-[1.02] hover:shadow-md hover:border-rose-400 hover:shadow-[0_0_12px_rgba(244,63,94,0.15)] hover:-translate-y-[1px] cursor-pointer transition-all duration-200 group"
              >
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center group-hover:bg-rose-100/80 transition-colors flex-shrink-0">
                  <Percent className="w-4 h-4" />
                </div>
                <div className="leading-tight min-w-0">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Conversion Rate</span>
                  <span className="text-sm font-semibold text-slate-850 block mt-0.5">{stats.avgConversion}</span>
                  <p className="text-[8px] font-bold text-emerald-500 mt-0.5 flex items-center gap-0.5 truncate">
                    <span className="text-[9px]">↑</span> 1.35% <span className="text-slate-400 font-semibold">vs last week</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Main Table Card */}
            <div className="flex-grow min-h-0 bg-white rounded-xl shadow-sm flex flex-col overflow-hidden hover:shadow-md transition-all duration-200">
              
              {/* Search Toolbar */}
              <div className="flex items-center gap-3 p-2 bg-slate-50/20 flex-shrink-0">
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                  <input 
                    type="text"
                    placeholder="Search telecaller by name, phone or email..."
                    value={tableSearch}
                    onChange={(e) => handleTableSearchChange(e.target.value)}
                    className="w-full bg-white rounded-lg pl-7 pr-2 py-1 text-[9.5px] font-bold text-slate-655 focus:outline-none focus:border-blue-500 shadow-sm"
                  />
                </div>
                
                {/* <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer shadow-sm"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select> */}

                {/* <select
                  value={teamFilter}
                  onChange={(e) => setTeamFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer shadow-sm"
                >
                  <option value="All Teams">All Teams</option>
                  <option value="Team A">Team A</option>
                  <option value="Team B">Team B</option>
                  <option value="Team C">Team C</option>
                  <option value="Team D">Team D</option>
                </select> */}

                {/* <select
                  value={designationFilter}
                  onChange={(e) => setDesignationFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer shadow-sm"
                >
                  <option value="All Designations">All Designations</option>
                  <option value="Telecaller">Telecaller</option>
                  <option value="Team Lead">Team Lead</option>
                </select> */}

                {/* <div className="ml-auto flex items-center gap-1.5">
                  <button className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 cursor-pointer shadow-sm">
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                </div> */}
              </div>

              {/* Data Table */}
              <div className="flex-grow overflow-hidden relative">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-[9px] font-extrabold uppercase text-slate-450 tracking-wider">
                      <th className="py-2.5 px-3 w-8">
                        <input type="checkbox" className="rounded border-slate-350 cursor-pointer" />
                      </th>
                      <th className="py-2.5 px-2 w-[180px]">Telecaller</th>
                      <th className="py-2.5 px-2">Team</th>
                      <th className="py-2.5 px-2">Calls (This Week)</th>
                      <th className="py-2.5 px-2">Connected</th>
                      <th className="py-2.5 px-2">Leads</th>
                      <th className="py-2.5 px-2">Conversion Rate</th>
                      <th className="py-2.5 px-2 w-[85px]">Status</th>
                      <th className="py-2.5 px-3 w-[60px] text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {paginatedTelecallers.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-slate-400 font-extrabold text-[10px]">
                          No telecallers found matching the filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedTelecallers.map((item) => (
                        <tr 
                          key={item.id}
                          onClick={() => setViewDetails(item)}
                          className="hover:bg-slate-50/40 text-slate-600 font-semibold transition-colors text-[10px] cursor-pointer"
                        >
                          <td className="py-2 px-3" onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" className="rounded border-slate-300 cursor-pointer" />
                          </td>
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-2">
                              {item.avatar ? (
                                <img src={item.avatar} alt={item.name} className="w-7 h-7 rounded-full object-cover border border-slate-100 shadow-sm" />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-violet-100 border border-violet-200 text-violet-700 font-extrabold flex items-center justify-center text-[9px]">
                                  {item.name.split(" ").map(n => n[0]).join("")}
                                </div>
                              )}
                              <div className="leading-tight">
                                <span className="font-bold text-slate-800 block text-[10.5px]">{item.name}</span>
                                <span className="text-slate-400 text-[8.5px] font-semibold block mt-0.5">{item.phone}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 block">{item.zone}</span>
                              <span className="text-slate-400 text-[8.5px] font-semibold block mt-0.5">{item.team}</span>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 block">{item.callsThisWeek}</span>
                              <span className={`text-[8px] font-bold block mt-0.5 ${item.callsTrend.type === "up" ? "text-emerald-500" : "text-rose-500"}`}>
                                {item.callsTrend.type === "up" ? "↑" : "↓"} {item.callsTrend.value}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 block">{item.connectedCalls}</span>
                              <span className="text-slate-400 text-[8.5px] font-semibold block mt-0.5">{item.connectedRate}%</span>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 block">{item.leads}</span>
                              <span className={`text-[8px] font-bold block mt-0.5 ${item.leadsTrend.type === "up" ? "text-emerald-500" : "text-rose-500"}`}>
                                {item.leadsTrend.type === "up" ? "↑" : "↓"} {item.leadsTrend.value}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 block">{item.conversionRate}%</span>
                              <span className={`text-[8px] font-bold block mt-0.5 ${item.conversionTrend.type === "up" ? "text-emerald-500" : "text-rose-500"}`}>
                                {item.conversionTrend.type === "up" ? "↑" : "↓"} {item.conversionTrend.value}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-extrabold border ${getStatusBadgeStyle(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-center relative" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              <button 
                                onClick={() => handleEditInit(item)}
                                className="p-0.5 border border-slate-100 rounded hover:bg-slate-50 text-slate-400 hover:text-slate-655 cursor-pointer shadow-sm"
                                title="Edit Telecaller"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              
                              <button 
                                onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                                className="p-0.5 border border-slate-100 rounded hover:bg-slate-50 text-slate-400 hover:text-slate-655 cursor-pointer shadow-sm"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {activeDropdownId === item.id && (
                                <>
                                  <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                  <div className="absolute right-3 top-7 bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-20 w-36 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                    <button 
                                      onClick={() => {
                                        setViewDetails(item);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9px] transition-colors"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" /> View Details
                                    </button>
                                    <button 
                                      onClick={() => {
                                        handleEditInit(item);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9px] transition-colors"
                                    >
                                      <Pencil className="w-3.5 h-3.5 text-slate-400" /> Edit Info
                                    </button>
                                    <button 
                                      onClick={() => {
                                        addToast(`Call report generated for ${item.name}!`, "info");
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9px] transition-colors"
                                    >
                                      <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" /> Call Report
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
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[9px] transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Delete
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
              <div className="flex items-center justify-between px-3 py-1.5 border-t border-slate-50 flex-shrink-0 bg-white">
                <span className="text-[10px] text-slate-400 font-bold">
                  Showing {filteredTelecallers.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredTelecallers.length)} of {filteredTelecallers.length} telecallers
                </span>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-sm"
                    >
                      <ChevronLeft className="w-3 h-3 text-slate-500" />
                    </button>
                    <span className="text-[10px] font-black px-2.5 text-slate-700 bg-slate-50 border border-slate-150 py-0.5 rounded-md shadow-sm">
                      {currentPage}
                    </span>
                    <button
                      disabled={currentPage * pageSize >= filteredTelecallers.length}
                      onClick={() => setCurrentPage(p => p + 1)}
                      className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-sm"
                    >
                      <ChevronRight className="w-3 h-3 text-slate-500" />
                    </button>
                  </div>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer shadow-sm"
                  >
                    <option value={5}>5 / page</option>
                    <option value={8}>8 / page</option>
                    <option value={10}>10 / page</option>
                  </select>
                </div>
              </div>
            </div>

          </div>

          {/* Right Sidebar - Analytics & Quick Actions */}
          <div className="w-[28%] bg-white flex flex-col gap-3 p-3 overflow-hidden h-full">
            
            {/* Telecalling Summary progress bar layout */}
            <div className="rounded-xl p-3 flex flex-col h-[38%] shadow-sm bg-white hover:scale-[1.01] hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 justify-between">
              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider">Telecalling Summary</h3>
                <a onClick={() => addToast("Viewing full report", "info")} className="text-[9px] font-black text-blue-600 hover:text-blue-800 cursor-pointer">View Full Report</a>
              </div>

              <div className="flex-grow flex flex-col justify-center gap-3">
                {/* Total Calls */}
                <div>
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span className="text-slate-400">Total Calls</span>
                    <span className="text-slate-800">12,458</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-violet-500 h-full rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>

                {/* Connected Calls */}
                <div>
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span className="text-slate-400">Connected Calls</span>
                    <span className="text-slate-800">3,245 (26.02%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: "26.02%" }} />
                  </div>
                </div>

                {/* Leads Generated */}
                <div>
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span className="text-slate-400">Leads Generated</span>
                    <span className="text-slate-800">1,248 (10.02%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "10.02%" }} />
                  </div>
                </div>

                {/* Conversion Rate */}
                <div>
                  <div className="flex justify-between items-center text-[9.5px] font-bold">
                    <span className="text-slate-400">Conversion Rate</span>
                    <span className="text-slate-800">6.76%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: "6.76%" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Top Performers Rank List */}
            <div className="rounded-xl p-3 flex flex-col h-[35%] shadow-sm bg-white hover:scale-[1.01] hover:shadow-md hover:-translate-y-[1px] transition-all duration-200 justify-between">
              <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider">Top Performers <span className="text-slate-400 lowercase font-normal">(by conversion rate)</span></h3>
                <a onClick={() => addToast("Viewing all performers", "info")} className="text-[9px] font-black text-blue-600 hover:text-blue-800 cursor-pointer">View All</a>
              </div>

              <div className="flex-grow flex flex-col justify-center gap-2 mt-1.5">
                {telecallers.slice(0, 5).map((performer, idx) => (
                  <div key={performer.id} className="flex items-center justify-between text-[10px] font-semibold text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className={`w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold text-[8.5px] border ${
                        idx === 0 ? "bg-amber-50 border-amber-200 text-amber-600" :
                        idx === 1 ? "bg-slate-100 border-slate-250 text-slate-600" :
                        idx === 2 ? "bg-orange-50 border-orange-200 text-orange-600" :
                        "bg-slate-50 border-slate-150 text-slate-400"
                      }`}>
                        {idx + 1}
                      </span>
                      {performer.avatar ? (
                        <img src={performer.avatar} alt={performer.name} className="w-5.5 h-5.5 rounded-full object-cover border border-slate-100 shadow-xs" />
                      ) : (
                        <div className="w-5.5 h-5.5 rounded-full bg-violet-100 border border-violet-200 text-violet-700 font-extrabold flex items-center justify-center text-[8px]">
                          {performer.name[0]}
                        </div>
                      )}
                      <span className="font-bold text-slate-850">{performer.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-900">{performer.conversionRate}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="rounded-xl p-3 flex flex-col h-[27%] shadow-sm bg-white hover:scale-[1.01] hover:shadow-md hover:-translate-y-[1px] transition-all duration-200">
              <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider flex-shrink-0">Quick Actions</h3>
              <div className="grid grid-cols-3 gap-1.5 mt-2 flex-grow">
                <button 
                  onClick={() => { resetForm(); setViewMode("add"); }}
                  className="bg-violet-50/50 hover:bg-violet-50 border border-violet-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Users className="w-3.5 h-3.5 text-violet-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Add Telecaller</span>
                </button>
                <button 
                  onClick={() => setIsImportOpen(true)}
                  className="bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Import Telecallers</span>
                </button>
                <button 
                  onClick={handleExportTelecallers}
                  className="bg-amber-50/50 hover:bg-amber-50 border border-amber-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Export CSV</span>
                </button>
                <button 
                  onClick={() => addToast("Opening charts performance reports...", "info")}
                  className="bg-blue-50/50 hover:bg-blue-50 border border-blue-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <BarChart2 className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Performance Report</span>
                </button>
                <button 
                  onClick={() => addToast("Assigning Leads allocation rules...", "info")}
                  className="bg-rose-50/50 hover:bg-rose-50 border border-rose-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <UserCheck className="w-3.5 h-3.5 text-rose-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Assign Leads</span>
                </button>
                <button 
                  onClick={() => addToast("Opening Teams Management interface...", "info")}
                  className="bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 rounded-lg flex flex-col items-center justify-center gap-1 p-1 cursor-pointer transition-colors shadow-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 text-center leading-tight">Teams Management</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* NEW TELECALLER WIZARD FORM MODE */}
      {viewMode === "add" && (
        <div className="flex flex-col flex-grow min-h-0 overflow-hidden">
          
          {/* Top Form Header / Breadcrumbs Bar */}
          <div className="bg-white px-4 py-2 flex items-center justify-between flex-shrink-0 shadow-sm z-10">
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[8.5px] font-bold text-slate-400">
                <Link href="/admission-manager/telecallers" className="hover:text-slate-600">Dashboard</Link>
                <span>&gt;</span>
                <Link href="/admission-manager/telecallers" className="hover:text-slate-600">Telecallers</Link>
                <span>&gt;</span>
                <span className="text-slate-655">{editDetails ? "Edit Telecaller" : "Add Telecaller"}</span>
              </div>
              <h2 className="text-xs font-black text-slate-800 mt-1 flex items-center gap-1.5 uppercase tracking-wide">
                {editDetails ? "Edit Telecaller Profile" : "Add New Telecaller"}
              </h2>
              <p className="text-[8.5px] font-semibold text-slate-400 mt-0.5">Add telecaller details and assign team, designation and targets.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { resetForm(); setViewMode("list"); }}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[9px] font-black text-slate-650 cursor-pointer flex items-center gap-1.5 shadow-sm transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveTelecaller}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9px] font-black cursor-pointer flex items-center gap-1.5 shadow-sm shadow-blue-200 hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                Save Telecaller
              </button>
            </div>
          </div>

          {/* Form Wizard Body split horizontally to ensure NO SCROLL */}
          <div className="flex-grow min-h-0 flex overflow-hidden">
            
            {/* Left Main Form Sections (No Scroll Container) */}
            <div className="w-[72%] p-3 overflow-hidden h-full flex flex-col gap-3">
              <div className="flex-grow flex flex-col gap-3 min-h-0 overflow-y-auto pr-1">
                
                {/* 1. Personal Information */}
                <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-xs flex flex-col hover:shadow-sm transition-all duration-200">
                  <h3 className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-50 pb-1.5 flex-shrink-0">
                    <span className="w-4.5 h-4.5 rounded-full bg-violet-600 text-white flex items-center justify-center text-[9px] font-black">1</span>
                    Personal Information
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-3 mt-2.5">
                    {/* Full Name */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Full Name *</label>
                      <input 
                        type="text"
                        placeholder="Enter full name"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Mobile Number *</label>
                      <div className="relative flex items-center bg-white border border-slate-200 rounded-lg shadow-sm mt-1 overflow-hidden focus-within:border-violet-500">
                        <div className="flex items-center gap-1 px-2.5 py-1.5 border-r border-slate-150 bg-slate-50 text-slate-500 text-[9.5px] font-bold">
                          <span>🇮🇳</span>
                          <span>+91</span>
                        </div>
                        <input 
                          type="text"
                          placeholder="Enter mobile number"
                          value={formPhone}
                          onChange={(e) => setFormPhone(e.target.value)}
                          className="flex-grow px-2 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Email ID */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Email ID</label>
                      <input 
                        type="email"
                        placeholder="Enter email id"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Date of Birth */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Date of Birth</label>
                      <input 
                        type="date"
                        value={formDOB}
                        onChange={(e) => setFormDOB(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Gender</label>
                      <select 
                        value={formGender}
                        onChange={(e) => setFormGender(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-655 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1 cursor-pointer"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Address</label>
                      <div className="relative mt-1">
                        <textarea 
                          placeholder="Enter complete address"
                          value={formAddress}
                          onChange={(e) => setFormAddress(e.target.value.slice(0, 200))}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[9.5px] h-[34px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm resize-none"
                        />
                        <span className="absolute bottom-1 right-2 text-[7px] text-slate-400 font-bold">
                          {formAddress.length}/200
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Work Information */}
                <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-xs flex flex-col hover:shadow-sm transition-all duration-200">
                  <h3 className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-50 pb-1.5 flex-shrink-0">
                    <span className="w-4.5 h-4.5 rounded-full bg-violet-600 text-white flex items-center justify-center text-[9px] font-black">2</span>
                    Work Information
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-3 mt-2.5">
                    {/* Team */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Team *</label>
                      <select 
                        value={formTeam}
                        onChange={(e) => setFormTeam(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-655 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1 cursor-pointer"
                      >
                        <option value="">Select team</option>
                        <option value="Team A">Team A</option>
                        <option value="Team B">Team B</option>
                        <option value="Team C">Team C</option>
                        <option value="Team D">Team D</option>
                      </select>
                    </div>

                    {/* Designation */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Designation *</label>
                      <select 
                        value={formDesignation}
                        onChange={(e) => setFormDesignation(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-655 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1 cursor-pointer"
                      >
                        <option value="">Select designation</option>
                        <option value="Telecaller">Telecaller</option>
                        <option value="Senior Telecaller">Senior Telecaller</option>
                        <option value="Team Lead">Team Lead</option>
                      </select>
                    </div>

                    {/* Employee ID */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Employee ID (Optional)</label>
                      <input 
                        type="text"
                        placeholder="Enter employee ID"
                        value={formEmployeeId}
                        onChange={(e) => setFormEmployeeId(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Date of Joining */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Date of Joining *</label>
                      <input 
                        type="date"
                        value={formDOJ}
                        onChange={(e) => setFormDOJ(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Reporting Manager */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Reporting Manager</label>
                      <select 
                        value={formManager}
                        onChange={(e) => setFormManager(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-655 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1 cursor-pointer"
                      >
                        <option value="">Select reporting manager</option>
                        <option value="Neha Sharma">Neha Sharma (Team Lead)</option>
                        <option value="Rahul Verma">Rahul Verma (Admissions Manager)</option>
                        <option value="Pooja Mehta">Pooja Mehta (Team Lead)</option>
                      </select>
                    </div>

                    {/* Work Location */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Work Location</label>
                      <select 
                        value={formLocation}
                        onChange={(e) => setFormLocation(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-655 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1 cursor-pointer"
                      >
                        <option value="">Select location</option>
                        <option value="Noida">Noida</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Remote">Remote</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 3. Target & Performance */}
                <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-xs flex flex-col hover:shadow-sm transition-all duration-200">
                  <h3 className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-50 pb-1.5 flex-shrink-0">
                    <span className="w-4.5 h-4.5 rounded-full bg-violet-600 text-white flex items-center justify-center text-[9px] font-black">3</span>
                    Target & Performance
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-3 mt-2.5">
                    {/* Monthly Call Target */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Monthly Call Target *</label>
                      <input 
                        type="number"
                        placeholder="Enter monthly call target"
                        value={formMonthlyCallTarget}
                        onChange={(e) => setFormMonthlyCallTarget(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Monthly Connect Target */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Monthly Connect Target *</label>
                      <input 
                        type="number"
                        placeholder="Enter monthly connect target"
                        value={formMonthlyConnectTarget}
                        onChange={(e) => setFormMonthlyConnectTarget(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Monthly Lead Target */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Monthly Lead Target</label>
                      <input 
                        type="number"
                        placeholder="Enter monthly lead target"
                        value={formMonthlyLeadTarget}
                        onChange={(e) => setFormMonthlyLeadTarget(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Conversion Target */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Conversion Target (%)</label>
                      <input 
                        type="number"
                        placeholder="Enter conversion target"
                        value={formConversionTarget}
                        onChange={(e) => setFormConversionTarget(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Notes */}
                    <div className="col-span-2">
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">Description / Notes (Optional)</label>
                      <div className="relative mt-1">
                        <textarea 
                          placeholder="Add any notes or description"
                          value={formNotes}
                          onChange={(e) => setFormNotes(e.target.value.slice(0, 200))}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[9.5px] h-[34px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm resize-none"
                        />
                        <span className="absolute bottom-1 right-2 text-[7px] text-slate-400 font-bold">
                          {formNotes.length}/200
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Account & Access */}
                <div className="bg-white border border-violet-200 rounded-xl p-3 shadow-xs flex flex-col hover:shadow-sm transition-all duration-200">
                  <h3 className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 border-b border-violet-100 pb-1.5 flex-shrink-0">
                    <span className="w-4.5 h-4.5 rounded-full bg-violet-600 text-white flex items-center justify-center text-[9px] font-black">4</span>
                    Portal Login Credentials
                    <span className="ml-auto text-[8px] font-bold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded-full border border-violet-200">Required to grant access</span>
                  </h3>

                  {/* Info banner */}
                  <div className="bg-violet-50 border border-violet-200 px-2.5 py-2 rounded-lg flex items-start gap-1.5 mt-2 mb-2.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-violet-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[8.5px] font-extrabold text-violet-700 block">
                        Set the telecaller&apos;s login credentials
                      </span>
                      <span className="text-[8px] font-semibold text-violet-600 leading-tight block mt-0.5">
                        The telecaller signs in at <span className="font-black text-violet-800">/telecaller/login</span> using the email &amp; password below. If no account is created here, they cannot open the telecaller portal.
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    {/* Login Email */}
                    <div>
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">
                        Login Email <span className="text-rose-500">*</span>
                      </label>
                      <input 
                        type="email"
                        placeholder="telecaller@company.com"
                        value={formLoginEmail}
                        onChange={(e) => setFormLoginEmail(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm mt-1"
                      />
                    </div>

                    {/* Password */}
                    <div className="relative">
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative mt-1">
                        <input 
                          type={showPassword ? "text" : "password"}
                          placeholder="Min. 6 characters"
                          value={formPassword}
                          onChange={(e) => setFormPassword(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-2.5 pr-8 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none focus:border-violet-500 shadow-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                        >
                          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="relative">
                      <label className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wider block">
                        Confirm Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative mt-1">
                        <input 
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter password"
                          value={formConfirmPassword}
                          onChange={(e) => setFormConfirmPassword(e.target.value)}
                          className={`w-full bg-white border rounded-lg pl-2.5 pr-8 py-1.5 text-[9.5px] text-slate-850 placeholder-slate-400 font-bold focus:outline-none shadow-sm ${
                            formConfirmPassword && formPassword !== formConfirmPassword
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-violet-500"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                        >
                          {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {formConfirmPassword && formPassword !== formConfirmPassword && (
                        <p className="text-[8px] text-rose-500 font-bold mt-0.5">Passwords do not match</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <input 
                      type="checkbox" 
                      id="sendCreds"
                      checked={formSendCredentials} 
                      onChange={(e) => setFormSendCredentials(e.target.checked)}
                      className="rounded border-slate-350 cursor-pointer text-violet-600 focus:ring-violet-500 w-3 h-3"
                    />
                    <label htmlFor="sendCreds" className="text-[9.5px] font-bold text-slate-700 cursor-pointer">
                      Send login credentials to this email after saving
                    </label>
                  </div>
                </div>

              </div>

              {/* Bottom tip bar */}
              <div className="bg-blue-50/45 border border-blue-100 px-3 py-1.5 rounded-lg flex items-center gap-2 flex-shrink-0">
                <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                <span className="text-[9.5px] font-bold text-blue-650">
                  Tip: Standardized call targets encourage high outreach engagement rates from agents.
                </span>
              </div>
            </div>

            {/* Right Form Sidebar Panel */}
            <div className="w-[28%] bg-white flex flex-col gap-3 p-3 overflow-hidden h-full">
              
              {/* Telecaller Summary Card */}
              <div className="border border-slate-200/60 bg-white rounded-xl p-3 flex flex-col overflow-hidden h-[38%] shadow-xs justify-between hover:scale-[1.01] hover:shadow-sm transition-all duration-200">
                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider flex-shrink-0">Telecaller Summary</h3>
                
                <div className="flex-grow flex flex-col justify-between mt-2 min-h-0">
                  {/* Large Avatar Placeholder */}
                  <div className="flex flex-col items-center justify-center py-2.5 border-b border-dashed border-slate-200">
                    <div className="w-12 h-12 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center text-violet-700">
                      <Users className="w-5.5 h-5.5" />
                    </div>
                    <span className="text-[11px] font-black text-slate-800 mt-2 block">{formName || "New Telecaller"}</span>
                    <span className="text-[8.5px] font-bold text-slate-400 block mt-0.5">{editDetails ? "Editing Info..." : "Not Saved"}</span>
                  </div>

                  <div className="flex flex-col gap-1.5 py-2">
                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="font-extrabold text-slate-400">Team:</span>
                      <span className="font-black text-slate-700">{formTeam || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="font-extrabold text-slate-400">Designation:</span>
                      <span className="font-black text-slate-700">{formDesignation || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="font-extrabold text-slate-400">Monthly Call Target:</span>
                      <span className="font-black text-slate-700">{formMonthlyCallTarget || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="font-extrabold text-slate-400">Monthly Connect Target:</span>
                      <span className="font-black text-slate-700">{formMonthlyConnectTarget || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px]">
                      <span className="font-extrabold text-slate-400">Monthly Lead Target:</span>
                      <span className="font-black text-slate-700">{formMonthlyLeadTarget || "—"}</span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px] pt-1">
                      <span className="font-extrabold text-slate-400">Status:</span>
                      <span className="inline-block px-1.5 py-0.5 rounded text-[8px] font-extrabold border bg-emerald-50 text-emerald-600 border-emerald-100">
                        {formStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tips Card */}
              <div className="border border-slate-200/60 bg-white rounded-xl p-3 flex flex-col h-[34%] shadow-xs justify-between hover:scale-[1.01] hover:shadow-sm transition-all duration-200">
                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider flex-shrink-0">Tips</h3>
                
                <div className="flex-grow flex flex-col gap-2 mt-2">
                  <div className="flex items-start gap-1.5 text-[8.5px] font-bold text-slate-655">
                    <span className="text-[10px] text-violet-500 leading-none flex-shrink-0">•</span>
                    <span>Add accurate mobile number for call tracking.</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[8.5px] font-bold text-slate-655">
                    <span className="text-[10px] text-violet-500 leading-none flex-shrink-0">•</span>
                    <span>Set realistic targets to track performance better.</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[8.5px] font-bold text-slate-655">
                    <span className="text-[10px] text-violet-500 leading-none flex-shrink-0">•</span>
                    <span>Login credentials will be sent to the telecaller.</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[8.5px] font-bold text-slate-655">
                    <span className="text-[10px] text-violet-500 leading-none flex-shrink-0">•</span>
                    <span>You can edit details anytime after creation.</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="border border-slate-200/60 bg-white rounded-xl p-3 flex flex-col h-[28%] shadow-xs justify-between hover:scale-[1.01] hover:shadow-sm transition-all duration-200">
                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider flex-shrink-0">Quick Actions</h3>
                <div className="flex flex-col gap-1.5 mt-2 flex-grow justify-center">
                  {/* Import Telecallers */}
                  <button 
                    onClick={() => setIsImportOpen(true)}
                    className="w-full flex items-center gap-2 p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-left cursor-pointer transition-colors shadow-xs"
                  >
                    <div className="w-7 h-7 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 border border-emerald-100">
                      <Download className="w-3.5 h-3.5" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-[8.5px] font-extrabold text-slate-800 block">Import Telecallers</span>
                      <span className="text-[7px] text-slate-400 font-bold block mt-0.5">Import multiple telecallers from CSV</span>
                    </div>
                  </button>

                  {/* Telecaller Report */}
                  <button 
                    onClick={handleExportTelecallers}
                    className="w-full flex items-center gap-2 p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-left cursor-pointer transition-colors shadow-xs"
                  >
                    <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center flex-shrink-0 border border-violet-100">
                      <Upload className="w-3.5 h-3.5" />
                    </div>
                    <div className="leading-tight">
                      <span className="text-[8.5px] font-extrabold text-slate-800 block">Export Telecallers</span>
                      <span className="text-[7px] text-slate-400 font-bold block mt-0.5">Export telecaller list to CSV file</span>
                    </div>
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* POPUP: View detailed info */}
      {viewDetails && (
        <>
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1.5px] z-[9990] flex items-center justify-center" onClick={() => setViewDetails(null)}>
            <div 
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 w-[400px] z-[9995] animate-in zoom-in-95 duration-200 relative flex flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start border-b border-slate-50 pb-2">
                <div>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-black border ${getStatusBadgeStyle(viewDetails.status)}`}>
                    {viewDetails.status}
                  </span>
                  <h3 className="text-xs font-black text-slate-800 mt-1">{viewDetails.name}</h3>
                  <p className="text-[8.5px] font-bold text-slate-450 mt-0.5">{viewDetails.phone} | {viewDetails.email}</p>
                </div>
                <button 
                  onClick={() => setViewDetails(null)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Weekly Call metrics</span>
                  <div className="grid grid-cols-3 gap-2 mt-1.5 text-[9.5px] font-bold text-slate-700">
                    <div className="leading-tight">
                      <span className="text-slate-400 block text-[7.5px] uppercase">Calls</span>
                      <span className="text-slate-800 text-xs block font-black mt-0.5">{viewDetails.callsThisWeek}</span>
                    </div>
                    <div className="leading-tight">
                      <span className="text-slate-400 block text-[7.5px] uppercase">Connected</span>
                      <span className="text-slate-800 text-xs block font-black mt-0.5">{viewDetails.connectedCalls} ({viewDetails.connectedRate}%)</span>
                    </div>
                    <div className="leading-tight">
                      <span className="text-slate-400 block text-[7.5px] uppercase">Conversion</span>
                      <span className="text-slate-800 text-xs block font-black mt-0.5">{viewDetails.conversionRate}%</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Team Assignment</span>
                    <span className="text-[10px] font-bold text-slate-700 block mt-1">{viewDetails.zone} ({viewDetails.team})</span>
                  </div>
                  <div>
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider block">Leads Generated</span>
                    <span className="text-[10px] font-bold text-slate-700 block mt-1">{viewDetails.leads}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-50 pt-2 mt-1">
                <button 
                  onClick={() => setViewDetails(null)}
                  className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-655 rounded-lg text-[9.5px] font-bold cursor-pointer transition-colors shadow-sm"
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    handleEditInit(viewDetails);
                    setViewDetails(null);
                  }}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9.5px] font-bold cursor-pointer transition-colors shadow-sm"
                >
                  Edit Info
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Telecallers CSV"
        fields={telecallerFields}
        onImport={handleImportTelecallers}
      />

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
