"use client";

import React from "react";
import { formatINR } from "@/lib/utils/formatCurrency";

export interface BranchPerfItem {
  id?: string | number;
  name: string;
  admissions: number;
  revenue: number;
  progress: number;
}

interface BranchPerformanceProps {
  data?: BranchPerfItem[];
}

export default function BranchPerformance({ data = [] }: BranchPerformanceProps) {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left font-sans">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Branch Performance</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Admissions and target completion by branch</p>
      </div>

      {data.length === 0 ? (
        <div className="mt-4 flex-1 flex flex-col items-center justify-center p-4 text-center">
          <p className="text-[12px] font-medium text-slate-400">No branch data available</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3.5 flex-1 justify-center flex flex-col">
          {data.map((branch) => (
            <div key={branch.name} className="space-y-1">
              <div className="flex items-center justify-between text-[12px] font-medium">
                <span className="text-slate-700 truncate mr-2 font-semibold">{branch.name}</span>
                <span className="text-slate-500 font-medium text-[11px] shrink-0">
                  {branch.admissions} adm • {formatINR(branch.revenue)}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(0, branch.progress))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
