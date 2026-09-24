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
  ChevronRight,
  ChevronLeft,
  Filter,
  MoreVertical,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  X,
  UserX,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import KPICard from "@/components/dashboard/KPICard";
import { toggleAccountHoldAction } from "./actions";

export interface UserItem {
  id: string;
  rawId: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
  branch: string;
  status: "Active" | "Inactive" | "On Hold";
  accountStatus: "Active" | "On Hold";
  livePresence: "online" | "offline";
  lastLogin: string;
  institute_id?: number | null;
}

const getInitials = (name: string) => {
  if (!name) return "A";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0][0].toUpperCase();
};

const getAvatarStyle = (name: string) => {
  const char = (name ? name.toUpperCase() : "A")[0];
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

export default function InstituteAdminPage() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Temporary states for popover panel
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const filterPanelRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Actions Dropdown Menu state
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  // Hold / Release Account Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    user: UserItem | null;
    action: "hold" | "release";
  }>({ open: false, user: null, action: "hold" });
  const [holdSubmitting, setHoldSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [viewModalUser, setViewModalUser] = useState<UserItem | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      // 1. Get current authenticated owner profile to scope by institute_id
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      let ownerInstituteId: number | null = null;
      if (currentUser) {
        const { data: ownerProfile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", currentUser.id)
          .maybeSingle();
        if (ownerProfile?.institute_id) {
          ownerInstituteId = ownerProfile.institute_id;
        }
      }

      if (!ownerInstituteId) {
        setUsers([]);
        setLoading(false);
        return;
      }

      // 2. Query public.users specifically for Institute Admin belonging to this institute
      const { data: usersData, error: usersErr } = await supabase
        .from("users")
        .select("*")
        .eq("institute_id", ownerInstituteId)
        .eq("role", "Institute Admin")
        .order("id", { ascending: false });

      if (usersErr) {
        console.error("Supabase fetch Institute Admin users error:", usersErr);
      }

      // 3. Query user_presence table for live presence tracking
      const { data: presenceData } = await supabase.from("user_presence").select("*");
      const presenceMap: Record<string, "online" | "offline"> = {};
      if (presenceData) {
        presenceData.forEach((p: any) => {
          presenceMap[p.user_id] = p.status === "online" ? "online" : "offline";
        });
      }

      if (usersData && usersData.length > 0) {
        const mapped: UserItem[] = usersData.map((u: any) => {
          const rawAccountStatus: "Active" | "On Hold" = u.account_status === "On Hold" ? "On Hold" : "Active";
          const rawPresence: "online" | "offline" = presenceMap[u.id] || "offline";

          let displayedStatus: "Active" | "Inactive" | "On Hold";
          if (rawAccountStatus === "On Hold") {
            displayedStatus = "On Hold";
          } else if (rawPresence === "online") {
            displayedStatus = "Active";
          } else {
            displayedStatus = "Inactive";
          }

          return {
            id: `USR-${u.id}`,
            rawId: u.id,
            name: u.name || u.full_name || "Institute Admin",
            email: u.email || "N/A",
            avatar: u.avatar || u.name?.slice(0, 2).toUpperCase() || "IA",
            role: "Institute Admin",
            department: u.department || "Administration",
            branch: u.branch || "Head Office",
            status: displayedStatus,
            accountStatus: rawAccountStatus,
            livePresence: rawPresence,
            lastLogin: u.last_login || "Recently",
            institute_id: u.institute_id,
          };
        });
        setUsers(mapped);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("Error fetching Institute Admin users:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchUsers();

    // Realtime Subscriptions for users and user_presence changes
    const usersChannel = supabase
      .channel("realtime-institute-admins")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchUsers())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_presence" }, () => fetchUsers())
      .subscribe();

    return () => {
      supabase.removeChannel(usersChannel);
    };
  }, []);

  // Close filter panel on click outside
  useEffect(() => {
    if (!showFilterPanel) return;
    const handler = (e: MouseEvent) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(e.target as Node)) {
        setShowFilterPanel(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showFilterPanel]);

  // Filtering Logic
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.branch.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      if (statusFilter !== "All" && user.status !== statusFilter) return false;

      return true;
    });
  }, [users, searchQuery, statusFilter]);

  // Pagination Logic
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredUsers, currentPage]);

  // Dynamic KPI Stats for Institute Admins
  const totalAdminsCount = users.length;
  const activeAdminsCount = users.filter((u) => u.livePresence === "online" && u.accountStatus !== "On Hold").length;
  const inactiveAdminsCount = users.filter((u) => u.livePresence === "offline" && u.accountStatus !== "On Hold").length;
  const onHoldAdminsCount = users.filter((u) => u.accountStatus === "On Hold").length;

  // Handle Hold / Release Account Action Execution
  const handleConfirmAccountHold = async () => {
    if (!confirmModal.user) return;
    setHoldSubmitting(true);
    setFeedbackMsg(null);

    const isHolding = confirmModal.action === "hold";
    try {
      const res = await toggleAccountHoldAction({
        targetUserId: confirmModal.user.rawId || confirmModal.user.id,
        hold: isHolding,
      });

      if (!res.success) {
        setFeedbackMsg({ type: "error", text: res.message || "Failed to update account hold status." });
        setHoldSubmitting(false);
        return;
      }

      setFeedbackMsg({
        type: "success",
        text: isHolding ? "Account has been placed on hold." : "Account access has been restored.",
      });

      setTimeout(() => {
        setConfirmModal({ open: false, user: null, action: "hold" });
        setFeedbackMsg(null);
        fetchUsers();
      }, 1200);
    } catch (err: any) {
      console.error("Error executing account hold action:", err);
      setFeedbackMsg({ type: "error", text: err?.message || "An unexpected error occurred." });
    } finally {
      setHoldSubmitting(false);
    }
  };

  const handleDeleteUser = async (user: UserItem) => {
    if (!confirm(`Are you sure you want to delete Institute Admin ${user.name}?`)) return;
    try {
      const rawId = user.rawId || user.id.replace("USR-", "");
      const { error } = await supabase.from("users").delete().eq("id", rawId);
      if (error) throw error;
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      console.error("Error deleting Institute Admin user:", err);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    }
  };

  const handlePageChange = (p: number) => {
    if (p >= 1 && p <= totalPages) {
      setCurrentPage(p);
      setActiveActionsId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-[#613AF5] text-[#613AF5] shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-[#613AF5] text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
          }`}
        >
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
      const popoverHeight = 130;
      const popoverWidth = 170;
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
              <span className="text-[10px] font-bold text-[#64748B]">Institute Admin</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Shield className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Institute Admin
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10">
              Manage your institute admin accounts and access status.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/institution-owner/users/add"
              className="px-4 py-2.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl font-bold text-xs shadow-md shadow-violet-500/20 transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-shrink-0">
          <KPICard
            label="Total Institute Admins"
            value={totalAdminsCount}
            icon={Users}
            variant="purple"
          />
          <KPICard
            label="Active Admins"
            value={activeAdminsCount}
            icon={UserCheck}
            variant="emerald"
          />
          <KPICard
            label="Inactive Admins"
            value={inactiveAdminsCount}
            icon={UserX}
            variant="blue"
          />
          <KPICard
            label="On Hold Admins"
            value={onHoldAdminsCount}
            icon={Lock}
            variant="amber"
          />
        </div>

        {/* Filters & Control Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex-shrink-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search institute admins..."
              className="w-full h-9 pl-9 pr-3 text-[12px] font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#613AF5] focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative" ref={filterPanelRef}>
              <button
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempStatusFilter(statusFilter);
                  }
                  setShowFilterPanel(!showFilterPanel);
                }}
                className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                  showFilterPanel || statusFilter !== "All"
                    ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20"
                    : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
                }`}
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter {statusFilter !== "All" ? `(${statusFilter})` : ""}
              </button>

              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-64 z-[100] space-y-4 text-left font-sans">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Admins</h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "All", label: "All Statuses" },
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" },
                        { value: "On Hold", label: "On Hold" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setStatusFilter(tempStatusFilter);
                        setShowFilterPanel(false);
                        setCurrentPage(1);
                      }}
                      className="flex-1 py-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg text-[12px] font-bold transition cursor-pointer"
                    >
                      Apply Filters
                    </button>
                    <button
                      onClick={() => {
                        setStatusFilter("All");
                        setTempStatusFilter("All");
                        setShowFilterPanel(false);
                        setCurrentPage(1);
                      }}
                      className="px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-[12px] font-bold transition cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {filteredUsers.length} Institute Admins
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Institute Admin</th>
                  <th className="py-2.5 px-3 min-w-[150px]">Role</th>
                  <th className="py-2.5 px-3 min-w-[150px]">Branch</th>
                  <th className="py-2.5 px-3 w-[120px] text-center">Status</th>
                  <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      {loading ? "Loading Institute Admins..." : "No Institute Admin users found."}
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user, index) => {
                    const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;
                    return (
                      <tr key={user.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-sans">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {user.avatar && user.avatar.startsWith("http") ? (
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
                              <span className="text-[10px] font-semibold text-slate-400 break-all">{user.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-blue-50 text-blue-700 border-blue-200">
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-semibold break-words">
                          {user.branch}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                              user.status === "On Hold"
                                ? "bg-amber-50 text-amber-800 border-amber-300 shadow-2xs"
                                : user.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                user.status === "Active"
                                  ? "bg-emerald-500 animate-pulse"
                                  : user.status === "On Hold"
                                  ? "bg-amber-500"
                                  : "bg-rose-400"
                              }`}
                            />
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
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} admins
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Dots Action Popover Overlay Dropdown */}
      {activeActionsId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }}
          />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "11rem" }}
            className="bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const user = users.find((u) => u.id === activeActionsId);
              if (!user) return null;
              const isHeld = user.accountStatus === "On Hold";
              return (
                <>
                  <button
                    onClick={() => {
                      setViewModalUser(user);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-sans"
                  >
                    <Eye className="w-4 h-4 text-indigo-500" />
                    <span>View Details</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                      setConfirmModal({
                        open: true,
                        user,
                        action: isHeld ? "release" : "hold",
                      });
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg cursor-pointer font-bold text-[12px] transition-colors text-left font-sans ${
                      isHeld ? "text-emerald-700 hover:bg-emerald-50" : "text-amber-700 hover:bg-amber-50"
                    }`}
                  >
                    {isHeld ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Release Account</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-amber-600" />
                        <span>Hold Account</span>
                      </>
                    )}
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => {
                      handleDeleteUser(user);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left font-bold font-sans"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Delete User</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

      {/* Confirmation Modal for Hold / Release Account */}
      {confirmModal.open && confirmModal.user && mounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-w-md w-full space-y-5 text-left animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmModal.action === "hold" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {confirmModal.action === "hold" ? <Lock className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  {confirmModal.action === "hold" ? "Hold Account?" : "Release Account?"}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {confirmModal.action === "hold" ? "Temporarily block user access" : "Restore user application access"}
                </p>
              </div>
            </div>

            <p className="text-xs font-medium text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              {confirmModal.action === "hold"
                ? `Are you sure you want to temporarily block access for ${confirmModal.user.name} (${confirmModal.user.email})? The user will not be able to log into the application while on hold.`
                : `This will allow ${confirmModal.user.name} (${confirmModal.user.email}) to log into the application again.`}
            </p>

            {feedbackMsg && (
              <div
                className={`p-3 rounded-xl flex items-center gap-2 text-xs font-bold ${
                  feedbackMsg.type === "error"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {feedbackMsg.type === "error" ? (
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span>{feedbackMsg.text}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={holdSubmitting}
                onClick={() => setConfirmModal({ open: false, user: null, action: "hold" })}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={holdSubmitting}
                onClick={handleConfirmAccountHold}
                className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                  confirmModal.action === "hold"
                    ? "bg-amber-600 hover:bg-amber-700 shadow-amber-600/20"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                }`}
              >
                {holdSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>{confirmModal.action === "hold" ? "Hold Account" : "Release Account"}</span>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* User Details Modal Overlay */}
      {viewModalUser && mounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-w-lg w-full space-y-6 text-left animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 shrink-0 flex items-center justify-center bg-indigo-50 text-indigo-700 font-bold text-lg">
                  {viewModalUser.avatar && viewModalUser.avatar.startsWith("http") ? (
                    <img src={viewModalUser.avatar} alt={viewModalUser.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{getInitials(viewModalUser.name)}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">{viewModalUser.name}</h3>
                  <p className="text-xs font-semibold text-slate-500">{viewModalUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setViewModalUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Role</span>
                <p className="font-semibold text-slate-800">{viewModalUser.role || "—"}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Department</span>
                <p className="font-semibold text-slate-800">{viewModalUser.department || "—"}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Branch / Campus</span>
                <p className="font-semibold text-slate-800">{viewModalUser.branch || "Not available"}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">User ID</span>
                <p className="font-semibold text-slate-800">{viewModalUser.id || viewModalUser.rawId || "—"}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Account Access</span>
                <div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      viewModalUser.accountStatus === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {viewModalUser.accountStatus || "Active"}
                  </span>
                </div>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Live Presence</span>
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      viewModalUser.livePresence === "online" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        viewModalUser.livePresence === "online" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                      }`}
                    />
                    {viewModalUser.livePresence || "offline"}
                  </span>
                </div>
              </div>
              <div className="col-span-2 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Last Login / Joining Date</span>
                <p className="font-semibold text-slate-800">{viewModalUser.lastLogin || "—"}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setViewModalUser(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
