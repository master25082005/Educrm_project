"use client";

import React from "react";
import * as Icons from "lucide-react";

const insights = [
  {
    icon: "TrendingUp",
    color: "text-indigo-500 bg-indigo-50",
    title: "Revenue Surge",
    desc: "Fee collection is up 12% compared to last week, driven by early-bird B.Tech registrations."
  },
  {
    icon: "Users",
    color: "text-emerald-500 bg-emerald-50",
    title: "High Conversion Channels",
    desc: "WhatsApp campaigns converted 22% better this month than direct phone calls."
  },
  {
    icon: "AlertCircle",
    color: "text-amber-500 bg-amber-50",
    title: "Capacity Warning",
    desc: "MBA admissions are at 92% capacity. Consider closing general applications soon."
  }
];

export default function KeyInsights() {
  const getIcon = (name: string) => {
    switch (name) {
      case "TrendingUp": return <Icons.TrendingUp className="w-4 h-4" />;
      case "Users": return <Icons.Users className="w-4 h-4" />;
      default: return <Icons.AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Key Insights</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">AI-driven notifications and alerts</p>
      </div>

      <div className="mt-4 space-y-3.5 flex-1 justify-center flex flex-col">
        {insights.map((insight) => (
          <div key={insight.title} className="flex gap-3">
            <div className={`p-2 rounded-xl shrink-0 h-8 w-8 flex items-center justify-center ${insight.color}`}>
              {getIcon(insight.icon)}
            </div>
            <div className="min-w-0">
              <h4 className="text-[12px] font-bold text-slate-700 leading-tight">{insight.title}</h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5 leading-snug">{insight.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
