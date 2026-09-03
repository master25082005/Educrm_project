"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { UserCheck, Target, PhoneCall, TrendingUp, ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ConversionReportsPage() {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState({
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    interestedLeads: 0,
    convertedLeads: 0,
    overallConversionRate: "0%",
    counsellorStats: [] as { name: string; total: number; converted: number; rate: string }[]
  });

  useEffect(() => {
    const fetchConversionData = async () => {
      setLoading(true);
      try {
        const { data: leadsData, error } = await supabase.from("leads").select("*");
        if (error) console.error("Error fetching leads for conversion report:", error);

        if (leadsData) {
          const total = leadsData.length;
          const newCnt = leadsData.filter((l: any) => l.status === "New").length;
          const contactedCnt = leadsData.filter((l: any) => l.status === "Contacted" || l.status === "In Progress").length;
          const interestedCnt = leadsData.filter((l: any) => l.status === "Interested" || l.status === "Follow Up").length;
          const convertedCnt = leadsData.filter((l: any) => l.status === "Converted").length;
          const rate = total > 0 ? `${((convertedCnt / total) * 100).toFixed(1)}%` : "0%";

          // Counsellor breakdown
          const counsellorMap: Record<string, { total: number; converted: number }> = {};
          leadsData.forEach((l: any) => {
            const name = l.assigned_to || l.counsellor || "Unassigned";
            if (!counsellorMap[name]) counsellorMap[name] = { total: 0, converted: 0 };
            counsellorMap[name].total += 1;
            if (l.status === "Converted") counsellorMap[name].converted += 1;
          });

          const counsellorStats = Object.entries(counsellorMap).map(([name, stat]) => ({
            name,
            total: stat.total,
            converted: stat.converted,
            rate: stat.total > 0 ? `${((stat.converted / stat.total) * 100).toFixed(1)}%` : "0%"
          })).sort((a, b) => b.converted - a.converted);

          setReport({
            totalLeads: total,
            newLeads: newCnt,
            contactedLeads: contactedCnt,
            interestedLeads: interestedCnt,
            convertedLeads: convertedCnt,
            overallConversionRate: rate,
            counsellorStats
          });
        }
      } catch (err: any) {
        console.error("Conversion report exception:", err?.message || err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversionData();
  }, []);

  return (
    <div className="p-6 space-y-6 bg-slate-50/40 min-h-screen font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
            Lead Conversion & Pipeline Reports
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Conversion metrics derived live from Supabase lead funnel records.
          </p>
        </div>
        <Link
          href="/branch-manager/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#613AF5] hover:text-[#4f2de8] bg-violet-50 px-3.5 py-2 rounded-xl border border-violet-100 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* KPI Funnel Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center border border-violet-100 flex-shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : report.totalLeads}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Total Pipeline Leads</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 flex-shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : report.contactedLeads}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Contacted / In Progress</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : report.convertedLeads}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Successful Admissions</span>
          </div>
        </div>

        <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 flex-shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[20px] font-bold text-slate-800 block leading-tight">
              {loading ? "..." : report.overallConversionRate}
            </span>
            <span className="text-[12px] font-semibold text-slate-500 block">Overall Conversion Rate</span>
          </div>
        </div>
      </div>

      {/* Counsellor Conversion Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Counsellor & Telecaller Conversion Breakdown
          </h3>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                <th className="py-2.5 px-4">Counsellor / Agent</th>
                <th className="py-2.5 px-3 text-center">Assigned Leads</th>
                <th className="py-2.5 px-3 text-center">Admissions</th>
                <th className="py-2.5 px-4 text-right">Conversion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.counsellorStats.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-xs text-slate-400 font-semibold">
                    No lead conversion data recorded in Supabase.
                  </td>
                </tr>
              ) : (
                report.counsellorStats.map((c) => (
                  <tr key={c.name} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                    <td className="py-3 px-4 font-semibold text-slate-800">{c.name}</td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-600">{c.total}</td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800">{c.converted}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 bg-violet-50 text-[#613AF5] rounded-lg text-[11px] font-bold border border-violet-100">
                        {c.rate}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

