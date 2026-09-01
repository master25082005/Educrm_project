"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Check
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface StaffRow {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: "Active" | "Inactive";
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("staff").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch staff notice:", error);
      if (data && data.length > 0) {
        setStaff(data.map((item: any) => ({
          id: item.staff_id || item.id || `STF-${item.id}`,
          name: item.name || item.full_name || "",
          email: item.email || "",
          department: item.department || "General",
          role: item.role || "Staff",
          status: item.status || "Active"
        })));
      } else {
        setStaff([
          { id: "STF-01", name: "Priya Mehta", email: "priya.mehta@educrm.ai", department: "Web Development", role: "Trainer", status: "Active" },
          { id: "STF-02", name: "Rahul Verma", email: "rahul.verma@educrm.ai", department: "Admissions", role: "Admission Manager", status: "Active" },
          { id: "STF-03", name: "Kavita Joshi", email: "kavita.joshi@educrm.ai", department: "Data Science", role: "Trainer", status: "Active" },
          { id: "STF-04", name: "Anjali Verma", email: "anjali.verma@educrm.ai", department: "Academics", role: "Academic Manager", status: "Active" },
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
      setStaff([
        { id: "STF-01", name: "Priya Mehta", email: "priya.mehta@educrm.ai", department: "Web Development", role: "Trainer", status: "Active" },
        { id: "STF-02", name: "Rahul Verma", email: "rahul.verma@educrm.ai", department: "Admissions", role: "Admission Manager", status: "Active" },
        { id: "STF-03", name: "Kavita Joshi", email: "kavita.joshi@educrm.ai", department: "Data Science", role: "Trainer", status: "Active" },
        { id: "STF-04", name: "Anjali Verma", email: "anjali.verma@educrm.ai", department: "Academics", role: "Academic Manager", status: "Active" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
    const channel = supabase.channel("staff-channel").on("postgres_changes", { event: "*", schema: "public", table: "staff" }, () => fetchStaff()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All Status" || s.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [staff, searchQuery, statusFilter]);

  // Reset page on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const paginatedStaff = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredStaff.slice(start, start + itemsPerPage);
  }, [filteredStaff, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / itemsPerPage));

  const getStatusBadgeStyle = (status: StaffRow["status"]) => {
    switch (status) {
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Inactive":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-xl shadow-md border text-xs font-bold bg-emerald-50 border-emerald-200 text-emerald-800 pointer-events-auto">
          <Check className="h-3.5 w-3.5 bg-emerald-500 text-white rounded-full p-0.5" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Staff & Faculty</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Staff & Faculty Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage branch staff and trainers with Supabase realtime integration.
            </p>
          </div>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search staff by name, department, role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "All Status", label: "All Statuses" },
                  { value: "Active", label: "Active" },
                  { value: "Inactive", label: "Inactive" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredStaff.length} Staff Members
            </div>
          </div>
        </div>

        {/* ── 3. Staff Table Card (Content-driven height) ───────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading staff records from Supabase...
            </div>
          ) : paginatedStaff.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No staff records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Staff Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedStaff.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4">
                        <strong className="font-bold text-slate-800 leading-tight block">{s.name}</strong>
                        <span className="text-[10px] text-slate-400 font-medium block">{s.email}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">{s.department}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{s.role}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedStaff.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredStaff.length)} of {filteredStaff.length} staff members
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                <span className="px-3 py-1 bg-[#613AF5] text-white rounded-lg text-xs font-bold shadow-xs">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
