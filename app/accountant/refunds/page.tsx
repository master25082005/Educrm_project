"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import * as Icons from "lucide-react";
import * as XLSX from "xlsx";
import { formatINR } from "@/lib/utils/formatCurrency";
import { formatDate } from "@/lib/utils/formatDate";
import { supabase } from "@/lib/supabaseClient";
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// --- Types ---
interface RefundRecord {
  id: string;
  studentName: string;
  rollNo: string;
  invoiceNo: string;
  date: string;
  time: string;
  type: string;
  amount: number;
  status: "Completed" | "Pending" | "Failed";
  refundTo: string;
  accountDetail: string;
}

// --- Initial Mock Data (Exact match with the image screenshot) ---
const initialRefunds: RefundRecord[] = [
  {
    id: "RFD2500512",
    studentName: "Rohit Verma",
    rollNo: "IT2024001",
    invoiceNo: "INV25005145",
    date: "May 22, 2025",
    time: "11:30 AM",
    type: "Tuition Fee",
    amount: 25600,
    status: "Completed",
    refundTo: "HDFC Bank",
    accountDetail: "****4567"
  },
  {
    id: "RFD2500511",
    studentName: "Neha Singh",
    rollNo: "IT2024005",
    invoiceNo: "INV25005144",
    date: "May 22, 2025",
    time: "10:45 AM",
    type: "Admission Fee",
    amount: 18000,
    status: "Completed",
    refundTo: "UPI",
    accountDetail: "neha.s@upi"
  },
  {
    id: "RFD2500510",
    studentName: "Priya Sharma",
    rollNo: "CS2024007",
    invoiceNo: "INV25005142",
    date: "May 21, 2025",
    time: "04:20 PM",
    type: "Hostel Fee",
    amount: 32000,
    status: "Pending",
    refundTo: "ICICI Bank",
    accountDetail: "****8912"
  },
  {
    id: "RFD2500509",
    studentName: "Ayan Mehta",
    rollNo: "CS2024002",
    invoiceNo: "INV25005143",
    date: "May 21, 2025",
    time: "03:15 PM",
    type: "Tuition Fee",
    amount: 10000,
    status: "Completed",
    refundTo: "HDFC Bank",
    accountDetail: "****3456"
  },
  {
    id: "RFD2500508",
    studentName: "Vikram Yadav",
    rollNo: "ME2024003",
    invoiceNo: "INV25005141",
    date: "May 20, 2025",
    time: "02:40 PM",
    type: "Transport Fee",
    amount: 15000,
    status: "Completed",
    refundTo: "UPI",
    accountDetail: "vikram@ybl"
  },
  {
    id: "RFD2500507",
    studentName: "Sneha Kapoor",
    rollNo: "BA2024006",
    invoiceNo: "INV25005140",
    date: "May 20, 2025",
    time: "01:10 PM",
    type: "Course Fee",
    amount: 12500,
    status: "Failed",
    refundTo: "HDFC Bank",
    accountDetail: "****4567"
  },
  {
    id: "RFD2500506",
    studentName: "Arjun Patel",
    rollNo: "BA2024002",
    invoiceNo: "INV25005139",
    date: "May 19, 2025",
    time: "12:05 PM",
    type: "Tuition Fee",
    amount: 8500,
    status: "Completed",
    refundTo: "ICICI Bank",
    accountDetail: "****7777"
  },
  {
    id: "RFD2500505",
    studentName: "Riya Gupta",
    rollNo: "IT2024008",
    invoiceNo: "INV25005138",
    date: "May 19, 2025",
    time: "11:20 AM",
    type: "Hostel Fee",
    amount: 21000,
    status: "Pending",
    refundTo: "HDFC Bank",
    accountDetail: "****1234"
  },
  {
    id: "RFD2500504",
    studentName: "Karan Mehta",
    rollNo: "CS2024001",
    invoiceNo: "INV25005137",
    date: "May 18, 2025",
    time: "04:55 PM",
    type: "Miscellaneous",
    amount: 5000,
    status: "Completed",
    refundTo: "UPI",
    accountDetail: "karan@paytm"
  },
  {
    id: "RFD2500503",
    studentName: "Pooja Verma",
    rollNo: "BA2024001",
    invoiceNo: "INV25005136",
    date: "May 18, 2025",
    time: "03:15 PM",
    type: "Admission Fee",
    amount: 9200,
    status: "Failed",
    refundTo: "ICICI Bank",
    accountDetail: "****8912"
  }
];

