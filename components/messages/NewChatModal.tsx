"use client";

import React, { useState, useEffect } from "react";
import { Search, X, Loader2, Users, UserCheck } from "lucide-react";
import { searchUsers } from "@/services/messagesService";
import { User } from "@/types/messages";

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserId: string;
  onSelectUser: (userId: string) => void;
}

export default function NewChatModal({
  isOpen,
  onClose,
  currentUserId,
  onSelectUser,
}: NewChatModalProps) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("All");

  useEffect(() => {
    if (!isOpen) return;

    const performSearch = async () => {
      setLoading(true);
      const results = await searchUsers(query, currentUserId);
      setUsers(results);
      setLoading(false);
    };

    const delayDebounce = setTimeout(() => {
      performSearch();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [query, isOpen, currentUserId]);

  if (!isOpen) return null;

  // Role filter lists
  const availableRoles = [
    "All",
    "Super Admin",
    "Branch Manager",
    "Admission Manager",
    "Accountant",
    "Trainer",
    "Telecaller",
    "Student",
  ];

  const filteredUsers = users.filter((u) => {
    if (selectedRoleFilter === "All") return true;
    return (u.role || "").toLowerCase().includes(selectedRoleFilter.toLowerCase());
  });

  const getInitialsBg = (name: string) => {
    const colors = [
      "bg-indigo-600",
      "bg-[#4F46E5]",
      "bg-emerald-600",
      "bg-sky-600",
      "bg-violet-600",
      "bg-fuchsia-600",
      "bg-pink-600",
      "bg-rose-600",
      "bg-amber-600",
    ];
    let sum = 0;
    for (let i = 0; i < (name || "").length; i++) sum += name.charCodeAt(i);
    return colors[sum % colors.length];
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-800">New Conversation</h2>
              <p className="text-[10px] text-slate-400 font-semibold">Select a team member or student to start chatting</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-6 py-3 border-b border-slate-100 bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400 text-slate-700"
              autoFocus
            />
          </div>
        </div>

        {/* Role Quick Filter Tabs */}
        <div className="px-6 py-2 border-b border-slate-100 bg-slate-50/30 overflow-x-auto flex gap-1.5 scrollbar-none">
          {availableRoles.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRoleFilter(role)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all flex-shrink-0 ${
                selectedRoleFilter === role
                  ? "bg-[#4F46E5] text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto px-6 py-3 min-h-[280px] max-h-[420px] divide-y divide-slate-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#4F46E5]" />
              <span className="text-xs font-semibold">Loading system users...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-center">
              <UserCheck className="w-8 h-8 mb-2 text-slate-300" />
              <span className="text-xs font-bold text-slate-600">No users found</span>
              <p className="text-[10px] text-slate-400 mt-1">Try clearing search or changing the role filter.</p>
            </div>
          ) : (
            <div className="space-y-1 py-1">
              {filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={async () => {
                    await onSelectUser(user.id);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-indigo-50/60 transition-all text-left group cursor-pointer"
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-100"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-inner ${getInitialsBg(
                          user.name
                        )}`}
                      >
                        {getInitials(user.name)}
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-800 truncate group-hover:text-[#4F46E5] transition-colors">
                        {user.name}
                      </p>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[#4F46E5] text-[9px] font-extrabold uppercase tracking-wider flex-shrink-0">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5">
                      {user.email || user.phone || "No contact info"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
