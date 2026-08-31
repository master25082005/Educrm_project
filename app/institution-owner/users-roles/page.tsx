"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Users,
  UserCheck,
  Plus,
  Shield,
  Lock,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  Filter,
  MoreVertical,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface UserItem {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
  branch: string;
  status: "Active" | "Inactive";
  lastLogin: string;
}

export interface RoleItem {
  id: string;
  name: string;
  description: string;
  department: string;
  usersCount: number;
  status: "Active" | "Inactive";
}

const initialUsers: UserItem[] = [
  {
    id: "USR-2025-001",
    name: "Rajesh Sharma",
    email: "rajesh.sharma@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop",
    role: "Institute Owner",
    department: "Management",
    branch: "Head Office",
    status: "Active",
    lastLogin: "31 May 2025, 09:45 AM"
  },
  {
    id: "USR-2025-002",
    name: "Priya Mehta",
    email: "priya.mehta@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&h=256&fit=crop",
    role: "Institute Admin",
    department: "Administration",
    branch: "Delhi Main Campus",
    status: "Active",
    lastLogin: "31 May 2025, 09:20 AM"
  },
  {
    id: "USR-2025-003",
    name: "Amit Verma",
    email: "amit.verma@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop",
    role: "Branch Manager",
    department: "Management",
    branch: "Noida Campus",
    status: "Active",
    lastLogin: "31 May 2025, 08:50 AM"
  },
  {
    id: "USR-2025-004",
    name: "Neha Kapoor",
    email: "neha.kapoor@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=256&h=256&fit=crop",
    role: "Admission Manager",
    department: "Admissions",
    branch: "Pune Campus",
    status: "Active",
    lastLogin: "31 May 2025, 08:30 AM"
  },
  {
    id: "USR-2025-005",
    name: "Vikas Patel",
    email: "vikas.patel@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&h=256&fit=crop",
    role: "Accountant",
    department: "Finance",
    branch: "Head Office",
    status: "Active",
    lastLogin: "31 May 2025, 08:10 AM"
  },
  {
    id: "USR-2025-006",
    name: "Sandeep Rao",
    email: "sandeep.rao@educrm.ai",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&h=256&fit=crop",
    role: "Trainer",
    department: "Operations",
    branch: "Bangalore Campus",
    status: "Inactive",
    lastLogin: "30 May 2025, 07:15 PM"
  },
  {
    id: "USR-2025-007",
    name: "Anjali Singh",
    email: "anjali.singh@educrm.ai",
    avatar: "AS",
    role: "Admission Manager",
    department: "Admissions",
    branch: "Kolkata Campus",
    status: "Active",
    lastLogin: "30 May 2025, 06:40 PM"
  },
  {
    id: "USR-2025-008",
    name: "Rohit Gupta",
    email: "rohit.gupta@educrm.ai",
    avatar: "RG",
    role: "Telecaller",
    department: "Marketing",
    branch: "Delhi Main Campus",
    status: "Active",
    lastLogin: "30 May 2025, 06:05 PM"
  },
  {
    id: "USR-2025-009",
    name: "Meera Iyer",
    email: "meera.iyer@educrm.ai",
    avatar: "MI",
    role: "Branch Manager",
    department: "Management",
    branch: "Chennai Campus",
    status: "Active",
    lastLogin: "30 May 2025, 05:30 PM"
  },
  {
    id: "USR-2025-010",
    name: "Arjun Nair",
    email: "arjun.nair@educrm.ai",
    avatar: "AN",
    role: "Accountant",
    department: "Finance",
    branch: "Pune Campus",
    status: "Active",
    lastLogin: "30 May 2025, 05:10 PM"
  },
  {
    id: "USR-2025-011",
    name: "Kavita Sharma",
    email: "kavita.sharma@educrm.ai",
    avatar: "KS",
    role: "Student",
    department: "Academics",
    branch: "Head Office",
    status: "Active",
    lastLogin: "30 May 2025, 04:20 PM"
  },
  {
    id: "USR-2025-012",
    name: "Devendra Singh",
    email: "devendra.singh@educrm.ai",
    avatar: "DS",
    role: "Trainer",
    department: "Operations",
    branch: "Delhi Main Campus",
    status: "Active",
    lastLogin: "30 May 2025, 03:15 PM"
  },
  {
    id: "USR-2025-013",
    name: "Shalini Sen",
    email: "shalini.sen@educrm.ai",
    avatar: "SS",
    role: "Student",
    department: "Academics",
    branch: "Noida Campus",
    status: "Active",
    lastLogin: "30 May 2025, 02:40 PM"
  },
  {
    id: "USR-2025-014",
    name: "Manoj Joshi",
    email: "manoj.joshi@educrm.ai",
    avatar: "MJ",
    role: "Telecaller",
    department: "Marketing",
    branch: "Pune Campus",
    status: "Active",
    lastLogin: "30 May 2025, 01:10 PM"
  },
  {
    id: "USR-2025-015",
    name: "Divya Reddy",
    email: "divya.reddy@educrm.ai",
    avatar: "DR",
    role: "Student",
    department: "Academics",
    branch: "Chennai Campus",
    status: "Active",
    lastLogin: "30 May 2025, 12:05 PM"
  }
];