const studentsList = [
  { id: "1", name: "Rohit Verma", roll: "IT2024001", dept: "B.Tech CSE", invoice: "INV25005145", invoiceAmt: 25600, date: "May 10, 2025" },
  { id: "2", name: "Neha Singh", roll: "IT2024005", dept: "B.Tech CSE", invoice: "INV25005144", invoiceAmt: 18000, date: "May 09, 2025" },
  { id: "3", name: "Priya Sharma", roll: "CS2024007", dept: "B.Tech ECE", invoice: "INV25005142", invoiceAmt: 32000, date: "May 08, 2025" }
];

export default function RefundsPage() {
    const [activeTab, setActiveTab] = useState("All Refunds");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState<RefundRecord | null>(null);
  const [view, setView] = useState<"list" | "new">("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Refund Types");
  const [records, setRecords] = useState<RefundRecord[]>([]);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [viewingRefund, setViewingRefund] = useState<RefundRecord | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const fetchRefunds = async () => {
    try {
      const { data, error } = await supabase
        .from("refunds")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        console.warn("Could not fetch refunds from Supabase:", error.message);
        setRecords([]);
        return;
      }
      if (data) {
        const mapped: RefundRecord[] = data.map((row: any) => ({
          id: row.id,
          studentName: row.student_name,
          rollNo: row.roll_no,
          invoiceNo: row.invoice_no,
          date: row.date,
          time: row.time,
          type: row.type,
          amount: Number(row.amount),
          status: row.status as "Completed" | "Pending" | "Failed",
          refundTo: row.refund_to,
          accountDetail: row.account_detail
        }));
        setRecords(mapped);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.warn("Error fetching refunds:", err);
      setRecords([]);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  // Form State
  const [selectedStudentId, setSelectedStudentId] = useState("1");
  const [refundDate, setRefundDate] = useState("2025-05-22");
  const [refundToAccount, setRefundToAccount] = useState("HDFC Bank - 50200012345678");
  const [refundType, setRefundType] = useState("Tuition Fee");
  const [refundAmount, setRefundAmount] = useState(25600);
  const [taxDeducted, setTaxDeducted] = useState(0);
  const [reason, setReason] = useState("Overpayment");
  const [remarks, setRemarks] = useState("Refund requested by student due to overpayment.");
  const [refundMethod, setRefundMethod] = useState("Bank Transfer / NEFT");
  const [transactionRef, setTransactionRef] = useState("UTR520522200123");
  const [accountHolderName, setAccountHolderName] = useState("Rohit Verma");

  // Files attachment & success feedback
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; size: string }[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(f => ({
        name: f.name,
        size: (f.size / (1024 * 1024)).toFixed(2) + " MB"
      }));
      setAttachedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleRemoveFile = (idxToRemove: number) => {
    setAttachedFiles(prev => prev.filter((_, idx) => idx !== idxToRemove));
  };

  const selectedStudent = useMemo(() => {
    return studentsList.find(s => s.id === selectedStudentId) || studentsList[0];
  }, [selectedStudentId]);

  const handleStudentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedStudentId(val);
    const stud = studentsList.find(s => s.id === val);
    if (stud) {
      setAccountHolderName(stud.name);
      setRefundAmount(stud.invoiceAmt);
    }
  };

  // Filter Logic
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesSearch = (
        rec.studentName.toLowerCase().includes(search.toLowerCase()) ||
        rec.id.toLowerCase().includes(search.toLowerCase()) ||
        rec.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
        rec.rollNo.toLowerCase().includes(search.toLowerCase())
      );
      
      const matchesStatus = statusFilter === "All Status" || rec.status === statusFilter;
      const matchesType = typeFilter === "All Refund Types" || rec.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [records, search, statusFilter, typeFilter]);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage]);

  // Dynamic KPI calculations for 6 cards
  const totalRefundsCount = records.length;
  const totalRefundsAmt = records.reduce((sum, r) => sum + r.amount, 0);
  const approvedAmt = records.filter(r => r.status === "Completed").reduce((sum, r) => sum + r.amount, 0);
  const pendingAmt = records.filter(r => r.status === "Pending").reduce((sum, r) => sum + r.amount, 0);
  const rejectedAmt = records.filter(r => r.status === "Failed").reduce((sum, r) => sum + r.amount, 0);
  const approvedCount = records.filter(r => r.status === "Completed").length;

  const dynamicKpiData = [
    { label: "Total Refunds", value: formatINR(totalRefundsAmt), change: "", isUp: true, icon: Icons.FileText, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    { label: "Approved Refunds", value: formatINR(approvedAmt), change: "", isUp: true, icon: Icons.CheckCircle2, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { label: "Pending Approval", value: formatINR(pendingAmt), change: "", isUp: false, icon: Icons.Clock, color: "bg-amber-50 text-amber-600 border-amber-100" },
    { label: "Rejected Claims", value: formatINR(rejectedAmt), change: "", isUp: false, icon: Icons.XCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
    { label: "Refund Rate", value: (totalRefundsCount > 0 ? (approvedCount / totalRefundsCount) * 100 : 0).toFixed(1) + "%", change: "", isUp: true, icon: Icons.TrendingUp, color: "bg-blue-50 text-blue-600 border-blue-100" },
    { label: "Tax Deducted", value: formatINR(records.reduce((sum, r) => sum + (r.amount * 0.02), 0)), change: "", isUp: true, icon: Icons.Building, color: "bg-purple-50 text-[#9333ea] border-purple-100" },
  ];

  // Form Submit Action
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundAmount || refundAmount <= 0) {
      alert("Please enter a valid refund amount.");
      return;
    }
    if (refundAmount > selectedStudent.invoiceAmt) {
      alert("Refund amount cannot exceed available invoice balance.");
      return;
    }

    const nextIdNum = records.length > 0 ? Math.max(...records.map(r => {
      const parsed = parseInt(r.id.replace("RFD2500", ""));
      return isNaN(parsed) ? 0 : parsed;
    })) + 1 : 513;
    const newId = `RFD2500${nextIdNum}`;

    try {
      const { error } = await supabase.from("refunds").insert([{
        id: newId,
        student_name: selectedStudent.name,
        roll_no: selectedStudent.roll,
        invoice_no: selectedStudent.invoice,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        type: refundType,
        amount: refundAmount,
        status: "Pending",
        refund_to: refundMethod === "Bank Transfer / NEFT" ? "HDFC Bank" : refundMethod === "UPI Refund" ? "UPI" : "Wallet",
        account_detail: refundMethod === "Bank Transfer / NEFT" ? "****5678" : "refund@upi"
      }]);

      if (error) {
        alert("Failed to submit refund claim: " + error.message);
      } else {
        setSuccessMessage(`Refund request ${newId} for ₹${refundAmount.toLocaleString()} has been submitted for approval successfully!`);
        fetchRefunds();

        // Reset Form Fields
        setRefundAmount(0);
        setTaxDeducted(0);
        setTransactionRef("");
        setAccountHolderName("");
        setRemarks("");
        setAttachedFiles([]);

        setView("list");

        setTimeout(() => {
          setSuccessMessage("");
        }, 5000);
      }
    } catch (err) {
      console.error("Error creating refund request:", err);
    }
  };

    const handleDownloadLead = (rec: RefundRecord) => {
    const doc = new jsPDF();
    
    // --- Header Section ---
    doc.setFillColor(79, 70, 229); // Indigo brand header block
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("VIP ACADEMY", 20, 26);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Premium Training Institution", 20, 32);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("REFUND RECEIPT", 125, 27);
    
    // --- Metadata Details ---
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    
    // Left: Company Info
    doc.setFont("helvetica", "bold");
    doc.text("VIP Academy Accounts Department", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text("123 Education Boulevard", 20, 60);
    doc.text("Chennai, Tamil Nadu - 600001", 20, 65);
    doc.text("Email: accounts@vipacademy.com", 20, 70);
    
    // Right: Voucher Details
    doc.setFont("helvetica", "bold");
    doc.text("Refund Details:", 140, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Refund No:    ${rec.id}`, 140, 60);
    doc.text(`Refund Date:  ${rec.date}`, 140, 65);
    doc.text(`Invoice No:   ${rec.invoiceNo}`, 140, 70);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 80, 190, 80);
    
    // --- Paid To Section ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("REFUNDED TO:", 20, 92);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(rec.studentName, 20, 98);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Student Roll No: ${rec.rollNo}`, 20, 104);
    doc.text(`Refund Method:   ${rec.refundTo} (${rec.accountDetail})`, 20, 109);
    doc.text(`Refund Type:     ${rec.type}`, 20, 114);
    
    // --- Status Badge ---
    let badgeColor = [71, 85, 105]; // grey
    if (rec.status === "Completed") badgeColor = [16, 185, 129];
    else if (rec.status === "Pending") badgeColor = [245, 158, 11];
    else if (rec.status === "Failed") badgeColor = [239, 68, 68];
    
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(140, 94, 50, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(rec.status.toUpperCase(), 165, 105, { align: "center" });
    
    // --- Items Table ---
    let tableY = 130;
    doc.setFillColor(248, 250, 252);
    doc.rect(20, tableY, 170, 8, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text("Refund Type / Description", 24, tableY + 5.5);
    doc.text("Refund Date", 125, tableY + 5.5);
    doc.text("Amount (INR)", 165, tableY + 5.5, { align: "right" });
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, tableY + 8, 190, tableY + 8);
    
    // Row 1
    let rowY = tableY + 8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`Fee Refund (${rec.type}) - Invoice ${rec.invoiceNo}`, 24, rowY + 6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(rec.date, 125, rowY + 6.5);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`₹${rec.amount.toLocaleString("en-IN")}.00`, 185, rowY + 6.5, { align: "right" });
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, rowY + 15, 190, rowY + 15);
    
    // --- Summary ---
    let summaryY = rowY + 25;
    doc.setTextColor(71, 85, 105);
    doc.text("Total Refund Amount:", 120, summaryY);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`₹${rec.amount.toLocaleString("en-IN")}.00`, 185, summaryY, { align: "right" });
    doc.line(115, summaryY + 3, 190, summaryY + 3);
    
    // --- Terms ---
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Verification & Authorization:", 20, summaryY + 32);
    doc.text("1. All refunds must be approved by the management board before release.", 20, summaryY + 37);
    doc.text("2. Please verify the destination account information carefully.", 20, summaryY + 41);
    doc.text("3. This is an electronically generated refund voucher and is legally binding.", 20, summaryY + 45);
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 275, 190, 275);
    doc.text("VIP Academy Accounts Team • accounts@vipacademy.com", 105, 281, { align: "center" });
    
    doc.save(`Refund_${rec.id}.pdf`);
  };

  const handleExport = () => {
    const exportData = records.map((rec) => ({
      "Refund No.": rec.id,
      "Student Name": rec.studentName,
      "Roll No.": rec.rollNo,
      "Invoice No.": rec.invoiceNo,
      "Date": rec.date,
      "Time": rec.time,
      "Type": rec.type,
      "Amount (₹)": rec.amount,
      "Status": rec.status,
      "Refund To": rec.refundTo,
      "Account Detail": rec.accountDetail,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Refunds");
    XLSX.writeFile(wb, "Refunds_Export.xlsx");
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(`Are you sure you want to delete refund ${id}?`)) {
      try {
        const { error } = await supabase
          .from("refunds")
          .delete()
          .eq("id", id);
        if (error) {
          alert(`Failed to delete refund: ${error.message}`);
        } else {
          fetchRefunds();
        }
      } catch (err) {
        console.error("Error deleting refund:", err);
      }
    }
    setActiveActionId(null);
  };

  const handleEdit = (rec: RefundRecord) => {
    const student = studentsList.find(s => s.name === rec.studentName) || studentsList[0];
    setSelectedStudentId(student.id);
    setRefundDate("2025-05-22");
    setRefundType(rec.type);
    setRefundAmount(rec.amount);
    setAccountHolderName(rec.studentName);
    setTransactionRef("UTR520522200123");
    setRefundMethod(rec.refundTo === "UPI" ? "UPI Refund" : rec.refundTo === "Wallet" ? "Wallet Refund" : "Bank Transfer / NEFT");
    setView("new");
    setActiveActionId(null);
  };

  return (
    <div className="space-y-4 font-sans text-left">
      {/* Breadcrumbs & Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <Link href="/accountant/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
            <Icons.ChevronRight className="w-2.5 h-2.5" />
            <span className="text-slate-400">Finance</span>
            <Icons.ChevronRight className="w-2.5 h-2.5" />
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn("hover:text-indigo-600 transition-colors font-bold uppercase", view === "list" ? "text-indigo-650" : "text-slate-400")}
            >
              Refunds
            </button>
            {view === "new" && (
              <>
                <Icons.ChevronRight className="w-2.5 h-2.5" />
                <span className="text-indigo-650">New Refund</span>
              </>
            )}
          </div>
          <h1 className="text-lg font-black text-slate-800 tracking-tight mt-1">
            {view === "list" ? "Refunds" : "New Refund"}
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            {view === "list" ? "View, manage and track all student refunds." : "Create a new refund for a student."}
          </p>
        </div>

        {/* Header Actions - Exactly aligned like the mockup image */}
        {view === "list" && (
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 font-bold transition-all text-xs cursor-pointer shadow-sm"
            >
              <Icons.Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setView("new");
                setCurrentPage(1);
              }}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all text-xs cursor-pointer shadow-md shadow-indigo-600/10"
            >
              <Icons.Plus className="w-4 h-4" />
              <span>New Refund</span>
            </button>
          </div>
        )}
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3.5 text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Icons.CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-emerald-500 hover:text-emerald-700 font-extrabold cursor-pointer ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {view === "list" ? (
        <div className="space-y-6">
          
          {/* --- KPI SUMMARY METRICS ROW --- */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {dynamicKpiData.map((kpi, idx) => {
              const IconComponent = kpi.icon;
              let hoverBorderClass = "";
              if (idx === 0) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
              else if (idx === 1) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
              else if (idx === 2) hoverBorderClass = "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5";
              else if (idx === 3) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
              else if (idx === 4) hoverBorderClass = "hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/5";
              else if (idx === 5) hoverBorderClass = "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5";
              
              return (
                <div
                  key={idx}
                  className={cn(
                    "bg-white rounded-2xl border border-slate-100 p-4 shadow-sm transition-all duration-200 flex items-center gap-3 group cursor-pointer hover:-translate-y-0.5 h-[96px]",
                    hoverBorderClass
                  )}
                >
                  <div className={cn("p-2 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-110", kpi.color)}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center text-left">
                    <span className="text-[13px] font-bold text-slate-500 block leading-tight">
                      {kpi.label}
                    </span>
                    <h3 className="text-[12px] font-bold text-slate-800 tracking-tight leading-none mt-1">
                      {kpi.value}
                    </h3>
                    {kpi.change && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className={cn(
                          "flex items-center gap-0.5 text-[11px] font-medium",
                          kpi.isUp ? "text-emerald-600" : "text-rose-600"
                        )}>
                          <span>{kpi.change}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* --- CONTENT LAYOUT CONTAINER SPLIT --- */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* Primary View Table Container */}
            <div className={cn(
              "bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden transition-all duration-300 flex flex-col",
              isSidePanelOpen ? "w-full lg:w-2/3" : "w-full"
            )}>
              
              {/* Ribbon Header tabs and Search bar */}
              <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 gap-4 py-1.5 bg-slate-50/10">
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-1">
                  {["All Refunds", "Completed", "Pending", "Failed"].map((tab) => {
                    const isSelected = activeTab === (tab === "Completed" ? "Completed" : tab === "Pending" ? "Pending" : tab === "Failed" ? "Failed" : "All Refunds");
                    return (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab === "Completed" ? "Completed" : tab === "Pending" ? "Pending" : tab === "Failed" ? "Failed" : "All Refunds");
                          setCurrentPage(1);
                        }}
                        className={`pb-2 px-3 text-[12px] font-semibold border-b-2 whitespace-nowrap transition-colors ${
                          isSelected ? "border-indigo-600 text-indigo-600 font-bold" : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 mb-1 sm:mb-0 shrink-0">
                  <div className="relative w-44 sm:w-60">
                    <Icons.Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search refunds..."
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  
                  <button
                    onClick={() => {
                      setView("new");
                      setCurrentPage(1);
                    }}
                    className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition shrink-0 cursor-pointer shadow-sm shadow-indigo-600/10"
                  >
                    <Icons.Plus className="w-3.5 h-3.5" />
                    <span>New Refund</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                      <th className="p-3 pl-4">Refund No.</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Invoice No.</th>
                      <th className="p-3">Refund Date</th>
                      <th className="p-3">Refund Type</th>
                      <th className="p-3">Amount (₹)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-center">Download Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                    {paginatedRecords.length > 0 ? (
                      paginatedRecords.map((rec) => (
                        <tr
                          key={rec.id}
                          onClick={() => {
                            setSelectedRefund(rec);
                            setIsSidePanelOpen(true);
                          }}
                          className={cn(
                            "hover:bg-slate-50/40 transition-colors cursor-pointer",
                            selectedRefund?.id === rec.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                          )}
                        >
                          <td className="p-3 pl-4">
                            <span className="font-extrabold text-[#4f46e5] block">{rec.id}</span>
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col">
                              <span className="text-slate-900">{rec.studentName}</span>
                              <span className="text-slate-400">{rec.rollNo}</span>
                            </div>
                          </td>
                          <td className="p-3 text-slate-700">{rec.invoiceNo}</td>
                          <td className="p-3 text-slate-650 font-normal">{rec.date}</td>
                          <td className="p-3 text-slate-800">{rec.type}</td>
                          <td className="p-3 text-slate-900 font-bold">₹ {rec.amount.toLocaleString("en-IN")}</td>
                          <td className="p-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                                rec.status === "Completed"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : rec.status === "Pending"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              {rec.status}
                            </span>
                          </td>
                          <td className="p-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => handleDownloadLead(rec)}
                                className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400 cursor-pointer"
                                title="Download Receipt"
                              >
                                <Icons.Download className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                          No matching refunds found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer Pagination */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3 mt-auto">
                <div className="text-[12px] font-medium text-slate-500">
                  Showing <span className="font-semibold text-slate-800">1 to {filteredRecords.length}</span> of {filteredRecords.length} refunds
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Icons.ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[12px] font-semibold">
                    {currentPage}
                  </button>
                  <button
                    disabled={currentPage * pageSize >= filteredRecords.length}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Icons.ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Side Details Panel */}
            {isSidePanelOpen && selectedRefund && (
              <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6 text-left">
                {/* Header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                    <Icons.FileText className="w-4 h-4 text-indigo-600" />
                    <span>Refund Details</span>
                  </h3>
                  <button
                    onClick={() => setIsSidePanelOpen(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <Icons.X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                      {selectedRefund.studentName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{selectedRefund.studentName}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{selectedRefund.rollNo}</p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Refund No.</span>
                      <span className="text-slate-800">{selectedRefund.id}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Invoice No.</span>
                      <span className="text-slate-800">{selectedRefund.invoiceNo}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Refund Type</span>
                      <span className="text-slate-800">{selectedRefund.type}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Refund Date</span>
                      <span className="text-slate-700">{selectedRefund.date}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Refunded To</span>
                      <span className="text-slate-800">{selectedRefund.refundTo} ({selectedRefund.accountDetail})</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Amount</span>
                      <span className="text-slate-900 font-bold">₹ {selectedRefund.amount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-400 font-normal">Status</span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                          selectedRefund.status === "Completed"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : selectedRefund.status === "Pending"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {selectedRefund.status}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons inside detail view */}
                  <div className="pt-4 flex gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleDownloadLead(selectedRefund)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer"
                    >
                      <Icons.Download className="w-3.5 h-3.5" />
                      <span>Download Receipt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(selectedRefund)}
                      className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition cursor-pointer"
                    >
                      <Icons.Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedRefund.id)}
                      className="px-3 py-2 border border-slate-200 hover:bg-red-50 hover:text-red-650 text-slate-600 rounded-lg transition cursor-pointer"
                    >
                      <Icons.Trash className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-4 items-start text-left">
          <div className="space-y-4 min-w-0">
            {/* Student & Invoice details */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-3.5">
              <h2 className="text-xs font-black text-indigo-600 border-b border-slate-50 pb-2">
                1. Student & Invoice Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Student <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedStudentId}
                    onChange={handleStudentChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {studentsList.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.roll})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Invoice <span className="text-red-500">*</span>
                  </label>
                  <select
                    disabled
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800"
                  >
                    <option>{selectedStudent.invoice}</option>
                  </select>
                  <p className="text-[9px] text-slate-400 font-bold mt-1">Invoice Date: {selectedStudent.date}</p>
                </div>
              </div>

              {/* Balance Card Section */}
              <div className="flex items-center justify-between bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5">
                <span className="font-bold text-slate-700 text-xs">Balance Available for Refund</span>
                <span className="text-sm font-black text-emerald-600">
                  ₹ {selectedStudent.invoiceAmt.toLocaleString()}.00
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Refund Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={refundDate}
                    onChange={(e) => setRefundDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Refund To <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={refundToAccount}
                    onChange={(e) => setRefundToAccount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="HDFC Bank - 50200012345678">HDFC Bank - 50200012345678</option>
                    <option value="ICICI Bank - 00200012348912">ICICI Bank - 00200012348912</option>
                    <option value="UPI - custom@okaxis">UPI - refund@upi</option>
                  </select>
                  <p className="text-[9px] text-slate-400 font-bold mt-1">Select account to receive refund</p>
                </div>
              </div>
            </div>

            {/* Refund details */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-3.5">
              <h2 className="text-xs font-black text-indigo-650 border-b border-slate-50 pb-2">
                2. Refund Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Refund Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={refundType}
                    onChange={(e) => setRefundType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Tuition Fee">Tuition Fee</option>
                    <option value="Admission Fee">Admission Fee</option>
                    <option value="Hostel Fee">Hostel Fee</option>
                    <option value="Transport Fee">Transport Fee</option>
                    <option value="Course Fee">Course Fee</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Refund Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(Number(e.target.value))}
                    max={selectedStudent.invoiceAmt}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[9px] text-slate-400 font-bold mt-1">
                    Maximum: ₹ {selectedStudent.invoiceAmt.toLocaleString()}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Tax Deducted (₹) (Optional)
                  </label>
                  <input
                    type="number"
                    value={taxDeducted}
                    onChange={(e) => setTaxDeducted(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[9px] text-slate-400 font-bold mt-1">If any tax is applicable</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Reason for Refund <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Overpayment">Overpayment</option>
                    <option value="Course Cancellation">Course Cancellation</option>
                    <option value="Admission Withdrawal">Admission Withdrawal</option>
                    <option value="Duplicate Charge">Duplicate Charge</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">Remarks (Optional)</label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter remarks..."
                    maxLength={300}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs placeholder-slate-400 font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[9px] text-right text-slate-400 font-bold mt-1">{remarks.length} / 300</p>
                </div>
              </div>
            </div>

            {/* Payment & Refund Method */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-3.5">
              <h2 className="text-xs font-black text-indigo-600 border-b border-slate-50 pb-2">
                3. Payment & Refund Method
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600">
                    Refund Method <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-1.5">
                    {[
                      { val: "Bank Transfer / NEFT", desc: "Refund direct to bank account" },
                      { val: "UPI Refund", desc: "Refund to UPI VPA address" },
                      { val: "Wallet Refund", desc: "Credit back to user wallet" }
                    ].map((m) => (
                      <label
                        key={m.val}
                        className={`flex items-center gap-2.5 border rounded-xl px-3 py-2 cursor-pointer transition-colors ${
                          refundMethod === m.val
                            ? "border-indigo-500 bg-indigo-50/20"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="refundMethod"
                          value={m.val}
                          checked={refundMethod === m.val}
                          onChange={() => setRefundMethod(m.val)}
                          className="text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-800 leading-none text-[11px]">{m.val}</p>
                          <p className="text-[9px] text-slate-400 leading-tight mt-1">{m.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">
                      Transaction Reference No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                    />
                    <p className="text-[9px] text-slate-400 font-bold mt-1">Enter UTR / Transaction ID</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">
                      Account Holder Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={accountHolderName}
                      onChange={(e) => setAccountHolderName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                    />
                    <p className="text-[9px] text-slate-400 font-bold mt-1">Name as per bank account/UPI profile</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Document Upload */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-2">
              <h2 className="text-xs font-black text-indigo-650 border-b border-slate-50 pb-2">
                4. Attach Supporting Documents (Optional)
              </h2>
              <p className="text-[10px] text-slate-400 font-bold">Upload any supporting documents for this refund.</p>

              <input
                type="file"
                multiple
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-slate-300 rounded-xl py-3 px-4 flex items-center justify-center gap-2.5 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Icons.UploadCloud className="w-5 h-5 text-indigo-600 shrink-0" />
                <p className="text-[10px] font-bold text-slate-600">
                  Drag & drop files here or click to <span className="text-indigo-600 underline">browse</span>
                </p>
                <span className="text-[9px] text-slate-400 font-semibold border-l border-slate-200 pl-2 ml-1">
                  Supports: JPG, PNG, PDF (Max 10MB)
                </span>
              </div>

              {attachedFiles.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {attachedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icons.File className="w-4 h-4 text-indigo-655 shrink-0" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-slate-400 font-semibold shrink-0">({file.size})</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(idx);
                        }}
                        className="text-red-500 hover:text-red-700 font-extrabold ml-2 cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Preview Column */}
          <div className="space-y-4 w-full shrink-0 lg:w-[290px]">
            <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-55 pb-2.5">
                <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Icons.FileText className="w-4 h-4" />
                </span>
                <h2 className="text-xs font-black text-slate-800">Refund Summary</h2>
              </div>

              <div className="space-y-3 text-xs font-bold">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Student</span>
                  <span className="text-slate-800">{selectedStudent.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Invoice No.</span>
                  <span className="text-slate-800">{selectedStudent.invoice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Invoice Date</span>
                  <span className="text-slate-800">{selectedStudent.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Invoice Amount</span>
                  <span className="text-slate-800">₹ {selectedStudent.invoiceAmt.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-2.5">
                  <span className="text-slate-400 font-semibold">Balance Available</span>
                  <span className="text-emerald-600">₹ {selectedStudent.invoiceAmt.toLocaleString()}.00</span>
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-slate-400 font-semibold">Refund Type</span>
                  <span className="bg-indigo-55 text-indigo-700 px-2 py-0.5 rounded font-bold text-[9px]">
                    {refundType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Refund Amount</span>
                  <span className="text-slate-800">₹ {refundAmount.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between border-b border-slate-50 pb-2.5">
                  <span className="text-slate-400 font-semibold">Tax Deducted</span>
                  <span className="text-slate-800">₹ {taxDeducted.toLocaleString()}.00</span>
                </div>

                <div className="flex justify-between items-center pt-2.5">
                  <span className="text-slate-800 text-[11px] font-black">Amount to Refund</span>
                  <span className="text-xs font-black text-emerald-600">
                    ₹ {(refundAmount - taxDeducted).toLocaleString()}.00
                  </span>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-2">
                <Icons.CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-emerald-700 leading-tight font-semibold">
                  This refund will be marked as pending approval.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-sm space-y-3.5">
              <h2 className="text-xs font-black text-slate-800 border-b border-slate-50 pb-2">
                Important Notes
              </h2>
              <ul className="space-y-3">
                {[
                  "Please verify all details before submitting the refund.",
                  "Refund will be processed after approval.",
                  "You can track the refund status from the Refunds list."
                ].map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Icons.HelpCircle className="w-4 h-4 text-indigo-650 shrink-0 mt-0.5" />
                    <span className="text-[10px] text-slate-400 leading-tight font-semibold">{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 shadow-sm space-y-2">
              <div className="space-y-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-indigo-650 text-white py-2 rounded-xl font-bold hover:bg-indigo-750 shadow-md shadow-indigo-600/10 text-xs cursor-pointer"
                >
                  <Icons.Send className="w-3.5 h-3.5" />
                  <span>Submit for Approval</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    className="flex items-center justify-center px-3 py-1.5 border border-slate-200 rounded-xl bg-white font-bold text-slate-500 hover:bg-slate-50 transition-all text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 border border-slate-200 rounded-xl bg-white font-bold text-slate-500 hover:bg-slate-50 transition-all text-xs cursor-pointer"
                  >
                    <Icons.Save className="w-3.5 h-3.5 text-slate-500" />
                    <span>Save Draft</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
