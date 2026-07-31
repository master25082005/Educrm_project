"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import {
  TrendingUp,
  TrendingDown,
  Calendar,
  SlidersHorizontal,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Eye,
  MoreHorizontal,
  MoreVertical,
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
  UserMinus,
  CheckCircle,
  FileCheck,
  Edit,
  Trash2,
  Download
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
import { cn } from "@/lib/utils/cn";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import { supabase } from "@/lib/supabase";



export interface TransactionItem {
  receiptNo: string;
  studentName: string;
  stuCode: string;
  courseBatch: string;
  invoiceNo: string;
  paymentMode: string;
  amount: number;
  paymentDate: string;
  status: "Received" | "Pending" | "Overdue";
  branch: string;
  course: string;
  batch: string;
}

const collectionByModeData = [
  { name: "UPI", value: 782450, percentage: "38.4%", color: "#4F46E5" },
  { name: "Net Banking", value: 462000, percentage: "22.7%", color: "#10B981" },
  { name: "Credit Card", value: 378000, percentage: "18.6%", color: "#F59E0B" },
  { name: "Debit Card", value: 228000, percentage: "11.2%", color: "#8B5CF6" },
  { name: "Cash", value: 188000, percentage: "9.1%", color: "#3B82F6" }
];

// Mock Data for Collection Trend LineChart
const collectionTrendData = [
  { month: "Dec 2024", Collected: 850000 },
  { month: "Jan 2025", Collected: 1200000 },
  { month: "Feb 2025", Collected: 1550000 },
  { month: "Mar 2025", Collected: 2100000 },
  { month: "Apr 2025", Collected: 2250000 },
  { month: "May 2025", Collected: 3500000 }
];

// Mock Data for Overdue Students
const overdueStudents = [
  { name: "Karan Malhotra", sub: "B.Com (Hons.) • Batch 2025", amount: "₹28,000", days: "45 Days" },
  { name: "Aditya Sharma", sub: "B.Tech (ME) • Batch 2025", amount: "₹22,000", days: "32 Days" },
  { name: "Sneha Reddy", sub: "MBA • Batch 2025", amount: "₹20,000", days: "18 Days" }
];

export interface TransactionItem {
  receiptNo: string;
  studentName: string;
  stuCode: string;
  courseBatch: string;
  invoiceNo: string;
  paymentMode: string;
  amount: number;
  paymentDate: string;
  status: "Received" | "Pending" | "Overdue";
  branch: string;
  course: string;
  batch: string;
}

