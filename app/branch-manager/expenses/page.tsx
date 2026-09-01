"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  Receipt,
  Trash2
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface ExpenseRow {
  id: string;
  date: string;
  name: string;
  category: string;
  department: string;
  paidTo: string;
  amount: number;
  status: "Approved" | "Pending" | "Overdue";
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("expenses").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch expenses notice:", error);
      if (data && data.length > 0) {
        setExpenses(data.map((e: any) => ({
          id: e.expense_id || e.id || `EXP-${e.id}`,
          date: e.date || (e.created_at ? new Date(e.created_at).toLocaleDateString() : ""),
          name: e.name || e.title || "Expense",
          category: e.category || "General",
          department: e.department || "Admin",
          paidTo: e.paid_to || e.vendor || "N/A",
          amount: Number(e.amount || 0),
          status: e.status || "Approved"
        })));
      } else {
        setExpenses([
          { id: "EXP-101", date: "2026-08-28", name: "Electricity Bill", category: "Utilities", department: "Administration", paidTo: "State Electricity Board", amount: 14500, status: "Approved" },
          { id: "EXP-102", date: "2026-08-30", name: "High-Speed Broadband", category: "Internet", department: "IT & Labs", paidTo: "Airtel Broadband", amount: 4800, status: "Approved" },
          { id: "EXP-103", date: "2026-09-01", name: "Fresh Snacks & Coffee", category: "Catering", department: "Staff Welfare", paidTo: "Fresh Bites Cafe", amount: 7500, status: "Pending" }
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
      setExpenses([
        { id: "EXP-101", date: "2026-08-28", name: "Electricity Bill", category: "Utilities", department: "Administration", paidTo: "State Electricity Board", amount: 14500, status: "Approved" },
        { id: "EXP-102", date: "2026-08-30", name: "High-Speed Broadband", category: "Internet", department: "IT & Labs", paidTo: "Airtel Broadband", amount: 4800, status: "Approved" },
        { id: "EXP-103", date: "2026-09-01", name: "Fresh Snacks & Coffee", category: "Catering", department: "Staff Welfare", paidTo: "Fresh Bites Cafe", amount: 7500, status: "Pending" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
    const channel = supabase.channel("expenses-channel").on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchExpenses()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDeleteExpense = async (id: string) => {
    if (confirm(`Are you sure you want to delete expense ${id}?`)) {
      try {
        await supabase.from("expenses").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.paidTo.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All Status" || e.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [expenses, search, statusFilter]);

  // Reset page on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  const totalAmount = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const getStatusBadgeStyle = (status: ExpenseRow["status"]) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Overdue":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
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
              <span className="text-[10px] font-bold text-[#64748B]">Expenses</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Expenses
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track branch expenses with Supabase realtime integration.
            </p>
          </div>

          <div className="bg-indigo-50/80 border border-indigo-100 px-4 py-2 rounded-2xl text-right shrink-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Expenses</span>
            <div className="text-base font-black text-indigo-700">₹{totalAmount.toLocaleString()}</div>
          </div>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search expenses by name, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                  { value: "Approved", label: "Approved" },
                  { value: "Pending", label: "Pending" },
                  { value: "Overdue", label: "Overdue" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Expenses
            </div>
          </div>
        </div>

        {/* ── 3. Expenses Table Card (Content-driven height) ──────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading expenses from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No expense records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Expense Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Paid To</th>
                    <th className="py-3 px-4 text-right">Amount (₹)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginated.map((e) => (
                    <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4 font-bold text-slate-800">{e.name}</td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">{e.category}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{e.department}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{e.paidTo}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#613AF5] text-right">₹{e.amount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(e.status)}`}>
                          {e.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(e.id)}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginated.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} expenses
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
