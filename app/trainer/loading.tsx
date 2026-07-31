import React from "react";

export default function Loading() {
  return (
    <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center space-y-4 py-12">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <span className="absolute w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-650 animate-spin" />
      </div>
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Loading page data...</h3>
    </div>
  );
}
