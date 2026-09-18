"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { DetailsModal } from "@/components/ui/DetailsModal";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  CreditCard
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface FeeCollection {
  id: string;
  receiptNo: string;
  studentName: string;
  studentId: string;
  course: string;
  batch?: string;
  invoiceNo: string;
  mode: string;
  amount: number;
  date: string;
  time?: string;
  status: "Paid" | "Pending" | "Overdue";
  institute_id?: string;
  raw: any;
}

export default function FeeCollectionPage() {
  const [collections, setCollections] = useState<FeeCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReceipt, setSelectedReceipt] = useState<FeeCollection | null>(null);
  const itemsPerPage = 10;

  const fetchFeeCollections = async () => {
    setLoading(true);
    try {
      // Get canonical authenticated user profile
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      let userBranchId: string | null = null;

      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id, branch_id")
          .eq("id", user.id)
          .single();

        if (profile?.institute_id) userInstId = profile.institute_id;
        if (profile?.branch_id) userBranchId = profile.branch_id;
      }

      let query = supabase.from("fee_collections").select("*").order("created_at", { ascending: false });

      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;
      if (error) {
        console.error("Error fetching fee collections from Supabase:", error.message || error);
        setCollections([]);
      } else if (data && data.length > 0) {
        setCollections(
          data.map((fc: any) => ({
            id: String(fc.id),
            receiptNo: fc.receipt || fc.receipt_no || `RCPT-${fc.id}`,
            studentName: fc.student_name || fc.name || "N/A",
            studentId: fc.student_id || "N/A",
            course: fc.course || "General",
            batch: fc.batch || fc.batch_name || "N/A",
            invoiceNo: fc.invoice || fc.invoice_no || `INV-${fc.id}`,
            mode: fc.mode || fc.payment_mode || "UPI",
            amount: Number(fc.amount || 0),
            date: fc.date || (fc.created_at ? new Date(fc.created_at).toLocaleDateString() : "N/A"),
            time: fc.time || (fc.created_at ? new Date(fc.created_at).toLocaleTimeString() : "N/A"),
            status: (fc.status as FeeCollection["status"]) || "Paid",
            institute_id: fc.institute_id,
            raw: fc
          }))
        );
      } else {
        setCollections([]);
      }
    } catch (err: any) {
      console.error("Fetch fee collections exception:", err?.message || err);
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeCollections();
    const channel = supabase
      .channel("fee-collections-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFeeCollections())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    return collections.filter((fc) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        fc.studentName.toLowerCase().includes(q) ||
        fc.invoiceNo.toLowerCase().includes(q) ||
        fc.receiptNo.toLowerCase().includes(q) ||
        fc.studentId.toLowerCase().includes(q) ||
        fc.course.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All Status" || fc.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [collections, search, statusFilter]);

  // Reset page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  const totalCollected = useMemo(() => {
    return collections.reduce((sum, fc) => sum + (fc.status === "Paid" ? fc.amount : 0), 0);
  }, [collections]);

  const getStatusBadgeStyle = (status: FeeCollection["status"]) => {
    switch (status) {
      case "Paid":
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
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Fee Collection</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Fee Collection
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Track student fee receipts with Supabase realtime integration.
            </p>
          </div>
        </div>

        {/* ── 2. Total Collected KPI Card ────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-emerald-400">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 flex-shrink-0">
              <CreditCard className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹{totalCollected.toLocaleString("en-IN")}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Collected</span>
            </div>
          </div>
        </div>

        {/* ── 3. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by student name or invoice..."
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
                  { value: "Paid", label: "Paid" },
                  { value: "Pending", label: "Pending" },
                  { value: "Overdue", label: "Overdue" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Fee Records
            </div>
          </div>
        </div>

        {/* ── 4. Fee Collection Table Card ───────────────────────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading fee receipts from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No fee collection records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Receipt / Student</th>
                    <th className="py-3 px-4">Invoice No.</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4 text-right">Amount (₹)</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginated.map((fc) => (
                    <tr
                      key={fc.id}
                      onClick={() => setSelectedReceipt(fc)}
                      className="hover:bg-violet-50/40 cursor-pointer transition-colors duration-150"
                    >
                      <td className="py-3 px-4">
                        <strong className="font-bold text-slate-800 leading-tight block">{fc.studentName}</strong>
                        <span className="text-[10px] text-slate-400 font-medium block">
                          {fc.receiptNo} {fc.studentId !== "N/A" ? `• ${fc.studentId}` : ""}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#613AF5]">{fc.invoiceNo}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{fc.course}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{fc.mode}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 text-right">₹{fc.amount.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(fc.status)}`}>
                          {fc.status}
                        </span>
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
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} fee records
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

      <DetailsModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        title="Fee Collection Details"
        details={
          selectedReceipt
            ? [
                { label: "Receipt No", value: selectedReceipt.receiptNo },
                { label: "Student Name", value: selectedReceipt.studentName },
                { label: "Student ID", value: selectedReceipt.studentId },
                { label: "Course", value: selectedReceipt.course },
                { label: "Batch", value: selectedReceipt.batch || "N/A" },
                { label: "Invoice No", value: selectedReceipt.invoiceNo },
                { label: "Payment Mode", value: selectedReceipt.mode },
                { label: "Amount Paid", value: `₹${selectedReceipt.amount.toLocaleString("en-IN")}` },
                { label: "Payment Date", value: selectedReceipt.date },
                { label: "Payment Time", value: selectedReceipt.time || "N/A" },
                { label: "Status", value: selectedReceipt.status },
                { label: "Institute ID", value: selectedReceipt.institute_id || "N/A" }
              ]
            : []
        }
      />
    </div>
  );
}

