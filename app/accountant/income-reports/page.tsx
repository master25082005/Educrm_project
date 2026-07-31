"use client";

import React, { useState, useEffect } from "react";
import * as Icons from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

// Interface for table row data
interface IncomeRecord {
  receiptNo: string;
  date: string;
  category: "Tuition Fee" | "Admission Fee" | "Exam Fee" | "Hostel Fee" | "Other Income";
  studentSource: string;
  courseBatch: string;
  paymentMode: "UPI" | "Card" | "Net Banking" | "Cash";
  amount: number;
  collectedBy: string;
  status: "Success" | "Pending" | "Failed";
}

// Demo Data
const initialRecords: IncomeRecord[] = [
  {
    receiptNo: "RCPT25-26/00541",
    date: "May 22, 2025",
    category: "Tuition Fee",
    studentSource: "Rahul Sharma",
    courseBatch: "BCA / BCA-2A",
    paymentMode: "UPI",
    amount: 25600,
    collectedBy: "Amit Kumar",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00540",
    date: "May 22, 2025",
    category: "Admission Fee",
    studentSource: "Priya Singh",
    courseBatch: "BBA / BBA-1B",
    paymentMode: "Card",
    amount: 12500,
    collectedBy: "Neha Gupta",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00539",
    date: "May 21, 2025",
    category: "Exam Fee",
    studentSource: "Aman Verma",
    courseBatch: "BCA / BCA-1A",
    paymentMode: "Net Banking",
    amount: 4800,
    collectedBy: "Amit Kumar",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00538",
    date: "May 21, 2025",
    category: "Hostel Fee",
    studentSource: "Sneha Reddy",
    courseBatch: "MBA / MBA-1A",
    paymentMode: "UPI",
    amount: 32000,
    collectedBy: "Neha Gupta",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00537",
    date: "May 20, 2025",
    category: "Tuition Fee",
    studentSource: "Vikram Patel",
    courseBatch: "B.Tech / CS-2B",
    paymentMode: "Cash",
    amount: 15000,
    collectedBy: "Rohit Yadav",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00536",
    date: "May 19, 2025",
    category: "Other Income",
    studentSource: "Sale of Prospectus",
    courseBatch: "-",
    paymentMode: "Card",
    amount: 1500,
    collectedBy: "Amit Kumar",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00535",
    date: "May 18, 2025",
    category: "Tuition Fee",
    studentSource: "Karan Malhotra",
    courseBatch: "B.Com / B.Com-1A",
    paymentMode: "Net Banking",
    amount: 22000,
    collectedBy: "Neha Gupta",
    status: "Success"
  },
  {
    receiptNo: "RCPT25-26/00534",
    date: "May 17, 2025",
    category: "Exam Fee",
    studentSource: "Ishita Agarwal",
    courseBatch: "BBA / BBA-1A",
    paymentMode: "UPI",
    amount: 2750,
    collectedBy: "Amit Kumar",
    status: "Success"
  }
];

// Trend Chart Data (24-hour daily report intervals)
const trendData = [
  { time: "12 AM", "This Period": 22, "Yesterday": 15 },
  { time: "2 AM", "This Period": 15, "Yesterday": 10 },
  { time: "4 AM", "This Period": 68, "Yesterday": 45 },
  { time: "6 AM", "This Period": 35, "Yesterday": 20 },
  { time: "8 AM", "This Period": 58, "Yesterday": 30 },
  { time: "10 AM", "This Period": 63, "Yesterday": 48 },
  { time: "12 PM", "This Period": 55, "Yesterday": 45 },
  { time: "2 PM", "This Period": 61, "Yesterday": 50 },
  { time: "4 PM", "This Period": 58, "Yesterday": 40 },
  { time: "6 PM", "This Period": 50, "Yesterday": 38 },
  { time: "8 PM", "This Period": 68, "Yesterday": 45 },
  { time: "10 PM", "This Period": 45, "Yesterday": 35 }
];

// Category Data
const categoryData = [
  { name: "Tuition Fees", value: 72.6, count: "₹ 2.80 Cr", color: "#6366F1" }, // Violet 600
  { name: "Admission Fees", value: 11.8, count: "₹ 45.60 L", color: "#3B82F6" }, // Blue 500
  { name: "Exam Fees", value: 6.5, count: "₹ 25.06 L", color: "#F59E0B" }, // Amber 500
  { name: "Hostel Fees", value: 4.5, count: "₹ 17.35 L", color: "#4F46E5" }, // Indigo 500
  { name: "Other Income", value: 4.6, count: "₹ 17.74 L", color: "#94A3B8" } // Slate 400
];

// Payment Mode Data
const paymentModeData = [
  { name: "UPI", value: 45.2, color: "#4F46E5" }, // Indigo 600
  { name: "Net Banking", value: 28.6, color: "#3B82F6" }, // Blue 500
  { name: "Card", value: 15.3, color: "#A855F7" }, // Purple 500
  { name: "Cash", value: 10.9, color: "#F43F5E" } // Rose 500
];

