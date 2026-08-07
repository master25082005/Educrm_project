"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { Download } from "lucide-react";
import {
  Search,
  Plus,
  Upload,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Phone,
  Mail,
  UserCheck,
  Users,
  TrendingUp,
  MoreVertical,
  Pencil,
  Trash2,
  AlertCircle,
  Info,
  Clock,
  Briefcase,
  Layers,
  ShieldAlert,
  Building,
  User,
  Shield,
  Eye,
  Camera,
  FileText,
  MoreHorizontal,
  Key,
  Lock,
  ShieldCheck,
} from "lucide-react";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "Counsellor" | "Senior Counsellor" | "Team Lead" | "Marketing Executive" | "Admission Manager" | "Super Admin" | "Telecaller" | "Trainer" | "Student" | "Institute Owner" | "Institute Admin" | "Branch Manager" | "Accountant";
  department: "Admissions" | "MBA Programs" | "Engineering" | "Marketing" | "IT" | "BBA Programs" | "Finance" | "Management" | "Academics";
  status: "Active" | "Inactive";
  lastLogin: string;
  avatar: string;
  dateOfJoining: string;
  reportingTo: string;
  campus: string;
  accessLevel: "Full Access" | "Custom Access" | "View Only";
  programAccess: string;
}

import { supabase } from "@/lib/supabaseClient";
import { createClient } from "@supabase/supabase-js";

function UsersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchQuery = searchParams?.get("search") || "";

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const userFields: FieldDefinition[] = [
    { key: "name", label: "User Full Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "role", label: "Role", defaultValue: "Counsellor" },
    { key: "department", label: "Department", defaultValue: "Admissions" },
    { key: "status", label: "Status (Active/Inactive)", defaultValue: "Active" },
    { key: "campus", label: "Campus Location", defaultValue: "Main Campus" },
    { key: "accessLevel", label: "Access Level (Full Access/Custom Access/View Only)", defaultValue: "Custom Access" },
    { key: "programAccess", label: "Program Access", defaultValue: "All Programs" }
  ];

  const getCleanInitials = (name?: string, avatar?: string) => {
    if (avatar && typeof avatar === "string" && !avatar.startsWith("PWD:") && avatar.length <= 3) {
      return avatar.toUpperCase();
    }
    if (!name) return "U";
    const parts = String(name).trim().split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return String(name).trim().slice(0, 2).toUpperCase();
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data) {
        const mapped: UserRecord[] = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          phone: row.phone,
          role: row.role as any,
          department: row.department as any,
          status: row.status as any,
          lastLogin: row.last_login || "Never",
          avatar: getCleanInitials(row.name, row.avatar || row.avatar_url),
          dateOfJoining: row.date_of_joining,
          reportingTo: row.reporting_to_id || "System Admin",
          campus: row.campus,
          accessLevel: row.access_level as any,
          programAccess: row.program_access
        }));
        setUsers(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching users:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImportUsers = async (data: any[]) => {
    const newUsers = data.map((item, idx) => ({
      id: `USR-2025-${String(Date.now() + idx).slice(-3)}`,
      name: item.name,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@educrm.com`,
      phone: item.phone,
      role: item.role || "Counsellor",
      department: item.department || "Admissions",
      status: item.status || "Active",
      last_login: "Never",
      avatar: item.name ? item.name.split(" ").map((n: string) => n[0]).join("").toUpperCase() : "U",
      date_of_joining: new Date().toISOString().split('T')[0],
      reporting_to_id: "USR-AM-01",
      campus: item.campus || "Main Campus",
      access_level: item.accessLevel || "Custom Access",
      program_access: item.programAccess || "All Programs"
    }));

    try {
      const { error } = await supabase.from("users").insert(newUsers);
      if (error) throw error;
      addToast(`${newUsers.length} users imported successfully!`);
    } catch (err: any) {
      addToast(`Import error: ${err.message}`, "error");
    }
  };

  const handleExportUsers = () => {
    const exportHeaders = [
      { key: "id", label: "User ID" },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "role", label: "Role" },
      { key: "department", label: "Department" },
      { key: "status", label: "Status" },
      { key: "lastLogin", label: "Last Login" },
      { key: "dateOfJoining", label: "Date of Joining" },
      { key: "campus", label: "Campus" },
      { key: "accessLevel", label: "Access Level" },
      { key: "programAccess", label: "Program Access" }
    ];
    exportToCSV(users, exportHeaders, "Users_export.csv");
    addToast("Users exported successfully!", "success");
  };
  const [viewMode, setViewMode] = useState<"list" | "add">("list");

  // Filtering States
  const [roleFilter, setRoleFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [tableSearch, setTableSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8); // Fits without vertical scrollbar
  const [isMounted, setIsMounted] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  // Modals States
  const [viewPopupItem, setViewPopupItem] = useState<UserRecord | null>(null);
  const [editPopupItem, setEditPopupItem] = useState<UserRecord | null>(null);

  // Toast notifications
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  // Form field states
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCountryCode, setFormCountryCode] = useState("+91");
  const [formPhone, setFormPhone] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formConfirmPassword, setFormConfirmPassword] = useState("");
  const [formStatus, setFormStatus] = useState<"Active" | "Inactive">("Active");
  const [formDateOfJoining, setFormDateOfJoining] = useState("2025-05-22");

  const [formRole, setFormRole] = useState<UserRecord["role"]>("Telecaller");
  const [formDept, setFormDept] = useState<UserRecord["department"]>("Admissions");
  const [formReportingTo, setFormReportingTo] = useState("");
  const [formCampus, setFormCampus] = useState("Main Campus");
  const [formProgramAccess, setFormProgramAccess] = useState("All Programs");
  // action menu 
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [formAccessLevel, setFormAccessLevel] = useState<UserRecord["accessLevel"]>("Custom Access");
  const [formModules, setFormModules] = useState<string[]>([
    "Leads", "Enquiries", "Applications", "Admissions", "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
  ]);

  useEffect(() => {
    setIsMounted(true);
    fetchUsers();

    const channel = supabase
      .channel("users-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        () => fetchUsers()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, deptFilter, statusFilter]);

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

  const handleResetFilters = () => {
    setRoleFilter("All");
    setDeptFilter("All");
    setStatusFilter("All");
    handleTableSearchChange("");
    addToast("All table filters reset successfully", "info");
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) {
      addToast("Please enter Full Name", "warning");
      return;
    }
    if (!formEmail) {
      addToast("Please enter Email Address", "warning");
      return;
    }
    if (!formPhone) {
      addToast("Please enter Phone Number", "warning");
      return;
    }
    if (formPassword && formPassword !== formConfirmPassword) {
      addToast("Passwords do not match", "warning");
      return;
    }

    try {
      const emailClean = formEmail.trim().toLowerCase();
      const pwdClean = formPassword.trim();

      // 1. SignUp in Supabase Auth if password provided (using non-persisting client)
      if (pwdClean) {
        try {
          const tempClient = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xyz.supabase.co",
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJ...",
            { auth: { persistSession: false } }
          );
          await tempClient.auth.signUp({
            email: emailClean,
            password: pwdClean,
            options: {
              data: {
                name: formName,
                role: formRole
              }
            }
          });
        } catch (authErr) {
          console.warn("Auth signup notice:", authErr);
        }
      }

      const { data: { user: authUser } } = await supabase.auth.getUser();
      const currentUserId = authUser?.id || "USR-AM-01";
      const currentUserName = authUser?.user_metadata?.name || "Admission Manager";

      // 2. Insert into users table
      const { error } = await supabase
        .from("users")
        .insert({
          id: `USR-2025-${Math.floor(100 + Math.random() * 900)}`,
          name: formName,
          email: emailClean,
          phone: `${formCountryCode} ${formPhone}`,
          role: formRole,
          department: formDept,
          status: formStatus,
          last_login: "Never Logged In",
          avatar: formName.split(" ").map(w => w[0]).join("").toUpperCase() || "U",
          date_of_joining: formDateOfJoining,
          created_by_id: currentUserId,
          reporting_to_id: currentUserId,
          campus: formCampus,
          access_level: formAccessLevel,
          program_access: formProgramAccess
        });

      if (error) throw error;

      // 3. Sync to students table if role is Student
      if (formRole === "Student") {
        const studentId = `ENR-2025-${Math.floor(1000 + Math.random() * 9000)}`;
        await supabase.from("students").insert({
          name: formName,
          username: studentId,
          course: "General Program",
          batch: "Default Batch",
          status: formStatus,
          phone: `${formCountryCode} ${formPhone}`,
          email: emailClean,
          avatar_url: pwdClean ? `PWD:${pwdClean}` : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
          admission_date: new Date().toLocaleDateString("en-GB")
        });
      }

      // 4. Sync to telecallers table if role is Telecaller
      if (formRole === "Telecaller") {
        await supabase.from("telecallers").insert({
          name: formName,
          email: emailClean,
          phone: `${formCountryCode} ${formPhone}`,
          status: formStatus,
          avatar: pwdClean ? `PWD:${pwdClean}` : null
        });
      }

      addToast("User account & portal credentials created successfully!", "success");
      await fetchUsers();
    } catch (err: any) {
      addToast(`Error creating user: ${err.message}`, "error");
      console.log(`Error creating user: ${err.message}`, "error")
    }

    // Reset Form Fields
    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormPassword("");
    setFormConfirmPassword("");
    setFormStatus("Active");
    setFormDateOfJoining("2025-05-22");
    setFormRole("Student");
    setFormDept("Admissions");
    setFormReportingTo("");
    setFormCampus("Main Campus");
    setFormProgramAccess("All Programs");
    setFormAccessLevel("Custom Access");
    setViewMode("list");
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.status === "Active").length;
    const newThisMonth = users.filter(u => {
      if (!u.dateOfJoining) return false;
      const joined = new Date(u.dateOfJoining);
      const now = new Date();
      return joined.getMonth() === now.getMonth() && joined.getFullYear() === now.getFullYear();
    }).length;
    const roles = new Set(users.map(u => u.role)).size;
    const depts = new Set(users.map(u => u.department)).size;
    return { total, active, newThisMonth, roles, depts };
  }, [users]);

  // Filter application
  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      // Role Filter
      if (roleFilter !== "All" && item.role !== roleFilter) return false;
      // Department Filter
      if (deptFilter !== "All" && item.department !== deptFilter) return false;
      // Status Filter
      if (statusFilter !== "All" && item.status !== statusFilter) return false;

      // Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.role.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, searchQuery, roleFilter, deptFilter, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const getPaginatorRange = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 2) pages.push("...");
      if (currentPage !== 1 && currentPage !== totalPages) {
        pages.push(currentPage);
      } else if (currentPage === 1) {
        pages.push(2);
      } else if (currentPage === totalPages) {
        pages.push(totalPages - 1);
      }
      if (currentPage < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "Super Admin":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Admission Manager":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "Team Lead":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Senior Counsellor":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Marketing Executive":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-violet-50 text-violet-700 border-violet-100";
    }
  };

  const getAvatarStyle = (avatar: string) => {
    const colors: Record<string, string> = {
      NS: "bg-blue-50 text-blue-600 border-blue-100",
      AK: "bg-purple-50 text-purple-600 border-purple-100",
      PS: "bg-pink-50 text-pink-600 border-pink-100",
      RM: "bg-amber-50 text-amber-600 border-amber-100",
      SP: "bg-teal-50 text-teal-600 border-teal-100",
      VJ: "bg-rose-50 text-rose-600 border-rose-100",
      AV: "bg-emerald-50 text-emerald-600 border-emerald-100",
      RD: "bg-indigo-50 text-indigo-600 border-indigo-100",
      SA: "bg-violet-50 text-violet-600 border-violet-100",
      KN: "bg-cyan-50 text-cyan-600 border-cyan-100"
    };
    return colors[avatar] || "bg-slate-50 text-slate-600 border-slate-100";
  };

  const toggleModuleSelection = (module: string) => {
    setFormModules(prev => 
      prev.includes(module) ? prev.filter(m => m !== module) : [...prev, module]
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-[11px] overflow-y-auto leading-tight font-sans relative">
      
      {/* Toast Notification System */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100]">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[12.5px] animate-slide-in ${
            toast.type === "success"
              ? "bg-emerald-600 border-emerald-500"
              : toast.type === "warning"
              ? "bg-amber-600 border-amber-500"
              : "bg-blue-600 border-blue-500"
          }`}>
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-85 text-white/80 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {viewMode === "list" ? (
        /* ==================== DASHBOARD LIST VIEW ==================== */
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-3">
          
          {/* HEADER ROW */}
          <div className="flex justify-between items-center flex-shrink-0">
            <div>
              <h1 className="text-[16px] font-extrabold text-slate-800 leading-none">Users</h1>
              <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide font-sans">Manage system users, their roles and access permissions.</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                Import Users
              </button>
              <button 
                onClick={handleExportUsers}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-655 font-bold rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm text-[9.5px]"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                Export Users
              </button>
              <button 
                onClick={() => setViewMode("add")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer shadow-sm text-[9.5px]"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                Add User
              </button>
            </div>
          </div>

          {/* KPI METRIC ROW */}
          <div className="grid grid-cols-5 gap-3 flex-shrink-0">
            {/* KPI 1: Total Users */}
            <div 
              onClick={() => setStatusFilter("All")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center border border-violet-100/60 shadow-sm flex-shrink-0">
                <Users className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Total Users</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.total}</span>
                <span className="text-emerald-600 text-[8.5px] font-bold block">▲ 12.5% <span className="text-slate-400 font-normal">vs last month</span></span>
              </div>
              
            </div>

            {/* KPI 2: Active Users */}
            <div 
              onClick={() => setStatusFilter("Active")}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100/60 shadow-sm flex-shrink-0">
                <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Active Users</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.active}</span>
                <span className="text-slate-450 text-[8.5px] font-bold block">87.5% <span className="text-slate-400 font-normal">of total users</span></span>
              </div>
              
            </div>

            {/* KPI 3: New This Month */}
            <div 
              onClick={() => { setStatusFilter("All"); addToast("Filtered view by new user accounts", "info"); }}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100/60 shadow-sm flex-shrink-0">
                <Calendar className="w-4.5 h-4.5 text-amber-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">New This Month</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.newThisMonth}</span>
                <span className="text-emerald-600 text-[8.5px] font-bold block">▲ 33.3% <span className="text-slate-400 font-normal">vs last month</span></span>
              </div>
              
            </div>

            {/* KPI 4: Roles */}
            <div 
              onClick={() => { setRoleFilter("All"); addToast("Filtered table by all roles", "info"); }}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100/60 shadow-sm flex-shrink-0">
                <Briefcase className="w-4.5 h-4.5 text-blue-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Roles</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.roles}</span>
                <span className="text-slate-400 text-[8.5px] font-bold block">System roles created</span>
              </div>
              
            </div>

            {/* KPI 5: Departments */}
            <div 
              onClick={() => { setDeptFilter("All"); addToast("Filtered table by all departments", "info"); }}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-start gap-3 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-indigo-400 hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] hover:scale-[1.02] cursor-pointer"
            >
                <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100/60 shadow-sm flex-shrink-0">
                <Layers className="w-4.5 h-4.5 text-indigo-600" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Departments</span>
                <span className="text-[14px] font-semibold text-slate-800 block leading-tight">{stats.depts}</span>
                <span className="text-slate-400 text-[8.5px] font-bold block">Across all roles</span>
              </div>
            
            </div>
          </div>

          {/* TABLE CONTAINER CARD */}
          <div className="flex-grow min-h-0 bg-white border border-slate-100 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            
            {/* SEARCH AND FILTERS BAR */}
            <div className="flex items-center justify-between gap-3 p-2.5 border-b border-slate-50 bg-slate-50/20 flex-shrink-0 flex-wrap">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email or phone..."
                  value={tableSearch}
                  onChange={(e) => handleTableSearchChange(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-[9.5px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
                {tableSearch && (
                  <button
                    onClick={() => handleTableSearchChange("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer hover:bg-slate-50"
                >
                  <option value="All">All Roles</option>
                  <option value="Student">Student</option>
                  <option value="Telecaller">Telecaller</option>
                  <option value="Counsellor">Counsellor</option>
                  <option value="Senior Counsellor">Senior Counsellor</option>
                  <option value="Team Lead">Team Lead</option>
                  <option value="Marketing Executive">Marketing Executive</option>
                  <option value="Admission Manager">Admission Manager</option>
                  <option value="Super Admin">Super Admin</option>
                </select>

                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer hover:bg-slate-50"
                >
                  <option value="All">All Departments</option>
                  <option value="Admissions">Admissions</option>
                  <option value="MBA Programs">MBA Programs</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="IT">IT</option>
                  <option value="BBA Programs">BBA Programs</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer hover:bg-slate-50"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

                {(roleFilter !== "All" || deptFilter !== "All" || statusFilter !== "All" || tableSearch) && (
                  <button
                    onClick={handleResetFilters}
                    className="text-[9px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 border border-blue-100 hover:border-blue-200 bg-blue-50/50 hover:bg-blue-50 px-2 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Filter className="w-3 h-3" /> Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* TABLE CONTAINER - Height compliance constraints */}
            <div className="flex-grow overflow-hidden min-h-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[8.5px] font-extrabold tracking-wider bg-slate-50/30">
                    <th className="py-2.5 px-4 w-[40px]">
                      <input
                        type="checkbox"
                        checked={
                          paginatedUsers.length > 0 &&
                          paginatedUsers.every((u) => selectedUserIds.includes(u.id))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            const pageIds = paginatedUsers.map((u) => u.id);
                            setSelectedUserIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                          } else {
                            const pageIds = new Set(paginatedUsers.map((u) => u.id));
                            setSelectedUserIds((prev) => prev.filter((id) => !pageIds.has(id)));
                          }
                        }}
                        className="rounded border-slate-350 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Department</th>
                    <th className="px-4 py-2.5">Email</th>
                    <th className="px-4 py-2.5">Phone</th>
                    <th className="px-4 py-2.5 w-[85px]">Status</th>
                    <th className="px-4 py-2.5 w-[140px]">Last Login</th>
                    <th className="px-4 py-2.5 w-[75px] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedUsers.map((item) => (
                    <tr 
                      key={item.id}
                      onClick={() => setViewPopupItem(item)}
                      className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer group"
                    >
                      <td className="py-2.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedUserIds.includes(item.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.checked) {
                              setSelectedUserIds((prev) => [...prev, item.id]);
                            } else {
                              setSelectedUserIds((prev) => prev.filter((id) => id !== item.id));
                            }
                          }}
                          className="rounded border-slate-350 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-6.5 h-6.5 rounded-full border flex items-center justify-center font-bold text-[10px] flex-shrink-0 ${getAvatarStyle(item.avatar)}`}>
                            {getCleanInitials(item.name, item.avatar)}
                          </div>
                          <div className="min-w-0 leading-tight">
                            <span className="font-extrabold text-slate-800 block truncate group-hover:text-blue-600 transition-colors">{item.name}</span>
                            <span className="text-[8.5px] text-slate-400 block font-semibold truncate mt-0.5">{item.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[8.5px] font-extrabold border ${getRoleBadgeStyle(item.role)}`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 font-bold">{item.department}</td>
                      <td className="px-4 py-2.5 text-slate-500 font-medium">{item.email}</td>
                      <td className="px-4 py-2.5 text-slate-500 font-semibold">{item.phone}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`}></span>
                          <span className={`font-bold text-[9px] ${item.status === "Active" ? "text-emerald-700" : "text-rose-700"}`}>{item.status}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-400 font-bold">{item.lastLogin}</td>
                      <td className="px-4 py-2.5 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                              className="p-1 border border-slate-200/80 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-sm bg-white"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>

                            {activeDropdownId === item.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                <div className="absolute right-4 top-8 bg-white border border-slate-100 rounded-xl shadow-lg p-1.5 z-20 w-32 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                  <button 
                                    onClick={() => {
                                      setViewPopupItem(item);
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" /> View
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setEditPopupItem({ ...item });
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-slate-400" /> Edit
                                  </button>
                                  <button 
                                    onClick={async () => {
                                      try {
                                        const { error } = await supabase.from("users").delete().eq("id", item.id);
                                        if (error) throw error;
                                        setUsers((prev) => prev.filter((u) => u.id !== item.id));
                                        addToast(`Deleted user ${item.id}`, "success");
                                      } catch (err: any) {
                                        addToast(`Error deleting user: ${err.message}`, "error");
                                      }
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-450" /> Delete
                                  </button>
                                  <button 
                                    onClick={() => {
                                      addToast(`Downloading PDF report for ${item.id}`, "success");
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[9.5px] transition-colors"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-slate-400" /> Download PDF
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                    </tr>
                  ))}
                  {paginatedUsers.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-slate-400 font-bold">
                        No system users found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATOR CONTROLS */}
            <div className="p-2.5 border-t border-slate-100 bg-slate-50/10 flex justify-between items-center flex-shrink-0 bg-white">
              <span className="text-[9.5px] text-slate-400 font-bold">
                Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
              </span>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-3 h-3 text-slate-500" />
                  </button>

                  {getPaginatorRange().map((p, idx) => (
                    <button
                      key={idx}
                      disabled={p === "..."}
                      onClick={() => typeof p === "number" && setCurrentPage(p)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                        p === currentPage
                          ? "bg-blue-600 text-white shadow-sm"
                          : p === "..."
                          ? "text-slate-400 cursor-default"
                          : "text-slate-600 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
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
                  className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-600 focus:outline-none cursor-pointer"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={15}>15 / page</option>
                </select>
              </div>
            </div>

            {/* TIP BOTTOM BAR */}
            <div className="px-4 py-2 bg-[#f8fafc] border-t border-slate-100 text-[9px] text-slate-450 font-bold flex items-center gap-1.5 flex-shrink-0">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              <span>Tip: You can manage user roles and permissions from the Roles & Permissions section.</span>
            </div>

          </div>

        </div>
      ) : (
        /* ==================== ADD USER WIZARD VIEW ==================== */
        <div className="flex-grow flex flex-col min-h-0 overflow-hidden bg-slate-50/40">
          
          {/* HEADER ACTION BAR */}
          <div className="flex justify-between items-center px-4 py-3 bg-white border-b border-slate-100 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                  <span className="hover:text-slate-600 cursor-pointer" onClick={() => setViewMode("list")}>Users</span>
                  <span>&gt;</span>
                  <span className="text-slate-700">Add User</span>
                </div>
                <h1 className="text-[15px] font-bold text-slate-800 mt-0.5 leading-none">Add User</h1>
                <p className="text-[9.5px] text-slate-400 font-bold mt-1 tracking-wide">Create a new user and set their role, department and access permissions.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold rounded-lg cursor-pointer transition-colors shadow-sm text-[9.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSaveUser}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[9.5px]"
              >
                Save User
              </button>
            </div>
          </div>

          {/* TWO-COLUMN FORM LAYOUT */}
          <div className="flex-grow flex min-h-0 overflow-hidden p-4 gap-4">
            
            {/* WIZARD LEFT SIDEBAR: STEPS */}
            <div className="w-[200px] bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col gap-4 flex-shrink-0 h-fit">
              <div className="relative pl-7 space-y-4">
                {/* Connector line */}
                <div className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-slate-100"></div>

                {/* Step 1 */}
                <div className="relative flex items-start gap-3 text-[9.5px]">
                  <div className="absolute -left-7 w-5 h-5 rounded-full bg-blue-600 border border-blue-600 text-white font-extrabold text-[9px] flex items-center justify-center z-10">
                    1
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-800 leading-tight">Basic Information</div>
                    <div className="text-[8.5px] text-slate-400 font-bold mt-0.5">Enter user&apos;s personal details</div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative flex items-start gap-3 text-[9.5px]">
                  <div className="absolute -left-7 w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 font-extrabold text-[9px] flex items-center justify-center z-10">
                    2
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-655 leading-tight">Role & Department</div>
                    <div className="text-[8.5px] text-slate-400 font-bold mt-0.5">Assign role and department</div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative flex items-start gap-3 text-[9.5px]">
                  <div className="absolute -left-7 w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 font-extrabold text-[9px] flex items-center justify-center z-10">
                    3
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-655 leading-tight">Permissions</div>
                    <div className="text-[8.5px] text-slate-400 font-bold mt-0.5">Set access permissions</div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative flex items-start gap-3 text-[9.5px]">
                  <div className="absolute -left-7 w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 font-extrabold text-[9px] flex items-center justify-center z-10">
                    4
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-655 leading-tight">Review & Confirm</div>
                    <div className="text-[8.5px] text-slate-400 font-bold mt-0.5">Review details and create user</div>
                  </div>
                </div>
              </div>
            </div>

            {/* WIZARD CENTER PANEL: FORM (Scrollable itself) */}
            <form 
              onSubmit={handleSaveUser} 
              className="flex-1 bg-white border border-slate-100 rounded-2xl p-4 space-y-4 overflow-hiddenshadow-sm min-h-0 text-[10px]"
            >
              
              {/* 1. BASIC INFORMATION */}
              <div className="space-y-2">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  1. Basic Information
                </h3>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Full Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Email Address <span className="text-rose-500">*</span></label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Phone Number <span className="text-rose-500">*</span></label>
                    <div className="flex gap-1.5">
                      <select
                        value={formCountryCode}
                        onChange={(e) => setFormCountryCode(e.target.value)}
                        className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-1 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                      </select>
                      <input
                        type="tel"
                        placeholder="Enter phone number"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        className="flex-1 bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 block">Profile Picture</label>
                    <div 
                      onClick={() => addToast("Mock profile photo select loaded", "info")}
                      className="w-15 h-15 border border-dashed border-slate-200 bg-slate-50/30 hover:bg-blue-50/10 hover:border-blue-200 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all"
                    >
                      <Camera className="w-4 h-4 text-slate-400 mb-1" />
                      <span className="text-[7.5px] font-extrabold text-blue-600">Upload Photo</span>
                      <span className="text-[6.5px] text-slate-400 mt-0.5">JPG, PNG up to 2MB</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-600 block">Status <span className="text-rose-500">*</span></label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-600 block">Date of Joining <span className="text-rose-500">*</span></label>
                    <input
                      type="date"
                      value={formDateOfJoining}
                      onChange={(e) => setFormDateOfJoining(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 2. ROLE & DEPARTMENT */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  2. Role & Department
                </h3>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Role <span className="text-rose-500">*</span></label>
                    <select
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value as any)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="Student">Student</option>
                      <option value="Telecaller">Telecaller</option>
                      <option value="Counsellor">Counsellor</option>
                      <option value="Senior Counsellor">Senior Counsellor</option>
                      <option value="Team Lead">Team Lead</option>
                      <option value="Marketing Executive">Marketing Executive</option>
                      <option value="Admission Manager">Admission Manager</option>
                      <option value="Accountant">Accountant</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Department <span className="text-rose-500">*</span></label>
                    <select
                      value={formDept}
                      onChange={(e) => setFormDept(e.target.value as any)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="Admissions">Admissions</option>
                      <option value="MBA Programs">MBA Programs</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Marketing">Marketing</option>
                      <option value="IT">IT</option>
                      <option value="BBA Programs">BBA Programs</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Reporting To</label>
                    <select
                      value={formReportingTo}
                      onChange={(e) => setFormReportingTo(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Select reporting manager (optional)</option>
                      <option value="Rohan Das">Rohan Das</option>
                      <option value="System Admin">System Admin</option>
                      <option value="Rahul Mehta">Rahul Mehta</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 col-span-2">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Campus <span className="text-rose-500">*</span></label>
                    <select
                      value={formCampus}
                      onChange={(e) => setFormCampus(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                      required
                    >
                      <option value="Main Campus">Main Campus</option>
                      <option value="South Campus">South Campus</option>
                      <option value="North Campus">North Campus</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">Program Access (Optional)</label>
                    <select
                      value={formProgramAccess}
                      onChange={(e) => setFormProgramAccess(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="All Programs">All Programs</option>
                      <option value="MBA Only">MBA Only</option>
                      <option value="Engineering Only">Engineering Only</option>
                      <option value="Medical Only">Medical Only</option>
                    </select>
                  </div>
                </div>

                {/* Portal Login Credentials Card */}
                <div className="bg-violet-50/60 border border-violet-100 rounded-xl p-3 space-y-2 mt-2">
                  <div className="flex items-center gap-1.5 border-b border-violet-100 pb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-violet-600 flex-shrink-0" />
                    <span className="font-extrabold text-[10px] text-violet-800 uppercase tracking-wider">
                      Portal Login Credentials
                    </span>
                    <span className="ml-auto text-[8px] font-bold text-violet-600 bg-violet-100 px-1.5 py-0.5 rounded-full">
                      Used for {formRole} login
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 text-[9px] block">Login Password</label>
                      <div className="relative">
                        <Lock className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          placeholder="Min 6 characters"
                          value={formPassword}
                          onChange={(e) => setFormPassword(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-[9.5px] text-slate-800 font-bold focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 text-[9px] block">Confirm Password</label>
                      <div className="relative">
                        <Lock className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          placeholder="Re-enter password"
                          value={formConfirmPassword}
                          onChange={(e) => setFormConfirmPassword(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-[9.5px] text-slate-800 font-bold focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. PERMISSIONS */}
              <div className="space-y-2 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">
                  3. Permissions
                </h3>

                <div className="grid grid-cols-3 gap-4">
                  {/* Left Column: Access Level Select */}
                  <div className="space-y-2 border-r border-slate-100 pr-4">
                    <label className="font-bold text-slate-600 block">Access Level <span className="text-rose-500">*</span></label>
                    
                    <div className="space-y-3 pt-1">
                      {/* Full Access */}
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          name="accessLevel"
                          value="Full Access"
                          checked={formAccessLevel === "Full Access"}
                          onChange={() => setFormAccessLevel("Full Access")}
                          className="mt-0.5 border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <div>
                          <span className="font-extrabold text-slate-800 leading-tight block">Full Access</span>
                          <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-tight">User will have access to all modules and features</span>
                        </div>
                      </label>

                      {/* Custom Access */}
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          name="accessLevel"
                          value="Custom Access"
                          checked={formAccessLevel === "Custom Access"}
                          onChange={() => setFormAccessLevel("Custom Access")}
                          className="mt-0.5 border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <div>
                          <span className="font-extrabold text-slate-800 leading-tight block">Custom Access</span>
                          <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-tight">User will have specific module and feature access</span>
                        </div>
                      </label>

                      {/* View Only */}
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          name="accessLevel"
                          value="View Only"
                          checked={formAccessLevel === "View Only"}
                          onChange={() => setFormAccessLevel("View Only")}
                          className="mt-0.5 border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <div>
                          <span className="font-extrabold text-slate-800 leading-tight block">View Only</span>
                          <span className="text-[8.5px] text-slate-400 font-bold block mt-0.5 leading-tight">User will have read-only access</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Center & Right Column: Modules List */}
                  <div className="col-span-2 space-y-2">
                    <label className="font-bold text-slate-600 block">Modules</label>
                    <div className="grid grid-cols-2 gap-2 pt-1.5">
                      {[
                        "Leads", "Enquiries", "Applications", "Admissions", 
                        "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
                      ].map((mod) => (
                        <label key={mod} className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-50 transition-colors">
                          <input
                            type="checkbox"
                            checked={formModules.includes(mod)}
                            onChange={() => toggleModuleSelection(mod)}
                            disabled={formAccessLevel === "Full Access" || formAccessLevel === "View Only"}
                            className="rounded border-slate-350 text-blue-600 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                          />
                          <span className="font-bold text-slate-700">{mod}</span>
                        </label>
                      ))}
                    </div>
                    
                    <button 
                      type="button"
                      onClick={() => addToast("Custom permissions settings opened", "info")}
                      className="text-[9px] font-extrabold text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-2.5 cursor-pointer"
                    >
                      <Shield className="w-3 h-3" /> Customize Permissions
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. REVIEW & CONFIRM */}
              <div className="space-y-1 pt-1">
                <h3 className="text-[10.5px] font-extrabold text-blue-700 uppercase tracking-wider border-b border-slate-100 pb-1">
                  4. Review & Confirm
                </h3>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="text-[9.5px] text-slate-500 leading-relaxed font-semibold">
                    Please review all the details before creating the user. By saving, this user account will be generated on the system and credentials will be dispatched to their primary email address.
                  </p>
                </div>
              </div>

            </form>

            {/* WIZARD RIGHT SIDEBAR: PREVIEW & SUMMARIES */}
            <div className="w-[240px] flex flex-col gap-3 min-h-0 overflow-hidden flex-shrink-0">
              
              {/* USER SUMMARY CARD */}
              <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm flex-shrink-0">
                <span className="font-extrabold text-slate-800 text-[10px] uppercase tracking-wider block mb-2.5 border-b border-slate-50 pb-1">
                  User Summary
                </span>

                <div className="space-y-2.5 text-[9.5px]">
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Full Name</span>
                    <span className="text-slate-800 font-extrabold truncate max-w-[130px]">{formName || "-"}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Email</span>
                    <span className="text-slate-700 font-bold truncate max-w-[130px]">{formEmail || "-"}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Phone</span>
                    <span className="text-slate-700 font-bold">{formPhone ? `${formCountryCode} ${formPhone}` : "-"}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Role</span>
                    <span className="text-slate-850 font-bold">{formRole}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Department</span>
                    <span className="text-slate-850 font-bold">{formDept}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Campus</span>
                    <span className="text-slate-850 font-bold">{formCampus}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Status</span>
                    <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold border ${formStatus === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}>
                      {formStatus}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Access Level</span>
                    <span className="text-slate-850 font-bold">{formAccessLevel}</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Date of Joining</span>
                    <span className="text-slate-850 font-bold">
                      {formDateOfJoining ? new Date(formDateOfJoining).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "-"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-slate-400 font-bold">Reporting To</span>
                    <span className="text-slate-850 font-bold truncate max-w-[130px]">{formReportingTo || "-"}</span>
                  </div>
                </div>
              </div>

              {/* POST-SAVE INFO NOTE */}
              <div className="p-3 bg-blue-50/60 border border-blue-100/40 rounded-2xl flex gap-2.5 items-start shadow-sm flex-shrink-0">
                <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-[9.5px] font-bold text-blue-700 leading-normal">
                  Once created, the user will receive a welcome email with login credentials.
                </p>
              </div>

              {/* BOTTOM ACTIONS CANCEL/SAVE */}
              <div className="mt-auto bg-white border border-slate-100 rounded-2xl p-2.5 flex justify-between items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className="flex-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-655 font-bold rounded-lg cursor-pointer transition-all text-[9.5px] text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSaveUser}
                  className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer transition-all text-[9.5px] text-center"
                >
                  Save User
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* POPUP MODALS */}
      {/* View User Popup Modal */}
      {viewPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{viewPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">User Account Details</h3>
              </div>
              <button onClick={() => setViewPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Content */}
            <div className="p-4 space-y-3.5 text-[10px] overflow-y-auto max-h-[350px]">
              <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                <div className={`w-10 h-10 rounded-full border flex items-center justify-center font-bold text-[13px] ${getAvatarStyle(viewPopupItem.avatar)}`}>
                  {getCleanInitials(viewPopupItem.name, viewPopupItem.avatar)}
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="font-extrabold text-[12.5px] text-slate-800 block truncate">{viewPopupItem.name}</span>
                  <span className="text-[9px] font-extrabold border px-2 py-0.5 rounded bg-slate-100 text-slate-600 mt-1 inline-block">{viewPopupItem.role}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-slate-450 font-bold uppercase tracking-wider text-[8px] block">Email Address</label>
                  <span className="text-slate-800 font-extrabold text-[10px] block mt-0.5">{viewPopupItem.email}</span>
                </div>
                <div>
                  <label className="text-slate-450 font-bold uppercase tracking-wider text-[8px] block">Contact Phone</label>
                  <span className="text-slate-800 font-extrabold text-[10px] block mt-0.5">{viewPopupItem.phone}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Department</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.department}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Campus</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.campus}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Date of Joining</label>
                  <span className="text-slate-705 font-semibold block mt-0.5">
                    {viewPopupItem.dateOfJoining ? new Date(viewPopupItem.dateOfJoining).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "-"}
                  </span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Reporting Manager</label>
                  <span className="text-slate-700 font-bold block mt-0.5">{viewPopupItem.reportingTo}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Access Level</label>
                  <span className="text-slate-700 font-extrabold block mt-0.5">{viewPopupItem.accessLevel}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Program Access</label>
                  <span className="text-slate-700 font-semibold block mt-0.5">{viewPopupItem.programAccess}</span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Account Status</label>
                  <span className={`px-2.5 py-0.5 rounded-full text-[8.5px] font-extrabold border inline-block mt-0.5 ${viewPopupItem.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}>
                    {viewPopupItem.status}
                  </span>
                </div>
                <div>
                  <label className="text-slate-455 font-bold uppercase tracking-wider text-[8px] block">Last Logged In</label>
                  <span className="text-slate-600 font-bold block mt-0.5">{viewPopupItem.lastLogin}</span>
                </div>
              </div>
            </div>
            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-4 py-2.5 flex justify-end">
              <button onClick={() => setViewPopupItem(null)} className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg cursor-pointer transition-colors text-[10px]">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Popup Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-md shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-slate-50 border-b border-slate-100">
              <div>
                <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">{editPopupItem.id}</span>
                <h3 className="text-[12.5px] font-bold text-slate-800 mt-1">Edit User Details</h3>
              </div>
              <button onClick={() => setEditPopupItem(null)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Content */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const { error } = await supabase
                  .from("users")
                  .update({
                    name: editPopupItem.name,
                    email: editPopupItem.email,
                    phone: editPopupItem.phone,
                    role: editPopupItem.role,
                    department: editPopupItem.department,
                    status: editPopupItem.status,
                    campus: editPopupItem.campus,
                    access_level: editPopupItem.accessLevel,
                    reporting_to_id: editPopupItem.reportingTo || "USR-AM-01"
                  })
                  .eq("id", editPopupItem.id);

                if (error) throw error;
                addToast(`User details updated!`, "success");
              } catch (err: any) {
                addToast(`Error updating user: ${err.message}`, "error");
              }
              setEditPopupItem(null);
            }} className="p-4 space-y-3 text-[10px] overflow-y-auto max-h-[360px]">
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Full Name</label>
                <input
                  type="text"
                  value={editPopupItem.name}
                  onChange={(e) => setEditPopupItem({ ...editPopupItem, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Email Address</label>
                  <input
                    type="email"
                    value={editPopupItem.email}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Phone Number</label>
                  <input
                    type="text"
                    value={editPopupItem.phone}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Role</label>
                  <select
                    value={editPopupItem.role}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, role: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Telecaller">Telecaller</option>
                    <option value="Counsellor">Counsellor</option>
                    <option value="Senior Counsellor">Senior Counsellor</option>
                    <option value="Team Lead">Team Lead</option>
                    <option value="Marketing Executive">Marketing Executive</option>
                    <option value="Admission Manager">Admission Manager</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Department</label>
                  <select
                    value={editPopupItem.department}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, department: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Admissions">Admissions</option>
                    <option value="MBA Programs">MBA Programs</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="IT">IT</option>
                    <option value="BBA Programs">BBA Programs</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Status</label>
                  <select
                    value={editPopupItem.status}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Campus</label>
                  <select
                    value={editPopupItem.campus}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, campus: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Main Campus">Main Campus</option>
                    <option value="South Campus">South Campus</option>
                    <option value="North Campus">North Campus</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Access Level</label>
                  <select
                    value={editPopupItem.accessLevel}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, accessLevel: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-655 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Full Access">Full Access</option>
                    <option value="Custom Access">Custom Access</option>
                    <option value="View Only">View Only</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Reporting To</label>
                  <input
                    type="text"
                    value={editPopupItem.reportingTo}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, reportingTo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 -mx-4 -mb-4 mt-4 px-4 py-2.5 bg-slate-50">
                <button type="button" onClick={() => setEditPopupItem(null)} className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-655 font-bold rounded-lg cursor-pointer text-[9.5px]">
                  Cancel
                </button>
                <button type="submit" className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg cursor-pointer text-[9.5px]">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Users CSV"
        fields={userFields}
        onImport={handleImportUsers}
      />

    </div>
  );
}

export default function UsersPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Users...</div>}>
      <UsersContent />
    </React.Suspense>
  );
}
