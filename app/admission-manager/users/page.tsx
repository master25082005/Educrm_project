"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { jsPDF } from "jspdf";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { Download } from "lucide-react";
import EduSelect from "@/components/ui/EduSelect";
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

  const getUserProfileImageUrl = useCallback((avatar?: string) => {
    if (!avatar || typeof avatar !== "string") return "";
    if (avatar.startsWith("http://") || avatar.startsWith("https://")) {
      return avatar;
    }
    if (avatar.startsWith("PWD:") || avatar.length <= 3) {
      return "";
    }
    // Retrieve correct Supabase Storage public URL
    const { data: urlData } = supabase.storage
      .from("trainer-profile-images")
      .getPublicUrl(avatar);
    return urlData?.publicUrl || "";
  }, []);

  const getReportingManagerName = useCallback((reportingToId: string) => {
    if (!reportingToId) return "—";
    const manager = users.find(u => u.id === reportingToId);
    return manager ? manager.name : reportingToId;
  }, [users]);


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
  const [formDateOfJoining, setFormDateOfJoining] = useState(() => new Date().toISOString().split("T")[0]);

  const [formRole, setFormRole] = useState<UserRecord["role"]>("Telecaller");
  const [formDept, setFormDept] = useState<UserRecord["department"]>("Admissions");
  const [formReportingTo, setFormReportingTo] = useState("");

  const managerOptions = useMemo(() => {
    return users
      .filter(u => u.role !== "Student" && u.status === "Active")
      .map(u => ({ value: u.id, label: `${u.name} (${u.role})` }));
  }, [users]);

  const getEditManagerOptions = useCallback((userIdToExclude: string) => {
    return users
      .filter(u => u.id !== userIdToExclude && u.role !== "Student" && u.status === "Active")
      .map(u => ({ value: u.id, label: `${u.name} (${u.role})` }));
  }, [users]);
  const [formCampus, setFormCampus] = useState("Main Campus");
  const [formProgramAccess, setFormProgramAccess] = useState("All Programs");
  // action menu 
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [formAccessLevel, setFormAccessLevel] = useState<UserRecord["accessLevel"]>("Custom Access");
  const [formModules, setFormModules] = useState<string[]>([
    "Leads", "Enquiries", "Applications", "Admissions", "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
  ]);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string>("");
  const [editFormModules, setEditFormModules] = useState<string[]>([
    "Leads", "Enquiries", "Applications", "Admissions", "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
  ]);
  const [editFormPassword, setEditFormPassword] = useState("");
  const [editFormConfirmPassword, setEditFormConfirmPassword] = useState("");

  const handleOpenEditModal = useCallback((user: UserRecord) => {
    setEditPopupItem({ ...user });
    setEditAvatarFile(null);
    setEditAvatarPreview(getUserProfileImageUrl(user.avatar));
    setEditFormModules(
      user.accessLevel === "Custom Access"
        ? [
            "Leads", "Enquiries", "Applications", "Admissions", 
            "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
          ]
        : [
            "Leads", "Enquiries", "Applications", "Admissions", 
            "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
          ]
    );
    setEditFormPassword("");
    setEditFormConfirmPassword("");
    setMenuOpenId(null);
  }, [getUserProfileImageUrl]);


  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formName || !formName.trim()) {
        errors.name = "Full Name is required";
      } else if (formName.trim().length < 2) {
        errors.name = "Full Name must be at least 2 characters";
      }
      if (!formEmail || !formEmail.trim()) {
        errors.email = "Email Address is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
        errors.email = "Please enter a valid email address";
      }
      if (!formPhone || !formPhone.trim()) {
        errors.phone = "Phone number is required";
      }
      if (!formStatus) {
        errors.status = "Status is required";
      }
      if (!formDateOfJoining) {
        errors.dateOfJoining = "Date of joining is required";
      }
    } else if (step === 2) {
      if (!formRole) {
        errors.role = "Role is required";
      }
      if (!formDept) {
        errors.department = "Department is required";
      }
      if (!formCampus) {
        errors.campus = "Campus Location is required";
      }

      if (!formProgramAccess) {
        errors.programAccess = "Program Access is required";
      }
      if (formPassword || formConfirmPassword) {
        if (formPassword.trim().length < 6) {
          errors.password = "Password must be at least 6 characters long";
        }
        if (formPassword !== formConfirmPassword) {
          errors.confirmPassword = "Passwords do not match";
        }
      }
    } else if (step === 3) {
      if (!formAccessLevel) {
        errors.accessLevel = "Access level is required";
      }
      if (formAccessLevel === "Custom Access" && formModules.length === 0) {
        errors.modules = "At least one module permission must be selected";
      }
    }

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      addToast(firstError, "warning");
      return false;
    }

    return true;
  };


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
      // Validate file type client-side for fast feedback
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type.toLowerCase())) {
        addToast("Please upload a JPG, PNG, or WebP image.", "warning");
        return null;
      }
      if (file.size > 5 * 1024 * 1024) {
        addToast("Profile picture must be smaller than 5 MB.", "warning");
        return null;
      }

      // Upload via server-side API route — uses service role, bypasses Storage RLS
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);

      const res = await fetch("/api/users/upload-avatar", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        console.error("Profile picture upload failed:", data);
        addToast(data.message || "Unable to upload profile picture. Please try again.", "error");
        return null;
      }

      return data.url as string;
    } catch (err: any) {
      console.error("Error uploading avatar:", err);
      addToast("Unable to upload profile picture. Please try again.", "error");
      return null;
    }
  };

  const handleSaveUser = async () => {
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
      const tempIdForFile = `USR-2025-${Math.floor(100 + Math.random() * 900)}`;

      // Upload profile image if present — uploads server-side via /api/users/upload-avatar
      let avatarValue = formName.split(" ").map(w => w[0]).join("").toUpperCase() || "U";
      let avatarPath: string | undefined;
      if (profileImageFile) {
        const formData = new FormData();
        formData.append("file", profileImageFile);
        formData.append("userId", tempIdForFile);

        const uploadRes = await fetch("/api/users/upload-avatar", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.success) {
          // Upload failed — show the message and stop; do not proceed to profile creation
          addToast(uploadData.message || "Unable to upload profile picture. Please try again.", "error");
          setIsSaving(false);
          return;
        }
        avatarValue = uploadData.url;
        avatarPath = uploadData.path; // for orphan cleanup if profile creation fails
      }

      // Secure API user creation call
      const res = await fetch("/api/users/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formName,
          email: emailClean,
          phone: `${formCountryCode} ${formPhone}`,
          role: formRole,
          department: formDept,
          status: formStatus,
          dateOfJoining: formDateOfJoining,
          campus: formCampus,
          accessLevel: formAccessLevel,
          programAccess: formProgramAccess,
          reportingTo: formReportingTo || undefined,
          password: pwdClean || undefined,
          avatar: avatarValue,
          avatarPath,  // allows server to clean up orphaned file on failure
        })
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        if (resData.code === "EMAIL_ALREADY_EXISTS") {
          throw new Error("An account with this email already exists. Please use a different email address.");
        }
        throw new Error(resData.message || "Failed to create user.");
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
      setFormDateOfJoining(new Date().toISOString().split("T")[0]);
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

  // ─── Portal-based action menu state ───────────────────────────────────────
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const openMenu = useCallback((id: string, triggerEl: HTMLElement) => {
    const rect = triggerEl.getBoundingClientRect();
    const menuWidth = 152;
    const menuHeight = 168; // approx 4 items × 42px
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const showAbove = spaceBelow < menuHeight && spaceAbove > menuHeight;
    setMenuPosition({
      top: showAbove ? rect.top - menuHeight - 4 : rect.bottom + 4,
      left: Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8),
    });
    setMenuOpenId(id);
  }, []);

  useEffect(() => {
    if (!menuOpenId) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenId(null);
    };
    const handleScroll = () => {
      setMenuOpenId(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, { capture: true });
    };
  }, [menuOpenId]);

  // ─── PDF Generator ──────────────────────────────────────────────────────
  const generateUserPDF = (user: UserRecord) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const formatDate = (d: string) => {
      if (!d) return "—";
      try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
      catch { return d; }
    };

    // Header bar (Primary Purple color)
    doc.setFillColor(97, 58, 245);
    doc.rect(0, 0, 210, 15, "F");

    // Corporate Header Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("EduCRM AI - OFFICIAL USER PROFILE RECORD", 15, 10);

    // Main Profile Card Header
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 25, 180, 35, 3, 3, "F");
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(15, 25, 180, 35, 3, 3, "D");

    // Draw Initials Circle Avatar
    doc.setFillColor(97, 58, 245);
    doc.circle(35, 42, 10, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    const initials = getCleanInitials(user.name, user.avatar);
    doc.text(initials, 35, 43, { align: "center" });

    // User Basic Details (Name, Role, ID)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(user.name, 50, 37);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(97, 58, 245); // purple
    doc.text(user.role, 50, 44);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(`User ID: ${user.id}   |   Status: ${user.status}`, 50, 50);

    // Section 1: Contact & Identity
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(97, 58, 245);
    doc.text("CONTACT & IDENTITY", 15, 75);
    doc.setDrawColor(241, 245, 249);
    doc.line(15, 77, 195, 77);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text("Email Address", 15, 84);
    doc.text("Phone Number", 110, 84);
    doc.text("Date of Joining", 15, 96);
    doc.text("Last Logged In", 110, 96);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59); // slate-800
    doc.text(user.email || "—", 15, 89);
    doc.text(user.phone || "—", 110, 89);
    doc.text(formatDate(user.dateOfJoining), 15, 101);
    doc.text(user.lastLogin || "—", 110, 101);

    // Section 2: Organisation
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(97, 58, 245);
    doc.text("ORGANISATION & LOCATION", 15, 115);
    doc.line(15, 117, 195, 117);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("Department", 15, 124);
    doc.text("Campus Location", 110, 124);
    doc.text("Reporting Manager", 15, 136);
    doc.text("Program Access", 110, 136);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(user.department || "—", 15, 129);
    doc.text(user.campus || "—", 110, 129);
    doc.text(getReportingManagerName(user.reportingTo), 15, 141);
    doc.text(user.programAccess || "—", 110, 141);

    // Section 3: System Access
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(97, 58, 245);
    doc.text("SYSTEM ACCESS & PERMISSIONS", 15, 155);
    doc.line(15, 157, 195, 157);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("Access Level", 15, 164);
    doc.text("Authorized Modules", 15, 176);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(user.accessLevel || "—", 15, 169);

    const modulesList = user.accessLevel === "Full Access" 
      ? "All Modules (Unrestricted Access)"
      : user.accessLevel === "View Only"
        ? "All Modules (Read-only Access)"
        : "Leads, Enquiries, Applications, Admissions, Communications, Tasks, Documents, Reports & Analytics, Settings";
    doc.setFontSize(9.5);
    doc.text(modulesList, 15, 181, { maxWidth: 180 });

    // Footer Info
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(15, 260, 195, 260);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    const printedDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    doc.text(`Generated automatically by EduCRM System on ${printedDate}`, 15, 266);
    doc.text("Confidential Profile Document", 195, 266, { align: "right" });

    // Trigger download
    const filename = `User_${user.id}_${user.name.trim().replace(/\s+/g, "_")}.pdf`;
    doc.save(filename);
    addToast("PDF generated and downloaded!", "success");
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
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
                <div className="flex items-center text-[10px] font-bold">
                  <Link href="/admission-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
                </div>
                <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
                <span className="text-[10px] font-bold text-[#64748B]">Users</span>
              </nav>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Users</h1>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">Manage system users, their roles and access permissions.</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-1.5 h-10 px-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer shadow-sm text-[13px] transition-colors"
              >
                <Download className="w-4 h-4 text-slate-400" />
                Import Users
              </button>
              <button 
                onClick={handleExportUsers}
                className="flex items-center gap-1.5 h-10 px-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 cursor-pointer shadow-sm text-[13px] transition-colors"
              >
                <Upload className="w-4 h-4 text-slate-400" />
                Export Users
              </button>
              <button 
                onClick={() => setViewMode("add")}
                className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" /> Add User
              </button>
            </div>
          </div>

          {/* KPI METRIC ROW */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
            {/* KPI 1: Total Users */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
                <Users className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.total}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Total Users</span>
              </div>
            </div>

            {/* KPI 2: Active Users */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
                <UserCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.active}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Active Users</span>
              </div>
            </div>

            {/* KPI 3: New This Month */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.newThisMonth}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">New This Month</span>
              </div>
            </div>

            {/* KPI 4: Roles */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
                <Briefcase className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.roles}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Roles</span>
              </div>
            </div>

            {/* KPI 5: Departments */}
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
                <Layers className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.depts}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Departments</span>
              </div>
            </div>
          </div>

          {/* SEARCH AND FILTERS BAR */}
          <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name, email or phone..."
                value={tableSearch}
                onChange={(e) => handleTableSearchChange(e.target.value)}
                className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
              />
              {tableSearch && (
                <button
                  onClick={() => handleTableSearchChange("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <EduSelect
              value={roleFilter}
              onChange={(val) => setRoleFilter(val)}
              className="w-full sm:w-40 flex-shrink-0"
              options={[
                { value: "All", label: "All Roles" },
                { value: "Student", label: "Student" },
                { value: "Telecaller", label: "Telecaller" },
                { value: "Counsellor", label: "Counsellor" },
                { value: "Senior Counsellor", label: "Senior Counsellor" },
                { value: "Team Lead", label: "Team Lead" },
                { value: "Marketing Executive", label: "Marketing Executive" },
                { value: "Admission Manager", label: "Admission Manager" },
                { value: "Super Admin", label: "Super Admin" },
                { value: "Trainer", label: "Trainer" }
              ]}
            />

            <EduSelect
              value={deptFilter}
              onChange={(val) => setDeptFilter(val)}
              className="w-full sm:w-44 flex-shrink-0"
              options={[
                { value: "All", label: "All Departments" },
                { value: "Admissions", label: "Admissions" },
                { value: "MBA Programs", label: "MBA Programs" },
                { value: "Engineering", label: "Engineering" },
                { value: "Marketing", label: "Marketing" },
                { value: "IT", label: "IT" },
                { value: "BBA Programs", label: "BBA Programs" }
              ]}
            />

            <EduSelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              className="w-full sm:w-36 flex-shrink-0"
              options={[
                { value: "All", label: "All Status" },
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" }
              ]}
            />

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {filteredUsers.length} Users
            </div>
          </div>

          {/* TABLE CONTAINER CARD */}
          <div className="flex-grow min-h-0 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            <div className="flex-grow overflow-x-auto min-h-0">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                    <th className="py-2.5 px-3 min-w-[160px]">User</th>
                    <th className="py-2.5 px-3 min-w-[120px]">Role</th>
                    <th className="py-2.5 px-3 min-w-[120px]">Department</th>
                    <th className="py-2.5 px-3 min-w-[160px]">Email</th>
                    <th className="py-2.5 px-3 min-w-[120px]">Phone</th>
                    <th className="py-2.5 px-3 w-[88px]">Status</th>
                    <th className="py-2.5 px-3 min-w-[120px]">Last Login</th>
                    <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedUsers.map((item, idx) => (
                    <tr 
                      key={item.id}
                      onClick={() => setViewPopupItem(item)}
                      className="hover:bg-[#F8FAFC] transition-colors duration-150 cursor-pointer group text-[12px]"
                    >
                      <td className="py-3 px-4 text-center font-semibold text-slate-400" onClick={(e) => e.stopPropagation()}>
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full border overflow-hidden flex items-center justify-center flex-shrink-0">
                            {getUserProfileImageUrl(item.avatar) ? (
                              <img
                                src={getUserProfileImageUrl(item.avatar)}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  target.style.display = "none";
                                  const parent = target.parentElement;
                                  if (parent) {
                                    const fallbackDiv = document.createElement("div");
                                    fallbackDiv.className = `w-full h-full flex items-center justify-center font-bold text-[11px] ${getAvatarStyle(item.avatar)}`;
                                    fallbackDiv.textContent = getCleanInitials(item.name, item.avatar);
                                    parent.appendChild(fallbackDiv);
                                  }
                                }}
                              />
                            ) : (
                              <div className={`w-full h-full flex items-center justify-center font-bold text-[11px] ${getAvatarStyle(item.avatar)}`}>
                                {getCleanInitials(item.name, item.avatar)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 leading-tight">
                            <span className="text-[12px] font-semibold text-slate-800 block truncate group-hover:text-[#613AF5] transition-colors">{item.name}</span>
                            <span className="text-[11px] text-slate-500 block truncate mt-0.5">{item.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getRoleBadgeStyle(item.role)}`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-700">{item.department}</td>
                      <td className="px-3 py-3 text-slate-500 font-medium">{item.email}</td>
                      <td className="px-3 py-3 text-slate-500 font-medium">{item.phone}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          item.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-500 font-medium">{item.lastLogin}</td>
                      <td className="px-3 py-3 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                const btn = e.currentTarget as HTMLElement;
                                if (menuOpenId === item.id) {
                                  setMenuOpenId(null);
                                } else {
                                  openMenu(item.id, btn);
                                }
                              }}
                              className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${menuOpenId === item.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                    </tr>
                  ))}
                  {paginatedUsers.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No system users found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATOR CONTROLS */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
              <span className="text-[12px] font-semibold text-slate-500">
                Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
              </span>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </button>

                  <div className="flex items-center gap-1">
                    {getPaginatorRange().map((p, idx) => (
                      p === "..." ? (
                        <span key={idx} className="text-slate-400 text-[10px] font-bold px-0.5">...</span>
                      ) : (
                        <button
                          key={idx}
                          onClick={() => typeof p === "number" && setCurrentPage(p)}
                          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
                            p === currentPage
                              ? "bg-violet-600 text-white shadow-md shadow-violet-100"
                              : "text-slate-500 hover:bg-slate-100"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    ))}
                  </div>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </button>
                </div>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-8 bg-white border border-slate-200 rounded-lg px-2 text-[11px] font-semibold text-slate-500 focus:outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-xs"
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
        <div className="flex-1 bg-slate-50/40 flex flex-col relative font-sans min-h-screen">
          {/* Centered Workspace Container */}
          <div className="max-w-4xl mx-auto w-full flex flex-col gap-4 p-4 lg:p-6 text-[13px] text-slate-700">

            {/* HEADER ACTION BAR */}
            <div className="flex justify-between items-center flex-shrink-0 mb-2">
              <div>
                <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider text-left">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className="hover:text-[#613AF5] cursor-pointer transition-colors"
                  >
                    Users
                  </button>
                  <span>&gt;</span>
                  <span className="text-slate-500 font-extrabold">Add User</span>
                </div>
                <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1 text-left">Add User</h1>
                <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide text-left">
                  {currentStep === 4
                    ? "Review the user configuration details before saving."
                    : "Create a new user and configure access permissions."}
                </p>
              </div>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
              {[
                { num: 1, label: "Basic Info" },
                { num: 2, label: "Role & Dept" },
                { num: 3, label: "Permissions" },
                { num: 4, label: "Preview" }
              ].map((s, idx, arr) => {
                const isCompleted = currentStep > s.num;
                const isActive = currentStep === s.num;
                return (
                  <React.Fragment key={s.num}>
                    <div 
                      onClick={() => {
                        if (s.num < currentStep) {
                          setCurrentStep(s.num);
                        }
                      }}
                      className={`flex items-center gap-2 text-left ${s.num < currentStep ? "cursor-pointer hover:opacity-80" : ""}`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors ${
                        isActive
                          ? "bg-[#613AF5] text-white border-[#613AF5]"
                          : isCompleted
                          ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}>
                        {isCompleted ? "✓" : s.num}
                      </div>
                      <span className={`text-[13px] font-semibold hidden sm:inline ${
                        isActive
                          ? "text-slate-800"
                          : isCompleted
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }`}>
                        {s.label}
                      </span>
                    </div>
                    {idx < arr.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${
                        isCompleted ? "bg-emerald-200" : "bg-slate-100"
                      }`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Form Card Body */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm text-[12px] font-bold text-slate-500">

              {/* STEP 1: BASIC INFORMATION */}
              {currentStep === 1 && (
                <div className="space-y-6 text-left">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">1. Basic Information</h3>
                    <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide user identity details, contact info, and profile photo.</p>
                  </div>

                  {/* PROFILE IMAGE UPLOAD */}
                  <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150 mb-4 font-sans">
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
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              addToast("Image size must be less than 5MB.", "warning");
                              return;
                            }
                            setProfileImageFile(file);
                            setProfileImagePreview(URL.createObjectURL(file));
                            addToast("Profile picture selected successfully!", "success");
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                    <div className="leading-tight">
                      <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                      <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                      {profileImagePreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileImagePreview("");
                            setProfileImageFile(null);
                            addToast("Profile picture removed.", "info");
                          }}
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
                        type="text"
                        placeholder="Enter full name"
                        value={formName}
                        onChange={(e) => {
                          setFormName(e.target.value);
                          if (formErrors.name) setFormErrors(prev => { const copy = { ...prev }; delete copy.name; return copy; });
                        }}
                        className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                          formErrors.name
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        }`}
                      />
                      {formErrors.name && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.name}</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={formEmail}
                        onChange={(e) => {
                          setFormEmail(e.target.value);
                          if (formErrors.email) setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                        }}
                        className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                          formErrors.email
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        }`}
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
                            value={formCountryCode}
                            onChange={(val) => setFormCountryCode(val)}
                            options={[
                              { value: "+91", label: "+91" },
                              { value: "+1", label: "+1" },
                              { value: "+44", label: "+44" },
                              { value: "+971", label: "+971" }
                            ]}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <input
                            type="tel"
                            placeholder="Phone number"
                            value={formPhone}
                            onChange={(e) => {
                              setFormPhone(e.target.value.replace(/\D/g, ""));
                              if (formErrors.phone) setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                            }}
                            className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                              formErrors.phone
                                ? "border-rose-500 focus:ring-rose-550/20 focus:border-rose-500"
                                : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                            }`}
                          />
                        </div>
                      </div>
                      {formErrors.phone && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.phone}</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Status <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formStatus}
                        onChange={(val) => setFormStatus(val as any)}
                        options={[
                          { value: "Active", label: "Active" },
                          { value: "Inactive", label: "Inactive" }
                        ]}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Date of Joining <span className="text-rose-500">*</span></label>
                      <input
                        type="date"
                        value={formDateOfJoining}
                        onChange={(e) => {
                          setFormDateOfJoining(e.target.value);
                          if (formErrors.dateOfJoining) setFormErrors(prev => { const copy = { ...prev }; delete copy.dateOfJoining; return copy; });
                        }}
                        className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                          formErrors.dateOfJoining
                            ? "border-rose-500 focus:ring-rose-550/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        }`}
                      />
                      {formErrors.dateOfJoining && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.dateOfJoining}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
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
                      className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep(1)) {
                          setCurrentStep(2);
                        }
                      }}
                      className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                    >
                      Next Step
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: ROLE & DEPARTMENT */}
              {currentStep === 2 && (
                <div className="space-y-6 text-left">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">2. Role &amp; Department</h3>
                    <p className="text-[12px] text-slate-500 mt-1 font-semibold">Specify role assignment, reporting flow, and set credentials.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Role <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formRole}
                        onChange={(val) => {
                          setFormRole(val as any);
                          if (formErrors.role) setFormErrors(prev => { const copy = { ...prev }; delete copy.role; return copy; });
                        }}
                        options={[
                          { value: "Telecaller", label: "Telecaller" },
                          { value: "Counsellor", label: "Counsellor" },
                          { value: "Senior Counsellor", label: "Senior Counsellor" },
                          { value: "Team Lead", label: "Team Lead" },
                          { value: "Marketing Executive", label: "Marketing Executive" },
                          { value: "Admission Manager", label: "Admission Manager" },
                          { value: "Super Admin", label: "Super Admin" }
                        ]}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Department <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formDept}
                        onChange={(val) => {
                          setFormDept(val as any);
                          if (formErrors.department) setFormErrors(prev => { const copy = { ...prev }; delete copy.department; return copy; });
                        }}
                        options={[
                          { value: "Admissions", label: "Admissions" },
                          { value: "MBA Programs", label: "MBA Programs" },
                          { value: "Engineering", label: "Engineering" },
                          { value: "Marketing", label: "Marketing" },
                          { value: "IT", label: "IT" },
                          { value: "BBA Programs", label: "BBA Programs" }
                        ]}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Reporting Manager <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formReportingTo}
                        onChange={(val) => {
                          setFormReportingTo(val);
                          if (formErrors.reportingTo) setFormErrors(prev => { const copy = { ...prev }; delete copy.reportingTo; return copy; });
                        }}
                        placeholder="Select a reporting manager..."
                        error={formErrors.reportingTo}
                        options={managerOptions}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Campus Location <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formCampus}
                        onChange={(val) => {
                          setFormCampus(val);
                          if (formErrors.campus) setFormErrors(prev => { const copy = { ...prev }; delete copy.campus; return copy; });
                        }}
                        options={[
                          { value: "Main Campus", label: "Main Campus" },
                          { value: "South Campus", label: "South Campus" },
                          { value: "North Campus", label: "North Campus" }
                        ]}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Program Access <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formProgramAccess}
                        onChange={(val) => {
                          setFormProgramAccess(val);
                          if (formErrors.programAccess) setFormErrors(prev => { const copy = { ...prev }; delete copy.programAccess; return copy; });
                        }}
                        options={[
                          { value: "All Programs", label: "All Programs" },
                          { value: "MBA Only", label: "MBA Only" },
                          { value: "Engineering Only", label: "Engineering Only" }
                        ]}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <h4 className="text-[14px] font-bold text-slate-800">Credentials</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-slate-700">Login Password</label>
                        <input
                          type="password"
                          placeholder="Set secure password"
                          value={formPassword}
                          onChange={(e) => {
                            setFormPassword(e.target.value);
                            if (formErrors.password) setFormErrors(prev => { const copy = { ...prev }; delete copy.password; return copy; });
                          }}
                          className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                            formErrors.password
                              ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                              : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                          }`}
                        />
                        {formErrors.password ? (
                          <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.password}</span>
                        ) : (
                          <span className="text-slate-400 text-[10px] block mt-1 font-normal">Minimum length of 6 characters required.</span>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-slate-700">Confirm Password</label>
                        <input
                          type="password"
                          placeholder="Re-enter password"
                          value={formConfirmPassword}
                          onChange={(e) => {
                            setFormConfirmPassword(e.target.value);
                            if (formErrors.confirmPassword) setFormErrors(prev => { const copy = { ...prev }; delete copy.confirmPassword; return copy; });
                          }}
                          className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                            formErrors.confirmPassword
                              ? "border-rose-500 focus:ring-rose-550/20 focus:border-rose-550"
                              : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                          }`}
                        />
                        {formErrors.confirmPassword && (
                          <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.confirmPassword}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep(2)) {
                          setCurrentStep(3);
                        }
                      }}
                      className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                    >
                      Next Step
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PERMISSIONS */}
              {currentStep === 3 && (
                <div className="space-y-6 text-left">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">3. Permissions</h3>
                    <p className="text-[12px] text-slate-500 mt-1 font-semibold">Assign system access permissions and feature module authorizations.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[13px] font-semibold text-slate-700 block">Access Level</label>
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
                    <label className="text-[13px] font-semibold text-slate-700 block">Modules Permission</label>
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
                          <span className="text-[13px] font-semibold text-slate-755">{mod}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep(3)) {
                          setCurrentStep(4);
                        }
                      }}
                      className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                    >
                      Next Step
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: REVIEW & CONFIRM */}
              {currentStep === 4 && (
                <div className="space-y-6 text-left">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">4. Review &amp; Confirm</h3>
                    <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review user configuration details below before final creation.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Basic Info Panel */}
                    <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                      <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                        Basic Information
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Full Name</span>
                          <span className="text-slate-800 font-bold">{formName}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Email Address</span>
                          <span className="text-slate-800 font-bold">{formEmail}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Phone Number</span>
                          <span className="text-slate-800 font-bold">{formCountryCode} {formPhone}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Account Status</span>
                          <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold border ${formStatus === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}>
                            {formStatus}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Date of Joining</span>
                          <span className="text-slate-800 font-bold">
                            {formDateOfJoining ? new Date(formDateOfJoining).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "—"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Profile Image</span>
                          <div className="w-8 h-8 rounded-full border border-slate-250 overflow-hidden bg-white flex items-center justify-center shadow-xs">
                            {profileImagePreview ? (
                              <img src={profileImagePreview} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                              <div className="text-[10px] font-bold text-slate-400">None</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Role & Dept Panel */}
                    <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                      <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                        Role &amp; Department
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Assigned Role</span>
                          <span className="text-slate-800 font-bold">{formRole}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Department</span>
                          <span className="text-slate-800 font-bold">{formDept}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Reporting To</span>
                          <span className="text-slate-800 font-bold">{formReportingTo || "—"}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Campus Location</span>
                          <span className="text-slate-800 font-bold">{formCampus}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">Program Access</span>
                          <span className="text-slate-800 font-bold">{formProgramAccess}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Password Access</span>
                          <span className="text-slate-800 font-bold">{formPassword ? "Configured" : "None"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Permissions Panel */}
                    <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 col-span-full space-y-3">
                      <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                        Permissions &amp; Access Control
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400">Access Level</span>
                          <span className="text-slate-[#613AF5] font-extrabold">{formAccessLevel}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block mb-2">Assigned Modules</span>
                          <div className="flex flex-wrap gap-1.5">
                            {formModules.length === 0 ? (
                              <span className="text-slate-455 font-bold">No modules authorized</span>
                            ) : (
                              formModules.map((mod) => (
                                <span key={mod} className="px-2.5 py-1 bg-white border border-slate-200 rounded-full text-[11px] font-semibold text-slate-700 shadow-2xs">
                                  {mod}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setCurrentStep(3)}
                      className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center disabled:opacity-50"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleSaveUser}
                      className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-50"
                    >
                      {isSaving ? "Saving User..." : "Create User"}
                    </button>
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
          <div className="bg-white rounded-2xl border border-slate-200/60 w-full max-w-lg shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-[#F8FAFC]">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">User Account Details</h3>
                <span className="text-[10px] font-extrabold text-[#613AF5] bg-[#613AF5]/10 px-2 py-0.5 rounded-full mt-1 inline-block">ID: {viewPopupItem.id}</span>
              </div>
              <button onClick={() => setViewPopupItem(null)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-655 cursor-pointer transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh] scrollbar-thin text-left">
              {/* Profile section */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                <div className="w-16 h-16 rounded-full border border-slate-200 overflow-hidden flex items-center justify-center bg-white flex-shrink-0">
                  {getUserProfileImageUrl(viewPopupItem.avatar) ? (
                    <img src={getUserProfileImageUrl(viewPopupItem.avatar)} alt={viewPopupItem.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center font-bold text-[20px] ${getAvatarStyle(viewPopupItem.avatar)}`}>
                      {getCleanInitials(viewPopupItem.name, viewPopupItem.avatar)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="font-bold text-[18px] text-slate-800 block truncate">{viewPopupItem.name}</span>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border inline-block ${getRoleBadgeStyle(viewPopupItem.role)}`}>
                      {viewPopupItem.role}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border inline-block ${
                      viewPopupItem.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                        : "bg-rose-50 text-rose-700 border-rose-100"
                    }`}>
                      {viewPopupItem.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 1: Contact & Identity */}
              <div className="space-y-3">
                <h4 className="text-[13px] font-bold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1">Contact &amp; Identity</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Email Address</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block break-all">{viewPopupItem.email}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Phone Number</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.phone}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Date of Joining</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">
                      {viewPopupItem.dateOfJoining ? new Date(viewPopupItem.dateOfJoining).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : "—"}
                    </span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Last Logged In</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.lastLogin}</span>
                  </div>
                </div>
              </div>

              {/* Section 2: Organisation */}
              <div className="space-y-3">
                <h4 className="text-[13px] font-bold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1">Organisation</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Department</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.department}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Campus</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.campus}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-semibold text-slate-400 block">Reporting Manager</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block break-all">
                      {getReportingManagerName(viewPopupItem.reportingTo)}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-semibold text-slate-400 block">Program Access</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.programAccess}</span>
                  </div>
                </div>
              </div>

              {/* Section 3: System Access */}
              <div className="space-y-3">
                <h4 className="text-[13px] font-bold text-[#613AF5] uppercase tracking-wider border-b border-slate-100 pb-1">System Access</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Access Level</label>
                    <span className="text-[13px] font-medium text-slate-700 mt-0.5 block">{viewPopupItem.accessLevel}</span>
                  </div>
                  {viewPopupItem.accessLevel === "Custom Access" ? (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">Selected Modules</label>
                      <div className="flex flex-wrap gap-1.5">
                        {["Leads", "Enquiries", "Applications", "Admissions", "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"].map((mod) => (
                          <span key={mod} className="px-2.5 py-1 bg-[#613AF5]/10 border border-[#613AF5]/20 rounded-full text-[11px] font-semibold text-[#613AF5]">
                            {mod}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : viewPopupItem.accessLevel === "Full Access" ? (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">Selected Modules</label>
                      <div className="flex flex-wrap gap-1.5">
                        {["Leads", "Enquiries", "Applications", "Admissions", "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"].map((mod) => (
                          <span key={mod} className="px-2.5 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-[11px] font-semibold text-emerald-700">
                            {mod}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">Selected Modules</label>
                      <span className="text-[13px] font-medium text-slate-500">No modules authorized (View Only mode)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-[#F8FAFC] border-t border-slate-100 px-6 py-4 flex justify-end">
              <button 
                onClick={() => setViewPopupItem(null)} 
                className="h-10 px-5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl cursor-pointer transition-all active:scale-95 text-[13px] flex items-center justify-center"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Popup Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200/60 w-full max-w-2xl shadow-xl flex flex-col overflow-hidden max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-[#F8FAFC]">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Edit User Details</h3>
                <span className="text-[10px] font-extrabold text-[#613AF5] bg-[#613AF5]/10 px-2 py-0.5 rounded-full mt-1 inline-block">ID: {editPopupItem.id}</span>
              </div>
              <button onClick={() => setEditPopupItem(null)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-655 cursor-pointer transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                
                // 1. Validation
                const errors: Record<string, string> = {};
                if (!editPopupItem.name || !editPopupItem.name.trim()) {
                  errors.name = "Full Name is required";
                }
                if (!editPopupItem.email || !editPopupItem.email.trim()) {
                  errors.email = "Email Address is required";
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editPopupItem.email.trim())) {
                  errors.email = "Please enter a valid email address";
                }
                if (!editPopupItem.phone || !editPopupItem.phone.trim()) {
                  errors.phone = "Phone number is required";
                }
                if (!editPopupItem.dateOfJoining) {
                  errors.dateOfJoining = "Date of joining is required";
                }
                if (editPopupItem.reportingTo && editPopupItem.reportingTo.trim()) {
                  const managerExists = users.some(u => u.id === editPopupItem.reportingTo);
                  if (!managerExists) {
                    errors.reportingTo = "Selected reporting manager does not exist.";
                  }
                }

                if (editFormPassword || editFormConfirmPassword) {
                  if (editFormPassword.length < 6) {
                    errors.password = "Password must be at least 6 characters";
                  }
                  if (editFormPassword !== editFormConfirmPassword) {
                    errors.confirmPassword = "Passwords do not match";
                  }
                }

                if (Object.keys(errors).length > 0) {
                  setFormErrors(errors);
                  const firstError = Object.values(errors)[0];
                  addToast(firstError, "warning");
                  return;
                }

                setIsSaving(true);
                try {
                  // 2. Upload Avatar if replaced
                  let finalAvatarUrl = editPopupItem.avatar;
                  if (editAvatarFile) {
                    const uploadedUrl = await handleUploadAvatar(editAvatarFile, editPopupItem.id);
                    if (uploadedUrl) {
                      finalAvatarUrl = uploadedUrl;
                    }
                  }

                  // 3. Update remote postgres users table
                  const { error: updateErr } = await supabase
                    .from("users")
                    .update({
                      name: editPopupItem.name.trim(),
                      email: editPopupItem.email.trim().toLowerCase(),
                      phone: editPopupItem.phone.trim(),
                      role: editPopupItem.role,
                      department: editPopupItem.department,
                      status: editPopupItem.status,
                      campus: editPopupItem.campus,
                      access_level: editPopupItem.accessLevel,
                      program_access: editPopupItem.programAccess,
                      date_of_joining: editPopupItem.dateOfJoining,
                      reporting_to_id: editPopupItem.reportingTo || null,
                      avatar: finalAvatarUrl
                    })
                    .eq("id", editPopupItem.id);

                  if (updateErr) throw updateErr;

                  // Sync to students table if role is Student
                  if (editPopupItem.role === "Student") {
                    await supabase.from("students")
                      .update({
                        name: editPopupItem.name.trim(),
                        phone: editPopupItem.phone.trim(),
                        email: editPopupItem.email.trim().toLowerCase(),
                        status: editPopupItem.status,
                        avatar_url: finalAvatarUrl
                      })
                      .eq("username", editPopupItem.id);
                  }

                  // Sync to telecallers table if role is Telecaller
                  if (editPopupItem.role === "Telecaller") {
                    await supabase.from("telecallers")
                      .update({
                        name: editPopupItem.name.trim(),
                        phone: editPopupItem.phone.trim(),
                        email: editPopupItem.email.trim().toLowerCase(),
                        status: editPopupItem.status,
                        avatar: finalAvatarUrl
                      })
                      .eq("email", editPopupItem.email);
                  }

                  addToast("User details successfully updated!", "success");
                  await fetchUsers();
                  setEditPopupItem(null);
                } catch (err: any) {
                  addToast(`Error updating user: ${err.message}`, "error");
                  console.error("Error updating user:", err);
                } finally {
                  setIsSaving(false);
                }
              }}
              className="p-6 overflow-y-auto space-y-6 text-left"
            >
              {/* PROFILE IMAGE REPLACE */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                  {editAvatarPreview ? (
                    <img src={editAvatarPreview} alt="Preview Avatar" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <Upload className="w-5 h-5 text-slate-400" />
                  )}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                    Change
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          addToast("Image size must be less than 5MB.", "warning");
                          return;
                        }
                        setEditAvatarFile(file);
                        setEditAvatarPreview(URL.createObjectURL(file));
                        addToast("New profile picture selected!", "success");
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-slate-800 font-extrabold text-[13px]">Profile Picture</p>
                  <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click preview to replace.</p>
                  {editAvatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditAvatarPreview("");
                        setEditAvatarFile(null);
                        setEditPopupItem({ ...editPopupItem, avatar: "" });
                        addToast("Profile picture cleared.", "info");
                      }}
                      className="text-rose-500 font-bold text-[9.5px] hover:underline mt-1 block"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              {/* Grid Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-bold text-slate-500 text-[12px]">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={editPopupItem.name ?? ""}
                    onChange={(e) => {
                      setEditPopupItem({ ...editPopupItem, name: e.target.value });
                      if (formErrors.name) setFormErrors(prev => { const copy = { ...prev }; delete copy.name; return copy; });
                    }}
                    className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                      formErrors.name
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    }`}
                  />
                  {formErrors.name && <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.name}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                  <input
                    type="email"
                    value={editPopupItem.email ?? ""}
                    onChange={(e) => {
                      setEditPopupItem({ ...editPopupItem, email: e.target.value });
                      if (formErrors.email) setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                    }}
                    className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                      formErrors.email
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    }`}
                  />
                  {formErrors.email && <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.email}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Phone Number <span className="text-rose-500">*</span></label>
                  {(() => {
                    const [cCode, numberOnly] = editPopupItem.phone && editPopupItem.phone.includes(" ")
                      ? editPopupItem.phone.split(" ")
                      : ["+91", editPopupItem.phone || ""];
                    return (
                      <div className="flex gap-2 items-start">
                        <div className="w-[100px] flex-shrink-0">
                          <EduSelect
                            value={cCode}
                            onChange={(val) => {
                              setEditPopupItem({ ...editPopupItem, phone: `${val} ${numberOnly}` });
                            }}
                            options={[
                              { value: "+91", label: "+91" },
                              { value: "+1", label: "+1" },
                              { value: "+44", label: "+44" },
                              { value: "+971", label: "+971" }
                            ]}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <input
                            type="tel"
                            placeholder="Phone number"
                            value={numberOnly}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setEditPopupItem({ ...editPopupItem, phone: `${cCode} ${val}` });
                              if (formErrors.phone) setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                            }}
                            className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                              formErrors.phone
                                ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                                : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })()}
                  {formErrors.phone && <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.phone}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Status <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.status}
                    onChange={(val) => setEditPopupItem({ ...editPopupItem, status: val as any })}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" }
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Role <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.role}
                    onChange={(val) => setEditPopupItem({ ...editPopupItem, role: val as any })}
                    options={[
                      { value: "Telecaller", label: "Telecaller" },
                      { value: "Counsellor", label: "Counsellor" },
                      { value: "Senior Counsellor", label: "Senior Counsellor" },
                      { value: "Team Lead", label: "Team Lead" },
                      { value: "Marketing Executive", label: "Marketing Executive" },
                      { value: "Admission Manager", label: "Admission Manager" },
                      { value: "Super Admin", label: "Super Admin" },
                      { value: "Trainer", label: "Trainer" },
                      { value: "Student", label: "Student" }
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Department <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.department}
                    onChange={(val) => setEditPopupItem({ ...editPopupItem, department: val as any })}
                    options={[
                      { value: "Admissions", label: "Admissions" },
                      { value: "MBA Programs", label: "MBA Programs" },
                      { value: "Engineering", label: "Engineering" },
                      { value: "Marketing", label: "Marketing" },
                      { value: "IT", label: "IT" },
                      { value: "BBA Programs", label: "BBA Programs" }
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Reporting Manager <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.reportingTo ?? ""}
                    onChange={(val) => {
                      setEditPopupItem({ ...editPopupItem, reportingTo: val });
                      if (formErrors.reportingTo) setFormErrors(prev => { const copy = { ...prev }; delete copy.reportingTo; return copy; });
                    }}
                    placeholder="Select a reporting manager..."
                    error={formErrors.reportingTo}
                    options={getEditManagerOptions(editPopupItem.id)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Campus Location <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.campus}
                    onChange={(val) => setEditPopupItem({ ...editPopupItem, campus: val })}
                    options={[
                      { value: "Main Campus", label: "Main Campus" },
                      { value: "South Campus", label: "South Campus" },
                      { value: "North Campus", label: "North Campus" }
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Program Access <span className="text-rose-500">*</span></label>
                  <EduSelect
                    value={editPopupItem.programAccess}
                    onChange={(val) => setEditPopupItem({ ...editPopupItem, programAccess: val })}
                    options={[
                      { value: "All Programs", label: "All Programs" },
                      { value: "MBA Only", label: "MBA Only" },
                      { value: "Engineering Only", label: "Engineering Only" }
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Date of Joining <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    value={editPopupItem.dateOfJoining ?? ""}
                    onChange={(e) => {
                      setEditPopupItem({ ...editPopupItem, dateOfJoining: e.target.value });
                      if (formErrors.dateOfJoining) setFormErrors(prev => { const copy = { ...prev }; delete copy.dateOfJoining; return copy; });
                    }}
                    className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                      formErrors.dateOfJoining
                        ? "border-rose-500 focus:ring-rose-555/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    }`}
                  />
                  {formErrors.dateOfJoining && <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.dateOfJoining}</span>}
                </div>
              </div>

              {/* Password Section */}
              <div className="border-t border-slate-100 pt-6 space-y-4 font-bold text-slate-500 text-[12px]">
                <h4 className="text-[14px] font-bold text-slate-800">Change Password (Optional)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Login Password</label>
                    <input
                      type="password"
                      placeholder="Set new secure password"
                      value={editFormPassword}
                      onChange={(e) => {
                        setEditFormPassword(e.target.value);
                        if (formErrors.password) setFormErrors(prev => { const copy = { ...prev }; delete copy.password; return copy; });
                      }}
                      className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                        formErrors.password
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      }`}
                    />
                    {formErrors.password ? (
                      <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.password}</span>
                    ) : (
                      <span className="text-slate-400 text-[10px] mt-1 font-normal">Leave blank if you do not wish to update.</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Re-enter new password"
                      value={editFormConfirmPassword}
                      onChange={(e) => {
                        setEditFormConfirmPassword(e.target.value);
                        if (formErrors.confirmPassword) setFormErrors(prev => { const copy = { ...prev }; delete copy.confirmPassword; return copy; });
                      }}
                      className={`w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                        formErrors.confirmPassword
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      }`}
                    />
                    {formErrors.confirmPassword && <span className="text-rose-500 text-[10px] mt-1 font-bold">{formErrors.confirmPassword}</span>}
                  </div>
                </div>
              </div>

              {/* Permissions Section */}
              <div className="border-t border-slate-100 pt-6 space-y-4 text-left font-bold text-slate-500 text-[12px]">
                <h4 className="text-[14px] font-bold text-slate-800">Permissions &amp; Access Control</h4>
                <div className="space-y-4">
                  <label className="text-[13px] font-semibold text-slate-700 block">Access Level</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    {[
                      { level: "Full Access", desc: "Unrestricted module permissions" },
                      { level: "Custom Access", desc: "Select specific modules below" },
                      { level: "View Only", desc: "Read-only access to assigned modules" }
                    ].map((item) => (
                      <label key={item.level} className="flex-1 p-4 border border-slate-200 rounded-xl flex items-start gap-2.5 cursor-pointer hover:bg-slate-50/50 transition-all">
                        <input
                          type="radio"
                          name="editAccessLevel"
                          checked={editPopupItem.accessLevel === item.level}
                          onChange={() => {
                            setEditPopupItem({ ...editPopupItem, accessLevel: item.level as any });
                            if (item.level === "Full Access") {
                              setEditFormModules([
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
                  <label className="text-[13px] font-semibold text-slate-700 block">Modules Permission</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50/50 border border-slate-200 rounded-2xl">
                    {[
                      "Leads", "Enquiries", "Applications", "Admissions", 
                      "Communications", "Tasks", "Documents", "Reports & Analytics", "Settings"
                    ].map((mod) => (
                      <label key={mod} className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl hover:bg-white transition-all border border-transparent hover:border-slate-100">
                        <input
                          type="checkbox"
                          checked={editFormModules.includes(mod)}
                          onChange={() => {
                            setEditFormModules(prev =>
                              prev.includes(mod) ? prev.filter(m => m !== mod) : [...prev, mod]
                            );
                          }}
                          disabled={editPopupItem.accessLevel === "Full Access" || editPopupItem.accessLevel === "View Only"}
                          className="rounded border-slate-300 text-[#613AF5] focus:ring-[#613AF5] cursor-pointer disabled:opacity-50"
                        />
                        <span className="text-[13px] font-semibold text-slate-755">{mod}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 -mx-6 -mb-6 mt-6 px-6 py-4 bg-[#F8FAFC]">
                <button 
                  type="button" 
                  onClick={() => setEditPopupItem(null)} 
                  className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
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

      {menuOpenId && (
        ReactDOM.createPortal(
          <div 
            ref={menuRef}
            style={{
              position: "fixed",
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
            }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] w-36 text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
          >
            {(() => {
              const activeUser = users.find(u => u.id === menuOpenId);
              if (!activeUser) return null;
              return (
                <>
                  <button 
                    onClick={() => {
                      setViewPopupItem(activeUser);
                      setMenuOpenId(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /> View
                  </button>
                  <button 
                    onClick={() => {
                      handleOpenEditModal(activeUser);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-slate-400" /> Edit
                  </button>
                  <button 
                    onClick={async () => {
                      try {
                        const { error } = await supabase.from("users").delete().eq("id", activeUser.id);
                        if (error) throw error;
                        setUsers((prev) => prev.filter((u) => u.id !== activeUser.id));
                        addToast(`Deleted user ${activeUser.id}`, "success");
                      } catch (err: any) {
                        addToast(`Error deleting user: ${err.message}`, "error");
                      }
                      setMenuOpenId(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-450" /> Delete
                  </button>
                  <button 
                    onClick={() => {
                      generateUserPDF(activeUser);
                      setMenuOpenId(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-slate-400" /> Download PDF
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

export default function UsersPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Users...</div>}>
      <UsersContent />
    </React.Suspense>
  );
}
