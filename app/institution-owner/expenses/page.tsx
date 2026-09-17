"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  SlidersHorizontal,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Eye,
  MoreVertical,
  Wallet,
  Building,
  Users,
  Info,
  Clock,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  Edit,
  Trash2,
  Download,
  FileCheck,
  CheckCircle,
  Loader2,
  X
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";
import KPICard from "@/components/dashboard/KPICard";

export interface ExpenseItem {
  id: string;
  rawId?: number | string;
  date: string;
  name: string;
  category: string;
  department: string;
  paidTo: string;
  amount: number;
  paymentMode: string;
  status: "Approved" | "Pending" | "Overdue";
  rawDate?: Date;
}

export default function ExpensesPage() {
  const [mounted, setMounted] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("All Expenses");
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab, searchQuery]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let query = supabase.from("expenses").select("*").order("id", { ascending: false });
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).maybeSingle();
        if (profile?.institute_id) {
          query = query.eq("institute_id", profile.institute_id);
        }
      }
      const { data, error } = await query;
      if (error) {
        console.error("Supabase error fetching expenses:", error);
        setExpenses([]);
        return;
      }
      if (data && data.length > 0) {
        const mapped = data.map((exp: any) => {
          const dStr = exp.date || exp.created_at;
          const rawDate = dStr ? new Date(dStr) : new Date();
          return {
            id: exp.expense_no || (exp.id ? `EXP-${exp.id}` : "-"),
            rawId: exp.id,
            date: dStr ? new Date(dStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-",
            name: exp.title || exp.name || "-",
            category: exp.category || "-",
            department: exp.department || "-",
            paidTo: exp.paid_to || exp.vendor_name || "-",
            amount: Number(exp.amount || 0),
            paymentMode: exp.payment_mode || "-",
            status: (exp.status || "Approved") as any,
            rawDate
          };
        });
        setExpenses(mapped);
      } else {
        setExpenses([]);
      }
    } catch (err) {
      console.error("Error fetching expenses:", err);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchExpenses();

    const channel = supabase
      .channel("realtime-expenses-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchExpenses())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDelete = async (rawId: number | string | undefined, id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the expense: "${name}" (${id})?`)) {
      try {
        if (rawId) {
          const { error } = await supabase.from("expenses").delete().eq("id", rawId);
          if (error) {
            console.error("Error deleting expense:", error);
            alert("Failed to delete expense.");
            return;
          }
        }
        setExpenses((prev) => prev.filter((item) => item.id !== id));
        alert("Expense deleted successfully!");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Rent":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "Salaries":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Utilities":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Office Supplies":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Marketing":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "Maintenance":
        return "bg-cyan-50 text-cyan-700 border-cyan-100";
      case "Printing":
        return "bg-violet-50 text-violet-750 border-violet-100";
      case "Travel":
        return "bg-orange-50 text-orange-700 border-orange-100";
      case "Training":
        return "bg-teal-50 text-teal-700 border-teal-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  // Filter Expense Logic
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      let matchesTab = true;
      if (selectedStatusTab === "Approved") matchesTab = exp.status === "Approved";
      else if (selectedStatusTab === "Pending") matchesTab = exp.status === "Pending";
      else if (selectedStatusTab === "Overdue") matchesTab = exp.status === "Overdue";

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        exp.name.toLowerCase().includes(q) ||
        exp.id.toLowerCase().includes(q) ||
        exp.category.toLowerCase().includes(q) ||
        exp.paidTo.toLowerCase().includes(q) ||
        exp.department.toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [expenses, selectedStatusTab, searchQuery]);

  // KPI Calculations from real expense records
  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  }, [filteredExpenses]);

  const approvedAmount = useMemo(() => {
    return filteredExpenses
      .filter((e) => e.status === "Approved")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredExpenses]);

  const pendingApprovalAmount = useMemo(() => {
    return filteredExpenses
      .filter((e) => e.status === "Pending")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredExpenses]);

  const overdueAmount = useMemo(() => {
    return filteredExpenses
      .filter((e) => e.status === "Overdue")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [filteredExpenses]);

  const thisMonthAmount = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => {
        if (!e.rawDate) return false;
        return e.rawDate.getMonth() === now.getMonth() && e.rawDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, item) => sum + item.amount, 0);
  }, [expenses]);

  // Category Donut Chart Data
  const categoryChartData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredExpenses.forEach((exp) => {
      const cat = exp.category && exp.category !== "-" ? exp.category : "General";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amount;
    });

    const colors = ["#10B981", "#4F46E5", "#EC4899", "#3B82F6", "#06B6D4", "#F59E0B", "#8B5CF6"];
    const entries = Object.entries(categoryTotals);
    const catTotalSum = entries.reduce((acc, [, val]) => acc + val, 0);

    if (entries.length === 0) {
      return [{ name: "No Expenses", value: 1, displayVal: "0%", color: "#E2E8F0" }];
    }

    return entries.map(([name, value], idx) => {
      const pct = catTotalSum > 0 ? ((value / catTotalSum) * 100).toFixed(1) : "0";
      return {
        name,
        value,
        displayVal: `${pct}%`,
        color: colors[idx % colors.length]
      };
    });
  }, [filteredExpenses]);

  // Recent Approvals List
  const recentApprovalsList = useMemo(() => {
    return expenses
      .filter((e) => e.status === "Approved")
      .slice(0, 3);
  }, [expenses]);

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredExpenses.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left w-full shrink-0">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Expenses</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Expenses
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track and manage all institute expenses.
            </p>
          </div>
        </div>

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 w-full text-left">
          <KPICard
            label="Total Expenses"
            value={`₹${totalExpenses.toLocaleString()}`}
            icon={Wallet}
            variant="purple"
          />
          <KPICard
            label="Approved Amount"
            value={`₹${approvedAmount.toLocaleString()}`}
            icon={CheckCircle}
            variant="emerald"
          />
          <KPICard
            label="Pending Approval"
            value={`₹${pendingApprovalAmount.toLocaleString()}`}
            icon={Clock}
            variant="amber"
          />
          <KPICard
            label="Overdue Amount"
            value={`₹${overdueAmount.toLocaleString()}`}
            icon={Info}
            variant="rose"
          />
          <KPICard
            label="This Month"
            value={`₹${thisMonthAmount.toLocaleString()}`}
            icon={FileCheck}
            variant="blue"
          />
        </div>

        {/* Analytics Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full min-w-0 select-none">
          {/* Panel 1: Expense Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans h-[240px] min-w-0">
            <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-100 pb-2 shrink-0">Expense Summary</h3>
            <div className="flex-grow flex flex-col justify-between text-[12px] font-bold text-slate-600 mt-3 min-h-[150px]">
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9.5px]">Total Expenses</span>
                <span className="font-mono text-slate-800">₹{totalExpenses.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-emerald-500 font-extrabold uppercase tracking-wide text-[9.5px]">Approved Amount</span>
                <span className="font-mono text-emerald-600">₹{approvedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-amber-500 font-extrabold uppercase tracking-wide text-[9.5px]">Pending Approval</span>
                <span className="font-mono text-amber-600">₹{pendingApprovalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-rose-500 font-extrabold uppercase tracking-wide text-[9.5px]">Overdue Amount</span>
                <span className="font-mono text-rose-600">₹{overdueAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-blue-500 font-extrabold uppercase tracking-wide text-[9.5px]">This Month</span>
                <span className="font-mono text-blue-600">₹{thisMonthAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Panel 2: Expenses by Category */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans h-[240px] min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Expenses by Category</span>
              <span className="h-6.5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-600 flex items-center">This Month</span>
            </div>

            <div className="flex-grow flex items-center justify-start gap-4 mt-3 pl-3 h-[150px]">
              {/* Donut Chart */}
              <div className="w-[110px] h-[110px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={50}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Centered label */}
                <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none leading-none">
                  <span className="text-[13.5px] font-black text-slate-800">
                    {thisMonthAmount >= 100000 ? `₹${(thisMonthAmount / 100000).toFixed(1)}L` : `₹${thisMonthAmount.toLocaleString()}`}
                  </span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider">This Month</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 flex flex-col gap-1.5 min-w-0 pr-0.5 text-[10.5px] font-bold leading-tight max-h-[145px] overflow-y-auto">
                {categoryChartData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-600">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                    </div>
                    <span className="text-slate-800 font-extrabold ml-1">{item.displayVal}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Panel 3: Recent Approvals */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans h-[240px] min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Recent Approvals</span>
            </div>

            <div className="flex-grow flex flex-col justify-between mt-3 text-[12px] font-bold min-h-[150px]">
              {recentApprovalsList.length > 0 ? (
                recentApprovalsList.map((appr, idx) => (
                  <div key={idx} className="flex justify-between items-center h-[42px] border-b border-slate-50 last:border-none min-w-0 pr-0.5">
                    <div className="flex flex-col text-left leading-none min-w-0 pr-2">
                      <span className="text-[11.5px] font-bold text-slate-800 truncate" title={appr.name}>{appr.name}</span>
                      <span className="text-[9.5px] text-slate-400 font-semibold mt-1 truncate">Category: {appr.category}</span>
                    </div>
                    <div className="flex flex-col text-right leading-none shrink-0 font-mono">
                      <span className="text-emerald-600 font-extrabold">₹{appr.amount.toLocaleString()}</span>
                      <span className="text-[8.5px] text-slate-400 font-bold mt-1 font-sans">{appr.date}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-400 font-semibold text-[12px]">
                  No recent approvals found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 shadow-sm flex-shrink-0 relative w-full">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>{selectedStatusTab}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {filterDropdownOpen && (
              <>
                <div className="fixed inset-0 z-20 cursor-default" onClick={() => setFilterDropdownOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  {["All Expenses", "Approved", "Pending", "Overdue"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        setSelectedStatusTab(tab);
                        setFilterDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2 text-xs hover:bg-slate-50 transition-colors font-medium cursor-pointer",
                        selectedStatusTab === tab ? "text-[#613AF5] font-bold bg-violet-50/30" : "text-slate-600"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Add Expense Button */}
          <Link
            href="/institution-owner/expenses/create"
            className="h-9 px-3.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Add Expense</span>
          </Link>

          {/* Expense Count Badge */}
          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredExpenses.length} Expenses
          </div>
        </div>

        {/* Table data structure */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col w-full min-w-0">
          <div className="w-full overflow-x-auto select-text">
            <table className="w-full text-left border-collapse table-fixed min-w-[950px]">
              <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200/80 select-none">
                <tr className="h-9 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="w-[100px] pl-3 py-1">Date</th>
                  <th className="w-[180px] py-1">Expense Name</th>
                  <th className="w-[130px] py-1">Category</th>
                  <th className="w-[130px] py-1">Department</th>
                  <th className="w-[140px] py-1">Paid To</th>
                  <th className="w-[100px] py-1 text-right">Amount</th>
                  <th className="w-[110px] py-1 text-center">Payment Mode</th>
                  <th className="w-[95px] pr-3 py-1 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedExpenses.length > 0 ? (
                  paginatedExpenses.map((exp, idx) => (
                    <tr
                      key={exp.id || idx}
                      onClick={() => {
                        setSelectedExpense(exp);
                        setIsViewModalOpen(true);
                      }}
                      className="h-12 hover:bg-slate-50/50 transition-colors text-[12px] font-semibold text-slate-700 align-middle cursor-pointer"
                    >
                      <td className="pl-3 font-mono text-slate-500 text-[11px]">{exp.date}</td>
                      <td>
                        <div className="flex flex-col text-left truncate">
                          <span className="font-bold text-slate-800 leading-tight truncate">{exp.name}</span>
                          <span className="text-[10.5px] text-slate-400 font-mono mt-0.5 truncate">{exp.id}</span>
                        </div>
                      </td>
                      <td>
                        <span className={cn("inline-block px-2 py-0.5 rounded-md text-[10.5px] font-bold border truncate", getCategoryColor(exp.category))}>
                          {exp.category}
                        </span>
                      </td>
                      <td className="truncate text-slate-600">{exp.department}</td>
                      <td className="truncate text-slate-800 font-bold">{exp.paidTo}</td>
                      <td className="text-right font-mono font-bold text-slate-900">₹{exp.amount.toLocaleString()}</td>
                      <td className="text-center font-semibold text-slate-600 text-[11px]">{exp.paymentMode}</td>
                      <td className="text-center pr-3">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                            exp.status === "Approved" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                            exp.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-200",
                            exp.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-200"
                          )}
                        >
                          {exp.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold text-[13px]">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                        <span>Loading expenses...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-semibold text-[13px]">
                      No expenses found matching the criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-[#F8FAFC] rounded-b-xl flex-shrink-0 text-[11.5px] font-semibold text-slate-500">
            <span>
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} expenses
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-slate-700 font-bold">{currentPage} / {totalPages}</span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Expense Details Overlay Modal */}
      {isViewModalOpen && selectedExpense && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center font-bold">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-[15px] font-bold text-slate-800">{selectedExpense.name}</h4>
                  <p className="text-[11px] text-slate-400 font-semibold font-mono">Expense ID: {selectedExpense.id}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedExpense(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-left text-[12.5px] text-slate-600">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Expense Date</span>
                  <span className="font-bold text-slate-800 mt-0.5 block font-mono">{selectedExpense.date}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Amount</span>
                  <span className="font-extrabold text-slate-900 mt-0.5 block font-mono text-[14px]">₹{selectedExpense.amount.toLocaleString()}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{selectedExpense.category}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Department</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{selectedExpense.department}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paid To</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{selectedExpense.paidTo}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Payment Mode</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{selectedExpense.paymentMode}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 col-span-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Approval Status</span>
                  <span className={cn(
                    "inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border mt-1 uppercase tracking-wide",
                    selectedExpense.status === "Approved" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                    selectedExpense.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-200",
                    selectedExpense.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-200"
                  )}>
                    {selectedExpense.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedExpense(null);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm"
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
