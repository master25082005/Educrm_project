"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Users,
  UserCheck,
  Plus,
  Shield,
  Lock,
  TrendingUp,
  ChevronRight
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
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

export default function UsersRolesPage() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>(initialRoles);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState<"users" | "roles">("users");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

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
        setUsers([]);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    fetchUsers();

    const channel = supabase
      .channel("realtime-users-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchUsers())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Institute Owner":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Institute Admin":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Accountant":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Branch Manager":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "Admission Manager":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Trainer":
        return "bg-orange-55 text-orange-700 border-orange-100";
      case "Telecaller":
        return "bg-cyan-50 text-cyan-700 border-cyan-100";
      case "Student":
        return "bg-rose-50 text-rose-700 border-rose-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  // Filtering Logic
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.branch.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination Logic
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Compute dynamic KPI stats
  const totalUsersCount = users.length;
  const activeUsersCount = users.filter(u => u.status === "Active").length;
  const newUsersCount = users.filter(u => u.id.startsWith("USR-2025-")).length; // Matches our mock format or standard entries
  const totalRolesCount = roles.length;
  const adminUsersCount = users.filter(u => u.role === "Institute Admin").length;

  const activeUsersPercentage = totalUsersCount > 0 ? ((activeUsersCount / totalUsersCount) * 100).toFixed(1) : "0.0";
  const adminsPercentage = totalUsersCount > 0 ? ((adminUsersCount / totalUsersCount) * 100).toFixed(1) : "0.0";

  // Compute dynamic Roles Overview lists
  const rolesCounts = {
    "Institute Owner": users.filter(u => u.role === "Institute Owner").length,
    "Institute Admin": users.filter(u => u.role === "Institute Admin").length,
    "Accountant": users.filter(u => u.role === "Accountant").length,
    "Branch Manager": users.filter(u => u.role === "Branch Manager").length,
    "Admission Manager": users.filter(u => u.role === "Admission Manager").length,
    "Trainer": users.filter(u => u.role === "Trainer").length,
    "Telecaller": users.filter(u => u.role === "Telecaller").length,
    "Student": users.filter(u => u.role === "Student").length,
  };

  if (!mounted) return null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={{
          width: `${containerWidth}px`,
          height: "1024px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Workspace Container */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* Header Panel */}
          <TopNav />

          {/* Page main content */}
          <main className="flex-grow overflow-hidden p-4 flex flex-col min-w-0 bg-[#FAFBFF] gap-3">
            {/* Title panel */}
            <div className="flex items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
              <div className="text-left">
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Users & Roles</h2>
                <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
                  Manage system users, roles and their permissions.
                </p>
              </div>
            </div>

            {/* KPI metrics cards row (5 cards) */}
            <div className="grid grid-cols-5 gap-2.5 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Users */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex items-center gap-3 h-[72px]">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-655 flex items-center justify-center shrink-0">
                  <Users className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[12px] font-medium text-black truncate">Total Users</span>
                  <span className="text-[12px] font-medium text-black leading-none mt-0.5">{totalUsersCount}</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 stroke-[3]" />
                    8 this month
                  </span>
                </div>
              </div>

              {/* Card 2: Active Users */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex items-center gap-3 h-[72px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[12px] font-medium text-black truncate">Active Users</span>
                  <span className="text-[12px] font-medium text-black leading-none mt-0.5">{activeUsersCount}</span>
                  <span className="text-[12px] text-black font-medium mt-0.5 leading-none">
                    {activeUsersPercentage}% of total users
                  </span>
                </div>
              </div>

              {/* Card 3: New Users (This Month) */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex items-center gap-3 h-[72px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[12px] font-medium text-black truncate">New Users (This Month)</span>
                  <span className="text-[12px] font-medium text-black leading-none mt-0.5">{newUsersCount}</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 stroke-[3]" />
                    25% vs last month
                  </span>
                </div>
              </div>

              {/* Card 4: Total Roles */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex items-center gap-3 h-[72px]">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Shield className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[12px] font-medium text-black truncate">Total Roles</span>
                  <span className="text-[12px] font-medium text-black leading-none mt-0.5">{totalRolesCount}</span>
                  <span className="text-[12px] text-black font-medium mt-0.5 leading-none">
                    Across the system
                  </span>
                </div>
              </div>

              {/* Card 5: Administrators */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-3 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden flex items-center gap-3 h-[72px]">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-650 flex items-center justify-center shrink-0">
                  <Lock className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[12px] font-medium text-black truncate">Administrators</span>
                  <span className="text-[12px] font-medium text-black leading-none mt-0.5">{adminUsersCount}</span>
                  <span className="text-[12px] text-black font-medium mt-0.5 leading-none">
                    {adminsPercentage}% of total users
                  </span>
                </div>
              </div>
            </div>

            {/* Layout Table Container (Fills page width completely) */}
            <div className="flex-grow flex flex-col bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
              {/* Tabs + Search */}
              <div className="flex items-center border-b border-slate-100 pb-2 mb-3 shrink-0">
                {/* Tabs */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setActiveTab("users");
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "pb-2 relative px-0.5 transition-all text-slate-500",
                      activeTab === "users"
                        ? "text-indigo-600 font-extrabold"
                        : "hover:text-indigo-500"
                    )}
                  >
                    Users
                    {activeTab === "users" && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("roles");
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "pb-2 relative px-0.5 transition-all text-slate-500",
                      activeTab === "roles"
                        ? "text-indigo-600 font-extrabold"
                        : "hover:text-indigo-500"
                    )}
                  >
                    Roles
                    {activeTab === "roles" && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                  </button>
                </div>

                {/* Search immediately after tabs */}
                <div className="relative ml-8 w-72 h-9">
                  <div className="absolute inset-0 flex items-center px-3 rounded-xl border border-slate-200 bg-slate-50">
                    <Search className="w-4 h-4 text-slate-400 mr-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder={
                        activeTab === "users"
                          ? "Search users..."
                          : "Search roles..."
                      }
                      className="w-full bg-transparent outline-none text-[13px] font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Table structure */}
              <div className="flex-grow border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 mt-1 relative select-text">
                {activeTab === "users" ? (
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[40%] pl-3 py-2">User</th>
                        <th className="w-[25%] py-2">Role</th>
                        <th className="w-[20%] py-2">Branch</th>
                        <th className="w-[15%] py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {paginatedUsers.length > 0 ? (
                        paginatedUsers.map((user) => (
                          <tr key={user.id} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                            <td className="pl-3 py-1 font-sans">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {user.avatar.startsWith("http") ? (
                                  <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="w-7 h-7 rounded-full object-cover border border-slate-100 shrink-0"
                                  />
                                ) : (
                                  <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center text-[9.5px] font-extrabold uppercase shrink-0">
                                    {user.avatar}
                                  </span>
                                )}
                                <div className="flex flex-col leading-tight min-w-0">
                                  <span className="font-bold text-slate-800 break-words">{user.name}</span>
                                  <span className="text-[10px] text-slate-400 font-semibold break-all">{user.email}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-1">
                              <span className={cn(
                                "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none border break-words",
                                getRoleColor(user.role)
                              )}>
                                {user.role}
                              </span>
                            </td>
                            <td className="py-1 text-slate-650 font-bold break-words pr-1">
                              {user.branch}
                            </td>
                            <td className="py-1">
                              <span className={cn(
                                "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none border",
                                user.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"
                              )}>
                                <span className={cn(
                                  "w-1.5 h-1.5 rounded-full mr-1",
                                  user.status === "Active" ? "bg-emerald-500" : "bg-rose-500"
                                )} />
                                {user.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr className="h-40">
                          <td colSpan={4} className="text-center text-slate-400 font-bold py-10">
                            No users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left border-collapse table-fixed select-text">
                    <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[30%] pl-3 py-2">Role Name</th>
                        <th className="w-[50%] py-2">Description</th>
                        <th className="w-[10%] py-2">Users Count</th>
                        <th className="w-[10%] py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredRoles.map((role) => (
                        <tr key={role.id} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                          <td className="pl-3 py-1 font-bold text-slate-800 break-words">
                            <span className="flex items-center gap-2">
                              <span className={cn("w-2 h-2 rounded-full", role.status === "Active" ? "bg-indigo-500" : "bg-slate-300")} />
                              <span>{role.name}</span>
                            </span>
                          </td>
                          <td className="py-1 text-slate-550 font-medium break-words pr-2">
                            {role.description}
                          </td>
                          <td className="py-1 text-slate-850 font-black font-mono pl-3">
                            {rolesCounts[role.name as keyof typeof rolesCounts] !== undefined
                              ? rolesCounts[role.name as keyof typeof rolesCounts]
                              : role.usersCount}
                          </td>
                          <td className="py-1">
                            <span className={cn(
                              "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none border",
                              role.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"
                            )}>
                              <span className={cn(
                                "w-1.5 h-1.5 rounded-full mr-1",
                                role.status === "Active" ? "bg-emerald-500" : "bg-rose-500"
                              )} />
                              {role.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination Row */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none text-[12px] shrink-0 font-sans mt-3">
                {activeTab === "users" ? (
                  <>
                    <span className="text-slate-400 font-bold">
                      Showing {Math.min(users.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(users.length, currentPage * itemsPerPage)} of {users.length} users
                    </span>
                    <div className="flex items-center gap-4">
                      {/* Page Numbers */}
                      <div className="flex items-center gap-1">
                        <button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-50 transition-colors font-bold disabled:opacity-40"
                        >
                          <ChevronRight className="w-4 h-4 rotate-180" />
                        </button>
                        {Array.from({ length: totalPages }).map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentPage(index + 1)}
                            className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-all border border-slate-100",
                              currentPage === index + 1
                                ? "bg-[#4F46E5] text-white font-extrabold shadow-sm shadow-indigo-600/10"
                                : "text-slate-500 bg-white hover:bg-slate-50"
                            )}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-50 transition-colors font-bold disabled:opacity-40"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-slate-400 font-bold">Showing {filteredRoles.length} of {roles.length} roles</span>
                    <div className="flex items-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-650">
                      <span>All roles shown</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer rights copy */}
            <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
              © 2025 EduCRM AI. All rights reserved. Version 2.5.1
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
