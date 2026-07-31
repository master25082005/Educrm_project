"use client";

import React from "react";
import {
  FileDown,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ChevronDown,
  TrendingUp,
  FileText,
  DollarSign,
  Briefcase,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function TaxReport() {
  return (
    <div className="space-y-6">
      {/* Breadcrumbs and Page Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <nav className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>Dashboard</span>
            <span className="text-[8px] font-normal">/</span>
            <span>Finance</span>
            <span className="text-[8px] font-normal">/</span>
            <span className="text-slate-600">Tax Reports</span>
          </nav>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight mt-1">
            Tax Reports
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Manage and analyze all tax related transactions and filings.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 border border-slate-200 bg-white text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors cursor-pointer">
            <FileDown className="w-4 h-4 text-slate-400" />
            <span>Export</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-[#4f46e5] text-white rounded-xl text-xs font-bold shadow-sm hover:bg-[#4338ca] transition-colors cursor-pointer">
            <Sparkles className="w-4 h-4" />
            <span>Generate Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {/* Total Tax Liability */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="p-2 bg-violet-50 text-violet-600 rounded-lg flex-shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              Total Tax Liability
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 38,75,450</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-emerald-600 leading-none">
              <TrendingUp className="w-3 h-3" />
              <span>12.6%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>

        {/* TDS Deducted */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-[9px] border border-emerald-100/50">
            TDS
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              TDS Deducted
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 12,45,600</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-emerald-600 leading-none">
              <TrendingUp className="w-3 h-3" />
              <span>8.4%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>

        {/* GST Output Tax */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-[9px] border border-blue-100/50">
            GST
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              GST Output Tax
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 18,60,250</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-emerald-600 leading-none">
              <TrendingUp className="w-3 h-3" />
              <span>11.2%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>

        {/* GST Input Tax Credit */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg flex-shrink-0">
            <DollarSign className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              GST Input Credit
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 9,85,400</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-emerald-600 leading-none">
              <TrendingUp className="w-3 h-3" />
              <span>9.7%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>

        {/* Tax Paid */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="p-2 bg-teal-50 text-teal-600 rounded-lg flex-shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              Tax Paid
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 27,20,800</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-emerald-600 leading-none">
              <TrendingUp className="w-3 h-3" />
              <span>13.5%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>

        {/* Pending Tax */}
        <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex items-center space-x-3">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg flex-shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
              Pending Tax
            </p>
            <h3 className="text-sm font-black text-slate-800 mt-1 leading-none">₹ 11,54,650</h3>
            <div className="flex items-center space-x-0.5 mt-1 text-[9px] font-bold text-rose-500 leading-none">
              <ArrowDownRight className="w-3 h-3" />
              <span>5.3%</span>
              <span className="text-slate-400 font-medium ml-0.5">vs Last Period</span>
            </div>
          </div>
        </div>
      </div>


      {/* Main Charts & Side Panels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns - (Takes 2 columns in large layout) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tax Liability Trend - Line Chart */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  Tax Liability Trend
                </h3>
              </div>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-5 text-[10px] font-bold text-slate-500">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-0.75 bg-[#4f46e5] rounded-full inline-block"></span>
                    <span>This Period</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-0.75 bg-indigo-300 rounded-full inline-block border-dashed border-t"></span>
                    <span>Last Period</span>
                  </div>
                </div>
                <div className="relative">
                  <select className="pl-3.5 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[10px] font-bold text-slate-600 focus:outline-none appearance-none cursor-pointer">
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Yearly</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Line Chart Draw Area (SVG) */}
            <div className="h-[300px] w-full pt-4">
              <svg className="w-full h-full" viewBox="0 0 600 220" preserveAspectRatio="none">
                {/* Grid Lines */}
                <line x1="45" y1="20" x2="560" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="45" y1="55" x2="560" y2="55" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="45" y1="90" x2="560" y2="90" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="45" y1="125" x2="560" y2="125" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="45" y1="160" x2="560" y2="160" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="45" y1="195" x2="560" y2="195" stroke="#e2e8f0" strokeWidth="1.5" />

                {/* Y Axis Labels */}
                <text x="35" y="24" textAnchor="end" className="text-[10px] font-bold fill-slate-400">50K</text>
                <text x="35" y="59" textAnchor="end" className="text-[10px] font-bold fill-slate-400">40K</text>
                <text x="35" y="94" textAnchor="end" className="text-[10px] font-bold fill-slate-400">30K</text>
                <text x="35" y="129" textAnchor="end" className="text-[10px] font-bold fill-slate-400">20K</text>
                <text x="35" y="164" textAnchor="end" className="text-[10px] font-bold fill-slate-400">10K</text>
                <text x="35" y="199" textAnchor="end" className="text-[10px] font-bold fill-slate-400">0</text>

                {/* X Axis Labels */}
                <text x="65" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">Dec</text>
                <text x="160" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">Jan</text>
                <text x="255" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">Feb</text>
                <text x="350" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">Mar</text>
                <text x="445" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">Apr</text>
                <text x="540" y="215" textAnchor="middle" className="text-[10px] font-bold fill-slate-400">May</text>

                {/* Last Period Data Path (Dotted) */}
                <path
                  d="M 65 170 L 160 145 L 255 155 L 350 140 L 445 150 L 540 128"
                  fill="none"
                  stroke="#a5b4fc"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* This Period Data Path */}
                <path
                  d="M 65 140 L 160 120 L 255 128 L 350 100 L 445 110 L 540 70"
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3.5"
                />

                {/* Interactive Dots for This Period */}
                <circle cx="65" cy="140" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
                <circle cx="160" cy="120" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
                <circle cx="255" cy="128" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
                <circle cx="350" cy="100" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
                <circle cx="445" cy="110" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />
                <circle cx="540" cy="70" r="5" fill="#4f46e5" stroke="white" strokeWidth="2" />

                {/* Interactive Dots for Last Period */}
                <circle cx="65" cy="170" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
                <circle cx="160" cy="145" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
                <circle cx="255" cy="155" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
                <circle cx="350" cy="140" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
                <circle cx="445" cy="150" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
                <circle cx="540" cy="128" r="4.5" fill="#a5b4fc" stroke="white" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* Tax by Type and GST Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tax by Type Donut Chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  Tax by Type <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase tracking-wide">(This Period)</span>
                </h3>
              </div>

              <div className="flex items-center justify-between gap-4">
                {/* SVG Donut */}
                <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="11" />
                    {/* GST Output: 48% (color: #4f46e5) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#4f46e5"
                      strokeWidth="11.5"
                      strokeDasharray="251.2"
                      strokeDashoffset="130.6"
                    />
                    {/* TDS: 32.1% (color: #10b981) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="11.5"
                      strokeDasharray="251.2"
                      strokeDashoffset="211.0"
                      className="rotate-[172deg] origin-center"
                    />
                    {/* Income Tax: 10.2% (color: #6366f1) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#6366f1"
                      strokeWidth="11.5"
                      strokeDasharray="251.2"
                      strokeDashoffset="225.5"
                      className="rotate-[287deg] origin-center"
                    />
                    {/* Professional Tax: 5.3% (color: #8b5cf6) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#8b5cf6"
                      strokeWidth="11.5"
                      strokeDasharray="251.2"
                      strokeDashoffset="237.8"
                      className="rotate-[324deg] origin-center"
                    />
                    {/* Other Taxes: 4.4% (color: #f59e0b) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#f59e0b"
                      strokeWidth="11.5"
                      strokeDasharray="251.2"
                      strokeDashoffset="240.1"
                      className="rotate-[344deg] origin-center"
                    />
                  </svg>
                  {/* Inside Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <p className="text-[11px] font-black text-slate-800 leading-none">₹ 38.75 L</p>
                    <p className="text-[8px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</p>
                  </div>
                </div>

                {/* Legend list */}
                <div className="flex-1 min-w-0 pl-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 bg-[#4f46e5] rounded-full flex-shrink-0"></span>
                      <span className="truncate">GST (Output)</span>
                    </div>
                    <span className="flex-shrink-0">48.0%</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 bg-[#10b981] rounded-full flex-shrink-0"></span>
                      <span className="truncate">TDS</span>
                    </div>
                    <span className="flex-shrink-0">32.1%</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 bg-[#6366f1] rounded-full flex-shrink-0"></span>
                      <span className="truncate">Income Tax</span>
                    </div>
                    <span className="flex-shrink-0">10.2%</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 bg-[#8b5cf6] rounded-full flex-shrink-0"></span>
                      <span className="truncate">Prof. Tax</span>
                    </div>
                    <span className="flex-shrink-0">5.3%</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 bg-[#f59e0b] rounded-full flex-shrink-0"></span>
                      <span className="truncate">Other Taxes</span>
                    </div>
                    <span className="flex-shrink-0">4.4%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* GST Summary */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  GST Summary <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase tracking-wide">(This Period)</span>
                </h3>
              </div>

              {/* GST Blocks Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3 flex flex-col justify-center text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Total Sales <span className="text-[8px] font-medium lowercase text-slate-400 font-sans">(Taxable)</span>
                  </span>
                  <span className="text-[13px] font-black text-slate-800 mt-1">
                    ₹ 1,24,85,600
                  </span>
                </div>
                <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3 flex flex-col justify-center text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Output Tax <span className="text-[8px] font-medium lowercase text-slate-400 font-sans">(Payable)</span>
                  </span>
                  <span className="text-[13px] font-black text-slate-800 mt-1">
                    ₹ 18,60,250
                  </span>
                </div>
                <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3 flex flex-col justify-center text-center">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Input Tax Credit
                  </span>
                  <span className="text-[13px] font-black text-slate-800 mt-1">
                    ₹ 9,85,400
                  </span>
                </div>
                <div className="bg-rose-50/40 border border-rose-100 rounded-xl p-3 flex flex-col justify-center text-center">
                  <span className="text-[9px] font-bold text-rose-500 uppercase tracking-wider leading-none">
                    Net GST Payable
                  </span>
                  <span className="text-[13px] font-black text-rose-600 mt-1">
                    ₹ 8,74,850
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Side Panels */}
        <div className="space-y-6">
          {/* Tax Summary Side Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-800">
              Tax Summary <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase tracking-wide">(This Period)</span>
            </h3>
            <div className="divide-y divide-slate-100">
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">Total Tax Liability</span>
                <span className="text-slate-800">₹ 38,75,450</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">Tax Paid</span>
                <span className="text-emerald-600">₹ 27,20,800</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">Pending Tax</span>
                <span className="text-rose-500">₹ 11,54,650</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">TDS Deducted</span>
                <span className="text-slate-800">₹ 12,45,600</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">GST Payable</span>
                <span className="text-slate-800">₹ 8,74,850</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs font-bold">
                <span className="text-slate-500 font-semibold">Advance Tax Paid</span>
                <span className="text-slate-800">₹ 6,85,000</span>
              </div>
            </div>
          </div>

          {/* Tax Compliance Overview & Deadlines Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-sm space-y-3.5">
            <h3 className="text-sm font-extrabold text-slate-800">
              Tax Compliance Overview
            </h3>

            <div className="flex flex-col items-center space-y-4">
              {/* SVG circular progress */}
              <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                  {/* Filed on time: 66.67% (color: #10b981) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset="83.7"
                  />
                  {/* Filed late: 16.67% (color: #eab308) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#eab308"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset="209.3"
                    className="rotate-[240deg] origin-center"
                  />
                  {/* Pending: 16.67% (color: #6366f1) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#6366f1"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset="209.3"
                    className="rotate-[300deg] origin-center"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-sm font-black text-slate-850">12</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase leading-none mt-0.5">Total</span>
                </div>
              </div>

              {/* Overview Legends */}
              <div className="w-full space-y-2 pt-1">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-[#10b981] rounded-full"></span>
                    <span>Filed On Time</span>
                  </div>
                  <span className="text-slate-500 font-medium">8 (66.67%)</span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-[#eab308] rounded-full"></span>
                    <span>Filed Late</span>
                  </div>
                  <span className="text-slate-500 font-medium">2 (16.67%)</span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-[#6366f1] rounded-full"></span>
                    <span>Pending</span>
                  </div>
                  <span className="text-slate-500 font-medium">2 (16.67%)</span>
                </div>
              </div>
            </div>

            {/* Upcoming Deadlines divider */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-slate-800">
                  Upcoming Deadlines
                </h4>
                <a href="#" className="text-[10px] font-bold text-[#4f46e5] hover:underline">
                  View All
                </a>
              </div>

              {/* Deadlines lists */}
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-slate-50/60 p-2 rounded-xl border border-slate-100">
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-700">
                      GSTR-1 <span className="text-[8px] font-bold text-slate-400 lowercase font-sans">(May 2025)</span>
                    </h5>
                    <p className="text-[9px] text-slate-400 font-bold mt-0.5">10 Jun 2025</p>
                  </div>
                  <span className="px-2.5 py-1 text-[9px] font-black rounded-lg bg-amber-50 text-amber-650 border border-amber-100 flex items-center justify-center">
                    5 Days Left
                  </span>
                </div>

                <div className="flex items-center justify-between bg-slate-50/60 p-2 rounded-xl border border-slate-100">
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-700">
                      GSTR-3B <span className="text-[8px] font-bold text-slate-400 lowercase font-sans">(May 2025)</span>
                    </h5>
                    <p className="text-[9px] text-slate-400 font-bold mt-0.5">20 Jun 2025</p>
                  </div>
                  <span className="px-2.5 py-1 text-[9px] font-black rounded-lg bg-amber-50 text-amber-650 border border-amber-100 flex items-center justify-center">
                    15 Days Left
                  </span>
                </div>

                <div className="flex items-center justify-between bg-slate-50/60 p-2 rounded-xl border border-slate-100">
                  <div>
                    <h5 className="text-[10px] font-extrabold text-slate-700">
                      TDS Return <span className="text-[8px] font-bold text-slate-400 lowercase font-sans">(Q1 2025-26)</span>
                    </h5>
                    <p className="text-[9px] text-slate-400 font-bold mt-0.5">31 Jul 2025</p>
                  </div>
                  <span className="px-2.5 py-1 text-[9px] font-black rounded-lg bg-amber-50 text-amber-650 border border-amber-100 flex items-center justify-center">
                    56 Days Left
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tax Transactions Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-sm font-extrabold text-slate-805">
            Tax Transactions
          </h3>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-6">Transaction ID</th>
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6">Tax Type</th>
                <th className="py-3 px-6">Particulars</th>
                <th className="py-3 px-6">Tax Amount (₹)</th>
                <th className="py-3 px-6">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25001</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">May 22, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">GST (Output)</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">Sales - May 2025</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">18,60,250.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25002</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 21, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">TDS</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">TDS Deducted - Apr 2025</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">12,45,600.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25003</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 20, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">GST (Input Credit)</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">Purchase - Apr 2025</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">9,85,400.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-slate-50 text-slate-600 border border-slate-200">
                    Adjusted
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25004</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 18, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">Professional Tax</td>
                <td className="py-3.5 px-6 text-slate-55 text-[11px]">PT - Apr 2025</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">25,000.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25005</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 15, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">Income Tax</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">Advance Tax - Q1</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">6,85,000.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25006</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 10, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">GST (Output)</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">Sales - Apr 2025</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">16,70,000.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-6 font-bold text-slate-800 text-[11px]">TAX25007</td>
                <td className="py-3.5 px-6 text-slate-505 text-[11px]">May 08, 2025</td>
                <td className="py-3.5 px-6 text-[11px]">TDS</td>
                <td className="py-3.5 px-6 text-slate-500 text-[11px]">TDS Deducted - Mar 2026</td>
                <td className="py-3.5 px-6 text-slate-800 font-bold text-[11px]">11,80,000.00</td>
                <td className="py-3.5 px-6">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-655 border border-emerald-100">
                    Paid
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-6 bg-slate-50/40 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[10px] font-bold text-slate-400">
            Showing 1 to 7 of 35 entries
          </span>
          <div className="flex items-center space-x-6">
            {/* Pagination buttons */}
            <div className="flex items-center space-x-1">
              <button className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-400 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button className="w-7.5 h-7.5 flex items-center justify-center bg-[#4f46e5] text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer">
                1
              </button>
              <button className="w-7.5 h-7.5 flex items-center justify-center hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer">
                2
              </button>
              <button className="w-7.5 h-7.5 flex items-center justify-center hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer">
                3
              </button>
              <button className="w-7.5 h-7.5 flex items-center justify-center hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer">
                4
              </button>
              <button className="w-7.5 h-7.5 flex items-center justify-center hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer">
                5
              </button>
              <span className="text-slate-400 px-1 text-xs">...</span>
              <button className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Rows count selector */}
            <div className="relative">
              <select className="pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[10px] font-bold text-slate-600 focus:outline-none appearance-none cursor-pointer">
                <option>10 / page</option>
                <option>20 / page</option>
                <option>50 / page</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}