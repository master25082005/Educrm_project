"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  Receipt,
  CheckCircle,
  Wallet,
  TrendingUp,
  RefreshCw,
  Download
} from "lucide-react";
import { supabase } from "@/lib/supabase";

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
      const { data, error } = await supabase
        .from("expenses")
        .select("*")
        .order("created_at", { ascending: false });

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

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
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
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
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
            <div key={idx} className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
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
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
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
                  <tr key={exp.id} className="hover:bg-slate-50 transition">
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
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedExpense(exp); setIsViewModalOpen(true); }}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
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

      {/* View Modal */}
      {isViewModalOpen && selectedExpense && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Expense Details</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Expense Title:</span>
                <span className="font-bold text-slate-900">{selectedExpense.title || selectedExpense.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Amount:</span>
                <span className="font-bold font-mono text-rose-600">₹ {Number(selectedExpense.amount || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Paid To:</span>
                <span className="font-bold">{selectedExpense.paid_to || selectedExpense.vendor || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Payment Mode:</span>
                <span className="font-bold">{selectedExpense.payment_mode || selectedExpense.mode || 'UPI'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Status:</span>
                <span className="font-bold text-emerald-600">{selectedExpense.status || 'Approved'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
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