const initialRoles: RoleItem[] = [
  { id: "ROL-01", name: "Institute Owner", description: "Full system administration and billing controls", department: "Management", usersCount: 1, status: "Active" },
  { id: "ROL-02", name: "Institute Admin", description: "Manage branches, staff, academic setups, and site configurations", department: "Administration", usersCount: 1, status: "Active" },
  { id: "ROL-03", name: "Accountant", description: "Manage fees collection, invoice generation, and expense tracking", department: "Finance", usersCount: 2, status: "Active" },
  { id: "ROL-04", name: "Branch Manager", description: "Manage branch operations, local batches, and branch staff", department: "Management", usersCount: 2, status: "Active" },
  { id: "ROL-05", name: "Admission Manager", description: "Manage inquiries, counseling sessions, and student applications", department: "Admissions", usersCount: 2, status: "Active" },
  { id: "ROL-06", name: "Trainer", description: "Conduct training sessions, manage course syllabus, and track student progress", department: "Operations", usersCount: 2, status: "Active" },
  { id: "ROL-07", name: "Telecaller", description: "Handle outbound calling campaigns, lead follow-ups, and log feedback", department: "Marketing", usersCount: 2, status: "Active" },
  { id: "ROL-08", name: "Student", description: "Access course materials, view academic schedule, and submit fee payments", department: "Academics", usersCount: 3, status: "Active" }
];

const getInitials = (name: string) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0][0].toUpperCase();
};

const getAvatarStyle = (name: string) => {
  const char = (name ? name.toUpperCase() : "U")[0];
  const colors: Record<string, string> = {
    A: "bg-blue-50 text-blue-600 border-blue-100",
    R: "bg-purple-50 text-purple-600 border-purple-100",
    S: "bg-indigo-50 text-indigo-600 border-indigo-100",
    P: "bg-pink-50 text-pink-600 border-pink-100",
    K: "bg-amber-50 text-amber-600 border-amber-100",
    T: "bg-teal-50 text-teal-600 border-teal-100",
    D: "bg-emerald-50 text-emerald-600 border-emerald-100",
    M: "bg-rose-50 text-rose-600 border-rose-100",
  };
  return colors[char] || "bg-slate-50 text-slate-600 border-slate-100";
};

