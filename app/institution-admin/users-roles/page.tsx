"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  Users,
  Shield,
  RefreshCw,
  Download,
  Building2,
  Calculator,
  UserCheck
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function UsersRolesPage() {
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        // Fallback fetch staff
        const { data: staffData } = await supabase.from("staff").select("*");
        if (staffData) {
          setUsersList(staffData);
        } else {
          setUsersList([]);
        }
      } else {
        setUsersList(data);
      }
    } catch (e) {
      console.warn("Fetch users error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();

    const channel = supabase
      .channel("inst-admin-users")
      .on("postgres_changes", { event: "*", schema: "public" }, () => fetchUsers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteUser = async (id: string | number) => {
    if (!confirm("Are you sure you want to remove this user account?")) return;
    try {
      await supabase.from("users").delete().eq("id", id);
      fetchUsers();
    } catch (e) {
      setUsersList(prev => prev.filter(u => u.id !== id));
    }
  };

  const handleExport = () => {
    if (usersList.length === 0) return alert("No users to export.");
    const content = usersList.map(u =>
      `Name: ${u.name || 'N/A'}\nEmail: ${u.email || 'N/A'}\nRole: ${u.role || 'N/A'}\nDepartment: ${u.department || 'N/A'}\nStatus: ${u.status || 'Active'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "users_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredUsers = usersList.filter((u: any) => {
    const name = (u.name || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    const role = (u.role || "").toLowerCase();

    const matchesSearch = name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || role.includes(roleFilter.toLowerCase());
    return matchesSearch && matchesRole;
  });

  const branchManagersCount = usersList.filter(u => (u.role || "").toLowerCase().includes("branch")).length;
  const accountantsCount = usersList.filter(u => (u.role || "").toLowerCase().includes("accountant") || (u.role || "").toLowerCase().includes("finance")).length;

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">User Accounts & Role Management</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Provision accounts for Branch Managers, Accountants, and Staff members in real-time.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => fetchUsers()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export</span>
          </button>
          
          <Link
            href="/institution-admin/users-roles/add?role=Branch+Manager"
            className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-2 rounded-lg font-bold hover:bg-indigo-100 transition shadow-xs"
          >
            <Building2 className="w-4 h-4" />
            <span>+ Branch Manager</span>
          </Link>

          <Link
            href="/institution-admin/users-roles/add?role=Accountant"
            className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg font-bold hover:bg-emerald-100 transition shadow-xs"
          >
            <Calculator className="w-4 h-4" />
            <span>+ Accountant</span>
          </Link>

          <Link
            href="/institution-admin/users-roles/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create User</span>
          </Link>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Active Users</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{usersList.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Branch Managers</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{branchManagersCount}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accountants</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{accountantsCount}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role Access</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">Role Guard Active</h3>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search user by name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Role Filter:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Roles</option>
              <option value="Branch Manager">Branch Managers</option>
              <option value="Accountant">Accountants</option>
              <option value="Admission Manager">Admission Managers</option>
              <option value="Institute Admin">Institute Admins</option>
              <option value="Counsellor">Counsellors</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">User Name</th>
                <th className="py-2.5 px-4">Email Address</th>
                <th className="py-2.5 px-4">Assigned Role</th>
                <th className="py-2.5 px-4">Department</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">Loading users from database...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">No user records found.</td>
                </tr>
              ) : (
                filteredUsers.map((u: any) => {
                  const roleStr = u.role || "Staff";
                  const isBranchManager = roleStr.toLowerCase().includes("branch");
                  const isAccountant = roleStr.toLowerCase().includes("accountant") || roleStr.toLowerCase().includes("finance");

                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition">
                      <td className="py-2.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full font-black flex items-center justify-center text-[11px] ${isBranchManager ? "bg-indigo-100 text-indigo-700" : isAccountant ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
                          {(u.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span>{u.name || "User"}</span>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-600">
                        {u.email}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${isBranchManager ? "bg-indigo-50 text-indigo-700 border-indigo-200" : isAccountant ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
                          {roleStr}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-500">
                        {u.department || "Administration"}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {u.status || "Active"}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => { setSelectedUser(u); setIsViewModalOpen(true); }}
                          className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {isViewModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">User Account Details</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Name:</span>
                <span className="font-bold text-slate-900">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Email:</span>
                <span className="font-bold">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Assigned Role:</span>
                <span className="font-bold text-indigo-600">{selectedUser.role || 'Branch Manager'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Department:</span>
                <span className="font-bold">{selectedUser.department || 'Administration'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}