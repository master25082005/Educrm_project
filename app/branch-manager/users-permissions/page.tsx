"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Home,
  ChevronRight,
  ChevronDown,
  Calendar,
  Download,
  Users,
  UserCheck,
  TrendingUp,
  FileText,
  Info,
  Search,
  CheckCircle2,
  AlertCircle,
  FileQuestion,
  UserPlus,
  RefreshCw,
  MoreHorizontal,
  Plus,
  Wallet,
  Shield,
  Key,
  Edit2,
  Trash2,
  ToggleLeft,
  UserMinus,
  Lock
} from "lucide-react";

import { supabase } from "@/lib/supabaseClient";

export default function UsersPermissionsPage() {
  // State variables for interactivity
  const [activeTab, setActiveTab] = useState("Users");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("All Roles");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All Statuses");

  const [showRoleFilterDropdown, setShowRoleFilterDropdown] = useState(false);
  const [showStatusFilterDropdown, setShowStatusFilterDropdown] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState("Trainer");

  const [editingUser, setEditingUser] = useState<any>(null);
  const [activeMenuUserIdx, setActiveMenuUserIdx] = useState<number | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [rolePermissionsMatrix, setRolePermissionsMatrix] = useState<any[]>([
    { role: "Branch Manager", students: true, admissions: true, attendance: true, reports: true, users: true },
    { role: "Academic Manager", students: true, admissions: false, attendance: true, reports: false, users: false },
    { role: "Admission Counselor", students: true, admissions: true, attendance: false, reports: false, users: false },
    { role: "Trainer", students: true, admissions: false, attendance: true, reports: false, users: false },
    { role: "Accountant", students: false, admissions: false, attendance: false, reports: true, users: false },
    { role: "Support Staff", students: false, admissions: false, attendance: true, reports: false, users: false }
  ]);

  const handleToggleMatrixCheckbox = (idx: number, column: string) => {
    const updated = [...rolePermissionsMatrix];
    updated[idx] = { ...updated[idx], [column]: !updated[idx][column] };
    setRolePermissionsMatrix(updated);
    triggerToast(`Updated ${updated[idx].role} access for ${column}`);
  };

  // Branch Manager Managed Users Preset Database (Admission Manager & Trainer)
  const [users, setUsers] = useState([
    { id: 1, name: "Vikram Singh", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", email: "vikram.singh@educrm.ai", role: "Branch Manager", phone: "+91 98765 43210", status: "Active", login: "23 May 2025, 10:30 AM", isYou: true },
    { id: 2, name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150", email: "rahul.verma@educrm.ai", role: "Admission Manager", phone: "+91 98765 43211", status: "Active", login: "23 May 2025, 09:15 AM", isYou: false },
    { id: 3, name: "Priya Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150", email: "priya.mehta@educrm.ai", role: "Trainer", phone: "+91 98765 43213", status: "Active", login: "23 May 2025, 11:45 AM", isYou: false },
    { id: 4, name: "Kavita Joshi", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", email: "kavita.joshi@educrm.ai", role: "Trainer", phone: "+91 98765 43217", status: "Active", login: "23 May 2025, 08:50 AM", isYou: false },
    { id: 5, name: "Suresh", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150", email: "sureshlokesh384@gmail.com", role: "Admission Manager", phone: "7418596396", status: "Active", login: "Today", isYou: false },
    { id: 6, name: "Donia Patel", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150", email: "donia.patel@educrm.ai", role: "Trainer", phone: "+91 9888844444", status: "Active", login: "Recently", isYou: false }
  ]);

  // Dynamically compute Branch Manager relevant users (Admission Manager, Trainer, Branch Manager)
  const branchUsers = useMemo(() => {
    return users.filter(
      (u) => u.role === "Admission Manager" || u.role === "Trainer" || u.role === "Branch Manager"
    );
  }, [users]);

  // Fetch live users from Supabase (both users and branch_managed_users) & subscribe to realtime changes
  const fetchUsersFromDb = async () => {
    try {
      const { data: usersData } = await supabase.from("users").select("*").order("created_at", { ascending: false });
      const { data: bmuData } = await supabase.from("branch_managed_users").select("*").order("created_at", { ascending: false });

      const rawList = [...(bmuData || []), ...(usersData || [])];

      // Deduplicate raw users by email and ID to avoid React key collision and duplicate rows
      const combinedRaw: any[] = [];
      const seenKeys = new Set<string>();

      for (const item of rawList) {
        const itemKey = (item.email || item.id || "").toLowerCase().trim();
        if (itemKey && !seenKeys.has(itemKey)) {
          seenKeys.add(itemKey);
          combinedRaw.push(item);
        }
      }

      if (combinedRaw.length > 0) {
        const dbUsersFormatted = combinedRaw
          .filter((u: any) => u.role === "Admission Manager" || u.role === "Trainer" || u.role === "Branch Manager")
          .map((u: any, idx: number) => ({
            id: u.id ? `${u.id}` : `DB-${idx}`,
            name: u.name,
            avatar: u.avatar && !u.avatar.startsWith("PWD:") ? u.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
            email: u.email,
            role: u.role || "Trainer",
            phone: u.phone || "+91 98765 99999",
            status: u.status || "Active",
            login: u.last_login || "Recently Active",
            isYou: u.email === "vikram.singh@educrm.ai"
          }));

        setUsers((prev) => {
          const dbEmails = new Set(dbUsersFormatted.map((u: any) => u.email));
          const filteredPresets = prev.filter((p) => !dbEmails.has(p.email) && (p.role === "Admission Manager" || p.role === "Trainer" || p.role === "Branch Manager"));
          
          const fullList = [...dbUsersFormatted, ...filteredPresets];
          const finalUnique: any[] = [];
          const uniqueIds = new Set<string>();

          for (const item of fullList) {
            const key = `${item.id}-${item.email}`;
            if (!uniqueIds.has(key)) {
              uniqueIds.add(key);
              finalUnique.push(item);
            }
          }

          return finalUnique;
        });
      }
    } catch (e) {
      console.warn("Failed to fetch users from DB:", e);
    }
  };

  useEffect(() => {
    fetchUsersFromDb();
    const ch1 = supabase.channel("users-page-ch").on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchUsersFromDb()).subscribe();
    const ch2 = supabase.channel("bmu-page-ch").on("postgres_changes", { event: "*", schema: "public", table: "branch_managed_users" }, () => fetchUsersFromDb()).subscribe();
    return () => {
      supabase.removeChannel(ch1);
      supabase.removeChannel(ch2);
    };
  }, []);

  // Handle Adding New User
  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = (newEmail || `new.user${Date.now()}@educrm.ai`).trim().toLowerCase();
    const cleanName = newName || "New User";
    const defaultPassword = "admin123";
    const newDbId = `USR-${Date.now()}`;

    try {
      await supabase.from("users").insert([{
        id: newDbId,
        name: cleanName,
        email: cleanEmail,
        phone: newPhone || "+91 98765 99999",
        role: newRole,
        department: "General",
        status: "Active",
        avatar: `PWD:${defaultPassword}`,
        date_of_joining: new Date().toISOString().split("T")[0],
        last_login: "Just Added"
      }]);

      try {
        await supabase.from("staff").insert([{
          staff_id: `STF-${Date.now()}`,
          full_name: cleanName,
          name: cleanName,
          email: cleanEmail,
          department: "General",
          role: newRole,
          status: "Active"
        }]);
      } catch (err) {}

      try {
        await supabase.from("branch_managed_users").insert([{
          id: newDbId,
          name: cleanName,
          email: cleanEmail,
          phone: newPhone || "+91 98765 99999",
          role: newRole,
          department: "General",
          status: "Active",
          avatar: `PWD:${defaultPassword}`,
          date_of_joining: new Date().toISOString().split("T")[0]
        }]);
      } catch (err) {}

      try {
        await supabase.from("branch_staff").insert([{
          staff_id: `STF-${Date.now()}`,
          full_name: cleanName,
          name: cleanName,
          email: cleanEmail,
          phone: newPhone || "+91 98765 99999",
          department: "General",
          role: newRole,
          status: "Active"
        }]);
      } catch (err) {}
    } catch (err) {
      console.warn("Could not insert user into DB:", err);
    }

    const newUser = {
      id: users.length + 1,
      name: cleanName,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      email: cleanEmail,
      role: newRole,
      phone: newPhone || "+91 98765 99999",
      status: "Active",
      login: "Just Added",
      isYou: false
    };
    setUsers([newUser, ...users]);
    setShowAddModal(false);
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    triggerToast(`Added ${newUser.name} as ${newRole} successfully! (Default Password: ${defaultPassword})`);
  };

  // Handle Editing User
  const handleEditUserSubmit = async () => {
    if (!editingUser) return;
    try {
      await supabase.from("users").update({
        role: editingUser.role,
        phone: editingUser.phone,
        status: editingUser.status
      }).eq("email", editingUser.email);
    } catch (err) {
      console.warn("Update user error:", err);
    }
    const updated = users.map((u) => {
      if (u.id === editingUser.id) {
        return { ...u, role: editingUser.role, phone: editingUser.phone, status: editingUser.status };
      }
      return u;
    });
    setUsers(updated);
    setEditingUser(null);
    triggerToast(`Updated profile details for ${editingUser.name}`);
  };

  // Toggle User Active/Inactive
  const handleToggleStatus = async (userIdx: number) => {
    const updated = [...users];
    const target = updated[userIdx];
    const newStatus = target.status === "Active" ? "Inactive" : "Active";
    target.status = newStatus;
    setUsers(updated);
    setActiveMenuUserIdx(null);
    try {
      await supabase.from("users").update({ status: newStatus }).eq("email", target.email);
    } catch (err) {
      console.warn("Status update error:", err);
    }
    triggerToast(`${target.name} is now ${newStatus}`);
  };

  // Delete User
  const handleDeleteUser = async (userIdx: number) => {
    const target = users[userIdx];
    const confirmDelete = window.confirm(`Are you sure you want to delete ${target.name}?`);
    if (confirmDelete) {
      try {
        await supabase.from("users").delete().eq("email", target.email);
      } catch (err) {
        console.warn("Delete user error:", err);
      }
      setUsers(users.filter((_, idx) => idx !== userIdx));
      setActiveMenuUserIdx(null);
      triggerToast(`Removed ${target.name} from system`);
    }
  };

  // Stats Card Data dynamically calculated from branchUsers!
  const stats = [
    {
      title: "Total Users",
      value: branchUsers.length.toString(),
      change: "↑ Live Realtime",
      bg: "bg-[#e0e7ff]",
      color: "text-[#5c24ff]",
      hoverClass: "hover:border-[#5c24ff] hover:shadow-indigo-150 hover:shadow-md",
      filterStatus: "All Statuses"
    },
    {
      title: "Active Users",
      value: branchUsers.filter((u: any) => u.status === "Active").length.toString(),
      change: "↑ Active Accounts",
      bg: "bg-[#dcfce7]",
      color: "text-[#22c55e]",
      hoverClass: "hover:border-[#22c55e] hover:shadow-emerald-150 hover:shadow-md",
      filterStatus: "Active"
    },
    {
      title: "Roles",
      value: "2",
      change: "Admission Manager & Trainer",
      bg: "bg-[#ffedd5]",
      color: "text-[#ea580c]",
      hoverClass: "hover:border-[#ea580c] hover:shadow-orange-150 hover:shadow-md",
      filterStatus: null
    },
    {
      title: "Permissions",
      value: "78",
      change: "System Configured",
      bg: "bg-[#dbeafe]",
      color: "text-[#2563eb]",
      hoverClass: "hover:border-[#2563eb] hover:shadow-blue-150 hover:shadow-md",
      filterStatus: null
    },
    {
      title: "Inactive Users",
      value: branchUsers.filter((u: any) => u.status === "Inactive").length.toString(),
      change: "Inactive Accounts",
      bg: "bg-[#fee2e2]",
      color: "text-[#dc2626]",
      hoverClass: "hover:border-[#dc2626] hover:shadow-red-150 hover:shadow-md",
      filterStatus: "Inactive"
    }
  ];

  // System Roles List (Admission Manager & Trainer)
  const systemRoles = [
    { name: "Admission Manager", count: `${branchUsers.filter((u: any) => u.role === "Admission Manager").length} Users`, color: "text-[#5c24ff] bg-indigo-50" },
    { name: "Trainer", count: `${branchUsers.filter((u: any) => u.role === "Trainer").length} Users`, color: "text-orange-600 bg-orange-50" }
  ];

  // Top Permissions List
  const topPermissions = [
    { name: "Manage Admissions", detail: "Manage admission inquiries and enrollments", count: "Admission Manager" },
    { name: "Manage Classes & Batches", detail: "Conduct sessions and track student progress", count: "Trainer" },
    { name: "Manage Reports", detail: "View performance and conversion analytics", count: "Branch Staff" }
  ];

  // Filter Logic (Restricted to Admission Manager, Trainer, and Branch Manager)
  const filteredUsers = users.filter((u) => {
    const isAllowedBranchRole = u.role === "Admission Manager" || u.role === "Trainer" || u.role === "Branch Manager";
    if (!isAllowedBranchRole) return false;

    const term = searchQuery.toLowerCase();
    const matchesSearch =
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term);

    const matchesRole =
      selectedRoleFilter === "All Roles" || u.role === selectedRoleFilter;

    const matchesStatus =
      selectedStatusFilter === "All Statuses" || u.status === selectedStatusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Branch Manager":
        return "text-indigo-650 bg-indigo-50 border-indigo-100";
      case "Academic Manager":
        return "text-blue-600 bg-blue-50 border-blue-100";
      case "Admission Counselor":
        return "text-emerald-600 bg-emerald-50 border-emerald-100";
      case "Trainer":
        return "text-orange-600 bg-orange-50 border-orange-100";
      case "Placement Officer":
        return "text-cyan-600 bg-cyan-50 border-cyan-100";
      default:
        return "text-slate-600 bg-slate-50 border-slate-100";
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafc] p-6 space-y-6 scrollbar-thin select-none relative">
      {/* Toast Alert popup */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs py-2.5 px-4 rounded-xl shadow-lg animate-bounce print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-150 text-slate-850">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 font-bold text-lg cursor-pointer"
            >
              ×
            </button>
            <h3 className="text-base font-extrabold text-indigo-950 font-sora mb-1">Add New User</h3>
            <p className="text-xs text-slate-450 font-medium mb-4">Create a new branch manager, counsellor, or instructor profile.</p>

            <form onSubmit={handleAddUserSubmit} className="space-y-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
                  placeholder="john.doe@educrm.ai"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    <option>Admission Manager</option>
                    <option>Trainer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
                    placeholder="+91 98765 XXXXX"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-2 rounded-xl bg-[#5c24ff] text-white text-xs font-bold shadow-xs hover:bg-[#4d1bd6] transition-colors cursor-pointer"
              >
                Create User Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-150 text-slate-850">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 font-bold text-lg cursor-pointer"
            >
              ×
            </button>
            <h3 className="text-base font-extrabold text-indigo-950 font-sora mb-1">Edit User Profile</h3>
            <p className="text-xs text-slate-450 font-medium mb-4">Modify the role, phone number, or status for this employee.</p>

            <div className="space-y-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  disabled
                  value={editingUser.name}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Role</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    <option>Branch Manager</option>
                    <option>Academic Manager</option>
                    <option>Admission Counselor</option>
                    <option>Trainer</option>
                    <option>Placement Officer</option>
                    <option>Support Staff</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">Status</label>
                  <select
                    value={editingUser.status}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editingUser.phone}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-slate-50/50 focus:bg-white"
                />
              </div>

              <button
                onClick={handleEditUserSubmit}
                className="w-full mt-4 py-2 rounded-xl bg-[#5c24ff] text-white text-xs font-bold shadow-xs hover:bg-[#4d1bd6] transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Matrix Modal */}
      {showPermissionsModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-2xl w-full p-6 relative animate-in fade-in zoom-in-95 duration-150 text-slate-850">
            <button
              onClick={() => setShowPermissionsModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 font-bold text-lg cursor-pointer"
            >
              ×
            </button>
            <h3 className="text-base font-extrabold text-indigo-950 font-sora mb-1 flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#5c24ff]" />
              <span>Manage Permissions Matrix</span>
            </h3>
            <p className="text-xs text-slate-450 font-medium mb-4">Set specific access control clearance keys for each system role.</p>

            <div className="overflow-x-auto border border-slate-150 rounded-xl mb-4 text-slate-800">
              <table className="w-full text-left text-xs font-semibold text-slate-650">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 font-bold">
                    <th className="p-3 font-bold">Role</th>
                    <th className="p-3 text-center font-bold">Students</th>
                    <th className="p-3 text-center font-bold">Admissions</th>
                    <th className="p-3 text-center font-bold">Attendance</th>
                    <th className="p-3 text-center font-bold">Reports</th>
                    <th className="p-3 text-center font-bold">Users</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {rolePermissionsMatrix.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/30">
                      <td className="p-3 font-extrabold text-indigo-950">{item.role}</td>
                      {["students", "admissions", "attendance", "reports", "users"].map((col) => (
                        <td key={col} className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={item[col]}
                            onChange={() => handleToggleMatrixCheckbox(idx, col)}
                            className="h-4 w-4 rounded text-[#5c24ff] focus:ring-[#5c24ff] border-slate-350 cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2.5 mt-5">
              <button
                onClick={() => setShowPermissionsModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowPermissionsModal(false);
                  triggerToast("Access permissions matrix updated successfully!");
                }}
                className="px-4 py-2 rounded-xl bg-[#5c24ff] text-white font-bold shadow-xs hover:bg-[#4d1bd6] transition-colors cursor-pointer"
              >
                Save Permissions Matrix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumbs Navigation */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium print:hidden">
        <Home className="h-3.5 w-3.5 text-slate-400 cursor-pointer hover:text-slate-650" onClick={() => triggerToast("Navigated to Home")} />
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="hover:text-slate-700 cursor-pointer" onClick={() => triggerToast("Settings directory selected")}>Settings</span>
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="text-[#5c24ff] font-semibold">Users & Permissions</span>
      </div>

      {/* Page Header Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-[#5c24ff] p-2.5 rounded-xl border border-indigo-100 shadow-2xs flex items-center justify-center flex-shrink-0">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-indigo-950 font-sora tracking-tight leading-tight">Users & Permissions</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Manage system users, roles and their permissions.</p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2.5 print:hidden">
          <Link
            href="/branch-manager/users-permissions/add"
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-xs font-semibold shadow-xs shadow-indigo-100/50 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </Link>
        </div>
      </div>

      {/* Metrics Statistics Grid (5 Cards Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => {
              if (stat.filterStatus) {
                setSelectedStatusFilter(stat.filterStatus);
                triggerToast(`Filtering table for ${stat.filterStatus} users`);
              } else {
                setSelectedStatusFilter("All Statuses");
                setSelectedRoleFilter("All Roles");
                triggerToast("Cleared user table filters");
              }
            }}
            className={`bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between hover:-translate-y-0.5 transition-all duration-200 cursor-pointer ${stat.hoverClass}`}
          >
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center flex-shrink-0`}>
                {idx === 0 && <Users className="h-4 w-4" />}
                {idx === 1 && <UserCheck className="h-4 w-4" />}
                {idx === 2 && <Shield className="h-4 w-4" />}
                {idx === 3 && <Key className="h-4 w-4" />}
                {idx === 4 && <UserMinus className="h-4 w-4" />}
              </div>
              <span className="text-[11px] font-bold text-slate-400 tracking-wide uppercase">{stat.title}</span>
            </div>
            <div className="mt-3.5">
              <h3 className="text-xl font-extrabold text-indigo-950 font-sora">{stat.value}</h3>
              <p className={`text-[9.5px] font-semibold mt-1 flex items-center gap-0.5 ${idx === 4 ? "text-red-500" : "text-emerald-600"}`}>
                {stat.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Layout Area (Left users list, Right roles breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: User Table List */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-3xs p-5 lg:col-span-2 flex flex-col justify-between min-h-[480px]">
          <div>
            {/* View Tabs */}
            <div className="flex items-center gap-6 border-b border-slate-100 pb-3 mb-4 text-xs font-bold text-slate-400">
              <button
                onClick={() => {
                  setActiveTab("Users");
                  triggerToast("Switched view to Users list");
                }}
                className={`flex items-center gap-1.5 pb-2 transition-colors cursor-pointer border-b-2 -mb-3.5 ${
                  activeTab === "Users" ? "border-b-[#5c24ff] text-[#5c24ff]" : "border-b-transparent hover:text-slate-650"
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Users</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("Roles");
                  triggerToast("Switched view to Roles registry");
                }}
                className={`flex items-center gap-1.5 pb-2 transition-colors cursor-pointer border-b-2 -mb-3.5 ${
                  activeTab === "Roles" ? "border-b-[#5c24ff] text-[#5c24ff]" : "border-b-transparent hover:text-slate-650"
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>Roles</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("Permissions");
                  triggerToast("Switched view to Permissions list");
                }}
                className={`flex items-center gap-1.5 pb-2 transition-colors cursor-pointer border-b-2 -mb-3.5 ${
                  activeTab === "Permissions" ? "border-b-[#5c24ff] text-[#5c24ff]" : "border-b-transparent hover:text-slate-650"
                }`}
              >
                <Key className="h-4 w-4" />
                <span>Permissions</span>
              </button>
            </div>

            {activeTab === "Users" && (
              <>
                {/* Control Panel Filter bar */}
                <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between mb-4 mt-2 print:hidden text-slate-800 font-semibold">
                  {/* Search users */}
                  <div className="relative flex items-center h-8 w-full sm:w-60 px-3 rounded-lg border border-slate-200 bg-slate-50/50 focus-within:bg-white focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100/50 transition-all">
                    <Search className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search by name, email or role..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full ml-2 text-[10.5px] bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-semibold"
                    />
                  </div>

                  {/* Dropdowns */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {/* Role Filter */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          setShowRoleFilterDropdown(!showRoleFilterDropdown);
                          setShowStatusFilterDropdown(false);
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 hover:border-slate-300 rounded-lg bg-white text-[10.5px] font-semibold text-slate-700 shadow-3xs cursor-pointer transition-all"
                      >
                        <span>{selectedRoleFilter}</span>
                        <ChevronDown className="h-3 w-3 text-slate-400" />
                      </button>
                      {showRoleFilterDropdown && (
                        <div className="absolute right-0 mt-2.5 w-40 bg-white border border-slate-150 rounded-xl shadow-lg z-40 py-1 text-[10.5px]">
                          {["All Roles", "Admission Manager", "Trainer", "Branch Manager"].map((r) => (
                            <button
                              key={r}
                              onClick={() => {
                                setSelectedRoleFilter(r);
                                setShowRoleFilterDropdown(false);
                                triggerToast(`Filtered table: ${r}`);
                              }}
                              className={`w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors ${selectedRoleFilter === r ? "text-[#5c24ff] font-bold bg-indigo-50/30" : "text-slate-650"}`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          setShowStatusFilterDropdown(!showStatusFilterDropdown);
                          setShowRoleFilterDropdown(false);
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 hover:border-slate-300 rounded-lg bg-white text-[10.5px] font-semibold text-slate-700 shadow-3xs cursor-pointer transition-all"
                      >
                        <span>{selectedStatusFilter}</span>
                        <ChevronDown className="h-3 w-3 text-slate-400" />
                      </button>
                      {showStatusFilterDropdown && (
                        <div className="absolute right-0 mt-2.5 w-32 bg-white border border-slate-150 rounded-xl shadow-lg z-40 py-1 text-[10.5px]">
                          {["All Statuses", "Active", "Inactive"].map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                setSelectedStatusFilter(s);
                                setShowStatusFilterDropdown(false);
                                triggerToast(`Filtered status: ${s}`);
                              }}
                              className={`w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors ${selectedStatusFilter === s ? "text-[#5c24ff] font-bold bg-indigo-50/30" : "text-slate-650"}`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Table Panel */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] font-semibold text-slate-650">
                    <thead>
                      <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                        <th className="pb-2.5 font-bold">User</th>
                        <th className="pb-2.5 font-bold">Email</th>
                        <th className="pb-2.5 font-bold">Role</th>
                        <th className="pb-2.5 font-bold">Phone</th>
                        <th className="pb-2.5 font-bold">Status</th>
                        <th className="pb-2.5 font-bold">Last Login</th>
                        <th className="pb-2.5 font-bold text-center print:hidden">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-850">
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user, idx) => (
                          <tr key={`${user.id}-${idx}`} className="hover:bg-slate-50/40 transition-colors group/row">
                            <td className="py-2.5 flex items-center gap-2.5">
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="h-7 w-7 rounded-full object-cover border border-slate-200 shadow-2xs"
                              />
                              <div>
                                <span className="text-indigo-955 font-extrabold">{user.name}</span>
                                {user.isYou && (
                                  <span className="ml-1.5 text-[8.5px] font-black bg-indigo-50 text-[#5c24ff] px-1.5 py-0.5 rounded border border-indigo-100">
                                    You
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 text-slate-500 font-semibold">{user.email}</td>
                            <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold border ${getRoleColor(user.role)}`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="py-2.5 text-slate-500">{user.phone}</td>
                            <td className="py-2.5">
                              <span
                                className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded border ${
                                  user.status === "Active"
                                    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                    : "bg-red-50 text-red-500 border-red-100"
                                }`}
                              >
                                {user.status}
                              </span>
                            </td>
                            <td className="py-2.5 text-slate-450">{user.login}</td>
                            <td className="py-2.5 text-center print:hidden relative">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => setEditingUser(user)}
                                  className="p-1 rounded bg-slate-50 border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 text-slate-450 hover:text-[#5c24ff] cursor-pointer transition-colors"
                                >
                                  <Edit2 className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (activeMenuUserIdx === idx) {
                                      setActiveMenuUserIdx(null);
                                    } else {
                                      setActiveMenuUserIdx(idx);
                                    }
                                  }}
                                  className="p-1 rounded bg-slate-50 border border-slate-200 hover:border-slate-350 text-slate-450 hover:text-slate-700 cursor-pointer transition-colors"
                                >
                                  <MoreHorizontal className="h-3 w-3" />
                                </button>
                              </div>

                              {/* Toggle Options context menu dropdown */}
                              {activeMenuUserIdx === idx && (
                                <div className="absolute right-2 mt-1 w-36 bg-white border border-slate-150 rounded-xl shadow-lg z-45 py-1 text-left text-[10px] text-slate-800">
                                  <button
                                    onClick={() => handleToggleStatus(idx)}
                                    className="w-full px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                                  >
                                    <RefreshCw className="h-3 w-3 text-slate-400" />
                                    <span>Toggle Status</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(idx)}
                                    className="w-full px-3 py-1.5 hover:bg-rose-50 text-red-600 transition-colors flex items-center gap-1.5 border-t border-slate-100"
                                  >
                                    <Trash2 className="h-3 w-3 text-red-400" />
                                    <span>Delete Profile</span>
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 text-xs font-bold">
                            No branch user records found matching the filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Custom Subview: System Roles Registry Grid */}
            {activeTab === "Roles" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {[
                  { name: "Branch Manager", desc: "Full administrative access to settings, financials, staff profiles, reports and CRM configurations.", count: 3 },
                  { name: "Academic Manager", desc: "Access to student courses, classroom batches, daily attendance records, and exams sheets.", count: 2 },
                  { name: "Admission Counselor", desc: "Manages registrations, leads captures, follow ups communications, and campaigns leads.", count: 5 },
                  { name: "Trainer", desc: "View batches lists, mark class rosters attendance, evaluate grades, and check assignments.", count: 8 },
                  { name: "Accountant", desc: "Processes fee collections logs, generates student invoices, and tracks branch expenses.", count: 2 },
                  { name: "Support Staff", desc: "Access to messaging channels, templates, and general enquiries support desk records.", count: 4 }
                ].map((item) => (
                  <div
                    key={item.name}
                    onClick={() => triggerToast(`Managing details for Role: ${item.name}`)}
                    className="p-4 border border-slate-200/70 rounded-xl hover:border-[#5c24ff] hover:shadow-indigo-50/50 hover:shadow-sm cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-extrabold text-indigo-950 text-xs font-sora">{item.name}</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#5c24ff] text-[8.5px] font-black">
                          {item.count} Accounts
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">{item.desc}</p>
                    </div>
                    <button className="text-[9px] font-bold text-[#5c24ff] hover:text-[#4d1bd6] transition-colors mt-3 text-left">
                      Edit Permissions Key
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Custom Subview: Permissions Matrix List */}
            {activeTab === "Permissions" && (
              <div className="space-y-2 mt-2">
                {[
                  { name: "Manage Students", scope: "Create, read, update, or archive student profiles across courses.", roles: ["Manager", "Academic", "Trainer"] },
                  { name: "Manage Admissions", scope: "Review inquiries lists, modify applications, issue offer letters.", roles: ["Manager", "Counselor"] },
                  { name: "Manage Attendance", scope: "Mark batch attendance logs, overwrite rosters records.", roles: ["Manager", "Academic", "Trainer"] },
                  { name: "Manage Reports", scope: "View financial reports, counselor performance charts, conversion rates.", roles: ["Manager"] },
                  { name: "Manage Users", scope: "Add employee accounts, modify security clearance, edit roles permissions keys.", roles: ["Manager"] }
                ].map((item) => (
                  <div
                    key={item.name}
                    onClick={() => triggerToast(`Managing access key for: ${item.name}`)}
                    className="p-3 border border-slate-100 hover:border-indigo-100 rounded-xl flex items-center justify-between hover:bg-slate-50/30 cursor-pointer transition-all"
                  >
                    <div className="max-w-[320px]">
                      <span className="font-extrabold text-indigo-950 text-xs flex items-center gap-1.5">
                        <Lock className="h-3 w-3 text-indigo-400" />
                        {item.name}
                      </span>
                      <p className="text-[9.5px] text-slate-450 font-semibold mt-0.5 leading-relaxed">{item.scope}</p>
                    </div>
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      {item.roles.map((r) => (
                        <span key={r} className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-150 text-[8.5px] font-bold">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination panel */}
          {activeTab === "Users" && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-[10px] font-bold text-slate-400 print:hidden">
              <span>Showing 1 to {filteredUsers.length} of {users.length} users</span>
              <div className="flex items-center gap-1 text-[10.5px]">
                <button
                  onClick={() => triggerToast("Prev Page")}
                  className="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-450 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  &lt;
                </button>
                <button className="px-2.5 py-1 rounded bg-[#5c24ff] text-white font-extrabold shadow-2xs cursor-pointer">
                  1
                </button>
                <button
                  onClick={() => triggerToast("Page 2")}
                  className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-650 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  2
                </button>
                <button
                  onClick={() => triggerToast("Page 3")}
                  className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-650 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  3
                </button>
                <button
                  onClick={() => triggerToast("Next Page")}
                  className="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-450 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  &gt;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Role Overview Details (Takes 1 col of 3) */}
        <div className="space-y-6">
          {/* Section 1: System Roles List */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora">Roles & Permissions Overview</h3>
              <button
                onClick={() => triggerToast("Opening System Roles manager")}
                className="text-[9.5px] font-black text-[#5c24ff] hover:text-[#4d1bd6] transition-colors uppercase tracking-wider cursor-pointer"
              >
                Manage Roles
              </button>
            </div>
            
            <span className="text-[10px] text-slate-400 font-extrabold uppercase mb-2 tracking-wide">System Roles</span>
            
            <div className="space-y-2 flex-1">
              {systemRoles.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedRoleFilter(item.name);
                    triggerToast(`Filtering table for ${item.name}`);
                  }}
                  className="flex items-center justify-between text-xs py-2 hover:bg-slate-50 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-indigo-950 font-bold">
                    <span className="h-2.5 w-2.5 rounded-full flex-shrink-0 bg-indigo-500" />
                    <span>{item.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${item.color}`}>
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Top Permissions List */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10.5px] text-slate-400 font-extrabold uppercase tracking-wide">Top Permissions</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-[#5c24ff] text-[8.5px] font-black border border-indigo-100">
                  Total 78 Permissions
                </span>
              </div>

              <div className="space-y-3 mt-3">
                {topPermissions.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => triggerToast(`Permission details: ${item.name}`)}
                    className="flex items-start justify-between text-xs hover:bg-slate-50 p-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="max-w-[150px]">
                      <h4 className="font-extrabold text-indigo-950 leading-tight">{item.name}</h4>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5 leading-tight">{item.detail}</p>
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowPermissionsModal(true)}
              className="w-full mt-6 py-2 rounded-xl bg-white border border-slate-250 text-[#5c24ff] hover:bg-slate-50 text-xs font-bold shadow-3xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shield className="h-4 w-4" />
              <span>Manage Permissions</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Banner Notification note */}
      <div className="flex items-center gap-2.5 bg-blue-50/50 border border-blue-100 p-3 rounded-xl">
        <Info className="h-4 w-4 text-[#2563eb] flex-shrink-0" />
        <p className="text-[10px] sm:text-[11px] text-[#2563eb] font-semibold leading-relaxed">
          Note: Changes to roles and permissions will be applied immediately. Users will receive an email notification for access changes.
        </p>
      </div>
    </div>
  );
}
