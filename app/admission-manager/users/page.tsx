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
          avatar: row.avatar || row.avatar_url || "",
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
  const [currentStep, setCurrentStep] = useState(1);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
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

  const handleUploadAvatar = async (file: File, userId: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop() || 'png';
      const filePath = `user-avatars/${userId}_${Date.now()}.${fileExt}`;
      const { error } = await supabase.storage
        .from("trainer-profile-images")
        .upload(filePath, file, { upsert: true });

      if (error) throw error;
      const { data: urlData } = supabase.storage
        .from("trainer-profile-images")
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (err: any) {
      console.error("Error uploading avatar:", err);
      return null;
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      addToast("Please enter Full Name", "warning");
      return;
    }
    if (!formEmail.trim()) {
      addToast("Please enter Email Address", "warning");
      return;
    }
    if (!formPhone.trim()) {
      addToast("Please enter Phone Number", "warning");
      return;
    }
    if (formPassword && formPassword.trim().length < 6) {
      addToast("Password must be at least 6 characters long", "warning");
      return;
    }
    if (formPassword && formPassword !== formConfirmPassword) {
      addToast("Passwords do not match", "warning");
      return;
    }

    setIsSaving(true);

    try {
      const emailClean = formEmail.trim().toLowerCase();
      const pwdClean = formPassword.trim();
      let newUserId = `USR-2025-${Math.floor(100 + Math.random() * 900)}`;

      // 1. SignUp in Supabase Auth if password provided (using non-persisting client)
      if (pwdClean) {
        try {
          const tempClient = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xyz.supabase.co",
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
            { auth: { persistSession: false } }
          );
          const { data: signUpData, error: signUpError } = await tempClient.auth.signUp({
            email: emailClean,
            password: pwdClean,
            options: {
              data: {
                name: formName,
                role: formRole
              }
            }
          });
          if (signUpError) {
            throw signUpError;
          }
          if (signUpData?.user) {
            newUserId = signUpData.user.id;
          }
        } catch (authErr: any) {
          console.error("Auth signup failed:", authErr);
          throw new Error(`Auth Signup failed: ${authErr.message}`);
        }
      }

      // Upload profile image if present
      let avatarValue = formName.split(" ").map(w => w[0]).join("").toUpperCase() || "U";
      if (profileImageFile) {
        const uploadedUrl = await handleUploadAvatar(profileImageFile, newUserId);
        if (uploadedUrl) {
          avatarValue = uploadedUrl;
        }
      }

      const { data: { user: authUser } } = await supabase.auth.getUser();
      const currentUserId = authUser?.id || "USR-AM-01";

      // 2. Insert into users table
      const { error } = await supabase
        .from("users")
        .insert({
          id: newUserId,
          name: formName,
          email: emailClean,
          phone: `${formCountryCode} ${formPhone}`,
          role: formRole,
          department: formDept,
          status: formStatus,
          last_login: "Never Logged In",
          avatar: avatarValue,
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
          avatar_url: profileImageFile ? avatarValue : (pwdClean ? `PWD:${pwdClean}` : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"),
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
          avatar: profileImageFile ? avatarValue : (pwdClean ? `PWD:${pwdClean}` : null)
        });
      }

      addToast("User account & profile created successfully!", "success");
      await fetchUsers();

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
      setProfileImageFile(null);
      setProfileImagePreview("");
      setCurrentStep(1);
      setViewMode("list");
    } catch (err: any) {
      addToast(`Error creating user: ${err.message}`, "error");
      console.error(`Error creating user: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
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
    <div className="w-full flex-grow flex flex-col bg-[#f8fafc] text-[11px] leading-tight font-sans relative">
      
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
        <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-4">
          
          {/* HEADER ROW */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 flex-shrink-0">
            <div>
              <h1 className="text-[24px] font-bold text-[#07104d] leading-none">Users</h1>
              <p className="text-[14px] text-slate-500 mt-1.5 font-normal">Manage system users, their roles and access permissions.</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 h-11 px-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer shadow-sm text-[14px] transition-colors"
              >
                <Upload className="w-4 h-4 text-slate-400" />
                Import Users
              </button>
              <button 
                onClick={handleExportUsers}
                className="flex items-center gap-1.5 h-11 px-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer shadow-sm text-[14px] transition-colors"
              >
                <Download className="w-4 h-4 text-slate-400" />
                Export Users
              </button>
              <button 
                onClick={() => setViewMode("add")}
                className="flex items-center gap-1.5 h-11 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer shadow-sm text-[14px] transition-colors"
              >
                <Plus className="w-4 h-4 text-white" />
                Add User
              </button>
            </div>
          </div>

          {/* KPI METRIC ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5 flex-shrink-0">
            {/* KPI 1: Total Users */}
            <div 
              onClick={() => setStatusFilter("All")}
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex items-center justify-start gap-4 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-violet-400 hover:shadow-[0_0_12px_rgba(109,40,217,0.15)] hover:scale-[1.02] cursor-pointer min-h-[110px]"
            >
              <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center border border-violet-100/60 shadow-xs flex-shrink-0">
                <Users className="w-6 h-6 text-violet-600" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-bold text-slate-800 block leading-tight">{stats.total}</span>
                <span className="text-[13px] font-semibold text-slate-500 block">Total Users</span>
                <span className="text-emerald-600 text-[11px] font-semibold block">▲ 12.5% <span className="text-slate-400 font-normal font-medium">vs last month</span></span>
              </div>
            </div>

            {/* KPI 2: Active Users */}
            <div 
              onClick={() => setStatusFilter("Active")}
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex items-center justify-start gap-4 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:scale-[1.02] cursor-pointer min-h-[110px]"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100/60 shadow-xs flex-shrink-0">
                <UserCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-bold text-slate-800 block leading-tight">{stats.active}</span>
                <span className="text-[13px] font-semibold text-slate-500 block">Active Users</span>
                <span className="text-slate-450 text-[11px] font-semibold block">87.5% <span className="text-slate-400 font-normal font-medium">of total users</span></span>
              </div>
            </div>

            {/* KPI 3: New This Month */}
            <div 
              onClick={() => { setStatusFilter("All"); addToast("Filtered view by new user accounts", "info"); }}
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex items-center justify-start gap-4 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:scale-[1.02] cursor-pointer min-h-[110px]"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center border border-amber-100/60 shadow-xs flex-shrink-0">
                <Calendar className="w-6 h-6 text-amber-600" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-bold text-slate-800 block leading-tight">{stats.newThisMonth}</span>
                <span className="text-[13px] font-semibold text-slate-500 block">New This Month</span>
                <span className="text-emerald-600 text-[11px] font-semibold block">▲ 33.3% <span className="text-slate-400 font-normal font-medium">vs last month</span></span>
              </div>
            </div>

            {/* KPI 4: Roles */}
            <div 
              onClick={() => { setRoleFilter("All"); addToast("Filtered table by all roles", "info"); }}
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex items-center justify-start gap-4 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-blue-400 hover:shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:scale-[1.02] cursor-pointer min-h-[110px]"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100/60 shadow-xs flex-shrink-0">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-bold text-slate-800 block leading-tight">{stats.roles}</span>
                <span className="text-[13px] font-semibold text-slate-500 block">Roles</span>
                <span className="text-slate-400 text-[11px] font-semibold block">System roles created</span>
              </div>
            </div>

            {/* KPI 5: Departments */}
            <div 
              onClick={() => { setDeptFilter("All"); addToast("Filtered table by all departments", "info"); }}
              className="bg-white border border-slate-200/60 rounded-2xl p-5 flex items-center justify-start gap-4 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:border-indigo-400 hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] hover:scale-[1.02] cursor-pointer min-h-[110px]"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100/60 shadow-xs flex-shrink-0">
                <Layers className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[20px] font-bold text-slate-800 block leading-tight">{stats.depts}</span>
                <span className="text-[13px] font-semibold text-slate-500 block">Departments</span>
                <span className="text-slate-400 text-[11px] font-semibold block">Across all roles</span>
            </div>
          </div>
        </div>

          {/* SEARCH AND FILTERS BAR */}
          <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm flex-shrink-0">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email or phone..."
                value={tableSearch}
                onChange={(e) => handleTableSearchChange(e.target.value)}
                className="w-full h-11 bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
              />
              {tableSearch && (
                <button
                  onClick={() => handleTableSearchChange("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-655"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-11 bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer hover:bg-slate-50 transition-colors"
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
                className="h-11 bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer hover:bg-slate-50 transition-colors"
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
                className="h-11 bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer hover:bg-slate-50 transition-colors"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-xl px-4 h-11 flex items-center justify-center font-semibold text-[14px] flex-shrink-0">
                {filteredUsers.length} Users
              </div>

              {(roleFilter !== "All" || deptFilter !== "All" || statusFilter !== "All" || tableSearch) && (
                <button
                  onClick={handleResetFilters}
                  className="h-11 text-[14px] font-semibold text-[#613AF5] hover:text-[#4f2de8] flex items-center gap-1.5 border border-violet-100 hover:border-violet-200 bg-violet-50/50 hover:bg-violet-50 px-3.5 rounded-xl cursor-pointer transition-colors"
                >
                  <Filter className="w-4 h-4" /> Reset
                </button>
              )}
            </div>
          </div>

          {/* TABLE CONTAINER CARD */}
          <div className="flex-grow min-h-0 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            <div className="flex-grow overflow-x-auto min-h-0">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[12px] font-semibold tracking-wider bg-[#F8FAFC]">
                    <th className="py-4 px-5 w-[50px]">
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
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer w-4 h-4"
                      />
                    </th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC]">User</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC]">Role</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC]">Department</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC]">Email</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC]">Phone</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC] w-[100px]">Status</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC] w-[150px]">Last Login</th>
                    <th className="px-5 py-4 text-[12px] font-semibold text-slate-500 uppercase tracking-wider bg-[#F8FAFC] w-[80px] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedUsers.map((item) => (
                    <tr 
                      key={item.id}
                      onClick={() => setViewPopupItem(item)}
                      className="hover:bg-[#F8FAFC] transition-colors duration-150 cursor-pointer group"
                    >
                      <td className="py-4 px-5" onClick={(e) => e.stopPropagation()}>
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
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer w-4 h-4"
                        />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full border overflow-hidden flex items-center justify-center flex-shrink-0">
                            {item.avatar && item.avatar.length > 3 ? (
                              <img src={item.avatar} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className={`w-full h-full flex items-center justify-center font-bold text-[12px] ${getAvatarStyle(item.avatar)}`}>
                                {getCleanInitials(item.name, item.avatar)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 leading-tight">
                            <span className="text-[14px] font-semibold text-slate-800 block truncate group-hover:text-[#613AF5] transition-colors">{item.name}</span>
                            <span className="text-[12px] text-slate-500 block truncate mt-0.5">{item.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-medium border inline-block ${getRoleBadgeStyle(item.role)}`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[14px] font-semibold text-slate-800">{item.department}</td>
                      <td className="px-5 py-4 text-[14px] font-normal text-slate-655">{item.email}</td>
                      <td className="px-5 py-4 text-[14px] font-medium text-slate-655">{item.phone}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-medium border inline-block ${
                          item.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[12px] text-slate-500 font-medium">{item.lastLogin}</td>
                      <td className="px-5 py-4 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                              className="p-1.5 border border-slate-200/80 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-xs bg-white"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {activeDropdownId === item.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)}></div>
                                <div className="absolute right-4 top-10 bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-20 w-36 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150">
                                  <button 
                                    onClick={() => {
                                      setViewPopupItem(item);
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Eye className="w-4 h-4 text-slate-400" /> View
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setEditPopupItem({ ...item });
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Pencil className="w-4 h-4 text-slate-400" /> Edit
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
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-450" /> Delete
                                  </button>
                                  <button 
                                    onClick={() => {
                                      addToast(`Downloading PDF report for ${item.id}`, "success");
                                      setActiveDropdownId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                                  >
                                    <FileText className="w-4 h-4 text-slate-400" /> Download PDF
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
                      <td colSpan={9} className="text-center py-12 text-slate-400 font-semibold text-[14px]">
                        No system users found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATOR CONTROLS */}
            <div className="p-4 border-t border-slate-150 bg-[#F8FAFC] flex justify-between items-center flex-shrink-0">
              <span className="text-[13px] text-slate-500 font-medium">
                Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
              </span>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-655" />
                  </button>

                  {getPaginatorRange().map((p, idx) => (
                    <button
                      key={idx}
                      disabled={p === "..."}
                      onClick={() => typeof p === "number" && setCurrentPage(p)}
                      className={`px-3 py-1 rounded-xl text-[13px] font-semibold transition-all ${
                        p === currentPage
                          ? "bg-[#613AF5] text-white shadow-xs"
                          : p === "..."
                          ? "text-slate-400 cursor-default"
                          : "text-slate-655 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer shadow-xs"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-655" />
                  </button>
                </div>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-10 bg-white border border-slate-200 rounded-xl px-2.5 text-[13px] font-medium text-slate-655 focus:outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-xs"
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
        /* ==================== ADD NEW USER FORM VIEW ==================== */
        <div className="flex flex-col flex-grow bg-[#f8fafc]">

          {/* HEADER ACTION BAR */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 bg-white border-b border-slate-200 shadow-sm flex-shrink-0">
            <div className="min-w-0">
              <nav className="flex items-center gap-1 mb-2">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className="text-[13px] font-semibold text-[#613AF5] hover:text-[#4f2de8] transition-colors cursor-pointer"
                >
                  Users
                </button>
                <span className="text-slate-400 text-[13px] mx-0.5">/</span>
                <span className="text-[13px] font-semibold text-slate-500">Add User</span>
              </nav>
              <h1 className="text-[24px] font-bold text-[#07104d] leading-[1.25] tracking-tight">Add User</h1>
              <p className="text-[14px] font-normal text-slate-500 mt-1">Create a new user and configure access.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormName("");
                setFormEmail("");
                setFormPhone("");
                setFormPassword("");
                setFormConfirmPassword("");
                setProfileImageFile(null);
                setProfileImagePreview("");
                setCurrentStep(1);
                setViewMode("list");
              }}
              className="h-10 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors shadow-sm text-[14px] self-end sm:self-center"
            >
              Cancel
            </button>
          </div>

          {/* STEP PROGRESS NAVIGATION */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 overflow-x-auto py-1 scrollbar-thin">
              {[
                { step: 1, label: "Basic Information" },
                { step: 2, label: "Role & Department" },
                { step: 3, label: "Permissions" },
                { step: 4, label: "Review & Confirm" }
              ].map((item, idx) => {
                const isCompleted = currentStep > item.step;
                const isActive = currentStep === item.step;
                return (
                  <React.Fragment key={item.step}>
                    {idx > 0 && (
                      <div className={`h-0.5 w-12 flex-shrink-0 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-100'}`} />
                    )}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] border transition-all ${
                        isCompleted
                          ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                          : isActive
                          ? "bg-[#613AF5]/15 border-[#613AF5]/30 text-[#613AF5]"
                          : "bg-slate-50 border-slate-200 text-slate-400"
                      }`}>
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.step}
                      </div>
                      <span className={`text-[13px] font-semibold ${isActive ? "text-[#613AF5]" : isCompleted ? "text-emerald-700" : "text-slate-400"}`}>
                        {item.label}
                      </span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* WIZARD CONTENT AREA */}
          <div className="max-w-4xl mx-auto p-6 w-full flex-grow">
            <div className="space-y-6">

              {/* STEP 1: BASIC INFORMATION */}
              {currentStep === 1 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100">
                    <User className="w-4.5 h-4.5 text-[#613AF5]" />
                    <h3 className="text-[15px] font-semibold text-slate-800">1. Basic Information</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          placeholder="Enter user full name"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                          required
                        />
                        <p className="text-[11px] text-slate-400 font-normal">Please enter the user&apos;s full name.</p>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                        <input
                          type="email"
                          placeholder="Enter email address"
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                          required
                        />
                        <p className="text-[11px] text-slate-400 font-normal">Portal login credentials will be dispatched here.</p>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Phone Number <span className="text-rose-500">*</span></label>
                        <div className="flex gap-2">
                          <select
                            value={formCountryCode}
                            onChange={(e) => setFormCountryCode(e.target.value)}
                            className="h-[42px] bg-white border border-slate-200 rounded-xl px-2.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                          >
                            <option value="+91">+91</option>
                            <option value="+1">+1</option>
                            <option value="+44">+44</option>
                          </select>
                          <input
                            type="tel"
                            placeholder="Phone number"
                            value={formPhone}
                            onChange={(e) => setFormPhone(e.target.value)}
                            className="flex-grow h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Status <span className="text-rose-500">*</span></label>
                        <select
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as any)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Date of Joining <span className="text-rose-500">*</span></label>
                        <input
                          type="date"
                          value={formDateOfJoining}
                          onChange={(e) => setFormDateOfJoining(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700 block">Profile Picture</label>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center flex-shrink-0 shadow-sm">
                            {profileImagePreview ? (
                              <img src={profileImagePreview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="flex flex-col gap-1">
                            <div className="flex gap-2">
                              <label className="px-3 py-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-semibold rounded-xl cursor-pointer transition-colors shadow-sm">
                                Upload Photo
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      if (file.size > 5 * 1024 * 1024) {
                                        addToast("Image size must be less than 5 MB", "warning");
                                        return;
                                      }
                                      setProfileImageFile(file);
                                      setProfileImagePreview(URL.createObjectURL(file));
                                    }
                                  }}
                                />
                              </label>
                              {profileImagePreview && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProfileImageFile(null);
                                    setProfileImagePreview("");
                                  }}
                                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-655 text-[12px] font-semibold rounded-xl cursor-pointer transition-colors shadow-sm"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium">Max 5MB</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          if (!formName.trim()) {
                            addToast("Please enter Full Name", "warning");
                            return;
                          }
                          if (!formEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
                            addToast("Please enter a valid Email Address", "warning");
                            return;
                          }
                          if (!formPhone.trim()) {
                            addToast("Please enter Phone Number", "warning");
                            return;
                          }
                          setCurrentStep(2);
                        }}
                        className="px-5 h-10 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[14px]"
                      >
                        Next step
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: ROLE & DEPARTMENT */}
              {currentStep === 2 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100">
                    <Briefcase className="w-4.5 h-4.5 text-[#613AF5]" />
                    <h3 className="text-[15px] font-semibold text-slate-800">2. Role &amp; Department</h3>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Role <span className="text-rose-500">*</span></label>
                        <select
                          value={formRole}
                          onChange={(e) => setFormRole(e.target.value as any)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                          required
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
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Department <span className="text-rose-500">*</span></label>
                        <select
                          value={formDept}
                          onChange={(e) => setFormDept(e.target.value as any)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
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
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Reporting To</label>
                        <input
                          type="text"
                          placeholder="e.g. Senior Manager Name"
                          value={formReportingTo}
                          onChange={(e) => setFormReportingTo(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Campus Location <span className="text-rose-500">*</span></label>
                        <select
                          value={formCampus}
                          onChange={(e) => setFormCampus(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                          required
                        >
                          <option value="Main Campus">Main Campus</option>
                          <option value="South Campus">South Campus</option>
                          <option value="North Campus">North Campus</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-slate-700">Program Access</label>
                        <select
                          value={formProgramAccess}
                          onChange={(e) => setFormProgramAccess(e.target.value)}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                        >
                          <option value="All Programs">All Programs</option>
                          <option value="MBA Only">MBA Only</option>
                          <option value="Engineering Only">Engineering Only</option>
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-3">
                      <h4 className="text-[14px] font-semibold text-slate-800 flex items-center gap-1.5">
                        <Key className="w-4 h-4 text-slate-400" /> Portal Login Credentials
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[13px] font-medium text-slate-700">Login Password</label>
                          <input
                            type="password"
                            placeholder="Set secure password"
                            value={formPassword}
                            onChange={(e) => setFormPassword(e.target.value)}
                            className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                          />
                          <p className="text-[11px] text-slate-400 font-normal">Minimum length of 6 characters required.</p>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[13px] font-medium text-slate-700">Confirm Password</label>
                          <input
                            type="password"
                            placeholder="Re-enter password"
                            value={formConfirmPassword}
                            onChange={(e) => setFormConfirmPassword(e.target.value)}
                            className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        className="h-10 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors shadow-sm text-[14px]"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (formPassword || formConfirmPassword) {
                            if (formPassword.trim().length < 6) {
                              addToast("Password must be at least 6 characters long", "warning");
                              return;
                            }
                            if (formPassword !== formConfirmPassword) {
                              addToast("Passwords do not match", "warning");
                              return;
                            }
                          }
                          setCurrentStep(3);
                        }}
                        className="px-5 h-10 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[14px]"
                      >
                        Next step
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: PERMISSIONS */}
              {currentStep === 3 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100">
                    <Layers className="w-4.5 h-4.5 text-[#613AF5]" />
                    <h3 className="text-[15px] font-semibold text-slate-800">3. System Access Permissions</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="space-y-3">
                      <label className="text-[14px] font-semibold text-slate-700 block">Access Level</label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        {[
                          { level: "Full Access", desc: "Unrestricted module permissions" },
                          { level: "Custom Access", desc: "Select specific modules below" },
                          { level: "View Only", desc: "Read-only access to assigned modules" }
                        ].map((item) => (
                          <label key={item.level} className="flex-1 p-4 border border-slate-200 rounded-xl flex items-start gap-2.5 cursor-pointer hover:bg-slate-50/50 transition-all">
                            <input
                              type="radio"
                              name="accessLevel"
                              checked={formAccessLevel === item.level}
                              onChange={() => {
                                setFormAccessLevel(item.level as any);
                                if (item.level === "Full Access") {
                                  setFormModules([
                                    "Leads", "Enquiries", "Applications", "Admissions", 
                                    "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
                                  ]);
                                }
                              }}
                              className="mt-1 cursor-pointer text-[#613AF5] focus:ring-[#613AF5]"
                            />
                            <div>
                              <span className="text-[13px] font-bold text-slate-800 block">{item.level}</span>
                              <span className="text-[11px] text-slate-400 block mt-0.5 font-normal leading-normal">{item.desc}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="text-[14px] font-semibold text-slate-700 block">Modules Permission</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50/50 border border-slate-200 rounded-2xl">
                        {[
                          "Leads", "Enquiries", "Applications", "Admissions", 
                          "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
                        ].map((mod) => (
                          <label key={mod} className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl hover:bg-white transition-all border border-transparent hover:border-slate-100">
                            <input
                              type="checkbox"
                              checked={formModules.includes(mod)}
                              onChange={() => toggleModuleSelection(mod)}
                              disabled={formAccessLevel === "Full Access" || formAccessLevel === "View Only"}
                              className="rounded border-slate-300 text-[#613AF5] focus:ring-[#613AF5] cursor-pointer disabled:opacity-50"
                            />
                            <span className="text-[13px] font-semibold text-slate-750">{mod}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="h-10 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors shadow-sm text-[14px]"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(4)}
                        className="px-5 h-10 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-1 text-[14px]"
                      >
                        Next step
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: REVIEW & CONFIRM */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-100">
                      <ShieldCheck className="w-4.5 h-4.5 text-[#613AF5]" />
                      <h3 className="text-[15px] font-semibold text-slate-800">4. Review &amp; Confirm</h3>
                    </div>
                    <div className="p-6 space-y-6">

                      {/* Basic info details */}
                      <div className="space-y-4">
                        <h4 className="text-[14px] font-bold text-slate-900 border-b border-slate-100 pb-1.5">Basic Information</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Full Name</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formName}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Email Address</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formEmail}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Phone Number</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formCountryCode} {formPhone}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Status</span>
                            <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border inline-block mt-0.5 ${
                              formStatus === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"
                            }`}>{formStatus}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Date of Joining</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">
                              {formDateOfJoining ? new Date(formDateOfJoining).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "-"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Profile Picture</span>
                            <div className="w-10 h-10 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center mt-1.5 shadow-xs">
                              {profileImagePreview ? (
                                <img src={profileImagePreview} alt="Preview" className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Role & Department details */}
                      <div className="space-y-4 pt-2">
                        <h4 className="text-[14px] font-bold text-slate-900 border-b border-slate-100 pb-1.5">Role &amp; Department</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Role</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formRole}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Department</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formDept}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Reporting To</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formReportingTo || <span className="text-slate-300 font-normal">—</span>}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Campus Location</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formCampus}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Program Access</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formProgramAccess}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Credentials</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formPassword ? "Passwords configured" : "No login password set"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Permissions details */}
                      <div className="space-y-4 pt-2">
                        <h4 className="text-[14px] font-bold text-slate-900 border-b border-slate-100 pb-1.5">Permissions</h4>
                        <div className="grid grid-cols-1 gap-3">
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Access Level</span>
                            <span className="text-[14px] text-slate-800 font-semibold mt-0.5 block">{formAccessLevel}</span>
                          </div>
                          <div>
                            <span className="text-[12px] text-slate-400 font-medium block">Selected Modules</span>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {formModules.length === 0 ? (
                                <span className="text-[12px] text-slate-400 font-semibold">No modules assigned</span>
                              ) : (
                                formModules.map((mod) => (
                                  <span key={mod} className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-full text-[12px] font-semibold text-slate-655">{mod}</span>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bottom action navigation */}
                      <div className="flex justify-between items-center pt-5 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setCurrentStep(3)}
                          disabled={isSaving}
                          className="h-10 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors shadow-sm text-[14px] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveUser}
                          disabled={isSaving}
                          className="px-5 h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-1.5 text-[14px] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSaving ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Creating User...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4" /> Save User
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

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
                <div className="w-10 h-10 rounded-full border overflow-hidden flex items-center justify-center flex-shrink-0">
                  {viewPopupItem.avatar && viewPopupItem.avatar.length > 3 ? (
                    <img src={viewPopupItem.avatar} alt={viewPopupItem.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center font-bold text-[13px] ${getAvatarStyle(viewPopupItem.avatar)}`}>
                      {getCleanInitials(viewPopupItem.name, viewPopupItem.avatar)}
                    </div>
                  )}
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
                  value={editPopupItem.name ?? ""}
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
                    value={editPopupItem.email ?? ""}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Phone Number</label>
                  <input
                    type="text"
                    value={editPopupItem.phone ?? ""}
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
                    value={editPopupItem.reportingTo ?? ""}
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
