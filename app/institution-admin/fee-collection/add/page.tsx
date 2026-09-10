"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AddFeeCollectionPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    studentName: "",
    course: "",
    amount: "",
    receiptNo: `RCPT-${Math.floor(100000 + Math.random() * 900000)}`,
    paymentMode: "UPI",
    status: "Collected"
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName || !formData.amount) {
      alert("Please fill in Student Name and Fee Amount.");
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase.from("fee_collections").insert([
        {
          receipt: formData.receiptNo || `RCPT-${Math.floor(100000 + Math.random() * 900000)}`,
          name: formData.studentName,
          student_id: `STU-${Math.floor(1000 + Math.random() * 9000)}`,
          course: formData.course || "General",
          batch: "2024-2026",
          invoice: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
          mode: formData.paymentMode || "Bank Transfer",
          amount: Number(formData.amount),
          date: new Date().toISOString().split("T")[0],
          time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
          status: formData.status || "Received"
        }
      ]);

      if (error) {
        console.error("Error creating fee collection record:", {
          message: error?.message,
          code: error?.code,
          details: error?.details,
          hint: error?.hint,
        });
        alert("Failed to save fee payment: " + (error?.message || "Unknown error"));
      } else {
        router.push("/institution-admin/fee-collection");
      }
    } catch (err) {
      console.error("Save fee collection error:", err);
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
            <Link href="/institution-admin/fee-collection" className="hover:text-indigo-600">Fee Collection</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Collect Fee</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Record Fee Collection</h1>
          <p className="text-slate-500 font-medium mt-0.5">Record student fee payment in real-time.</p>
        </div>

        <Link href="/institution-admin/fee-collection" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Fee Collection</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Payment Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Student Full Name <span className="text-rose-500">*</span></label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleInputChange}
              required
              placeholder="Enter student name"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Amount Collected (₹) <span className="text-rose-500">*</span></label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              required
              placeholder="Enter amount"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Course Name</label>
            <input
              type="text"
              name="course"
              value={formData.course}
              onChange={handleInputChange}
              placeholder="e.g. Full Stack Dev"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Receipt Number</label>
            <input
              type="text"
              name="receiptNo"
              value={formData.receiptNo}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono font-bold bg-slate-50 text-indigo-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Payment Mode</label>
            <select
              name="paymentMode"
              value={formData.paymentMode}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="UPI">UPI / GPay / PhonePe</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Credit Card">Credit / Debit Card</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Payment Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium bg-white focus:outline-none"
            >
              <option value="Collected">Collected / Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/fee-collection" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Save Receipt"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}