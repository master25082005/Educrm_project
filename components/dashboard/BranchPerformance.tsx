"use client";

import React from "react";

const branches = [
  { name: "Main Campus (Chennai)", admissions: 420, revenue: "₹ 1.20 Cr", progress: 85 },
  { name: "South Branch (Bangalore)", admissions: 280, revenue: "₹ 80.50 L", progress: 75 },
  { name: "North Branch (Hyderabad)", admissions: 142, revenue: "₹ 44.50 L", progress: 60 }
];

export default function BranchPerformance() {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Branch Performance</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Admissions and target completion by branch</p>
      </div>

      <div className="mt-4 space-y-3.5 flex-1 justify-center flex flex-col">
        {branches.map((branch) => (
          <div key={branch.name} className="space-y-1">
            <div className="flex items-center justify-between text-[12px] font-medium">
              <span className="text-slate-700 truncate mr-2">{branch.name}</span>
              <span className="text-slate-400 font-normal shrink-0">{branch.admissions} adm • {branch.revenue}</span>
            </div>
            <div className="w-full h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100/50">
              <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                style={{ width: `${branch.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
