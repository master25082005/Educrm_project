"use client";
import React from 'react';
import Link from 'next/link';
import { Smartphone, Users, TrendingUp, AlertCircle, MessageSquare } from 'lucide-react';

export default function SMSCampaignsPage() {
  return (
    <div className="flex flex-col gap-4 p-3 sm:p-6 text-left max-w-full">
      {/* Header */}
      <div>
        <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
          <Link href="/telecaller/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
          <span>&gt;</span>
          <span className="text-slate-500">SMS Campaigns</span>
        </div>
        <h2 className="text-xl font-black text-slate-900 leading-tight">SMS Campaigns</h2>
        <p className="text-xs text-slate-400 mt-1 font-medium">Send and track SMS campaigns to your leads.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { title: 'SMS Sent', val: '—', color: 'text-indigo-600 bg-indigo-50', icon: MessageSquare },
          { title: 'Total Recipients', val: '—', color: 'text-sky-600 bg-sky-50', icon: Users },
          { title: 'Delivery Rate', val: '—', color: 'text-emerald-600 bg-emerald-50', icon: TrendingUp },
          { title: 'Response Rate', val: '—', color: 'text-amber-600 bg-amber-50', icon: Smartphone },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl shadow-sm/5 flex items-center gap-3">
            <div className={`p-2 rounded-xl ${kpi.color} flex items-center justify-center shrink-0`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
              <span className="text-xl font-black text-slate-900 block">{kpi.val}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Coming Soon Banner */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 text-center">
        <div className="w-16 h-16 bg-indigo-100 border border-indigo-200 rounded-2xl flex items-center justify-center">
          <Smartphone className="w-8 h-8 text-indigo-500" />
        </div>
        <div>
          <h3 className="text-sm font-black text-indigo-900">SMS Campaign Module</h3>
          <p className="text-xs text-indigo-600 font-semibold mt-1 max-w-xs">This feature is being set up by your Admission Manager. You'll be able to create and send SMS campaigns to your leads once it's configured.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-indigo-200 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-[10px] font-bold text-indigo-600">Contact your Admission Manager to enable this feature</span>
        </div>
      </div>
    </div>
  );
}
