"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddExpensePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "General",
    amount: "",
    paidTo: "",
    paymentMode: "UPI / Online",
    status: "Approved",
    description: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) {
      alert("Please fill in Expense Title and Amount.");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from("expenses").insert([
        {
          title: formData.title,
          category: formData.category,
          amount: Number(formData.amount),
          paid_to: formData.paidTo || null,
          payment_mode: formData.paymentMode,
          status: formData.status || "Approved",
          description: formData.description || null
        }
      ]);

      if (error) {
        console.error("Error creating expense record:", error);
        alert("Failed to record expense: " + error.message);
      } else {
        router.push("/institution-admin/expenses");
      }
    } catch (err) {
      console.error("Save expense error:", err);
      alert("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Link href="/institution-admin/expenses" className="hover:text-indigo-600">Expenses</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Add Expense</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Record New Expense</h1>
          <p className="text-slate-500 font-medium mt-0.5">Record organizational outlays into the system in real-time.</p>
        </div>

        <Link href="/institution-admin/expenses" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Expenses</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Expense Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Expense Title / Description <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="e.g. Office Supplies, Electricity Bill"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Amount (₹) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              required
              placeholder="Enter total amount"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Paid To / Vendor</label>
            <input
              type="text"
              name="paidTo"
              value={formData.paidTo}
              onChange={handleInputChange}
              placeholder="e.g. City Power Ltd."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="Utilities">Utilities</option>
              <option value="Travel">Travel / Transportation</option>
              <option value="Software / Subscriptions">Software & Tech</option>
              <option value="Maintenance">Maintenance</option>
              <option value="General">General / Other</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Payment Mode</label>
            <select
              name="paymentMode"
              value={formData.paymentMode}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="UPI / Online">UPI / Online</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Card">Credit/Debit Card</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Approval Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="Approved">Approved</option>
              <option value="Pending">Pending Approval</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/expenses" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Save Expense"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}