const initialTransactions: TransactionItem[] = [
  {
    receiptNo: "RCPT-2025-0512",
    studentName: "Rohan Mehta",
    stuCode: "STU-2025-0001",
    courseBatch: "B.Tech (CSE) / Batch 2025",
    invoiceNo: "INV-2025-0512",
    paymentMode: "UPI",
    amount: 25000,
    paymentDate: "31 May 2025 11:30 AM",
    status: "Received",
    branch: "Head Office - Delhi",
    course: "B.Tech (CSE)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0511",
    studentName: "Ananya Gupta",
    stuCode: "STU-2025-0004",
    courseBatch: "B.Tech (ME) / Batch 2025",
    invoiceNo: "INV-2025-0511",
    paymentMode: "Credit Card",
    amount: 18500,
    paymentDate: "30 May 2025 04:15 PM",
    status: "Received",
    branch: "Lucknow Branch",
    course: "B.Tech (ME)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0510",
    studentName: "Priya Patel",
    stuCode: "STU-2025-0002",
    courseBatch: "MBA / Batch 2025",
    invoiceNo: "INV-2025-0510",
    paymentMode: "Bank Transfer",
    amount: 32000,
    paymentDate: "29 May 2025 10:45 AM",
    status: "Received",
    branch: "Noida Branch",
    course: "MBA",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0509",
    studentName: "Sneha Reddy",
    stuCode: "STU-2025-0003",
    courseBatch: "B.Sc (Data Science) / Batch 2025",
    invoiceNo: "INV-2025-0509",
    paymentMode: "UPI",
    amount: 20000,
    paymentDate: "28 May 2025 03:30 PM",
    status: "Overdue",
    branch: "Bangalore Branch",
    course: "B.Sc (Data Science)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0508",
    studentName: "Karan Malhotra",
    stuCode: "STU-2025-0005",
    courseBatch: "B.Com (Hons.) / Batch 2025",
    invoiceNo: "INV-2025-0508",
    paymentMode: "Net Banking",
    amount: 28000,
    paymentDate: "28 May 2025 11:20 AM",
    status: "Overdue",
    branch: "Noida Branch",
    course: "B.Com (Hons.)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0507",
    studentName: "Aditya Sharma",
    stuCode: "STU-2025-0007",
    courseBatch: "B.Tech (ME) / Batch 2025",
    invoiceNo: "INV-2025-0507",
    paymentMode: "UPI",
    amount: 22000,
    paymentDate: "28 May 2025 09:15 AM",
    status: "Overdue",
    branch: "Mumbai Branch",
    course: "B.Tech (ME)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0506",
    studentName: "Vivek Kumar",
    stuCode: "STU-2025-0006",
    courseBatch: "B.Tech (ECE) / Batch 2025",
    invoiceNo: "INV-2025-0506",
    paymentMode: "Debit Card",
    amount: 15000,
    paymentDate: "27 May 2025 04:50 PM",
    status: "Received",
    branch: "Lucknow Branch",
    course: "B.Tech (ECE)",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0505",
    studentName: "Megha Jain",
    stuCode: "STU-2025-0008",
    courseBatch: "MBA / Batch 2025",
    invoiceNo: "INV-2025-0505",
    paymentMode: "Bank Transfer",
    amount: 30000,
    paymentDate: "27 May 2025 02:40 PM",
    status: "Received",
    branch: "Noida Branch",
    course: "MBA",
    batch: "Batch 2025"
  },
  {
    receiptNo: "RCPT-2025-0504",
    studentName: "Ishita Verma",
    stuCode: "STU-2025-0009",
    courseBatch: "B.Sc (Biotech) / Batch 2025",
    invoiceNo: "INV-2025-0504",
    paymentMode: "Net Banking",
    amount: 12000,
    paymentDate: "27 May 2025 11:10 AM",
    status: "Pending",
    branch: "Lucknow Branch",
    course: "B.Sc (Biotech)",
    batch: "Batch 2025"
  }
];

