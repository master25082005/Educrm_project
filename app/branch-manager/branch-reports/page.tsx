"use client";

import React, { useState, useEffect } from "react";
import { TrendingUp, Users, GraduationCap, DollarSign, UserCheck, Briefcase } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function BranchReportsPage() {
  const [counts, setCounts] = useState({
    leads: 0,
    admissions: 0,
    students: 0,
    revenue: 0,
    staff: 0,
    placements: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const [leadsRes, admRes, stuRes, feesRes, staffRes, plcRes] = await Promise.all([
        supabase.from("leads").select("*", { count: "exact", head: true }),
        supabase.from("admissions").select("*", { count: "exact", head: true }),
        supabase.from("students").select("*", { count: "exact", head: true }),
        supabase.from("fee_collections").select("amount"),
        supabase.from("staff").select("*", { count: "exact", head: true }),
        supabase.from("placements").select("*", { count: "exact", head: true })
      ]);

      const totalRev = (feesRes.data || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

      setCounts({
        leads: leadsRes.count || 0,
        admissions: admRes.count || 0,
        students: stuRes.count || 0,
        revenue: totalRev,
        staff: staffRes.count || 0,
        placements: plcRes.count || 0
      });
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  return (
    <div className="p-6 font-sans select-none overflow-y-auto min-h-0 flex-1 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Branch Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">Realtime branch metrics from Supabase.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Leads", val: counts.leads, icon: Users, color: "text-indigo-600 bg-indigo-50" },
          { label: "Admissions", val: counts.admissions, icon: GraduationCap, color: "text-emerald-600 bg-emerald-50" },
          { label: "Students", val: counts.students, icon: Users, color: "text-blue-600 bg-blue-50" },
          { label: "Revenue", val: `₹${counts.revenue.toLocaleString()}`, icon: DollarSign, color: "text-amber-600 bg-amber-50" },
          { label: "Staff Members", val: counts.staff, icon: UserCheck, color: "text-purple-600 bg-purple-50" },
          { label: "Placements", val: counts.placements, icon: Briefcase, color: "text-rose-600 bg-rose-50" }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${item.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{item.label}</span>
                <div className="text-base font-black text-slate-900">{loading ? "..." : item.val}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
