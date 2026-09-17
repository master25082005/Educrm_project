"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Trash2,
  Receipt,
  DollarSign,
  CreditCard,
  TrendingUp,
  RefreshCw,
  Download
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal from "@/components/ui/DetailsModal";

export default function FeeCollectionPage() {
  const [feeCollections, setFeeCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedTx, setSelectedTx] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchFeeCollections = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("fee_collections").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;

      if (error) {
        console.warn("Supabase fetch error for fee_collections:", error);
      } else if (data) {
        setFeeCollections(data);
      }
    } catch (e) {
      console.warn("Fetch fee collections exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeCollections();

    const channel = supabase
      .channel("inst-admin-fee-collections")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "fee_collections" },
        () => fetchFeeCollections()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteFee = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this fee collection record?")) return;
    try {
      await supabase.from("fee_collections").delete().eq("id", id);
      fetchFeeCollections();
    } catch (e) {
      console.error("Delete fee record failed:", e);
    }
  };

  const handleExport = () => {
    if (feeCollections.length === 0) return alert("No fee collection records to export.");
    const content = feeCollections.map(f =>
      `Receipt No: ${f.receipt_no || f.id}\nStudent Name: ${f.student_name || 'N/A'}\nCourse: ${f.course_name || 'N/A'}\nAmount: ₹${f.amount || 0}\nPayment Mode: ${f.payment_mode || 'UPI'}\nStatus: ${f.status || 'Collected'}\nDate: ${f.created_at || 'N/A'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "fee_collections_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredFeeCollections = feeCollections.filter((f: any) => {
    const student = (f.student_name || f.name || "").toLowerCase();
    const receipt = (f.receipt_no || String(f.id) || "").toLowerCase();

    const matchesSearch = student.includes(searchTerm.toLowerCase()) || receipt.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCollected = feeCollections.filter(f => f.status === "Collected" || f.status === "Paid" || !f.status).reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const pendingAmount = feeCollections.filter(f => f.status === "Pending").reduce((acc, c) => acc + Number(c.amount || 0), 0);
  const overdueAmount = feeCollections.filter(f => f.status === "Overdue").reduce((acc, c) => acc + Number(c.amount || 0), 0);

  const kpis = [
    { label: "Total Collected", value: `₹ ${totalCollected.toLocaleString()}`, icon: Receipt, color: "bg-emerald-50 text-emerald-600" },
    { label: "Pending Fees", value: `₹ ${pendingAmount.toLocaleString()}`, icon: DollarSign, color: "bg-indigo-50 text-indigo-600" },
    { label: "Overdue Fees", value: `₹ ${overdueAmount.toLocaleString()}`, icon: CreditCard, color: "bg-amber-50 text-amber-600" },
    { label: "Total Transactions", value: feeCollections.length.toString(), icon: TrendingUp, color: "bg-purple-50 text-purple-600" },
  ];

  const getFeeFields = (f: any) => {
    if (!f) return [];
    const fields = [
      { label: "Receipt Number", value: f.receipt_no || f.receipt_number || `RCPT-${f.id}` },
      { label: "Student Name", value: f.student_name || f.name },
      { label: "Student ID / Admission No", value: f.student_id || f.admission_no || f.roll_no },
      { label: "Course", value: f.course_name || f.course },
      { label: "Batch", value: f.batch || f.batch_name },
      { label: "Invoice Number", value: f.invoice_no || f.invoice_number },
      { label: "Payment Mode", value: f.payment_mode || f.mode || "UPI" },
      { label: "Amount", value: f.amount !== undefined ? `₹ ${Number(f.amount).toLocaleString()}` : undefined },
      { label: "Payment Date", value: f.created_at || f.payment_date ? new Date(f.created_at || f.payment_date).toLocaleDateString() : undefined },
      { label: "Payment Time", value: f.created_at || f.payment_time ? new Date(f.created_at || f.payment_time).toLocaleTimeString() : undefined },
      { label: "Status", value: f.status || "Collected" },
    ];
    if (f.notes || f.remarks) {
      fields.push({ label: "Remarks", value: f.notes || f.remarks, fullWidth: true });
    }
    return fields.filter(field => field.value !== undefined && field.value !== null && field.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Fee Collection & Revenue</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage and track student fee payments in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchFeeCollections()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export</span>
          </button>
          <Link
            href="/institution-admin/fee-collection/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Collect Fee</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => {
          const IconComp = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200 p-3.5 rounded-xl flex items-center gap-3">
              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{kpi.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by student name, receipt no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Status Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Collected">Collected / Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Receipt No</th>
                <th className="py-2.5 px-4">Student Name</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Amount</th>
                <th className="py-2.5 px-4">Payment Mode</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">Loading real-time fee transactions...</td>
                </tr>
              ) : filteredFeeCollections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">No fee collection records found.</td>
                </tr>
              ) : (
                filteredFeeCollections.map((tx: any) => (
                  <tr
                    key={tx.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for fee receipt ${tx.receipt_no || tx.id}`}
                    onClick={() => { setSelectedTx(tx); setIsViewModalOpen(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTx(tx);
                        setIsViewModalOpen(true);
                      }
                    }}
                    className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                  >
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {tx.receipt_no || `RCPT-${tx.id}`}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {tx.student_name || tx.name || "Student"}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {tx.course_name || tx.course || "General"}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-emerald-600 font-mono">
                      ₹ {Number(tx.amount || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">
                      {tx.payment_mode || tx.mode || "UPI"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {tx.status || "Collected"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFee(tx.id);
                        }}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Fee Details Modal */}
      {selectedTx && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedTx(null); }}
          title="Fee Collection Details"
          subtitle={`Receipt No: ${selectedTx.receipt_no || selectedTx.id}`}
          badge={{
            text: selectedTx.status || "Collected",
            variant: "success"
          }}
          fields={getFeeFields(selectedTx)}
        />
      )}
    </div>
  );
}