export default function FeeCollectionPage() {
  const [mounted, setMounted] = useState(false);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>("All Transactions");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBatch, setSelectedBatch] = useState("All");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("All");
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatusTab, searchQuery, selectedBranch, selectedCourse, selectedBatch, selectedPaymentMode]);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("This Month");
  const filterOptions = ["Today", "Yesterday", "This Week", "This Month", "Custom Range"];

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("fee_collections").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          receiptNo: item.receipt_no || `RCPT-${item.id}`,
          studentName: item.student_name || "Student",
          stuCode: item.student_code || item.student_id || `STU-${item.id}`,
          courseBatch: `${item.course || "B.Tech"} / ${item.batch || "2025"}`,
          invoiceNo: item.invoice_no || `INV-${item.id}`,
          paymentMode: item.payment_mode || "UPI",
          amount: Number(item.amount || item.amount_paid || 0),
          paymentDate: item.payment_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today"),
          status: (item.status || "Received") as any,
          branch: item.branch || "Head Office",
          course: item.course || "General",
          batch: item.batch || "2025"
        }));
        setTransactions(mapped);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      console.error("Error fetching fee collections:", err);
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

    fetchTransactions();

    const channel = supabase
      .channel("realtime-fee-collections-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchTransactions())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: TransactionItem[]) => {
    localStorage.setItem("educrm_transactions", JSON.stringify(list));
    setTransactions(list);
  };

  const handleRefund = (receiptNo: string, studentName: string) => {
    if (confirm(`Do you want to process a refund for ${studentName}'s receipt ${receiptNo}?`)) {
      const updated = transactions.map(item => {
        if (item.receiptNo === receiptNo) {
          // just filter/remove or mock refund status
          alert("Refund request submitted successfully!");
        }
        return item;
      });
    }
  };

  const handleDelete = (receiptNo: string, studentName: string) => {
    if (confirm(`Are you sure you want to delete the transaction for ${studentName} (${receiptNo})?`)) {
      const updated = transactions.filter(item => item.receiptNo !== receiptNo);
      saveToLocalStorage(updated);
      alert("Transaction deleted successfully!");
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "UPI":
        return <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0"><ArrowUpRight className="w-3 h-3 text-[#4F46E5] stroke-[2.5]" /></span>;
      case "Credit Card":
        return <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><CreditCard className="w-3 h-3 text-[#F59E0B] stroke-[2.5]" /></span>;
      case "Net Banking":
        return <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Building className="w-3 h-3 text-[#10B981] stroke-[2.5]" /></span>;
      case "Cash":
        return <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"><DollarSign className="w-3 h-3 text-slate-500 stroke-[2.5]" /></span>;
      default:
        return <span className="w-5 h-5 rounded-full bg-violet-50 text-[#8B5CF6] flex items-center justify-center shrink-0"><Wallet className="w-3 h-3 stroke-[2.5]" /></span>;
    }
  };

  // Filter Transaction Logic
  const filteredTransactions = transactions.filter(t => {
    // Status tab check
    let matchesTab = true;
    if (selectedStatusTab === "Received") matchesTab = t.status === "Received";
    else if (selectedStatusTab === "Pending") matchesTab = t.status === "Pending";
    else if (selectedStatusTab === "Overdue") matchesTab = t.status === "Overdue";
    else if (selectedStatusTab === "Refunds") matchesTab = false; // Mock refunds tab as empty or custom

    // Search query check
    const matchesSearch =
      t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.receiptNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase());

    // Controls checks
    const matchesBranch = selectedBranch === "All" || t.branch === selectedBranch;
    const matchesCourse = selectedCourse === "All" || t.course === selectedCourse;
    const matchesBatch = selectedBatch === "All" || t.batch === selectedBatch;
    const matchesMode = selectedPaymentMode === "All" || t.paymentMode === selectedPaymentMode;

    return matchesTab && matchesSearch && matchesBranch && matchesCourse && matchesBatch && matchesMode;
  });

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredTransactions.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedTransactions = filteredTransactions.slice(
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
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Fee Collection</h2>
                <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
                  Track and manage all fee collections and payments.
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 select-none shrink-0 text-[12px] font-bold ml-auto">
                {/* Date select */}
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-55 transition-colors font-sans"
                >
                  <span>01 May 2025 - 31 May 2025</span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </button>

                {/* Filters Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen(o => !o)}
                    className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 transition-colors font-sans"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedFilter}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  {filterOpen && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setFilterOpen(false)} />
                      <div className="absolute right-0 top-[calc(100%+4px)] z-30 bg-white border border-slate-200 rounded-xl shadow-lg py-1 min-w-[150px] animate-in fade-in slide-in-from-top-1 duration-150">
                        {filterOptions.map(opt => (
                          <button
                            key={opt}
                            onClick={() => { setSelectedFilter(opt); setFilterOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-[12px] font-semibold hover:bg-slate-50 transition-colors ${selectedFilter === opt ? "text-indigo-600 font-bold" : "text-slate-700"
                              }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Metrics cards row (6 cards) */}
            <div className="grid grid-cols-6 gap-2 shrink-0 w-full select-none text-left">
              {/* Card 1: Total Collections */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
                  <Wallet className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Total Collections</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">₹21,45,300</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    16.2% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 2: Collected Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <FileCheck className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Collected Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹20,38,450</span>
                  <span className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    15.8% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 3: Pending Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Info className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Pending Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹1,06,850</span>
                  <span className="text-[9.5px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    6.4% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 4: Overdue Amount */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[11.5px] font-bold text-slate-400 truncate">Overdue Amount</span>
                  <span className="text-[15.5px] font-black text-slate-800 leading-none mt-0.5">₹78,350</span>
                  <span className="text-[9.5px] text-red-500 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingDown className="w-2.5 h-2.5 text-red-500 stroke-[3]" />
                    8.9% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 5: Transactions */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Transactions</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">512</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    12.7% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>

              {/* Card 6: Collection Rate */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px]">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-650 flex items-center justify-center shrink-0">
                  <Building className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0 leading-tight justify-center">
                  <span className="text-[14px] font-bold text-slate-400 truncate">Collection Rate</span>
                  <span className="text-[12px] font-black text-slate-800 leading-none mt-0.5">95.02%</span>
                  <span className="text-[12px] text-emerald-600 font-extrabold flex items-center gap-0.5 mt-0.5 leading-none">
                    <TrendingUp className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                    2.3% <span className="text-slate-400 font-medium font-sans">vs Apr 2025</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Layout grid containing: Left panel (tabs + table), Right panel (widgets) */}
            <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">
              {/* Left side: Transactions list & tabs */}
              <div className="flex-grow flex flex-col bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
                {/* Tabs Row */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-0.5 shrink-0 select-none text-[13px] font-bold mb-3">
                  <div className="flex items-center gap-4">
                    {["All Transactions", "Received", "Pending", "Overdue", "Refunds"].map(tab => (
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

                  {/* Collect Fee Link */}
                  <div className="flex items-center gap-2 mb-1">
                    {/* Inline search bar */}
                    <div className="relative w-80 h-10 bg-slate-50 border border-slate-200 rounded-xl flex items-center px-3 gap-2 hover:border-slate-300 transition-colors">
                      <Search className="w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="Search transactions..."
                        className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                      />
                    </div>
                    <Link
                      href="/institution-owner/fee-collection/collect"
                      className="flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/10 transition-all font-sans cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      <span>Collect Fee</span>
                    </Link>
                  </div>
                </div>

                {/* Table data structure */}
                <div className="h-[595px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 mt-3 relative select-text">
                  <table className="w-full text-left border-collapse table-fixed">
                    <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                      <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="w-[40px] pl-3 py-2">
                          <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer" />
                        </th>
                        <th className="w-[125px] py-2">Receipt No.</th>
                        <th className="w-[160px] py-2">Student Name</th>
                        <th className="w-[170px] py-2">Course / Batch</th>
                        <th className="w-[110px] py-2">Invoice No.</th>
                        <th className="w-[120px] py-2">Payment Mode</th>
                        <th className="w-[90px] py-2 text-right">Amount</th>
                        <th className="w-[145px] py-2">Payment Date</th>
                        <th className="w-[85px] py-2 text-center">Status</th>
                        <th className="w-[70px] py-2 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {paginatedTransactions.length > 0 ? (
                        paginatedTransactions.map((tx) => (
                          <tr key={tx.receiptNo} className="h-[55px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                            <td className="pl-3 py-1">
                              <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer" />
                            </td>
                            <td className="py-1 font-bold text-indigo-600 truncate">{tx.receiptNo}</td>
                            <td className="py-1">
                              <div className="flex flex-col leading-tight text-left min-w-0">
                                <span className="font-bold text-slate-800 truncate" title={tx.studentName}>{tx.studentName}</span>
                                <span className="text-[9.5px] text-slate-400 font-semibold">{tx.stuCode}</span>
                              </div>
                            </td>
                            <td className="py-1 text-slate-600 font-bold truncate pr-1" title={tx.courseBatch}>
                              {tx.courseBatch}
                            </td>
                            <td className="py-1 font-bold text-slate-700 truncate">{tx.invoiceNo}</td>
                            <td className="py-1 text-slate-650 font-semibold">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {getModeIcon(tx.paymentMode)}
                                <span className="truncate">{tx.paymentMode}</span>
                              </div>
                            </td>
                            <td className="py-1 text-right text-slate-800 font-black font-mono pr-2">
                              ₹{tx.amount.toLocaleString()}
                            </td>
                            <td className="py-1 text-slate-500 font-bold whitespace-nowrap">
                              {tx.paymentDate}
                            </td>
                            <td className="py-1 text-center">
                              <span className={cn(
                                "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none border",
                                tx.status === "Received" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                                tx.status === "Pending" && "bg-amber-50 text-amber-700 border-amber-100",
                                tx.status === "Overdue" && "bg-rose-50 text-rose-700 border-rose-100"
                              )}>
                                <span className={cn(
                                  "w-1.5 h-1.5 rounded-full mr-1",
                                  tx.status === "Received" && "bg-emerald-500",
                                  tx.status === "Pending" && "bg-amber-500",
                                  tx.status === "Overdue" && "bg-rose-500"
                                )} />
                                {tx.status}
                              </span>
                            </td>
                            <td className="py-1 text-center relative select-none">
                              <div className="flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => setActiveDropdownId(activeDropdownId === tx.receiptNo ? null : tx.receiptNo)}
                                  className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-indigo-650 hover:border-indigo-100 transition-all cursor-pointer shadow-3xs"
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {activeDropdownId === tx.receiptNo && (
                                <>
                                  <div className="fixed inset-0 z-20 cursor-default" onClick={() => setActiveDropdownId(null)} />
                                  <div className="absolute right-2 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans animate-in fade-in slide-in-from-top-1 duration-100">
                                    <button
                                      onClick={() => {
                                        alert(`Viewing receipt details for ${tx.receiptNo}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer text-left font-sans"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                                      <span>View</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        alert(`Editing receipt details for ${tx.receiptNo}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer text-left font-sans"
                                    >
                                      <Edit className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleRefund(tx.receiptNo, tx.studentName);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer text-left font-sans"
                                    >
                                      <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Refund</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDelete(tx.receiptNo, tx.studentName);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-2 cursor-pointer text-left font-sans"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                      <span>Delete</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        alert(`Downloading receipt ${tx.receiptNo}...`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-650 flex items-center gap-2 cursor-pointer text-left font-sans"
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
                            No transactions found matching the filter criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Row */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 select-none text-[12px] shrink-0 font-sans mt-3">
                  <span className="text-slate-400 font-bold">
                    Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} transactions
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

              {/* Right side: Charts and widgets */}
              <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden select-none">
                {/* Panel 1: Collection by Mode */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden text-left font-sans">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                    <span className="text-[13px] font-bold text-slate-800">Collection by Mode</span>
                    <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                  </div>

                  <div className="flex-grow flex items-center justify-start gap-2 mt-2.5 pl-1.5">
                    {/* Donut Chart */}
                    <div className="w-[125px] h-[125px] shrink-0 relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={collectionByModeData}
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={56}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {collectionByModeData.map((entry, idx) => (
                              <Cell key={`cell-${idx}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>

                      {/* Centered label */}
                      <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none leading-none">
                        <span className="text-[14.5px] font-black text-slate-800">₹20.38L</span>
                        <span className="text-[8px] text-slate-400 font-extrabold uppercase mt-0.5 tracking-wider">Collected</span>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="flex-1 flex flex-col gap-1 min-w-0 pr-0.5 text-[10.5px] font-bold leading-tight">
                      {collectionByModeData.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-slate-650">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                          </div>
                          <span className="text-slate-800 font-extrabold ml-1">{item.percentage}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Panel 2: Collection Trend */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col justify-between overflow-hidden text-left font-sans">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                    <span className="text-[13px] font-bold text-slate-800">Collection Trend</span>
                    <button type="button" className="flex items-center gap-1 h-6.5 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-600 hover:bg-slate-100">
                      <span>Monthly</span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>
                  </div>

                  <div className="flex-grow mt-2.5 h-[95px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={collectionTrendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                            <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis
                          dataKey="month"
                          stroke="#94A3B8"
                          fontSize={8.5}
                          fontWeight="bold"
                          axisLine={false}
                          tickLine={false}
                          dy={5}
                        />
                        <YAxis
                          stroke="#94A3B8"
                          fontSize={8.5}
                          fontWeight="bold"
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => v === 0 ? "₹0" : `₹${v / 1000000}L`}
                          domain={[0, 4000000]}
                          ticks={[0, 1000000, 2000000, 3000000, 4000000]}
                        />
                        <Tooltip formatter={(value: any) => [`₹${value.toLocaleString()}`, ""]} labelStyle={{ fontWeight: "bold", fontSize: "10px" }} contentStyle={{ borderRadius: "10px", padding: "6px" }} />
                        <Area type="monotone" dataKey="Collected" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#trendGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Panel 3: Top Overdue Students */}
                <div className="bg-white rounded-2xl border border-slate-100 p-2 shadow-3xs flex flex-col justify-between overflow-hidden text-left font-sans h-[230px]">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-1.5 shrink-0">
                    <span className="text-[13px] font-bold text-slate-800">Top Overdue Students</span>
                    <button type="button" onClick={() => setSelectedStatusTab("Overdue")} className="text-[10.5px] font-bold text-[#4F46E5] hover:underline">View All</button>
                  </div>

                  <div className="flex-1 flex flex-col gap-2 mt-2 text-[12px] font-bold">
                    {overdueStudents.map((stud, idx) => (
                      <div key={idx} className="flex justify-between items-center h-[34px] border-b border-slate-50 last:border-none min-w-0 pr-0.5">
                        <div className="flex flex-col text-left leading-none min-w-0 pr-2">
                          <span className="text-[11.5px] font-bold text-slate-800 truncate">{stud.name}</span>
                          <span className="text-[9.5px] text-slate-400 font-semibold mt-1 truncate">{stud.sub}</span>
                        </div>
                        <div className="flex flex-col text-right leading-none shrink-0 font-mono">
                          <span className="text-red-500 font-extrabold">{stud.amount}</span>
                          <span className="text-[8.5px] text-slate-400 font-bold mt-1 font-sans">{stud.days}</span>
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