export default function IncomeReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [timeRange, setTimeRange] = useState("Today");
  const [selectedDate, setSelectedDate] = useState("May 22, 2025");
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  
  // Search query & filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [records, setRecords] = useState<IncomeRecord[]>(initialRecords);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter records based on search
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setRecords(initialRecords);
    } else {
      const query = searchQuery.toLowerCase();
      setRecords(
        initialRecords.filter(
          (rec) =>
            rec.receiptNo.toLowerCase().includes(query) ||
            rec.studentSource.toLowerCase().includes(query) ||
            rec.category.toLowerCase().includes(query) ||
            rec.courseBatch.toLowerCase().includes(query) ||
            rec.paymentMode.toLowerCase().includes(query) ||
            rec.collectedBy.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery]);

  const handleExport = () => {
    alert("Exporting Income Reports data as CSV...");
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
        <span className="hover:text-indigo-600 cursor-pointer transition-colors">Dashboard</span>
        <Icons.ChevronRight className="w-3.5 h-3.5" />
        <span className="hover:text-indigo-600 cursor-pointer transition-colors">Finance</span>
        <Icons.ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#4F46E5] font-semibold">Income Reports</span>
      </div>

      {/* Title & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Income Reports</h1>
          <p className="text-xs text-slate-400 font-medium mt-1.5">
            Analyze and manage all sources of income across your institution.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Time Range Filter */}
          <div className="relative">
            <button
              onClick={() => {
                setShowTimeDropdown(!showTimeDropdown);
                setShowDateDropdown(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-600 bg-white border border-slate-100 rounded-xl shadow-sm hover:bg-slate-50 transition-all duration-200"
            >
              <span>{timeRange}</span>
              <Icons.ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {showTimeDropdown && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-100 rounded-xl shadow-xl z-30 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                {["Today", "Yesterday", "This Week", "This Month", "This Year"].map((range) => (
                  <button
                    key={range}
                    onClick={() => {
                      setTimeRange(range);
                      setShowTimeDropdown(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 transition-colors",
                      timeRange === range ? "text-indigo-600 bg-indigo-50/20" : "text-slate-600"
                    )}
                  >
                    {range}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowDateDropdown(!showDateDropdown);
                setShowTimeDropdown(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-600 bg-white border border-slate-100 rounded-xl shadow-sm hover:bg-slate-50 transition-all duration-200"
            >
              <Icons.Calendar className="w-4 h-4 text-indigo-500" />
              <span>{selectedDate}</span>
              <Icons.ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {showDateDropdown && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white border border-slate-100 rounded-xl shadow-xl z-30 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                {["May 22, 2025", "May 21, 2025", "May 20, 2025", "May 19, 2025"].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDate(d);
                      setShowDateDropdown(false);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 transition-colors",
                      selectedDate === d ? "text-indigo-600 bg-indigo-50/20" : "text-slate-600"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-600 bg-white border border-slate-100 rounded-xl shadow-sm hover:bg-slate-50 transition-all duration-200"
          >
            <Icons.Download className="w-4 h-4 text-slate-400" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">Total Income</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-500 flex-shrink-0">
              <Icons.Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 3,85,60,450</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>12.5%</span>
              <span className="text-slate-400 font-medium">vs Yesterday</span>
            </p>
          </div>
        </motion.div>

        {/* Tuition Fee Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">Tuition Fee Income</span>
            <div className="p-2 rounded-xl bg-violet-50 text-violet-500 flex-shrink-0">
              <Icons.GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 2,80,00,000</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>13.4%</span>
              <span className="text-slate-400 font-medium">vs Yesterday</span>
            </p>
          </div>
        </motion.div>

        {/* Admission Fee Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">Admission Fee Income</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-500 flex-shrink-0">
              <Icons.UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 45,60,000</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>10.2%</span>
              <span className="text-slate-400 font-medium">vs Yesterday</span>
            </p>
          </div>
        </motion.div>

        {/* Other Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">Other Income</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-500 flex-shrink-0">
              <Icons.Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 59,00,450</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>8.7%</span>
              <span className="text-slate-400 font-medium">vs Yesterday</span>
            </p>
          </div>
        </motion.div>

        {/* This Month Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">This Month Income</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-500 flex-shrink-0">
              <Icons.Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 42,35,600</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>9.1%</span>
              <span className="text-slate-400 font-medium">vs Last Month</span>
            </p>
          </div>
        </motion.div>

        {/* Average Daily Income */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm/5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[14px] font-semibold text-slate-500 leading-tight">Average Daily Income</span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-500 flex-shrink-0">
              <Icons.TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-[12px] font-medium text-slate-800 tracking-tight leading-tight">₹ 1,41,187</h3>
            <p className="text-[12px] font-medium text-emerald-500 mt-1.5 flex items-center flex-wrap gap-x-1">
              <Icons.TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
              <span>6.5%</span>
              <span className="text-slate-400 font-medium">vs Yesterday</span>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-6">
        {/* Income Trend Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm/5 xl:col-span-4 flex flex-col justify-between min-h-[360px]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Income Trend</h3>
            {/* Action selector */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-100">
              <span className="text-[10px] font-bold text-slate-500 px-2 py-0.5 bg-white rounded shadow-sm/5 cursor-pointer">Daily</span>
              <Icons.ChevronDown className="w-3 h-3 text-slate-400 mr-1" />
            </div>
          </div>

          {/* Legend indicator */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase">This Period</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase">Yesterday</span>
            </div>
          </div>

          <div className="flex-1 w-full mt-4 h-48 min-h-[190px]">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `${val}K`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e1b4b",
                      border: "none",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "10px",
                      fontWeight: 700,
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)"
                    }}
                  />
                  <Bar
                    dataKey="This Period"
                    fill="#6366F1"
                    radius={[3, 3, 0, 0]}
                    barSize={6}
                  />
                  <Bar
                    dataKey="Yesterday"
                    fill="#3B82F6"
                    radius={[3, 3, 0, 0]}
                    barSize={6}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">Loading chart...</div>
            )}
          </div>
        </div>

        {/* Income by Category Donut */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm/5 xl:col-span-3 flex flex-col justify-between min-h-[360px]">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Income by Category</h3>
          
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 mt-4">
            {/* Donut Chart */}
            <div className="relative w-36 h-36 flex-shrink-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={62}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : null}
              {/* Inner absolute content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs font-black text-slate-800 leading-tight">₹ 3.86 Cr</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Total</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="flex-1 w-full space-y-2">
              {categoryData.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-[10px] font-bold text-[#1E1B4B]">{cat.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-700">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Income by Payment Mode Donut */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm/5 xl:col-span-3 flex flex-col justify-between min-h-[360px]">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Income by Payment Mode</h3>
          
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 mt-4">
            {/* Donut Chart */}
            <div className="relative w-36 h-36 flex-shrink-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentModeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={62}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {paymentModeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : null}
              {/* Inner absolute content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs font-black text-slate-800 leading-tight">₹ 3.86 Cr</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Total</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="flex-1 w-full space-y-2">
              {paymentModeData.map((mode) => (
                <div key={mode.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: mode.color }} />
                    <span className="text-[10px] font-bold text-[#1E1B4B]">{mode.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-700">{mode.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Income Summary (Today) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm/5 xl:col-span-2 flex flex-col justify-between min-h-[360px]">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Income Summary <span className="text-slate-400 font-medium capitalize">(Today)</span></h3>

          <div className="flex-1 flex flex-col justify-between mt-5 space-y-3.5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Total Income</span>
                <span className="text-xs font-black text-emerald-500">₹ 3,85,60,450</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Tuition Fee Income</span>
                <span className="text-xs font-black text-emerald-500">₹ 2,80,00,000</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Admission Fee Income</span>
                <span className="text-xs font-black text-emerald-500">₹ 45,60,000</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Other Income</span>
                <span className="text-xs font-black text-emerald-500">₹ 59,00,450</span>
              </div>
            </div>

            <hr className="border-slate-100" />

            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Refunds</span>
              <span className="text-xs font-black text-rose-500">₹ 2,15,000</span>
            </div>

            <hr className="border-slate-100" />

            <div className="flex items-center justify-between pb-1">
              <span className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider">Net Income</span>
              <span className="text-xs font-black text-[#4F46E5]">₹ 3,83,45,450</span>
            </div>
          </div>
        </div>
      </div>

      {/* Income Report List Table Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm/5 overflow-hidden">
        {/* Table Header Filter Row */}
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Income Report List</h3>
          
          {/* Table Search Input */}
          <div className="relative w-full sm:w-72">
            <Icons.Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search receipt, student, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs font-semibold text-slate-700 placeholder-slate-400 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all duration-200"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Receipt No.</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Student / Source</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Course / Batch</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Payment Mode</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Amount (₹)</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Collected By</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4.5 text-[9px] font-black text-slate-400 uppercase tracking-wider text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length > 0 ? (
                records.map((rec) => (
                  <tr key={rec.receiptNo} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 text-xs font-extrabold text-indigo-950/80 tracking-tight">{rec.receiptNo}</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-500">{rec.date}</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-700">{rec.category}</td>
                    <td className="px-6 py-4 text-xs font-black text-slate-800">{rec.studentSource}</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-500">{rec.courseBatch}</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">{rec.paymentMode}</td>
                    <td className="px-6 py-4 text-xs font-black text-emerald-500">₹ {rec.amount.toLocaleString("en-IN")}.00</td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">{rec.collectedBy}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 text-[9px] font-black uppercase rounded-md bg-emerald-50 text-emerald-500 border border-emerald-100/50">
                        {rec.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-200">
                        <Icons.MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="px-6 py-10 text-center text-xs font-bold text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
