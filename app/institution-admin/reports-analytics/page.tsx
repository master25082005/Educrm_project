"use client";

import React, { useState, useEffect } from "react";
import {
  Download,
  Users,
  UserPlus,
  IndianRupee,
  CreditCard,
  BookOpen,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    totalAdmissions: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    totalCourses: 0
  });

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const { count: studentCount } = await supabase.from("students").select("*", { count: "exact", head: true });
      const { count: admissionCount } = await supabase.from("admissions").select("*", { count: "exact", head: true });
      const { count: courseCount } = await supabase.from("enrolled_courses").select("*", { count: "exact", head: true });

      const { data: fees } = await supabase.from("fee_collections").select("amount, status");
      let totalCollected = 0;
      if (fees) {
        fees.forEach((f: any) => {
          if (f.status === "Collected" || f.status === "Paid" || !f.status) {
            totalCollected += Number(f.amount || 0);
          }
        });
      }

      const { data: expensesData } = await supabase.from("expenses").select("amount");
      let totalOutflow = 0;
      if (expensesData) {
        expensesData.forEach((e: any) => {
          totalOutflow += Number(e.amount || 0);
        });
      }

      setMetrics({
        totalStudents: studentCount || 0,
        totalAdmissions: admissionCount || 0,
        totalRevenue: totalCollected,
        totalExpenses: totalOutflow,
        totalCourses: courseCount || 0
      });

    } catch (e) {
      console.warn("Analytics fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportReport = () => {
    const textContent = `
=== INSTITUTION ANALYTICS REPORT ===
Generated On: ${new Date().toLocaleString()}
Total Enrolled Students: ${metrics.totalStudents}
Total Admissions: ${metrics.totalAdmissions}
Total Revenue Collected: ₹${metrics.totalRevenue.toLocaleString()}
Total Operating Expenses: ₹${metrics.totalExpenses.toLocaleString()}
Net Cashflow: ₹${(metrics.totalRevenue - metrics.totalExpenses).toLocaleString()}
Active Academic Programs: ${metrics.totalCourses}
===================================
`;
    const blob = new Blob([textContent.trim()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "institution_analytics_report.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Reports & Performance Analytics</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Real-time financial and academic performance metrics.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchAnalytics()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync Metrics</span>
          </button>

          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Students</span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{metrics.totalStudents}</h3>
          </div>
        </div>

        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Admissions</span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{metrics.totalAdmissions}</h3>
          </div>
        </div>

        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Revenue</span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">₹ {metrics.totalRevenue.toLocaleString()}</h3>
          </div>
        </div>

        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Outflow</span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">₹ {metrics.totalExpenses.toLocaleString()}</h3>
          </div>
        </div>

        <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Cashflow</span>
            <h3 className="text-lg font-extrabold text-emerald-600 mt-0.5">₹ {(metrics.totalRevenue - metrics.totalExpenses).toLocaleString()}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}