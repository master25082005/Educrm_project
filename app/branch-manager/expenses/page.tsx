"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface ExpenseRow {
  id: string;
  date: string;
  name: string;
  category: string;
  department: string;
  paidTo: string;
  amount: number;
  status: "Approved" | "Pending" | "Overdue";
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("expenses").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch expenses notice:", error);
      if (data) {
        setExpenses(data.map((e: any) => ({
          id: e.expense_id || e.id || `EXP-${e.id}`,
          date: e.date || e.created_at ? new Date(e.created_at).toLocaleDateString() : "",
          name: e.name || e.title || "Expense",
          category: e.category || "General",
          department: e.department || "Admin",
          paidTo: e.paid_to || e.vendor || "N/A",
          amount: Number(e.amount || 0),
          status: e.status || "Approved"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
    const channel = supabase.channel("expenses-channel").on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => fetchExpenses()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDeleteExpense = async (id: string) => {
    if (confirm(`Are you sure you want to delete expense ${id}?`)) {
      try {
        await supabase.from("expenses").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    }
  };

  const filtered = expenses.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase()));

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Expenses</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track branch expenses with Supabase realtime integration.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Total Expenses</span>
          <div className="text-base font-black text-indigo-700">₹{totalAmount.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search expenses by name, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading expenses from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No expense records found in Supabase.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Expense Name</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Department</th>
                <th className="py-2.5 px-4">Paid To</th>
                <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold text-slate-900">{e.name}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-600">{e.category}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-600">{e.department}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-600">{e.paidTo}</td>
                  <td className="py-2.5 px-4 font-black text-slate-900 text-right">₹{e.amount.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                      {e.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => handleDeleteExpense(e.id)} className="hover:text-rose-600 p-1 text-slate-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
