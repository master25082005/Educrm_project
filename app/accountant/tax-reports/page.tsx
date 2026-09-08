"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FileDown,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  FileText,
  DollarSign,
  Briefcase,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  AlertCircle,
  Building2,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import { formatINR } from "@/lib/utils/formatCurrency";
import { cn } from "@/lib/utils/cn";
import {
  getTaxReportDataAction,
  exportTaxReportDataAction,
  type TaxReportFilterInput,
  type TaxReportResponseDTO,
  type DatePreset,
  type PeriodTrendType,
  type TaxTypeFilter,
  type PaymentStatusFilter,
} from "./actions";

export default function TaxReportPage() {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filters State
  const [datePreset, setDatePreset] = useState<DatePreset>("All");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [periodTrendType, setPeriodTrendType] = useState<PeriodTrendType>("Monthly");
  const [taxType, setTaxType] = useState<TaxTypeFilter>("All");
  const [status, setStatus] = useState<PaymentStatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Backend Data State
  const [reportData, setReportData] = useState<TaxReportResponseDTO | null>(null);

  const loadTaxReport = useCallback(async () => {
    setErrorMessage(null);

    const filterPayload: TaxReportFilterInput = {
      datePreset,
      fromDate: datePreset === "Custom" ? customFrom : undefined,
      toDate: datePreset === "Custom" ? customTo : undefined,
      periodTrendType,
      taxType,
      status,
      searchQuery,
      page,
      pageSize,
    };

    const result = await getTaxReportDataAction(filterPayload);

    if (!result.success && result.error) {
      setErrorMessage(result.error);
    } else {
      setReportData(result);
    }

    setIsLoading(false);
  }, [datePreset, customFrom, customTo, periodTrendType, taxType, status, searchQuery, page, pageSize]);

  useEffect(() => {
    setMounted(true);
    loadTaxReport();
  }, [loadTaxReport]);

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      const filterPayload: TaxReportFilterInput = {
        datePreset,
        fromDate: datePreset === "Custom" ? customFrom : undefined,
        toDate: datePreset === "Custom" ? customTo : undefined,
        periodTrendType,
        taxType,
        status,
        searchQuery,
      };

      const res = await exportTaxReportDataAction(filterPayload);
      if (!res.success || !res.csv) {
        alert(res.error || "Failed to export CSV.");
        return;
      }

      const encodedUri = encodeURI("data:text/csv;charset=utf-8," + res.csv);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", res.filename || `Tax_Report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export error:", err);
      alert("An unexpected error occurred during CSV export.");
    } finally {
      setIsExporting(false);
    }
  };

  if (!mounted) {
    return null;
  }

  const summary = reportData?.summary;
  const breakdown = reportData?.breakdown || [];
  const trends = reportData?.trends;
  const compliance = reportData?.compliance;
  const deadlines = reportData?.deadlines || [];
  const transactions = reportData?.transactions || [];
  const pagination = reportData?.pagination || { page: 1, pageSize: 10, totalCount: 0, totalPages: 1 };
  const institution = reportData?.institution;

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-8">
      {/* Top Header & Tenant Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Tax Reports & Statutory Filings
          </h1>
          {institution && (
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>{institution.name}</span>
              {institution.gstin && <span className="text-indigo-400 font-mono">({institution.gstin})</span>}
            </span>
          )}
        </div>

        {/* Export CSV Button */}
        <div>
          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            <FileDown className="w-3.5 h-3.5 text-slate-500" />
            <span>{isExporting ? "Exporting..." : "Export CSV"}</span>
          </button>
        </div>
      </div>

      {/* Date Range & Preset Filter Bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-2.5 sm:p-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-700">Reporting Period:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(["All", "Today", "This Week", "This Month", "This Quarter", "This Year", "Custom"] as DatePreset[]).map(
            (preset) => (
              <button
                key={preset}
                onClick={() => {
                  setDatePreset(preset);
                  setPage(1);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer",
                  datePreset === preset
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-600"
                )}
              >
                {preset}
              </button>
            )
          )}
        </div>

        {datePreset === "Custom" && (
          <div className="flex items-center space-x-1.5 animate-in fade-in duration-200">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => {
                setCustomFrom(e.target.value);
                setPage(1);
              }}
              className="px-2 py-1 text-xs border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            />
            <span className="text-xs text-slate-400 font-bold">to</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => {
                setCustomTo(e.target.value);
                setPage(1);
              }}
              className="px-2 py-1 text-xs border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            />
          </div>
        )}
      </div>

      {/* Error Message Banner */}
      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-rose-800 text-xs font-medium animate-in fade-in duration-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => loadTaxReport()}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 bg-white border border-slate-100 rounded-2xl p-3" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 h-64 bg-white border border-slate-100 rounded-2xl" />
            <div className="h-64 bg-white border border-slate-100 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 h-64 bg-white border border-slate-100 rounded-2xl" />
            <div className="h-64 bg-white border border-slate-100 rounded-2xl" />
          </div>
        </div>
      ) : (
        <>
          {/* KPI Summary Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
            {/* Total Tax Liability */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="p-2 bg-violet-50 text-violet-600 rounded-xl flex-shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  Total Liability
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.totalTaxLiability || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.liabilityChange.isUp ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {summary?.liabilityChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.liabilityChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>

            {/* TDS Deducted */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-[9px] border border-emerald-100">
                TDS
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  TDS (10%)
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.tdsDeducted || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.tdsChange.isUp ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {summary?.tdsChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.tdsChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>

            {/* GST Output Tax */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-[9px] border border-blue-100">
                GST
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  GST Output (18%)
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.gstOutput || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.gstOutputChange.isUp ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {summary?.gstOutputChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.gstOutputChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>

            {/* GST Input Tax Credit */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl flex-shrink-0">
                <DollarSign className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  Input Credit (ITC)
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.gstInputCredit || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.gstInputChange.isUp ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {summary?.gstInputChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.gstInputChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>

            {/* Tax Settled / Paid */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="p-2 bg-teal-50 text-teal-600 rounded-xl flex-shrink-0">
                <Briefcase className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  Settled / Paid
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.taxPaid || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.taxPaidChange.isUp ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {summary?.taxPaidChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.taxPaidChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>

            {/* Net Pending Tax */}
            <div className="bg-white border border-slate-100 p-3 sm:p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-2.5">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl flex-shrink-0">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                  Net Pending Tax
                </p>
                <h3 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 leading-tight truncate">
                  {formatINR(summary?.pendingTax || 0)}
                </h3>
                <div
                  className={cn(
                    "flex items-center space-x-0.5 mt-0.5 text-[8px] sm:text-[9px] font-bold leading-tight",
                    summary?.pendingTaxChange.isUp ? "text-rose-600" : "text-emerald-600"
                  )}
                >
                  {summary?.pendingTaxChange.isUp ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  <span>{summary?.pendingTaxChange.pct || "0.0%"}</span>
                  <span className="text-slate-400 font-medium ml-0.5 hidden xl:inline">vs prior</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* ROW 1: Tax Liability Trend (Left) & Tax Summary (Right) */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Tax Liability Trend - Line Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    Tax Liability Trend
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Server-aggregated tax liability across {periodTrendType.toLowerCase()} intervals
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-3 text-[10px] font-bold text-slate-500">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-1 bg-indigo-600 rounded-full inline-block"></span>
                      <span>This Period</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-1 bg-indigo-300 rounded-full inline-block border-dashed"></span>
                      <span>Prior Year / Base</span>
                    </div>
                  </div>
                  <div className="relative">
                    <select
                      value={periodTrendType}
                      onChange={(e) => setPeriodTrendType(e.target.value as any)}
                      className="pl-2.5 pr-6 py-1 border border-slate-200 bg-white rounded-lg text-xs font-bold text-slate-700 focus:outline-none appearance-none cursor-pointer"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                    <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Line Chart Draw Area (SVG) */}
              <div className="h-[210px] w-full pt-1">
                <svg className="w-full h-full" viewBox="0 0 600 220" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="45" y1="20" x2="560" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="45" y1="55" x2="560" y2="55" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="45" y1="90" x2="560" y2="90" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="45" y1="125" x2="560" y2="125" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="45" y1="160" x2="560" y2="160" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="45" y1="195" x2="560" y2="195" stroke="#e2e8f0" strokeWidth="1.5" />

                  {/* Y Axis Labels */}
                  <text x="38" y="24" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    {Math.round((trends?.maxVal || 10000) / 1000)}K
                  </text>
                  <text x="38" y="59" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    {Math.round(((trends?.maxVal || 10000) * 0.8) / 1000)}K
                  </text>
                  <text x="38" y="94" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    {Math.round(((trends?.maxVal || 10000) * 0.6) / 1000)}K
                  </text>
                  <text x="38" y="129" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    {Math.round(((trends?.maxVal || 10000) * 0.4) / 1000)}K
                  </text>
                  <text x="38" y="164" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    {Math.round(((trends?.maxVal || 10000) * 0.2) / 1000)}K
                  </text>
                  <text x="38" y="199" textAnchor="end" className="text-[10px] font-bold fill-slate-400">
                    0
                  </text>

                  {/* X Axis Labels */}
                  {trends?.labels.map((lbl, idx) => (
                    <text
                      key={idx}
                      x={65 + (idx * 475) / 5}
                      y="215"
                      textAnchor="middle"
                      className="text-[10px] font-bold fill-slate-400"
                    >
                      {lbl}
                    </text>
                  ))}

                  {/* Last Period Data Path (Dotted) */}
                  <path
                    d={trends?.pathLast || "M 65 195 L 540 195"}
                    fill="none"
                    stroke="#a5b4fc"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />

                  {/* This Period Data Path */}
                  <path
                    d={trends?.pathThis || "M 65 195 L 540 195"}
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3.5"
                  />

                  {/* Interactive Dots for This Period */}
                  {trends?.pointsThis.map((dot, idx) => (
                    <circle
                      key={`this-${idx}`}
                      cx={dot.cx}
                      cy={dot.cy}
                      r="4.5"
                      fill="#4f46e5"
                      stroke="white"
                      strokeWidth="2"
                      className="hover:r-6 transition-all cursor-pointer"
                    >
                      <title>{`Liability: ₹${Math.round(dot.val).toLocaleString()}`}</title>
                    </circle>
                  ))}

                  {/* Interactive Dots for Last Period */}
                  {trends?.pointsLast.map((dot, idx) => (
                    <circle
                      key={`last-${idx}`}
                      cx={dot.cx}
                      cy={dot.cy}
                      r="4"
                      fill="#a5b4fc"
                      stroke="white"
                      strokeWidth="1.5"
                    >
                      <title>{`Base Comparison: ₹${Math.round(dot.val).toLocaleString()}`}</title>
                    </circle>
                  ))}
                </svg>
              </div>
            </div>

            {/* Tax Summary Side Card */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900">
                  Tax Summary <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase tracking-wide">({datePreset})</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Aggregated liability and settlements
                </p>
              </div>

              <div className="divide-y divide-slate-100 my-auto py-1">
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">Total Tax Liability</span>
                  <span className="text-slate-900 font-mono">{formatINR(summary?.totalTaxLiability || 0)}</span>
                </div>
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">Tax Settled / Paid</span>
                  <span className="text-emerald-600 font-mono">{formatINR(summary?.taxPaid || 0)}</span>
                </div>
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">Net Pending Tax</span>
                  <span className="text-rose-500 font-mono">{formatINR(summary?.pendingTax || 0)}</span>
                </div>
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">TDS Deducted (10%)</span>
                  <span className="text-slate-800 font-mono">{formatINR(summary?.tdsDeducted || 0)}</span>
                </div>
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">GST Payable</span>
                  <span className="text-slate-800 font-mono">{formatINR(summary?.netGstPayable || 0)}</span>
                </div>
                <div className="flex items-center justify-between py-2 text-xs font-bold">
                  <span className="text-slate-500 font-semibold">Advance Tax Paid</span>
                  <span className="text-slate-800 font-mono">{formatINR(summary?.advanceTax || 0)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* ROW 2: Tax Breakdown (Left) & Tax Compliance Overview (Right) */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Tax Breakdown & GST Tiles Combined Card */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    Tax Breakdown & GST Summary
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Statutory rate distribution & net GST payable calculation
                  </p>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide bg-slate-50 px-2 py-0.5 rounded-md">
                  {periodTrendType}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Donut & Legend (Left 5 Cols) */}
                <div className="md:col-span-5 flex items-center justify-between gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100/80">
                  {/* SVG Donut */}
                  <div className="relative w-22 h-22 flex items-center justify-center flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#e2e8f0" strokeWidth="11" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="#4f46e5"
                        strokeWidth="11.5"
                        strokeDasharray="251.2"
                        strokeDashoffset={breakdown.find((b) => b.type.includes("GST"))?.offset ?? 251.2}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="11.5"
                        strokeDasharray="251.2"
                        strokeDashoffset={breakdown.find((b) => b.type.includes("TDS"))?.offset ?? 251.2}
                        className="rotate-[180deg] origin-center"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <p className="text-[10px] font-black text-slate-800 leading-none">
                        {(summary?.totalTaxLiability || 0) >= 100000
                          ? `₹${((summary?.totalTaxLiability || 0) / 100000).toFixed(1)}L`
                          : `₹${((summary?.totalTaxLiability || 0) / 1000).toFixed(1)}K`}
                      </p>
                      <p className="text-[7px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</p>
                    </div>
                  </div>

                  {/* Legend list */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 gap-1.5">
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span className="w-2 h-2 bg-[#4f46e5] rounded-full flex-shrink-0"></span>
                        <span className="truncate">GST (18%)</span>
                      </div>
                      <span className="font-mono text-slate-500">
                        {breakdown.find((b) => b.type.includes("GST"))?.percentage ?? 0}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 gap-1.5">
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span className="w-2 h-2 bg-[#10b981] rounded-full flex-shrink-0"></span>
                        <span className="truncate">TDS (10%)</span>
                      </div>
                      <span className="font-mono text-slate-500">
                        {breakdown.find((b) => b.type.includes("TDS"))?.percentage ?? 0}%
                      </span>
                    </div>
                    <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                      <span>Taxable Sales</span>
                      <span className="text-slate-800 font-bold font-mono">{formatINR(summary?.totalSales || 0)}</span>
                    </div>
                  </div>
                </div>

                {/* GST 4 Metric Tiles (Right 7 Cols) */}
                <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-2.5 text-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">
                      Total Sales (Taxable)
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-800 mt-0.5 block font-mono">
                      {formatINR(summary?.totalSales || 0)}
                    </span>
                  </div>
                  <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-2.5 text-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">
                      Output Tax (18%)
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-800 mt-0.5 block font-mono">
                      {formatINR(summary?.gstOutput || 0)}
                    </span>
                  </div>
                  <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-2.5 text-center">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">
                      Input Tax Credit
                    </span>
                    <span className="text-xs sm:text-sm font-black text-slate-800 mt-0.5 block font-mono">
                      {formatINR(summary?.gstInputCredit || 0)}
                    </span>
                  </div>
                  <div className="bg-rose-50/50 border border-rose-100/80 rounded-xl p-2.5 text-center">
                    <span className="text-[8px] font-bold text-rose-500 uppercase tracking-wider block">
                      Net GST Payable
                    </span>
                    <span className="text-xs sm:text-sm font-black text-rose-600 mt-0.5 block font-mono">
                      {formatINR(summary?.netGstPayable || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tax Compliance Overview (Right) */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-slate-900">
                  Tax Compliance Overview
                </h3>
                <p className="text-[10px] text-slate-400 font-medium">
                  Statutory record status & filing timeliness
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 my-auto py-1">
                {/* SVG circular progress */}
                <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeDasharray="251.2"
                      strokeDashoffset={compliance?.onTimeOffset ?? 251.2}
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#eab308"
                      strokeWidth="12"
                      strokeDasharray="251.2"
                      strokeDashoffset={compliance?.lateOffset ?? 251.2}
                      className="rotate-[240deg] origin-center"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke="#6366f1"
                      strokeWidth="12"
                      strokeDasharray="251.2"
                      strokeDashoffset={compliance?.pendingOffset ?? 251.2}
                      className="rotate-[300deg] origin-center"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-black text-slate-800 leading-none">{compliance?.total || 0}</span>
                    <span className="text-[7px] text-slate-400 font-bold uppercase leading-none mt-0.5">Records</span>
                  </div>
                </div>

                {/* Legends */}
                <div className="flex-1 space-y-1.5 pl-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2 h-2 bg-[#10b981] rounded-full"></span>
                      <span>Settled</span>
                    </div>
                    <span className="text-slate-500 font-mono">
                      {compliance?.onTimeCount || 0} (
                      {(compliance?.total || 0) > 0
                        ? (((compliance?.onTimeCount || 0) / compliance!.total) * 100).toFixed(0)
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2 h-2 bg-[#eab308] rounded-full"></span>
                      <span>Overdue</span>
                    </div>
                    <span className="text-slate-500 font-mono">
                      {compliance?.lateCount || 0} (
                      {(compliance?.total || 0) > 0
                        ? (((compliance?.lateCount || 0) / compliance!.total) * 100).toFixed(0)
                        : 0}
                      %)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2 h-2 bg-[#6366f1] rounded-full"></span>
                      <span>Pending</span>
                    </div>
                    <span className="text-slate-500 font-mono">
                      {compliance?.pendingCount || 0} (
                      {(compliance?.total || 0) > 0
                        ? (((compliance?.pendingCount || 0) / compliance!.total) * 100).toFixed(0)
                        : 0}
                      %)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* ROW 3: Tax Transactions & Filings (Left) & Upcoming Statutory Deadlines (Right) */}
          {/* ========================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Tax Transactions Table (Left 2 Cols) */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
              <div>
                {/* Table Header & Toolbar */}
                <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h3 className="text-xs sm:text-sm font-black text-slate-900">
                      Tax Transactions & Filings
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium">
                      Authoritative GST and TDS records queried with tenant isolation
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Search Input */}
                    <div className="relative min-w-[170px]">
                      <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search ID, student, details..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setPage(1);
                        }}
                        className="w-full pl-7 pr-2.5 py-1 border border-slate-200 bg-slate-50/50 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 focus:bg-white transition-all"
                      />
                    </div>

                    {/* Type Filter */}
                    <div className="relative">
                      <select
                        value={taxType}
                        onChange={(e) => {
                          setTaxType(e.target.value as any);
                          setPage(1);
                        }}
                        className="pl-2 pr-6 py-1 border border-slate-200 bg-white rounded-lg text-xs font-bold text-slate-700 focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="All">All Types</option>
                        <option value="GST (Output)">GST (Output)</option>
                        <option value="GST (Input Credit)">GST (Input Credit)</option>
                        <option value="TDS">TDS</option>
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                      <select
                        value={status}
                        onChange={(e) => {
                          setStatus(e.target.value as any);
                          setPage(1);
                        }}
                        className="pl-2 pr-6 py-1 border border-slate-200 bg-white rounded-lg text-xs font-bold text-slate-700 focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Paid">Paid</option>
                        <option value="Received">Received</option>
                        <option value="Pending">Pending</option>
                        <option value="Adjusted">Adjusted</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto w-full">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-4">Transaction ID</th>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Tax Type</th>
                        <th className="py-2.5 px-4">Particulars</th>
                        <th className="py-2.5 px-4 text-right">Taxable</th>
                        <th className="py-2.5 px-4 text-right">Tax Amount</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-slate-400">
                            <p className="text-xs font-bold text-slate-600">No tax transactions found</p>
                            <p className="text-[11px] text-slate-400 mt-0.5 max-w-sm mx-auto">
                              {searchQuery || taxType !== "All" || status !== "All" || datePreset !== "All"
                                ? "No accounting records matched your active filters for this tenant."
                                : "Record invoices, collections, or institutional expenses to view real-time tax accounting."}
                            </p>
                          </td>
                        </tr>
                      ) : (
                        transactions.map((row, index) => (
                          <tr key={row.keyId || `${row.id}-${index}`} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-2.5 px-4 font-bold text-slate-800 text-[11px] font-mono">{row.id}</td>
                            <td className="py-2.5 px-4 text-slate-500 text-[11px]">{row.date}</td>
                            <td className="py-2.5 px-4 text-[11px] font-semibold text-slate-700">{row.type}</td>
                            <td className="py-2.5 px-4 text-slate-600 text-[11px] max-w-[160px] truncate" title={row.particulars}>
                              {row.particulars}
                            </td>
                            <td className="py-2.5 px-4 text-slate-700 font-semibold text-[11px] text-right font-mono">
                              {formatINR(row.taxableAmount)}
                            </td>
                            <td className="py-2.5 px-4 text-slate-900 font-bold text-[11px] text-right font-mono">
                              {formatINR(row.amount)}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              <span className={cn("px-2 py-0.5 text-[9px] font-bold rounded-md inline-block", row.statusClass)}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination Footer */}
              <div className="p-3 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  Showing {pagination.totalCount === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1} to{" "}
                  {Math.min(pagination.page * pagination.pageSize, pagination.totalCount)} of {pagination.totalCount} entries
                </span>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={pagination.page === 1}
                      className="p-1 border border-slate-200 bg-white rounded-md text-slate-500 hover:bg-slate-50 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    {[...Array(pagination.totalPages)].map((_, i) => {
                      const pageNum = i + 1;
                      if (
                        pagination.totalPages > 5 &&
                        Math.abs(pageNum - pagination.page) > 2 &&
                        pageNum !== 1 &&
                        pageNum !== pagination.totalPages
                      ) {
                        return null;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={cn(
                            "w-6 h-6 flex items-center justify-center rounded-md text-[11px] font-bold transition-all cursor-pointer",
                            pagination.page === pageNum
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "hover:bg-slate-100 text-slate-600"
                          )}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={pagination.page === pagination.totalPages}
                      className="p-1 border border-slate-200 bg-white rounded-md text-slate-500 hover:bg-slate-50 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="relative">
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      className="pl-2 pr-6 py-0.5 border border-slate-200 bg-white rounded-md text-xs font-bold text-slate-700 focus:outline-none appearance-none cursor-pointer"
                    >
                      <option value={5}>5 / page</option>
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                      <option value={50}>50 / page</option>
                    </select>
                    <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Statutory Deadlines (Right 1 Col) */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    Upcoming Statutory Deadlines
                  </h3>
                  <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100/60">
                    Active
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Statutory GST and TDS filing reminders
                </p>
              </div>

              <div className="space-y-2 my-auto">
                {deadlines.map((dl) => (
                  <div
                    key={dl.name}
                    className="flex items-center justify-between bg-slate-50/70 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <h5 className="text-[11px] font-bold text-slate-800">
                        {dl.name} <span className="text-[9px] font-medium text-slate-400">({dl.type})</span>
                      </h5>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5 flex items-center space-x-1">
                        <CalendarDays className="w-2.5 h-2.5 inline text-slate-400" />
                        <span>{dl.dueDate}</span>
                      </p>
                    </div>
                    <span
                      className={cn(
                        "px-2 py-0.5 text-[9px] font-black rounded-md border",
                        dl.isUrgent
                          ? "bg-rose-50 text-rose-700 border-rose-200/60"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                      )}
                    >
                      {dl.daysLeft} Days Left
                    </span>
                  </div>
                ))}
              </div>

              {/* Compliance hint note */}
              <div className="bg-indigo-50/50 border border-indigo-100/60 rounded-xl p-2.5 flex items-start space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0 mt-0.5" />
                <p className="text-[9px] text-indigo-900 font-medium leading-relaxed">
                  Regular reconciliation prevents GST interest penalties. Always verify GSTR-2B before claiming input credits.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}