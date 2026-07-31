"use client";

import React from "react";

const funnelStages = [
  { stage: "Total Leads", count: 12458, percent: 100, color: "bg-indigo-600" },
  { stage: "Contacted Leads", count: 8720, percent: 70, color: "bg-indigo-500" },
  { stage: "Interested Leads", count: 5240, percent: 42, color: "bg-blue-500" },
  { stage: "Applications", count: 1876, percent: 15, color: "bg-amber-500" },
  { stage: "Admissions", count: 842, percent: 6.7, color: "bg-emerald-500" }
];

export default function FunnelChart() {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Admission Funnel</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Pipeline conversion from lead to admission</p>
      </div>

      <div className="mt-4 space-y-2.5 flex-1 justify-center flex flex-col">
        {funnelStages.map((stage) => (
          <div key={stage.stage} className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-600 truncate mr-2">{stage.stage}</span>
              <span className="text-slate-700 font-bold shrink-0">{stage.count.toLocaleString()} ({stage.percent}%)</span>
            </div>
            <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${stage.color}`} 
                style={{ width: `${stage.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
