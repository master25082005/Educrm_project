"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Trash2,
  Receipt,
  CheckCircle,
  Wallet,
  TrendingUp,
  RefreshCw,
  Download
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal from "@/components/ui/DetailsModal";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedExpense, setSelectedExpense] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("expenses").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;

      if (error) {
        console.warn("Supabase fetch error for expenses:", error);
      } else if (data) {
        setExpenses(data);
      }
    } catch (e) {
      console.warn("Fetch expenses exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();

    const channel = supabase
      .channel("inst-admin-expenses")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "expenses" },
        () => fetchExpenses()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteExpense = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this expense record?")) return;
    try {
      await supabase.from("expenses").delete().eq("id", id);
      fetchExpenses();
    } catch (e) {
      console.error("Delete expense failed:", e);
    }
  };

  const handleExport = () => {
    if (expenses.length === 0) return alert("No expenses to export.");
    const content = expenses.map(e =>
      `Category: ${e.title || e.category || 'N/A'}\nAmount: ₹${e.amount || 0}\nVendor / Paid To: ${e.paid_to || e.vendor || 'N/A'}\nStatus: ${e.status || 'Approved'}\nDate: ${e.created_at || 'N/A'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expenses_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredExpenses = expenses.filter((e: any) => {
    const title = (e.title || e.category || "").toLowerCase();
    const vendor = (e.paid_to || e.vendor || "").toLowerCase();

    const matchesSearch = title.includes(searchTerm.toLowerCase()) || vendor.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const approvedAmount = expenses.filter(e => e.status === "Approved" || !e.status).reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const pendingAmount = expenses.filter(e => e.status === "Pending").reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  const kpiData = [
    { label: "Total Expenses", value: `₹ ${totalAmount.toLocaleString()}`, icon: Receipt, color: "bg-indigo-50 text-indigo-600" },
    { label: "Approved Amount", value: `₹ ${approvedAmount.toLocaleString()}`, icon: CheckCircle, color: "bg-emerald-50 text-emerald-600" },
    { label: "Pending Approval", value: `₹ ${pendingAmount.toLocaleString()}`, icon: Wallet, color: "bg-amber-50 text-amber-600" },
    { label: "Expense Records", value: expenses.length.toString(), icon: TrendingUp, color: "bg-blue-50 text-blue-600" },
  ];

  const getExpenseFields = (exp: any) => {
    if (!exp) return [];
    const fields = [
      { label: "Expense Date", value: exp.created_at || exp.date ? new Date(exp.created_at || exp.date).toLocaleDateString() : undefined },
      { label: "Expense Name / Title", value: exp.title || exp.name || exp.category },
      { label: "Expense ID / Reference", value: exp.reference_no || `EXP-${exp.id}` },
      { label: "Category", value: exp.category },
      { label: "Department", value: exp.department },
      { label: "Paid To / Vendor", value: exp.paid_to || exp.vendor },
      { label: "Amount", value: exp.amount !== undefined ? `₹ ${Number(exp.amount).toLocaleString()}` : undefined },
      { label: "Payment Mode", value: exp.payment_mode || exp.mode },
      { label: "Status", value: exp.status || "Approved" },
      { label: "Approval Info", value: exp.approved_by || exp.approver },
    ];
    if (exp.description || exp.notes) {
      fields.push({ label: "Description", value: exp.description || exp.notes, fullWidth: true });
    }
    return fields.filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Expenses & Outflow</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Track and manage organizational expenditure in real-time.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchExpenses()}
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
            href="/institution-admin/expenses/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiData.map((kpi, idx) => {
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
              placeholder="Search by category, vendor..."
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
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Expense Title / Category</th>
                <th className="py-2.5 px-4">Paid To / Vendor</th>
                <th className="py-2.5 px-4">Amount</th>
                <th className="py-2.5 px-4">Payment Mode</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">Loading real-time expenses...</td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">No expense records found.</td>
                </tr>
              ) : (
                filteredExpenses.map((exp: any) => (
                  <tr
                    key={exp.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for expense ${exp.title || exp.category}`}
                    onClick={() => { setSelectedExpense(exp); setIsViewModalOpen(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedExpense(exp);
                        setIsViewModalOpen(true);
                      }
                    }}
                    className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {exp.title || exp.category || "Miscellaneous"}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {exp.paid_to || exp.vendor || "General Vendor"}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-rose-600 font-mono">
                      ₹ {Number(exp.amount || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">
                      {exp.payment_mode || exp.mode || "UPI / Online"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {exp.status || "Approved"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteExpense(exp.id);
                        }}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Expense"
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

      {/* View Expense Details Modal */}
      {selectedExpense && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedExpense(null); }}
          title="Expense Details"
          subtitle={`Reference: EXP-${selectedExpense.id}`}
          badge={{
            text: selectedExpense.status || "Approved",
            variant: "success"
          }}
          fields={getExpenseFields(selectedExpense)}
        />
      )}
    </div>
  );
}