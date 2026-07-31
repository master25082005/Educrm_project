"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Eye,
  MoreHorizontal,
  Wallet,
  Building,
  Users,
  Info,
  Clock,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  RefreshCw,
  Bell,
  CheckCircle,
  FileCheck,
  Edit,
  Trash2,
  Download,
  FolderOpen,
  BarChart2
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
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

const initialExpenses: ExpenseItem[] = [
  {
    id: "EXP-2025-0001",
    date: "31 May 2025",
    name: "Office Rent - May 2025",
    category: "Rent",
    department: "Administration",
    paidTo: "ABC Properties",
    amount: 120000,
    paymentMode: "Bank Transfer",
    status: "Approved"
  },
  {
    id: "EXP-2025-0002",
    date: "31 May 2025",
    name: "Faculty Salaries - May 2025",
    category: "Salaries",
    department: "Human Resources",
    paidTo: "Staff Payroll",
    amount: 245000,
    paymentMode: "Bank Transfer",
    status: "Approved"
  },
  {
    id: "EXP-2025-0003",
    date: "30 May 2025",
    name: "Internet & Broadband",
    category: "Utilities",
    department: "IT Department",
    paidTo: "NetConnect",
    amount: 6500,
    paymentMode: "UPI",
    status: "Approved"
  },
  {
    id: "EXP-2025-0004",
    date: "30 May 2025",
    name: "Stationery Purchase",
    category: "Office Supplies",
    department: "Administration",
    paidTo: "Office Mart",
    amount: 4850,
    paymentMode: "Credit Card",
    status: "Pending"
  },
  {
    id: "EXP-2025-0005",
    date: "29 May 2025",
    name: "Digital Marketing",
    category: "Marketing",
    department: "Marketing",
    paidTo: "Digital Growth Pvt. Ltd.",
    amount: 18000,
    paymentMode: "Bank Transfer",
    status: "Approved"
  },
  {
    id: "EXP-2025-0006",
    date: "28 May 2025",
    name: "AC Maintenance",
    category: "Maintenance",
    department: "Administration",
    paidTo: "CoolTech Services",
    amount: 7800,
    paymentMode: "Cash",
    status: "Approved"
  },
  {
    id: "EXP-2025-0007",
    date: "27 May 2025",
    name: "Printed Materials",
    category: "Printing",
    department: "Admissions",
    paidTo: "Print House",
    amount: 5600,
    paymentMode: "UPI",
    status: "Approved"
  },
  {
    id: "EXP-2025-0008",
    date: "25 May 2025",
    name: "Transportation",
    category: "Travel",
    department: "Administration",
    paidTo: "City Cabs",
    amount: 9200,
    paymentMode: "Cash",
    status: "Pending"
  },
  {
    id: "EXP-2025-0009",
    date: "24 May 2025",
    name: "Seminar & Workshop",
    category: "Training",
    department: "Academics",
    paidTo: "EduLearn Solutions",
    amount: 12500,
    paymentMode: "Bank Transfer",
    status: "Approved"
  },
  {
    id: "EXP-2025-0010",
    date: "22 May 2025",
    name: "Electricity Bill",
    category: "Utilities",
    department: "Administration",
    paidTo: "State Electricity Board",
    amount: 8750,
    paymentMode: "Net Banking",
    status: "Overdue"
  }
];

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

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab]);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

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

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    fetchExpenses();

    const channel = supabase
      .channel("realtime-expenses-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchExpenses())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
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
    if (selectedStatusTab === "Approved") return exp.status === "Approved";
    if (selectedStatusTab === "Pending") return exp.status === "Pending";
    if (selectedStatusTab === "Overdue") return exp.status === "Overdue";
    return true;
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
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Expenses</h2>
                <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
                  Track and manage all institute expenses.
                </p>
              </div>
            </div>

            {/* Metrics cards row (6 cards) */}
            <div className="grid grid-cols-6 gap-2 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Expenses */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                  <Wallet className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Expenses</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹6,35,200</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    8.6% <span className="text-slate-400 font-medium font-sans">vs last month</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Approved Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Approved Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹5,62,400</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    7.3% <span className="text-slate-400 font-medium font-sans">vs last month</span>
                  </span>
                </div>
              </div>

              {/* Card 3: Pending Approval */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Pending Approval</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹72,800</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    4.1% <span className="text-slate-400 font-medium font-sans">vs last month</span>
                  </span>
                </div>
              </div>

              {/* Card 4: Overdue Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Info className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Overdue Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹48,500</span>
                  <span className="text-[9.5px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    12.5% <span className="text-slate-400 font-medium font-sans">vs last month</span>
                  </span>
                </div>
              </div>

              {/* Card 5: This Month */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileCheck className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">This Month</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹2,18,450</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    15.2% <span className="text-slate-400 font-medium font-sans">vs last month</span>
                  </span>
                </div>
              </div>

              {/* Card 6: Total Categories */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-650 flex items-center justify-center shrink-0">
                  <Building className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Categories</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">12</span>
                  <span className="text-[12px] text-slate-400 font-extrabold flex items-center mt-0.5 leading-none">
                    Across all expenses
                  </span>
                </div>
              </div>
            </div>

            {/* Layout grid */}
            <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">
              {/* Left Column: Table container */}
              <div className="flex-grow flex flex-col bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
                {/* Tabs & Top Actions Row */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-0.5 shrink-0 select-none text-[13px] font-bold mb-3">
                  <div className="flex items-center gap-4">
                    {["All Expenses", "Approved", "Pending", "Overdue"].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setSelectedStatusTab(tab)}
                        className={cn(
                          "pb-2 relative px-0.5 transition-all text-slate-500 cursor-pointer",
                          selectedStatusTab === tab ? "text-indigo-600 font-extrabold" : "hover:text-indigo-500"
                        )}
                      >
                        {tab}
                        {selectedStatusTab === tab && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Actions buttons relocated above table on the right */}
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => alert("Exporting expenses report...")}
                      className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-650 hover:bg-slate-50 transition-all font-sans cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                    <Link
                      href="/institution-owner/expenses/create"
                      className="flex items-center justify-center gap-1.5 px-3.5 h-8.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/10 transition-all font-sans cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      <span>Add Expense</span>
                    </Link>
                  </div>
                </div>

                {/* Table structure */}
                <div className="h-[595px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 mt-1 relative select-text">
                  <table className="w-full text-left border-collapse table-fixed">
                    <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[40px] pl-3 py-2">
                          <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer" />
                        </th>
                        <th className="w-[110px] py-2">Date</th>
                        <th className="w-[170px] py-2">Expense Name</th>
                        <th className="w-[100px] py-2">Category</th>
                        <th className="w-[120px] py-2">Department</th>
                        <th className="w-[130px] py-2">Paid To</th>
                        <th className="w-[100px] py-2 text-right">Amount</th>
                        <th className="w-[125px] py-2">Payment Mode</th>
                        <th className="w-[85px] py-2 text-center">Status</th>
                        <th className="w-[70px] py-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {paginatedExpenses.length > 0 ? (
                        paginatedExpenses.map((exp) => (
                          <tr key={exp.id} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                            <td className="pl-3 py-1">
                              <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer" />
                            </td>
                            <td className="py-1 text-slate-500 font-bold">{exp.date}</td>
                            <td className="py-1">
                              <div className="flex flex-col leading-tight text-left min-w-0">
                                <span className="font-bold text-slate-800 truncate" title={exp.name}>{exp.name}</span>
                                <span className="text-[9.5px] text-slate-400 font-semibold">{exp.id}</span>
                              </div>
                            </td>
                            <td className="py-1">
                              <span className={cn(
                                "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none border",
                                getCategoryColor(exp.category)
                              )}>
                                {exp.category}
                              </span>
                            </td>
                            <td className="py-1 text-slate-650 font-bold truncate pr-1" title={exp.department}>
                              {exp.department}
                            </td>
                            <td className="py-1 text-slate-650 font-semibold truncate pr-1" title={exp.paidTo}>
                              {exp.paidTo}
                            </td>
                            <td className="py-1 text-right text-slate-850 font-black font-mono pr-2">
                              ₹{exp.amount.toLocaleString()}
                            </td>
                            <td className="py-1 text-slate-650 font-bold whitespace-nowrap">
                              {exp.paymentMode}
                            </td>
                            <td className="py-1 text-center">
                              <span className={cn(
                                "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none border",
                                exp.status === "Approved" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                                exp.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-100",
                                exp.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-100"
                              )}>
                                <span className={cn(
                                  "w-1.5 h-1.5 rounded-full mr-1",
                                  exp.status === "Approved" && "bg-emerald-500",
                                  exp.status === "Pending" && "bg-amber-500",
                                  exp.status === "Overdue" && "bg-rose-500"
                                )} />
                                {exp.status}
                              </span>
                            </td>
                            <td className="py-1 text-center relative select-none">
                              <div className="flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => setActiveDropdownId(activeDropdownId === exp.id ? null : exp.id)}
                                  className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-indigo-650 hover:border-indigo-100 transition-all cursor-pointer shadow-3xs"
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {activeDropdownId === exp.id && (
                                <>
                                  <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                                  <div className="absolute right-2 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans animate-in fade-in slide-in-from-top-1 duration-100">
                                    <button
                                      onClick={() => {
                                        alert(`Viewing expense details for ${exp.id}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer text-left font-sans"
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
                        ))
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
                  <span className="text-slate-400 font-bold">
                    Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} expenses
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-55 transition-colors font-bold disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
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
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 bg-white hover:bg-slate-55 transition-colors font-bold disabled:opacity-40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Widgets */}
              <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden select-none">
                {/* Panel 1: Expense Summary */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden text-left font-sans">
                  <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 shrink-0">Expense Summary</h3>
                  <div className="space-y-2 text-[11.5px] font-bold text-slate-650 mt-2.5">
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px]">Total Expenses</span>
                      <span className="font-mono text-slate-850">₹6,35,200</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-emerald-500 font-extrabold uppercase tracking-wide text-[9px]">Approved Amount</span>
                      <span className="font-mono text-emerald-650">₹5,62,400</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-amber-500 font-extrabold uppercase tracking-wide text-[9px]">Pending Approval</span>
                      <span className="font-mono text-amber-605">₹72,800</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-rose-500 font-extrabold uppercase tracking-wide text-[9px]">Overdue Amount</span>
                      <span className="font-mono text-rose-600">₹48,500</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-blue-500 font-extrabold uppercase tracking-wide text-[9px]">This Month</span>
                      <span className="font-mono text-blue-600">₹2,18,450</span>
                    </div>
                  </div>
                </div>

                {/* Panel 2: Expenses by Category Donut */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden text-left font-sans">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                    <span className="text-[13px] font-bold text-slate-800">Expenses by Category</span>
                    <button type="button" className="flex items-center gap-1 h-6.5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-600 hover:bg-slate-100">
                      <span>This Month</span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>
                  </div>

                  <div className="flex-grow flex items-center justify-start gap-2 mt-2.5 pl-1.5">
                    {/* Donut Chart */}
                    <div className="w-[125px] h-[125px] shrink-0 relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={56}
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
                        <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider">This Month</span>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="flex-1 flex flex-col gap-1 min-w-0 pr-0.5 text-[10.5px] font-bold leading-tight">
                      {categoryChartData.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-slate-650">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                          </div>
                          <span className="text-slate-800 font-extrabold ml-1">{item.displayVal}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Panel 3: Recent Approvals */}
                <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-3xs flex flex-col overflow-hidden h-[240px]">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                    <span className="text-[13px] font-bold text-slate-800">Recent Approvals</span>
                    <button type="button" className="text-[10.5px] font-bold text-[#4F46E5] hover:underline">View All</button>
                  </div>

                  <div className="flex-1 flex flex-col gap-2 mt-2 text-[12px] font-bold">
                    {[
                      { name: "Office Rent - Apr 2025", user: "Rajesh Sharma", amount: "₹1,20,000", date: "30 Apr 2025" },
                      { name: "Faculty Salaries - Apr 2025", user: "Rajesh Sharma", amount: "₹2,45,000", date: "30 Apr 2025" },
                      { name: "Internet & Broadband", user: "Rajesh Sharma", amount: "₹6,500", date: "29 Apr 2025" }
                    ].map((appr, idx) => (
                      <div key={idx} className="flex justify-between items-center h-[34px] border-b border-slate-50 last:border-none min-w-0 pr-0.5">
                        <div className="flex flex-col text-left leading-none min-w-0 pr-2">
                          <span className="text-[11.5px] font-bold text-slate-800 truncate">{appr.name}</span>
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
