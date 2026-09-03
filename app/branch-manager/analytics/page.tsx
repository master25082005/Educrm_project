"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { TrendingUp, Users, UserCheck, IndianRupee, Receipt, ArrowUpRight, BarChart2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalLeads: 0,
    convertedLeads: 0,
    conversionRate: "0%",
    totalStudents: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    netMargin: 0,
    sourceBreakdown: [] as { source: string; count: number; percentage: number }[],
    recentActivitiesCount: 0
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [
          { data: leadsData },
          { count: studentsCount },
          { data: feeData },
          { data: expensesData }
        ] = await Promise.all([
          supabase.from("leads").select("*"),
          supabase.from("students").select("*", { count: "exact", head: true }),
          supabase.from("fee_collections").select("amount, status"),
          supabase.from("expenses").select("amount")
        ]);

        const totalL = leadsData?.length || 0;
        const converted = leadsData?.filter((l: any) => l.status === "Converted").length || 0;
        const convRate = totalL > 0 ? `${((converted / totalL) * 100).toFixed(1)}%` : "0%";

        let revenue = 0;
        if (feeData) {
          feeData.forEach((f: any) => {
            if (f.status === "Collected" || f.status === "Paid") revenue += Number(f.amount || 0);
          });
        }

        let exp = 0;
        if (expensesData) {
          expensesData.forEach((e: any) => {
            exp += Number(e.amount || 0);
          });
        }

        // Source breakdown
        const sourceMap: Record<string, number> = {};
        if (leadsData) {
          leadsData.forEach((l: any) => {
            const src = l.source || "Direct";
            sourceMap[src] = (sourceMap[src] || 0) + 1;
          });
        }
        const sourceBreakdown = Object.entries(sourceMap).map(([source, count]) => ({
          source,
          count,
          percentage: totalL > 0 ? parseFloat(((count / totalL) * 100).toFixed(1)) : 0
        })).sort((a, b) => b.count - a.count);

        setAnalytics({
          totalLeads: totalL,
          convertedLeads: converted,
          conversionRate: convRate,
          totalStudents: studentsCount || 0,
          totalRevenue: revenue,
          totalExpenses: exp,
          netMargin: revenue - exp,
          sourceBreakdown,
          recentActivitiesCount: totalL + (studentsCount || 0)
        });
      } catch (err: any) {
        console.error("Analytics fetch exception:", err?.message || err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <div className="p-6 space-y-6 bg-slate-50/40 min-h-screen font-sans">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
            Branch Performance & Analytics
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Real-time metric breakdown derived directly from Supabase database records.
          </p>
        </div>
        <Link
          href="/branch-manager/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#613AF5] hover:text-[#4f2de8] bg-violet-50 px-3.5 py-2 rounded-xl border border-violet-100 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center border border-violet-100 flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : analytics.totalLeads}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Total Enquiries & Leads</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : analytics.conversionRate}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Conversion Rate</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 flex-shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : `₹${analytics.totalRevenue.toLocaleString()}`}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Total Fee Revenue</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 flex-shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : `₹${analytics.totalExpenses.toLocaleString()}`}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Operating Expenses</span>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Source Breakdown Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 col-span-12 lg:col-span-7">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#613AF5]" /> Lead Source Distribution
          </h3>

          {analytics.sourceBreakdown.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 font-semibold">
              No lead source records found in Supabase.
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.sourceBreakdown.map((item) => (
                <div key={item.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>{item.source}</span>
                    <span>{item.percentage}% ({item.count} leads)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#613AF5] rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Financial Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 col-span-12 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" /> Financial Summary
            </h3>

            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span>Total Collected Revenue</span>
                <span className="text-slate-900 font-bold">₹{analytics.totalRevenue.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span>Total Branch Expenses</span>
                <span className="text-rose-600 font-bold">- ₹{analytics.totalExpenses.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span>Net Profit / Cashflow</span>
                <span className={`font-bold ${analytics.netMargin >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  ₹{analytics.netMargin.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <Link
              href="/branch-manager/fee-collection"
              className="text-xs font-bold text-[#613AF5] hover:underline inline-flex items-center gap-1"
            >
              View Full Fee Records <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

