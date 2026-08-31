"use client";

import { useState, useEffect } from "react";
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
  CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from "recharts";
import { supabase } from "@/lib/supabase";

export interface ExpenseItem {
  id: string;
  date: string;
  name: string;
  category: string;
  department: string;
  paidTo: string;
  amount: number;
  paymentMode: string;
  status: "Approved" | "Pending" | "Overdue";
}

// Donut Chart Category Data
const categoryChartData = [
  { name: "Salaries", value: 38.2, displayVal: "38.2%", color: "#10B981" },
  { name: "Rent", value: 22.1, displayVal: "22.1%", color: "#4F46E5" },
  { name: "Marketing", value: 12.3, displayVal: "12.3%", color: "#EC4899" },
  { name: "Utilities", value: 10.6, displayVal: "10.6%", color: "#3B82F6" },
  { name: "Maintenance", value: 7.8, displayVal: "7.8%", color: "#06B6D4" },
  { name: "Others", value: 8.9, displayVal: "8.9%", color: "#F59E0B" }
];

export default function ExpensesPage() {
  const [mounted, setMounted] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("All Expenses");
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab, searchQuery]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("expenses").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((exp: any) => ({
          id: exp.expense_no || exp.id ? `EXP-${exp.id}` : "EXP-001",
          date: exp.date || exp.created_at ? new Date(exp.date || exp.created_at).toLocaleDateString() : "Today",
          name: exp.title || exp.name || "Expense",
          category: exp.category || "General",
          department: exp.department || "Administration",
          paidTo: exp.paid_to || exp.vendor_name || "Vendor",
          amount: Number(exp.amount || 0),
          paymentMode: exp.payment_mode || "Bank Transfer",
          status: (exp.status || "Approved") as any
        }));
        setExpenses(mapped);
      } else {
        setExpenses([]);
      }
    } catch (err) {
      console.error("Error fetching expenses:", err);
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

  const saveToLocalStorage = (list: ExpenseItem[]) => {
    localStorage.setItem("educrm_expenses", JSON.stringify(list));
    setExpenses(list);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the expense: "${name}" (${id})?`)) {
      const updated = expenses.filter(item => item.id !== id);
      saveToLocalStorage(updated);
      alert("Expense deleted successfully!");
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
  const filteredExpenses = expenses.filter(exp => {
    let matchesTab = true;
    if (selectedStatusTab === "Approved") matchesTab = exp.status === "Approved";
    else if (selectedStatusTab === "Pending") matchesTab = exp.status === "Pending";
    else if (selectedStatusTab === "Overdue") matchesTab = exp.status === "Overdue";

    const matchesSearch =
      searchQuery.trim() === "" ||
      exp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.paidTo.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 w-full text-left">
          {/* Card 1: Total Expenses */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹6,35,200</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Total Expenses</span>
            </div>
          </div>

          {/* Card 2: Approved Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹5,62,400</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Approved Amount</span>
            </div>
          </div>

          {/* Card 3: Pending Approval */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹72,800</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Pending Approval</span>
            </div>
          </div>

          {/* Card 4: Overdue Amount */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <Info className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹48,500</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Overdue Amount</span>
            </div>
          </div>

          {/* Card 5: This Month */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <FileCheck className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹2,18,450</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">This Month</span>
            </div>
          </div>
        </div>

        {/* Analytics Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full min-w-0 select-none">
          {/* Panel 1: Expense Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans h-[240px] min-w-0">
            <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-55 pb-2 shrink-0">Expense Summary</h3>
            <div className="flex-grow flex flex-col justify-between text-[12px] font-bold text-slate-655 mt-3 min-h-[150px]">
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9.5px]">Total Expenses</span>
                <span className="font-mono text-slate-800">₹6,35,200</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-emerald-500 font-extrabold uppercase tracking-wide text-[9.5px]">Approved Amount</span>
                <span className="font-mono text-emerald-600">₹5,62,400</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-amber-500 font-extrabold uppercase tracking-wide text-[9.5px]">Pending Approval</span>
                <span className="font-mono text-amber-600">₹72,800</span>
              </div>
              <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-2">
                <span className="text-rose-500 font-extrabold uppercase tracking-wide text-[9.5px]">Overdue Amount</span>
                <span className="font-mono text-rose-600">₹48,500</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-blue-500 font-extrabold uppercase tracking-wide text-[9.5px]">This Month</span>
                <span className="font-mono text-blue-600">₹2,18,450</span>
              </div>
            </div>
          </div>

          {/* Panel 2: Expenses by Category */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex flex-col justify-between overflow-hidden text-left font-sans h-[240px] min-w-0">
            <div className="flex items-center justify-between border-b border-slate-55 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Expenses by Category</span>
              <span className="h-6.5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-655 flex items-center">This Month</span>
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
                  <span className="text-[13.5px] font-black text-slate-800">₹2.18L</span>
                  <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider text-slate-500">This Month</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 flex flex-col gap-1.5 min-w-0 pr-0.5 text-[10.5px] font-bold leading-tight max-h-[145px] overflow-y-auto">
                {categoryChartData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-slate-655">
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
            <div className="flex items-center justify-between border-b border-slate-55 pb-2 shrink-0">
              <span className="text-[13.5px] font-bold text-slate-800">Recent Approvals</span>
              <button type="button" className="text-[10.5px] font-bold text-[#613AF5] hover:underline" onClick={() => alert("Redirecting to approvals...")}>View All</button>
            </div>

            <div className="flex-grow flex flex-col justify-between mt-3 text-[12px] font-bold min-h-[150px]">
              {[
                { name: "Office Rent - Apr 2025", user: "Rajesh Sharma", amount: "₹1,20,000", date: "30 Apr 2025" },
                { name: "Faculty Salaries - Apr 2025", user: "Rajesh Sharma", amount: "₹2,45,000", date: "30 Apr 2025" },
                { name: "Internet & Broadband", user: "Rajesh Sharma", amount: "₹6,500", date: "29 Apr 2025" }
              ].map((appr, idx) => (
                <div key={idx} className="flex justify-between items-center h-[42px] border-b border-slate-50 last:border-none min-w-0 pr-0.5">
                  <div className="flex flex-col text-left leading-none min-w-0 pr-2">
                    <span className="text-[11.5px] font-bold text-slate-800 truncate" title={appr.name}>{appr.name}</span>
                    <span className="text-[9.5px] text-slate-400 font-semibold mt-1 truncate">Approved by {appr.user}</span>
                  </div>
                  <div className="flex flex-col text-right leading-none shrink-0 font-mono">
                    <span className="text-emerald-600 font-extrabold">{appr.amount}</span>
                    <span className="text-[8.5px] text-slate-400 font-bold mt-1 font-sans">{appr.date}</span>
                  </div>
                </div>
              ))}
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
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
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

          {/* Export Button */}
          <button
            type="button"
            onClick={() => alert("Exporting expenses report...")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export</span>
          </button>

          {/* Add Expense Button */}
          <Link
            href="/institution-owner/expenses/create"
            className="h-9 px-3.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Add Expense</span>
          </Link>

          {/* Count Badge */}
          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredExpenses.length} Expenses
          </div>
        </div>

        {/* Table data structure */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col w-full min-w-0">
          <div className="w-full overflow-x-auto select-text">
            <table className="w-full text-left border-collapse table-fixed min-w-[950px]">
              <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200/80 select-none">
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[50px] pl-4 py-2">#</th>
                  <th className="w-[110px] py-2">Date</th>
                  <th className="w-[170px] py-2">Expense Name</th>
                  <th className="w-[110px] py-2">Category</th>
                  <th className="w-[120px] py-2">Department</th>
                  <th className="w-[130px] py-2">Paid To</th>
                  <th className="w-[100px] py-2 text-right pr-2">Amount</th>
                  <th className="w-[125px] py-2">Payment Mode</th>
                  <th className="w-[90px] py-2 text-center">Status</th>
                  <th className="w-[70px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr className="h-40">
                    <td colSpan={10} className="text-center text-slate-400 font-bold py-10">
                      Loading expenses...
                    </td>
                  </tr>
                ) : paginatedExpenses.length > 0 ? (
                  paginatedExpenses.map((exp, idx) => {
                    const rowIdx = (currentPage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={exp.id} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px] text-slate-700">
                        <td className="pl-4 py-1 font-semibold text-slate-400">{rowIdx}</td>
                        <td className="py-1 text-slate-500 font-bold">{exp.date}</td>
                        <td className="py-1">
                          <div className="flex flex-col leading-tight text-left min-w-0">
                            <span className="font-bold text-slate-800 truncate" title={exp.name}>{exp.name}</span>
                            <span className="text-[9.5px] text-slate-400 font-semibold">{exp.id}</span>
                          </div>
                        </td>
                        <td className="py-1">
                          <span className={cn(
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-bold leading-none border",
                            getCategoryColor(exp.category)
                          )}>
                            {exp.category}
                          </span>
                        </td>
                        <td className="py-1 text-slate-650 font-bold truncate pr-1" title={exp.department}>
                          {exp.department}
                        </td>
                        <td className="py-1 text-slate-655 font-semibold truncate pr-1" title={exp.paidTo}>
                          {exp.paidTo}
                        </td>
                        <td className="py-1 text-right text-slate-800 font-black font-mono pr-2">
                          ₹{exp.amount.toLocaleString()}
                        </td>
                        <td className="py-1 text-slate-650 font-bold whitespace-nowrap">
                          {exp.paymentMode}
                        </td>
                        <td className="py-1 text-center">
                          <span className={cn(
                            "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none border gap-1",
                            exp.status === "Approved" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                            exp.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-100",
                            exp.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-100"
                          )}>
                            <span className={cn(
                              "w-1.5 h-1.5 rounded-full shrink-0",
                              exp.status === "Approved" && "bg-emerald-500",
                              exp.status === "Pending" && "bg-amber-500",
                              exp.status === "Overdue" && "bg-rose-500"
                            )} />
                            <span>{exp.status}</span>
                          </span>
                        </td>
                        <td className="py-1 text-center relative select-none">
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => setActiveDropdownId(activeDropdownId === exp.id ? null : exp.id)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-[#613AF5] hover:border-violet-200 transition-all cursor-pointer shadow-xs"
                            >
                              <MoreVertical className="w-4 h-4 text-slate-500" />
                            </button>
                          </div>
                          {activeDropdownId === exp.id && (
                            <>
                              <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                              <div className="absolute right-2 mt-1.5 w-32 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1 text-left font-sans animate-in fade-in slide-in-from-top-1 duration-100">
                                <button
                                  onClick={() => {
                                    alert(`Viewing expense details for ${exp.id}`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View</span>
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Editing expense details for ${exp.id}`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Edit className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleDelete(exp.id, exp.name);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                  <span>Delete</span>
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Downloading receipt for ${exp.id}...`);
                                    setActiveDropdownId(null);
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-655 flex items-center gap-2 cursor-pointer text-left font-sans"
                                >
                                  <Download className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Download</span>
                                </button>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="h-40">
                    <td colSpan={10} className="text-center text-slate-400 font-bold py-10">
                      No expenses found matching the criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Row */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none text-[12px] shrink-0 font-sans mt-3">
            <span className="text-slate-400 font-semibold">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} expenses
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-450 border border-slate-200 bg-white hover:bg-slate-55 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              </button>
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold transition-colors cursor-pointer",
                    currentPage === index + 1
                      ? "bg-[#613AF5] text-white shadow-md shadow-violet-100"
                      : "text-slate-500 hover:bg-slate-100"
                  )}
                >
                  {index + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-455 border border-slate-200 bg-white hover:bg-slate-55 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer rights copy */}
        <div className="text-center py-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
          © 2025 EduCRM AI. All rights reserved. Version 2.5.1
        </div>
      </div>
    </div>
  );
}
