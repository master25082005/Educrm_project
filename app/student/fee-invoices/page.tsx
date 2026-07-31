"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import {
  FileText,
  CreditCard,
  File,
  AlertCircle,
  Calendar,
  Download,
  Home,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Eye,
  MoreVertical,
  Info,
  PieChart,
  HelpCircle,
  Headphones,
  CheckCircle,
  Play
} from 'lucide-react';

interface Invoice {
  id: string;
  date: string;
  description: string;
  batch: string;
  dueDate: string;
  amount: number;
  paid: number;
  balance: number;
  status: 'Paid' | 'Due Soon' | 'Overdue' | 'Cancelled';
}

export default function FeeInvoicesPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Paid' | 'Pending' | 'Overdue' | 'Cancelled'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [academicYear, setAcademicYear] = useState('All');
  const [invoiceType, setInvoiceType] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('fee_invoices')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });
      if (data) {
        setInvoices(data.map((inv: any) => ({
          id: inv.invoice_number || inv.id,
          date: inv.date,
          description: inv.description,
          batch: inv.batch,
          dueDate: inv.due_date,
          amount: Number(inv.amount),
          paid: Number(inv.paid),
          balance: Number(inv.balance),
          status: inv.status,
        })));
      }
      setLoading(false);
    };
    fetchInvoices();

    const channel = supabase
      .channel('fee-invoices-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fee_invoices', filter: `student_id=eq.${STUDENT_ID}` }, () => {
        fetchInvoices();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Filtering
  const filteredInvoices = invoices.filter(inv => {
    if (activeTab === 'Paid' && inv.status !== 'Paid') return false;
    if (activeTab === 'Pending' && inv.status !== 'Due Soon' && inv.status !== 'Overdue') return false;
    if (activeTab === 'Overdue' && inv.status !== 'Overdue') return false;
    if (activeTab === 'Cancelled' && inv.status !== 'Cancelled') return false;

    if (searchQuery && !inv.id.toLowerCase().includes(searchQuery.toLowerCase()) && !inv.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'All' && inv.status !== statusFilter) return false;

    return true;
  });

  // Dynamic Realtime Payment Metrics
  const paymentMetrics = useMemo(() => {
    let total = 0;
    let paidSum = 0;
    let dueSoonSum = 0;
    let overdueSum = 0;
    let cancelledSum = 0;

    invoices.forEach((inv) => {
      const amt = Number(inv.amount || 0);
      const paid = Number(inv.paid || 0);
      const bal = Number(inv.balance || 0);

      total += amt;

      if (inv.status === 'Paid') {
        paidSum += amt;
      } else if (inv.status === 'Due Soon') {
        dueSoonSum += bal;
        paidSum += paid;
      } else if (inv.status === 'Overdue') {
        overdueSum += bal;
        paidSum += paid;
      } else if (inv.status === 'Cancelled') {
        cancelledSum += amt;
      } else {
        paidSum += paid;
      }
    });

    const paidPct = total > 0 ? (paidSum / total) * 100 : 0;
    const dueSoonPct = total > 0 ? (dueSoonSum / total) * 100 : 0;
    const overduePct = total > 0 ? (overdueSum / total) * 100 : 0;
    const cancelledPct = total > 0 ? (cancelledSum / total) * 100 : 0;

    return {
      total,
      paidSum,
      dueSoonSum,
      overdueSum,
      cancelledSum,
      paidPct,
      dueSoonPct,
      overduePct,
      cancelledPct
    };
  }, [invoices]);

  // Next Pending Installment
  const pendingInstallment = useMemo(() => {
    const pendingList = invoices.filter((inv) => inv.balance > 0 || inv.status === 'Due Soon' || inv.status === 'Overdue');
    if (pendingList.length === 0) return null;
    const sorted = [...pendingList].sort((a, b) => new Date(a.dueDate || a.date).getTime() - new Date(b.dueDate || b.date).getTime());
    return sorted[0];
  }, [invoices]);

  // Recent Payments
  const recentPaymentsList = useMemo(() => {
    const paidList = invoices.filter((inv) => inv.paid > 0 || inv.status === 'Paid');
    return [...paidList].sort((a, b) => new Date(b.date || b.dueDate).getTime() - new Date(a.date || a.dueDate).getTime()).slice(0, 3);
  }, [invoices]);

  const handleDownloadStatement = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const doc = new jsPDF();

    // Title & Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Indigo theme color
    doc.text("ACADEMY STUDENT PORTAL", 105, 20, { align: "center" });

    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.text("OFFICIAL FEE STATEMENT & LEDGER", 105, 30, { align: "center" });

    // Divider Line
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(15, 35, 195, 35);

    // Student Information Block
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Student Name:", 15, 45);
    doc.text("Roll Number:", 15, 51);
    doc.text("Academic Year:", 15, 57);

    doc.setFont("helvetica", "normal");
    doc.text("Academy Student", 45, 45);
    doc.text("STU-001", 45, 51);
    doc.text("2024 - 2025", 45, 57);

    doc.setFont("helvetica", "bold");
    doc.text("Program:", 120, 45);
    doc.text("Status:", 120, 51);
    doc.text("Date Issued:", 120, 57);

    doc.setFont("helvetica", "normal");
    doc.text("Full Stack Web Development", 145, 45);
    doc.text("Active", 145, 51);
    doc.text(new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }), 145, 57);

    // Divider Line
    doc.line(15, 65, 195, 65);

    // Table Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setFillColor(248, 250, 252); // Slate-50 background
    doc.rect(15, 72, 180, 8, "F");
    doc.text("Invoice ID", 18, 77);
    doc.text("Date", 45, 77);
    doc.text("Description", 75, 77);
    doc.text("Invoiced", 130, 77);
    doc.text("Paid", 155, 77);
    doc.text("Balance", 180, 77);

    // Table Rows
    doc.setFont("helvetica", "normal");
    let y = 86;
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalBalance = 0;

    filteredInvoices.forEach((inv) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      totalInvoiced += inv.amount;
      totalPaid += inv.paid;
      totalBalance += inv.balance;

      doc.text(inv.id, 18, y);
      doc.text(inv.date, 45, y);
      doc.text(inv.description, 75, y, { maxWidth: 50 });
      doc.text(`INR ${inv.amount.toLocaleString()}`, 130, y);
      doc.text(`INR ${inv.paid.toLocaleString()}`, 155, y);
      doc.setFont("helvetica", "bold");
      doc.text(`INR ${inv.balance.toLocaleString()}`, 180, y);
      doc.setFont("helvetica", "normal");

      doc.setDrawColor(241, 245, 249); // Slate-100
      doc.line(15, y + 4, 195, y + 4);
      y += 12;
    });

    // Totals Block
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFillColor(248, 250, 252);
    doc.rect(15, y + 2, 180, 18, "F");
    doc.text("TOTAL SUMMARY", 18, y + 8);
    
    doc.setFont("helvetica", "normal");
    doc.text(`Total Invoiced: INR ${totalInvoiced.toLocaleString()}`, 18, y + 14);
    doc.text(`Total Paid: INR ${totalPaid.toLocaleString()}`, 90, y + 14);
    doc.setFont("helvetica", "bold");
    doc.text(`Remaining Balance: INR ${totalBalance.toLocaleString()}`, 140, y + 14);

    // Save PDF
    doc.save("Fee_Statement.pdf");
  };

  const totalDue = useMemo(() => invoices.reduce((sum, inv) => sum + inv.balance, 0), [invoices]);
  const totalPaid = useMemo(() => invoices.reduce((sum, inv) => sum + inv.paid, 0), [invoices]);
  const totalInvoicesCount = invoices.length;
  const overdueInvoices = useMemo(() => invoices.filter(inv => inv.status === 'Overdue'), [invoices]);
  const overdueAmount = useMemo(() => overdueInvoices.reduce((sum, inv) => sum + inv.balance, 0), [overdueInvoices]);
  const nextDueInvoice = useMemo(() => invoices.find(inv => inv.status === 'Due Soon'), [invoices]);

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Fee Invoices</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
            <FileText className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Fee Invoices</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              View and manage your fee invoices and payment history.
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 mb-1.5">
        {/* Total Due */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Due</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">₹{totalDue.toLocaleString()}</span>
            <span className="text-[8px] font-semibold text-rose-600 truncate leading-tight">Outstanding Balance</span>
          </div>
        </div>

        {/* Total Paid */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <CreditCard className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Paid</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">₹{totalPaid.toLocaleString()}</span>
            <span className="text-[8px] font-semibold text-emerald-600 truncate leading-tight">Cleared Payments</span>
          </div>
        </div>

        {/* Total Invoices */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <File className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Invoices</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalInvoicesCount}</span>
            <span className="text-[8px] font-semibold text-indigo-600 truncate leading-tight">All Records</span>
          </div>
        </div>

        {/* Overdue Amount */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-amber-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Overdue Amount</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">₹{overdueAmount.toLocaleString()}</span>
            <span className="text-[8px] font-semibold text-amber-600 truncate leading-tight">Overdue Invoices: {overdueInvoices.length}</span>
          </div>
        </div>

        {/* Next Installment */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-violet-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600 border border-violet-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Calendar className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Next Installment</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{nextDueInvoice ? nextDueInvoice.dueDate : '—'}</span>
            <span className="text-[8px] font-bold text-indigo-600 truncate leading-tight">{nextDueInvoice ? `₹${nextDueInvoice.balance.toLocaleString()}` : 'No Pending Due'}</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="flex flex-col lg:flex-row gap-3 items-start">

        {/* Left Section: Invoices List */}
        <div className="flex-1 min-w-0 flex flex-col space-y-2 lg:h-full lg:overflow-hidden overflow-y-auto">

          <div className="bg-white border border-slate-200/60 rounded-xl shadow-xs lg:h-[350px] lg:flex lg:flex-col lg:overflow-hidden">
            {/* Header Tabs */}
            <div className="px-4 pt-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-16 pb-px overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
                {([
                  { key: 'All', label: 'All Invoices' },
                  { key: 'Paid', label: 'Paid' },
                  { key: 'Pending', label: 'Pending' },
                  { key: 'Overdue', label: 'Overdue' },
                  { key: 'Cancelled', label: 'Cancelled' }
                ] as const).map(tab => {
                  const isTabActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                        ? 'text-[#4f46e5]'
                        : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      {tab.label}
                      {isTabActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filters Row */}
            <div className="py-1.5 px-3 border-b border-slate-50 bg-slate-50/20 flex items-center justify-between gap-2 flex-shrink-0">
              {/* Search */}
              <div className="relative w-full max-w-[160px]">
                <Search className="absolute left-2.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-6 rounded-lg border border-slate-200 bg-white pl-6 pr-3 text-[8.5px] font-medium outline-none focus:border-indigo-500 shadow-xs"
                />
              </div>
              {/* Download Statement */}
              <button
                onClick={handleDownloadStatement}
                className="flex items-center gap-1 bg-white border border-slate-200 hover:border-slate-300 rounded-lg py-0.5 px-2 text-[8px] font-semibold text-slate-700 shadow-xs transition-all cursor-pointer"
              >
                <Download className="h-2 w-2 text-slate-400" />
                <span>Download Statement</span>
              </button>
            </div>

            {/* Table Area */}
            <div className="overflow-x-auto overflow-y-auto lg:flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <table className="w-full border-collapse text-left min-w-[650px]">
                <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                  <tr className="text-[7.5px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-1.5 px-2">Invoice #</th>
                    <th className="py-1.5 px-2">Invoice Date</th>
                    <th className="py-1.5 px-2">Description</th>
                    <th className="py-1.5 px-2">Due Date</th>
                    <th className="py-1.5 px-2">Amount</th>
                    <th className="py-1.5 px-2">Paid</th>
                    <th className="py-1.5 px-2">Balance</th>
                    <th className="py-1.5 px-2 text-center">Status</th>
                    <th className="py-1.5 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[7.5px]">
                  {filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                      <td className="py-1 px-2 font-extrabold text-slate-800 select-all">{inv.id}</td>
                      <td className="py-1 px-2 text-slate-500 font-medium">{inv.date}</td>
                      <td className="py-1 px-2">
                        <div>
                          <span className="font-bold text-slate-800 block">{inv.description}</span>
                          <span className="text-[6.5px] text-slate-400 block -mt-0.5">{inv.batch}</span>
                        </div>
                      </td>
                      <td className="py-1 px-2 text-slate-600 font-bold">{inv.dueDate}</td>
                      <td className="py-1 px-2 font-extrabold text-slate-800">₹{inv.amount.toLocaleString()}</td>
                      <td className="py-1 px-2 text-slate-500 font-medium">₹{inv.paid.toLocaleString()}</td>
                      <td className="py-1 px-2 font-extrabold text-slate-800">₹{inv.balance.toLocaleString()}</td>
                      <td className="py-1 px-2 text-center align-middle">
                        <span className={`inline-flex items-center px-1.5 py-0.5 text-[7.5px] font-bold rounded-full border ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          inv.status === 'Due Soon' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                            inv.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                              'bg-slate-50 text-slate-700 border-slate-100'
                          }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-1 px-2 align-middle text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="flex items-center gap-0.5 bg-white border border-slate-200 hover:bg-slate-50 rounded py-0.5 px-1.5 text-[7.5px] font-semibold text-slate-700 shadow-xs cursor-pointer"
                          >
                            <Eye className="h-2 w-2 text-slate-400" />
                            <span>View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>


          </div>



        </div>

        {/* Right Section: Payment Summary Sidebar */}
        <div className="w-full lg:w-[270px] shrink-0 flex flex-col space-y-3 lg:h-full lg:overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

          {/* Payment Summary Doughnut */}
          <div className="bg-white border border-slate-200/60 rounded-xl py-5 px-3 shadow-sm select-none">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[8.5px] font-black text-slate-800 uppercase tracking-wider">Payment Summary</h2>
            </div>

            <div className="flex items-center justify-center gap-3">
              {/* Custom segmented SVG doughnut chart */}
              <div className="relative w-16 h-16 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  {/* Backdrop background track */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3.2" />

                  {/* Paid segment (green) */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.2"
                    strokeDasharray={`${paymentMetrics.paidPct} 100`}
                    strokeDashoffset="0"
                  />

                  {/* Due Soon segment (purple) */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="3.2"
                    strokeDasharray={`${paymentMetrics.dueSoonPct} 100`}
                    strokeDashoffset={`${-paymentMetrics.paidPct}`}
                  />

                  {/* Overdue segment (orange) */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="3.2"
                    strokeDasharray={`${paymentMetrics.overduePct} 100`}
                    strokeDashoffset={`${-(paymentMetrics.paidPct + paymentMetrics.dueSoonPct)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none text-center">
                  <span className="text-[10px] font-black text-slate-800">₹{paymentMetrics.total.toLocaleString('en-IN')}</span>
                  <span className="text-[6px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Total</span>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="w-[140px] shrink-0 space-y-1 ml-2">
                <div className="flex items-center justify-between text-[7.5px] font-semibold text-slate-500">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Paid</span>
                  </div>
                  <span className="font-extrabold text-slate-800">₹{paymentMetrics.paidSum.toLocaleString('en-IN')} ({paymentMetrics.paidPct.toFixed(1)}%)</span>
                </div>
                <div className="flex items-center justify-between text-[7.5px] font-semibold text-slate-500">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0" />
                    <span>Due Soon</span>
                  </div>
                  <span className="font-extrabold text-slate-800">₹{paymentMetrics.dueSoonSum.toLocaleString('en-IN')} ({paymentMetrics.dueSoonPct.toFixed(1)}%)</span>
                </div>
                <div className="flex items-center justify-between text-[7.5px] font-semibold text-slate-500">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-500 shrink-0" />
                    <span>Overdue</span>
                  </div>
                  <span className="font-extrabold text-slate-800">₹{paymentMetrics.overdueSum.toLocaleString('en-IN')} ({paymentMetrics.overduePct.toFixed(1)}%)</span>
                </div>
                <div className="flex items-center justify-between text-[7.5px] font-semibold text-slate-500">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                    <span>Cancelled</span>
                  </div>
                  <span className="font-extrabold text-slate-800">₹{paymentMetrics.cancelledSum.toLocaleString('en-IN')} ({paymentMetrics.cancelledPct.toFixed(1)}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Installment Card */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-sm select-none">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[8.5px] font-black text-slate-800 uppercase tracking-wider">Pending Installment</h2>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                <Calendar className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                {pendingInstallment ? (
                  <>
                    <span className="text-[9px] font-extrabold text-slate-800 leading-tight block">{pendingInstallment.dueDate || pendingInstallment.date}</span>
                    <span className="text-[8px] text-indigo-600 font-bold block mt-0.5">₹{pendingInstallment.balance.toLocaleString('en-IN')} pending</span>
                  </>
                ) : (
                  <>
                    <span className="text-[9px] font-extrabold text-slate-800 leading-tight block">All Paid</span>
                    <span className="text-[8px] text-emerald-600 font-bold block mt-0.5">₹0 pending</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Recent Payments Card */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-3 shadow-sm select-none">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[8.5px] font-black text-slate-800 uppercase tracking-wider">Recent Payments</h2>
            </div>

            <div className="space-y-1.5 px-4">
              {recentPaymentsList.length > 0 ? (
                recentPaymentsList.map((pay, idx) => (
                  <div key={pay.id || idx} className={cn("flex items-center justify-between pb-1", idx < recentPaymentsList.length - 1 ? "border-b border-slate-50" : "")}>
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[7.5px] font-bold text-slate-800 block">{pay.date || pay.dueDate}</span>
                      <span className="text-[6.5px] text-slate-400 block leading-none">{pay.id}</span>
                    </div>
                    <div className="flex items-center justify-between w-[95px] shrink-0">
                      <span className="text-[7.5px] font-black text-slate-800">₹{(pay.paid || pay.amount).toLocaleString('en-IN')}</span>
                      <span className="inline-flex items-center text-[6.5px] text-emerald-600 font-bold bg-emerald-50 px-1 py-px rounded border border-emerald-100">
                        {pay.status === 'Paid' ? 'Successful' : 'Partial'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[8px] text-slate-400 font-medium text-center py-1">No payment history</p>
              )}
            </div>
          </div>



        </div>

      </div>

      {/* Selected Invoice Details Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-sm w-full overflow-hidden transform scale-100 transition-transform duration-300 flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xs font-black text-slate-800 leading-none">Invoice Details</h3>
                <span className="text-[9px] font-bold text-slate-400 mt-1 block uppercase tracking-wider">{selectedInvoice.id}</span>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-slate-600 font-extrabold text-sm p-1 rounded-lg hover:bg-slate-100 leading-none h-6 w-6 flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-4 space-y-3.5 flex-1 select-none">
              {/* Description & Batch */}
              <div>
                <span className="text-[7.5px] font-extrabold uppercase text-slate-400 tracking-wider">Description</span>
                <p className="text-[10px] font-black text-slate-800 leading-tight mt-0.5">{selectedInvoice.description}</p>
                <p className="text-[8px] font-medium text-slate-500 mt-0.5">{selectedInvoice.batch}</p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-3">
                <div>
                  <span className="text-[7.5px] font-extrabold uppercase text-slate-400 tracking-wider">Invoice Date</span>
                  <p className="text-[9px] font-bold text-slate-700 mt-0.5">{selectedInvoice.date}</p>
                </div>
                <div>
                  <span className="text-[7.5px] font-extrabold uppercase text-slate-400 tracking-wider">Due Date</span>
                  <p className="text-[9px] font-bold text-slate-700 mt-0.5">{selectedInvoice.dueDate}</p>
                </div>
              </div>

              {/* Amounts & Balance */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2">
                <div className="flex justify-between items-center text-[9px]">
                  <span className="font-semibold text-slate-500">Invoice Amount</span>
                  <span className="font-extrabold text-slate-800">₹{selectedInvoice.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-[9px] pt-1 border-t border-slate-200/40">
                  <span className="font-semibold text-slate-500">Paid Amount</span>
                  <span className="font-extrabold text-emerald-600">₹{selectedInvoice.paid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-slate-200/70 font-black">
                  <span className="text-slate-800">Outstanding Balance</span>
                  <span className={selectedInvoice.balance > 0 ? "text-rose-600" : "text-slate-800"}>
                    ₹{selectedInvoice.balance.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">Status</span>
                <span className={`inline-flex items-center px-2 py-0.5 text-[8px] font-extrabold rounded-full border ${selectedInvoice.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                  selectedInvoice.status === 'Due Soon' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                    selectedInvoice.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                      'bg-slate-50 text-slate-700 border-slate-100'
                  }`}>
                  {selectedInvoice.status}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-lg py-1 px-3 text-[8.5px] font-extrabold text-slate-700 shadow-xs cursor-pointer transition-colors"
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