export default function UsersRolesPage() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>(initialRoles);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Temporary states for popover panel
  const [tempRoleFilter, setTempRoleFilter] = useState("All");
  const [tempDepartmentFilter, setTempDepartmentFilter] = useState("All");
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const [activeTab, setActiveTab] = useState<"users" | "roles">("users");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Actions Dropdown Menu state
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("users").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((u: any) => ({
          id: `USR-${u.id}`,
          name: u.name || u.full_name || "User",
          email: u.email || "N/A",
          avatar: u.avatar || u.name?.slice(0, 2).toUpperCase() || "US",
          role: u.role || "Staff",
          department: u.department || "General",
          branch: u.branch || "Head Office",
          status: (u.status || "Active") as any,
          lastLogin: u.last_login || "Recently"
        }));
        setUsers(mapped);
      } else {
        setUsers(initialUsers);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setUsers(initialUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchUsers();

    const channel = supabase
      .channel("realtime-users-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchUsers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Institute Owner":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "Institute Admin":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Accountant":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Branch Manager":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Admission Manager":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Trainer":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "Telecaller":
        return "bg-cyan-50 text-cyan-700 border-cyan-200";
      case "Student":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // Filter Options dynamically derived
  const roleOptions = useMemo(() => {
    const rolesSet = new Set(users.map(u => u.role));
    return [
      { value: "All", label: "All Roles" },
      ...Array.from(rolesSet).map(r => ({ value: r, label: r }))
    ];
  }, [users]);

  const departmentOptions = useMemo(() => {
    const deptsSet = new Set(users.map(u => u.department));
    return [
      { value: "All", label: "All Departments" },
      ...Array.from(deptsSet).map(d => ({ value: d, label: d }))
    ];
  }, [users]);

  // Filtering Logic
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // 1. Search Query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.role.toLowerCase().includes(query) ||
          user.branch.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // 2. Status Filter
      if (statusFilter !== "All" && user.status !== statusFilter) return false;

      // 3. Role Filter
      if (roleFilter !== "All" && user.role !== roleFilter) return false;

      // 4. Department Filter
      if (departmentFilter !== "All" && user.department !== departmentFilter) return false;

      return true;
    });
  }, [users, searchQuery, statusFilter, roleFilter, departmentFilter]);

  const filteredRoles = useMemo(() => {
    return roles.filter(role => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          role.name.toLowerCase().includes(query) ||
          role.description.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }
      return true;
    });
  }, [roles, searchQuery]);

  // Pagination Logic
  const itemsPerPage = 10;
  const totalPages = Math.ceil((activeTab === "users" ? filteredUsers.length : filteredRoles.length) / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredUsers, currentPage]);

  const paginatedRoles = useMemo(() => {
    return filteredRoles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredRoles, currentPage]);

  // Compute dynamic KPI stats
  const totalUsersCount = users.length;
  const activeUsersCount = users.filter(u => u.status === "Active").length;
  const newUsersCount = users.filter(u => u.id.startsWith("USR-2025-")).length; // Matches our mock format or standard entries
  const totalRolesCount = roles.length;
  const adminUsersCount = users.filter(u => u.role === "Institute Admin").length;

  const rolesCounts = useMemo(() => {
    return {
      "Institute Owner": users.filter(u => u.role === "Institute Owner").length,
      "Institute Admin": users.filter(u => u.role === "Institute Admin").length,
      "Accountant": users.filter(u => u.role === "Accountant").length,
      "Branch Manager": users.filter(u => u.role === "Branch Manager").length,
      "Admission Manager": users.filter(u => u.role === "Admission Manager").length,
      "Trainer": users.filter(u => u.role === "Trainer").length,
      "Telecaller": users.filter(u => u.role === "Telecaller").length,
      "Student": users.filter(u => u.role === "Student").length,
    };
  }, [users]);

  // CRUD operation fallbacks
  const handleToggleUserStatus = async (user: UserItem) => {
    const newStatus = user.status === "Active" ? "Inactive" : "Active";
    try {
      const rawId = user.id.replace("USR-", "");
      const { error } = await supabase.from("users").update({ status: newStatus }).eq("id", rawId);
      if (error) throw error;
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
    } catch (err) {
      console.error("Error updating user status:", err);
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
    }
  };

  const handleDeleteUser = async (user: UserItem) => {
    if (!confirm(`Are you sure you want to delete user ${user.name}?`)) return;
    try {
      const rawId = user.id.replace("USR-", "");
      const { error } = await supabase.from("users").delete().eq("id", rawId);
      if (error) throw error;
      setUsers(prev => prev.filter(u => u.id !== user.id));
    } catch (err) {
      console.error("Error deleting user:", err);
      setUsers(prev => prev.filter(u => u.id !== user.id));
    }
  };

  const handleToggleRoleStatus = (role: RoleItem) => {
    const newStatus = role.status === "Active" ? "Inactive" : "Active";
    setRoles(prev => prev.map(r => r.id === role.id ? { ...r, status: newStatus } : r));
  };

  const handleDeleteRole = (role: RoleItem) => {
    if (!confirm(`Are you sure you want to delete role ${role.name}?`)) return;
    setRoles(prev => prev.filter(r => r.id !== role.id));
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveActionsId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button key={currentPage} onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-[#613AF5] text-white shadow-md shadow-violet-100 cursor-pointer">
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === totalPages ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {totalPages}
        </button>
      );
    }
    return links;
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    if (activeActionsId === id) {
      setActiveActionsId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 110;
      const popoverWidth = 160;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveActionsId(id);
    }
  };

  useEffect(() => {
    if (activeActionsId !== null) {
      const handleClose = () => { setActiveActionsId(null); setDropdownCoords(null); };
      const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
      window.addEventListener("scroll", handleClose, true);
      window.addEventListener("resize", handleClose);
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("scroll", handleClose, true);
        window.removeEventListener("resize", handleClose);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [activeActionsId]);

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Users & Roles</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Shield className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Users & Roles
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10">
              Manage system users, roles and their permissions.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalUsersCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Users</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeUsersCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Users</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Plus className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{newUsersCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">New Users (Month)</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalRolesCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Roles</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-purple-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100/60 flex-shrink-0">
              <Lock className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{adminUsersCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Administrators</span>
            </div>
          </div>
        </div>

        {/* Filter Card */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="w-[150px] flex-shrink-0">
            <EduSelect
              value={activeTab}
              onChange={(val) => {
                setActiveTab(val as "users" | "roles");
                setCurrentPage(1);
              }}
              options={[
                { value: "users", label: "Users View" },
                { value: "roles", label: "Roles View" }
              ]}
              placeholder="Select View"
            />
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={activeTab === "users" ? "Search by user name, email, role or branch..." : "Search by role name or description..."}
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          {activeTab === "users" && (
            <div className="relative">
              <button
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempRoleFilter(roleFilter);
                    setTempDepartmentFilter(departmentFilter);
                    setTempStatusFilter(statusFilter);
                  }
                  setShowFilterPanel(!showFilterPanel);
                }}
                className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                  showFilterPanel 
                    ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20" 
                    : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
                }`}
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
              </button>

              {/* Filter Popover overlay dropdown */}
              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Users</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "All", label: "All Statuses" },
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" }
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Role</label>
                    <EduSelect
                      value={tempRoleFilter}
                      onChange={(val) => setTempRoleFilter(val)}
                      placeholder="All Roles"
                      options={roleOptions}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Department</label>
                    <EduSelect
                      value={tempDepartmentFilter}
                      onChange={(val) => setTempDepartmentFilter(val)}
                      placeholder="All Departments"
                      options={departmentOptions}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempRoleFilter("All");
                        setTempDepartmentFilter("All");
                        setTempStatusFilter("All");
                        setRoleFilter("All");
                        setDepartmentFilter("All");
                        setStatusFilter("All");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-555 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleFilter(tempRoleFilter);
                        setDepartmentFilter(tempDepartmentFilter);
                        setStatusFilter(tempStatusFilter);
                        setShowFilterPanel(false);
                      }}
                      className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {activeTab === "users" ? `${filteredUsers.length} Users` : `${filteredRoles.length} Roles`}
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
          <div className="overflow-x-auto w-full">
            {activeTab === "users" ? (
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                    <th className="py-2.5 px-3 min-w-[200px]">User</th>
                    <th className="py-2.5 px-3 min-w-[150px]">Role</th>
                    <th className="py-2.5 px-3 min-w-[150px]">Branch</th>
                    <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                    <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedUsers.map((user, index) => {
                    const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
                    return (
                      <tr key={user.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-sans">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {user.avatar.startsWith("http") ? (
                              <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className={`w-8 h-8 rounded-full border ${getAvatarStyle(user.name)} flex items-center justify-center text-[11px] font-bold shrink-0`}>
                                {getInitials(user.name)}
                              </div>
                            )}
                            <div className="flex flex-col leading-tight min-w-0">
                              <span className="font-bold text-slate-800 break-words">{user.name}</span>
                              <span className="text-[10px] text-slate-450 font-semibold break-all text-slate-400">{user.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            getRoleColor(user.role)
                          )}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-semibold break-words">
                          {user.branch}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            user.status === "Active" 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, user.id)}
                            className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                              activeActionsId === user.id 
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No users found matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                    <th className="py-2.5 px-3 min-w-[200px]">Role Name</th>
                    <th className="py-2.5 px-3 min-w-[300px]">Description</th>
                    <th className="py-2.5 px-3 w-[120px] text-center">Users Count</th>
                    <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                    <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedRoles.map((role, index) => {
                    const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
                    return (
                      <tr key={role.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-bold text-slate-800">
                          <span className="flex items-center gap-2">
                            <span className={cn("w-2 h-2 rounded-full", role.status === "Active" ? "bg-indigo-500" : "bg-slate-300")} />
                            <span>{role.name}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-semibold">
                          {role.description}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-700 font-mono">
                          {rolesCounts[role.name as keyof typeof rolesCounts] !== undefined
                            ? rolesCounts[role.name as keyof typeof rolesCounts]
                            : role.usersCount}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            role.status === "Active" 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}>
                            {role.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, role.id)}
                            className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                              activeActionsId === role.id 
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRoles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No roles found matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            {activeTab === "users" ? (
              <>
                <span className="text-[12px] font-semibold text-slate-500">
                  Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
                </span>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                    <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </button>
                  <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
                  <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="text-[12px] font-semibold text-slate-500">
                  Showing {filteredRoles.length} of {roles.length} roles
                </span>
                <div className="flex items-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-600">
                  <span>All roles shown</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Portal action overlay dropdown */}
      {activeActionsId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }} />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "10rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150 font-sans"
            onClick={(e) => e.stopPropagation()}>
            {activeTab === "users" ? (
              (() => {
                const user = users.find((u) => u.id === activeActionsId);
                if (!user) return null;
                return (
                  <>
                    <button onClick={() => {
                      handleToggleUserStatus(user);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-sans">
                      <UserCheck className="w-4 h-4 text-emerald-500" />
                      <span>{user.status === "Active" ? "Set Inactive" : "Set Active"}</span>
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button onClick={() => {
                      handleDeleteUser(user);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-bold font-sans">
                      <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete User</span>
                    </button>
                  </>
                );
              })()
            ) : (
              (() => {
                const role = roles.find((r) => r.id === activeActionsId);
                if (!role) return null;
                return (
                  <>
                    <button onClick={() => {
                      handleToggleRoleStatus(role);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-sans">
                      <Shield className="w-4 h-4 text-indigo-500" />
                      <span>{role.status === "Active" ? "Set Inactive" : "Set Active"}</span>
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button onClick={() => {
                      handleDeleteRole(role);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-bold font-sans">
                      <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete Role</span>
                    </button>
                  </>
                );
              })()
            )}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}
