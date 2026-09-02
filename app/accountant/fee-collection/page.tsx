"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { supabase } from "@/lib/supabaseClient";

import {
  Search,
  Plus,
  Eye,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CreditCard,
  DollarSign,
  Receipt,
  FileSpreadsheet,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Sparkles,
  Users,
  MoreHorizontal,
  Pencil,
  Trash2,
  Download,
  X
} from "lucide-react";
import {
  FinancePageHeader,
  FinanceSummaryCard,
  FinanceContentCard,
  FinanceTabs,
  FinanceSearchBar,
  FinanceStatusBadge,
  FinanceActionButton,
  FinancePagination
} from "@/components/finance/FinanceComponents";

// Local class merger helper
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// KPI stats with dashboard-matched keys and custom hover border colors
const kpiData = [
  { label: "Total Collections", value: "₹21,45,300", change: "", isUp: true, icon: Receipt, color: "bg-emerald-50 text-emerald-600 border-emerald-100", hoverClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5" },
  { label: "Collected Amount", value: "₹20,38,450", change: "", isUp: true, icon: DollarSign, color: "bg-indigo-50 text-indigo-600 border-indigo-100", hoverClass: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5" },
  { label: "Pending Amount", value: "₹1,06,850", change: "", isUp: false, icon: CreditCard, color: "bg-amber-50 text-amber-600 border-amber-100", hoverClass: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5" },
  { label: "Overdue Amount", value: "₹78,350", change: "", isUp: false, icon: TrendingUp, color: "bg-rose-50 text-rose-600 border-rose-100", hoverClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5" },
  { label: "Transactions", value: "512", change: "", isUp: true, icon: FileSpreadsheet, color: "bg-purple-50 text-purple-600 border-purple-100", hoverClass: "hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/5" },
  { label: "Collection Rate", value: "95.02%", change: "", isUp: true, icon: Sparkles, color: "bg-cyan-50 text-cyan-600 border-cyan-100", hoverClass: "hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5" },
];

interface FeeTransaction {
  dbId: number;
  transactionType: string;
  receipt: string;
  name: string;
  id: string;
  course: string;
  batch: string;
  invoice: string;
  mode: string;
  amount: string;
  date: string;
  time: string;
  status: string;
}

export default function FeeCollectionPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("All Transactions");
  const [transactions, setTransactions] = useState<FeeTransaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<FeeTransaction | null>(null);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<FeeTransaction | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from("fee_transactions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        console.warn("Could not fetch fee transactions from Supabase:", error.message);
        return;
      }
      if (data) {
        const mapped = data.map((item: any) => {
          const courseBatchParts = item.course_batch ? item.course_batch.split(" / ") : ["", ""];
          const course = courseBatchParts[0] || "";
          const batch = courseBatchParts[1] || "";
          
          let dateStr = item.payment_date || "";
          let timeStr = "";
          if (item.created_at) {
            const dt = new Date(item.created_at);
            timeStr = dt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
          }

          return {
            dbId: item.id,
            transactionType: item.transaction_type,
            receipt: `TXN-${String(item.id).padStart(4, "0")}`,
            name: item.student_name,
            id: `STU-${String(item.id).padStart(4, "0")}`,
            course,
            batch,
            invoice: item.invoice_no,
            mode: item.payment_mode,
            amount: `₹${Number(item.amount).toLocaleString("en-IN")}`,
            date: dateStr,
            time: timeStr,
            status: item.status
          };
        });
        setTransactions(mapped);
      }
    } catch (err) {
      console.warn("Error fetching transactions:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();

    const channel = supabase
      .channel("fee_transactions_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "fee_transactions" },
        () => {
          fetchTransactions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  // Real-time calculations based on active transactions
  const parseAmount = (amtStr: string) => {
    return parseFloat(amtStr.replace(/[^0-9.]/g, "")) || 0;
  };

  const receivedSum = transactions
    .filter(tx => tx.status === "Received" && tx.transactionType !== "Refund")
    .reduce((sum, tx) => sum + parseAmount(tx.amount), 0);

  const pendingSum = transactions
    .filter(tx => tx.status === "Pending")
    .reduce((sum, tx) => sum + parseAmount(tx.amount), 0);

  const overdueSum = transactions
    .filter(tx => tx.status === "Overdue")
    .reduce((sum, tx) => sum + parseAmount(tx.amount), 0);

  const totalCount = transactions.length;
  
  const totalOutstanding = receivedSum + pendingSum + overdueSum;
  const collectionRate = totalOutstanding > 0 ? (receivedSum / totalOutstanding) * 100 : 100;

  const dynamicKpiData = [
    { label: "Total Collections", value: "₹" + receivedSum.toLocaleString("en-IN"), change: "", isUp: true, icon: Receipt, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { label: "Collected Amount", value: "₹" + receivedSum.toLocaleString("en-IN"), change: "", isUp: true, icon: DollarSign, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    { label: "Pending Amount", value: "₹" + pendingSum.toLocaleString("en-IN"), change: "", isUp: false, icon: CreditCard, color: "bg-amber-50 text-amber-600 border-amber-100" },
    { label: "Overdue Amount", value: "₹" + overdueSum.toLocaleString("en-IN"), change: "", isUp: false, icon: TrendingUp, color: "bg-rose-50 text-rose-600 border-rose-100" },
    { label: "Transactions", value: totalCount.toString(), change: "", isUp: true, icon: FileSpreadsheet, color: "bg-purple-50 text-purple-600 border-purple-100" },
    { label: "Collection Rate", value: collectionRate.toFixed(2) + "%", change: "", isUp: true, icon: Sparkles, color: "bg-cyan-50 text-cyan-600 border-cyan-100" },
  ];

  const filteredTransactions = transactions.filter((tx) => {
    // 1. Tab Filter
    if (activeTab === "Refunds") {
      if (tx.transactionType !== "Refund" && tx.status !== "Refunded") return false;
    } else if (activeTab !== "All Transactions") {
      if (tx.status !== activeTab) return false;
    }
    
    // 2. Search Query Filter
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const matchName = tx.name.toLowerCase().includes(q);
      const matchId = tx.id.toLowerCase().includes(q);
      const matchInvoice = tx.invoice.toLowerCase().includes(q);
      const matchCourse = tx.course.toLowerCase().includes(q);
      const matchBatch = tx.batch.toLowerCase().includes(q);
      const matchMode = tx.mode.toLowerCase().includes(q);
      const matchReceipt = tx.receipt.toLowerCase().includes(q);
      const matchStatus = tx.status.toLowerCase().includes(q);
      return matchName || matchId || matchInvoice || matchCourse || matchBatch || matchMode || matchReceipt || matchStatus;
    }
    
    return true;
  });

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Close dropdown on click outside
  // Handlers
  const handleViewLead = (row: FeeTransaction) => {
    setSelectedTransaction(row);
    setIsSidePanelOpen(true);
  };

  const handleEditLead = (row: FeeTransaction) => {
    setEditData({ ...row });
    setIsEditModalOpen(true);
  };

  const handleDeleteLead = async (dbId: number) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      try {
        const { error } = await supabase
          .from("fee_transactions")
          .delete()
          .eq("id", dbId);
        if (error) {
          alert(`Failed to delete transaction: ${error.message}`);
        } else {
          setIsSidePanelOpen(false);
          // Let Realtime channel update the state
        }
      } catch (err) {
        console.error("Error deleting transaction:", err);
      }
    }
  };

  const handleDownloadLead = (row: FeeTransaction) => {
    const textContent = `
=== FEE RECEIPT DETAILS ===
Receipt No   : ${row.receipt}
Invoice No   : ${row.invoice}
Student Name : ${row.name}
Student ID   : ${row.id}
Course       : ${row.course}
Batch        : ${row.batch}
Payment Mode : ${row.mode}
Amount       : ${row.amount}
Status       : ${row.status}
Date         : ${row.date}
Time         : ${row.time}
===========================
`;
    const blob = new Blob([textContent.trim()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${row.receipt}_details.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editData && editData.dbId) {
      try {
        const numericAmount = parseFloat(editData.amount.replace(/[^0-9.]/g, "")) || 0;
        const course_batch = `${editData.course} / ${editData.batch}`;
        const { error } = await supabase
          .from("fee_transactions")
          .update({
            student_name: editData.name,
            course_batch,
            invoice_no: editData.invoice,
            payment_mode: editData.mode,
            amount: numericAmount,
            status: editData.status,
            payment_date: editData.date
          })
          .eq("id", editData.dbId);
        if (error) {
          alert(`Failed to save changes: ${error.message}`);
        } else {
          setIsEditModalOpen(false);
          // Let Realtime channel update the state
          if (selectedTransaction && selectedTransaction.dbId === editData.dbId) {
            setSelectedTransaction(editData);
          }
        }
      } catch (err) {
        console.error("Error updating transaction:", err);
      }
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Fee Collection Report", 14, 20);
    
    // Metadata
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
    doc.text(`Total Collections: ₹${receivedSum.toLocaleString("en-IN")}`, 14, 34);
    doc.text(`Active Filter: ${activeTab} | Search: ${searchQuery || "None"}`, 14, 40);
    
    // Line separator
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 44, 196, 44);
    
    // Table Headers
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Student Details", 14, 52);
    doc.text("Course / Batch", 60, 52);
    doc.text("Invoice No.", 115, 52);
    doc.text("Mode", 145, 52);
    doc.text("Amount", 165, 52);
    doc.text("Status", 185, 52);
    
    doc.line(14, 56, 196, 56);
    
    // Table Rows
    doc.setFont("helvetica", "normal");
    let y = 64;
    filteredTransactions.forEach((tx) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
        doc.line(14, y, 196, y);
        y += 8;
      }
      
      // Main values
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(tx.name, 14, y);
      
      doc.setFont("helvetica", "normal");
      doc.text(tx.course, 60, y);
      doc.text(tx.invoice, 115, y);
      doc.text(tx.mode, 145, y);
      doc.text(tx.amount, 165, y);
      doc.text(tx.status, 185, y);
      
      // Subtext values (ID and Batch)
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(tx.id, 14, y + 4);
      doc.text(tx.batch, 60, y + 4);
      
      // Reset formatting
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      
      y += 11;
    });
    
    doc.save(`Fee_Collection_Report_${activeTab.replace(" ", "_")}.pdf`);
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "Received": return "bg-green-50 text-green-700 border-green-200";
      case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
      default: return "bg-rose-50 text-rose-700 border-rose-200";
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div className="space-y-4 font-sans text-left">
      <FinancePageHeader title="Fee Collection" />

      {/* --- KPI SUMMARY METRICS ROW --- */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {dynamicKpiData.map((kpi, idx) => {
          let hoverBorderClass = "";
          if (idx === 0) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
          else if (idx === 1) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
          else if (idx === 2) hoverBorderClass = "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5";
          else if (idx === 3) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
          else if (idx === 4) hoverBorderClass = "hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/5";
          else if (idx === 5) hoverBorderClass = "hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-500/5";

          return (
            <FinanceSummaryCard
              key={idx}
              label={kpi.label}
              value={kpi.value}
              icon={kpi.icon}
              color={kpi.color}
              hoverBorderClass={hoverBorderClass}
              change={kpi.change}
              isUp={kpi.isUp}
            />
          );
        })}
      </div>

      {/* --- CONTENT LAYOUT CONTAINER SPLIT --- */}
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start w-full">
        <FinanceContentCard isSidePanelOpen={isSidePanelOpen}>
          {/* Sub-tab Selection Ribbon & Search Bar / Export Row */}
          <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-3 sm:px-4 gap-3 sm:gap-4 py-2 bg-slate-50/10">
            <FinanceTabs
              tabs={["All Transactions", "Received", "Pending", "Overdue", "Refunds"]}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />

            {/* Search Bar & Export Button on the Right */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
              <FinanceSearchBar value={searchQuery} onChange={setSearchQuery} />
              <FinanceActionButton label="Export" onClick={handleExportPDF} icon={Download} />
            </div>
          </div>

          {/* Primary View Table */}
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                  <th className="p-3 pl-4 w-4">
                    <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                  </th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Course / Batch</th>
                  <th className="p-3">Invoice No.</th>
                  <th className="p-3">Payment Mode</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Download Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                {paginatedTransactions.map((row) => (
                  <tr 
                    key={row.receipt} 
                    onClick={() => {
                      setSelectedTransaction(row);
                      setIsSidePanelOpen(true);
                    }}
                    className={cn(
                      "hover:bg-slate-50/40 transition-colors cursor-pointer",
                      selectedTransaction?.receipt === row.receipt && isSidePanelOpen ? "bg-indigo-50/30" : ""
                    )}
                  >
                    <td className="p-3 pl-4" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                    </td>
                    <td className="p-3">
                      <div className="flex flex-col">
                        <span className="text-slate-900">{row.name}</span>
                        <span className="text-slate-400">{row.id}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-700">
                      <div className="flex flex-col">
                        <span>{row.course}</span>
                        <span className="text-slate-400">{row.batch}</span>
                      </div>
                    </td>
                    <td className="p-3 text-indigo-600">{row.invoice}</td>
                    <td className="p-3 text-slate-700">{row.mode}</td>
                    <td className="p-3 text-slate-900">{row.amount}</td>
                    <td className="p-3 text-slate-600">
                      <div className="flex flex-col">
                        <span>{row.date}</span>
                        <span className="text-slate-400">{row.time}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <FinanceStatusBadge status={row.status} />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadLead(row);
                          }}
                          className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400"
                          title="Download Receipt"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer Pagination */}
          <FinancePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredTransactions.length}
            itemsLabel="transactions"
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </FinanceContentCard>

        {/* Side Details Panel */}
        {isSidePanelOpen && selectedTransaction && (
          <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6">
            {/* Header */}
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-indigo-600" />
                <span>Transaction Details</span>
              </h3>
              <button 
                onClick={() => setIsSidePanelOpen(false)}
                className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Content */}
            <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                  {selectedTransaction.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm truncate">{selectedTransaction.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{selectedTransaction.id}</p>
                </div>
              </div>

              <div className="space-y-3.5">
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Invoice No.</span>
                  <span className="text-indigo-600">{selectedTransaction.invoice}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Receipt No.</span>
                  <span className="text-slate-700">{selectedTransaction.receipt}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Course</span>
                  <span className="text-slate-800">{selectedTransaction.course}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Batch</span>
                  <span className="text-slate-800">{selectedTransaction.batch}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Payment Mode</span>
                  <span className="text-slate-700">{selectedTransaction.mode}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Amount Paid</span>
                  <span className="text-slate-900 font-bold">{selectedTransaction.amount}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-normal">Date & Time</span>
                  <span className="text-slate-600">{selectedTransaction.date} • {selectedTransaction.time}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400 font-normal">Status</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] border ${getStatusClass(selectedTransaction.status)}`}>
                    {selectedTransaction.status}
                  </span>
                </div>
              </div>

              {/* Action buttons inside detail view */}
              <div className="pt-4 flex gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleDownloadLead(selectedTransaction)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEditLead(selectedTransaction)}
                  className="flex items-center justify-center p-2 border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteLead(selectedTransaction.dbId);
                  }}
                  className="flex items-center justify-center p-2 border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && editData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm text-left">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-slate-800 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-indigo-600" />
                <span>Edit Transaction Details</span>
              </h3>
              <button 
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Content */}
            <div className="p-6 space-y-4 text-[12px]">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Receipt No</label>
                <input 
                  type="text" 
                  disabled 
                  value={editData.receipt} 
                  className="w-full bg-slate-100 border border-slate-200 px-3 py-2 rounded-lg text-slate-500 cursor-not-allowed font-medium" 
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Student Name</label>
                <input 
                  type="text" 
                  value={editData.name} 
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Amount</label>
                  <input 
                    type="text" 
                    value={editData.amount} 
                    onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Payment Mode</label>
                  <select 
                    value={editData.mode}
                    onChange={(e) => setEditData({ ...editData, mode: e.target.value })}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Status</label>
                  <select 
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Received">Received</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Payment Date</label>
                  <input 
                    type="text" 
                    value={editData.date} 
                    onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}