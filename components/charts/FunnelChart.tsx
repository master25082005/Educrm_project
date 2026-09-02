"use client";

import React from "react";

export interface FunnelStage {
  stage: string;
  count: number;
  percent: number;
  color: string;
}

interface FunnelChartProps {
  data?: FunnelStage[];
}

export default function FunnelChart({ data }: FunnelChartProps) {
  const stagesToRender = data && data.length > 0 ? data : [
    { stage: "Enquiries", count: 0, percent: 0, color: "bg-indigo-600" },
    { stage: "Contacted Leads", count: 0, percent: 0, color: "bg-indigo-500" },
    { stage: "Interested Leads", count: 0, percent: 0, color: "bg-blue-500" },
    { stage: "Applications", count: 0, percent: 0, color: "bg-amber-500" },
    { stage: "Admissions", count: 0, percent: 0, color: "bg-emerald-500" }
  ];

  const totalCount = stagesToRender.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight font-sans">Admission Funnel</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5 font-sans">Pipeline conversion from lead to admission</p>
      </div>

      {totalCount === 0 ? (
        <div className="mt-4 flex-1 flex flex-col items-center justify-center p-4 text-center">
          <p className="text-[12px] font-medium text-slate-400">No funnel data available</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 flex-1 justify-center flex flex-col">
          {stagesToRender.map((stage) => (
            <div key={stage.stage} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold font-sans">
                <span className="text-slate-600 truncate mr-2">{stage.stage}</span>
                <span className="text-slate-700 font-bold shrink-0">{stage.count.toLocaleString()} ({stage.percent}%)</span>
              </div>
              <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${stage.color}`} 
                  style={{ width: `${Math.min(100, Math.max(0, stage.percent))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
