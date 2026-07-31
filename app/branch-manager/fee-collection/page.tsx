"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface FeeCollection {
  id: string;
  studentName: string;
  studentId: string;
  course: string;
  invoiceNo: string;
  mode: string;
  amount: number;
  date: string;
  status: "Paid" | "Pending" | "Overdue";
}

export default function FeeCollectionPage() {
  const [collections, setCollections] = useState<FeeCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchFeeCollections = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("fee_collections").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch fee collections notice:", error);
      if (data) {
        setCollections(data.map((fc: any) => ({
          id: fc.id || `RCPT-${fc.id}`,
          studentName: fc.student_name || fc.name || "",
          studentId: fc.student_id || "",
          course: fc.course || "General",
          invoiceNo: fc.invoice_no || `INV-${fc.id}`,
          mode: fc.payment_mode || fc.mode || "UPI",
          amount: Number(fc.amount || 0),
          date: fc.date || fc.created_at ? new Date(fc.created_at).toLocaleDateString() : "",
          status: fc.status || "Paid"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeCollections();
    const channel = supabase.channel("fee-collections-channel").on("postgres_changes", { event: "*", schema: "public", table: "fee_collections" }, () => fetchFeeCollections()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm(`Are you sure you want to delete receipt ${id}?`)) {
      try {
        await supabase.from("fee_collections").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setCollections((prev) => prev.filter((fc) => fc.id !== id));
    }
  };

  const filtered = collections.filter(fc =>
    fc.studentName.toLowerCase().includes(search.toLowerCase()) ||
    fc.invoiceNo.toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = collections.reduce((sum, fc) => sum + (fc.status === "Paid" ? fc.amount : 0), 0);

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Fee Collection</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track student fee receipts with Supabase realtime integration.</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Total Collected</span>
          <div className="text-base font-black text-emerald-700">₹{totalCollected.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
        <div className="mb-4 max-w-sm relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student name or invoice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">Loading fee receipts from Supabase...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 font-medium">No fee collection records found in Supabase.</div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Student Name</th>
                <th className="py-2.5 px-4">Invoice No.</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Mode</th>
                <th className="py-2.5 px-4 text-right">Amount (₹)</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((fc) => (
                <tr key={fc.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4">
                    <div className="font-bold text-slate-900">{fc.studentName}</div>
                    <div className="text-[10px] text-slate-400">{fc.studentId}</div>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-700">{fc.invoiceNo}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-600">{fc.course}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-600">{fc.mode}</td>
                  <td className="py-2.5 px-4 font-black text-slate-900 text-right">₹{fc.amount.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                      fc.status === "Paid" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                    }`}>
                      {fc.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => handleDelete(fc.id)} className="hover:text-rose-600 p-1 text-slate-400">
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
