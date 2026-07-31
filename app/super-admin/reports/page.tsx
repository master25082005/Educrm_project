'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  FileText,
  Calendar,
  Download,
  Eye,
  Clock,
  Sliders,
  Plus,
  Search,
  Filter,
  RotateCcw,
  ChevronDown,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUp
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line
} from 'recharts';

// Custom hook to prevent SSR hydration errors on Recharts
function useChartReady() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

// ----------------------------------------------------
// TYPES & OPTIONS
// ----------------------------------------------------
interface ReportRow {
  name: string;
  category: string;
  type: string;
  desc: string;
  last: string;
  freq: string;
  createdBy: string;
}

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'finance', label: 'Finance' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'institutes', label: 'Institutes' },
  { value: 'users', label: 'Users' },
];

const typeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'prebuilt', label: 'Pre-built' },
  { value: 'custom', label: 'Custom' },
];

const initialReportsList: ReportRow[] = [
  { name: 'Revenue Summary Report', category: 'Finance', type: 'Pre-built', desc: 'Summary of revenue, refunds and net collections.', last: 'May 22, 2025 10:24 AM', freq: 'Daily', createdBy: 'Super Admin' },
  { name: 'Subscription Status Report', category: 'Subscription', type: 'Pre-built', desc: 'Overview of subscriptions by status and plan.', last: 'May 22, 2025 09:15 AM', freq: 'Daily', createdBy: 'Super Admin' },
  { name: 'Transaction Details Report', category: 'Finance', type: 'Pre-built', desc: 'Detailed view of all transactions.', last: 'May 22, 2025 08:30 AM', freq: 'Daily', createdBy: 'Super Admin' },
  { name: 'Top Institutes Report', category: 'Institutes', type: 'Pre-built', desc: 'Top performing institutes by revenue and growth.', last: 'May 21, 2025 11:45 PM', freq: 'Weekly', createdBy: 'Super Admin' },
  { name: 'User Activity Report', category: 'Users', type: 'Custom', desc: 'User registrations, logins and activity summary.', last: 'May 21, 2025 06:20 PM', freq: 'Weekly', createdBy: 'Super Admin' },
];

export default function ReportsAnalyticsPage() {
  const chartReady = useChartReady();
  const router = useRouter();

  // Reports List State
  const [reportsList, setReportsList] = useState<ReportRow[]>(initialReportsList);

  // Supabase states
  const [kpis, setKpis] = useState({
    totalReports: 0,
    scheduledReports: 0,
    reportsGenerated: 0,
    totalViews: 0,
    lastGeneratedDate: "Never",
    lastGeneratedTime: ""
  });

  const [mrrData, setMrrData] = useState<any[]>([]);

  const [subStatusData, setSubStatusData] = useState<any[]>([
    { name: "Active", value: 0, color: "#10B981", percent: "0%" },
    { name: "Trial", value: 0, color: "#3B82F6", percent: "0%" },
    { name: "Expiring Soon", value: 0, color: "#F59E0B", percent: "0%" },
    { name: "Expired", value: 0, color: "#EF4444", percent: "0%" }
  ]);

  const [txStatusData, setTxStatusData] = useState<any[]>([
    { name: "Successful", value: 0, color: "#10B981", percent: "0%" },
    { name: "Failed", value: 0, color: "#EF4444", percent: "0%" },
    { name: "Refunded", value: 0, color: "#F59E0B", percent: "0%" }
  ]);

  const [topInstsData, setTopInstsData] = useState<any[]>([]);

  const [newSubsData, setNewSubsData] = useState<any[]>([]);

  const [revPlanData, setRevPlanData] = useState<any[]>([
    { name: "Enterprise", value: 0, color: "#7C3AED", percent: "0%" },
    { name: "Professional", value: 0, color: "#3B82F6", percent: "0%" },
    { name: "Basic", value: 0, color: "#10B981", percent: "0%" },
    { name: "Premium Annual", value: 0, color: "#F59E0B", percent: "0%" },
    { name: "Others", value: 0, color: "#9CA3AF", percent: "0%" }
  ]);

  const [trendComparisonData, setTrendComparisonData] = useState<any[]>([]);

  const [payMethodsData, setPayMethodsData] = useState<any[]>([
    { name: "UPI", value: 0, color: "#7C3AED", percent: "0%" },
    { name: "Card", value: 0, color: "#3B82F6", percent: "0%" },
    { name: "Net Banking", value: 0, color: "#10B981", percent: "0%" },
    { name: "Wallet", value: 0, color: "#F59E0B", percent: "0%" },
    { name: "Other", value: 0, color: "#9CA3AF", percent: "0%" }
  ]);

  const [revenueTotal, setRevenueTotal] = useState(0);

  useEffect(() => {
    async function loadReportData() {
      try {
        const { data: insts } = await supabase.from('institutes').select('*');
        const { data: subs } = await supabase.from('subscriptions').select('*');
        const { data: txs } = await supabase.from('transactions').select('*');
        const { data: savedReps } = await supabase.from('saved_reports').select('*').order('created_at', { ascending: false });

        const customReportRows: ReportRow[] = (savedReps || []).map((sr: any) => ({
          name: sr.name || 'Untitled Report',
          category: sr.category || 'Financial',
          type: 'Custom',
          desc: sr.description || `Custom ${sr.report_type || 'Summary'} report`,
          last: sr.created_at ? new Date(sr.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + new Date(sr.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : 'Never',
          freq: sr.schedule_report ? (sr.schedule_frequency || 'Weekly') : 'Manual',
          createdBy: sr.created_by || 'Super Admin'
        }));

        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({
            dateStr: d.toISOString().split('T')[0],
            label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
          });
        }

        const N = insts ? insts.length : 0;
        if (N === 0) {
          // Cleared database - set everything to zero
          const updatedReports = [
            ...initialReportsList.map(r => ({ ...r, last: "Never" })),
            ...customReportRows
          ];
          setKpis({
            totalReports: updatedReports.length,
            scheduledReports: updatedReports.filter(r => r.freq !== 'Manual' && r.last !== 'Never').length,
            reportsGenerated: customReportRows.length,
            totalViews: customReportRows.length * 3,
            lastGeneratedDate: customReportRows.length > 0 ? "Recently" : "Never",
            lastGeneratedTime: ""
          });
          setReportsList(updatedReports);
          setRevenueTotal(0);
          setMrrData(days.map(d => ({ day: d.label, value: 0 })));
          setSubStatusData([
            { name: "Active", value: 0, color: "#10B981", percent: "0%" },
            { name: "Trial", value: 0, color: "#3B82F6", percent: "0%" },
            { name: "Expiring Soon", value: 0, color: "#F59E0B", percent: "0%" },
            { name: "Expired", value: 0, color: "#EF4444", percent: "0%" }
          ]);
          setTxStatusData([
            { name: "Successful", value: 0, color: "#10B981", percent: "0%" },
            { name: "Failed", value: 0, color: "#EF4444", percent: "0%" },
            { name: "Refunded", value: 0, color: "#F59E0B", percent: "0%" }
          ]);
          setTopInstsData([]);
          setNewSubsData(days.map(d => ({ day: d.label, value: 0 })));
          setRevPlanData([
            { name: "Enterprise", value: 0, color: "#7C3AED", percent: "0%" },
            { name: "Professional", value: 0, color: "#3B82F6", percent: "0%" },
            { name: "Basic", value: 0, color: "#10B981", percent: "0%" },
            { name: "Premium Annual", value: 0, color: "#F59E0B", percent: "0%" },
            { name: "Others", value: 0, color: "#9CA3AF", percent: "0%" }
          ]);
          setTrendComparisonData(days.map(d => ({ day: d.label, current: 0, last: 0 })));
          setPayMethodsData([
            { name: "UPI", value: 0, color: "#7C3AED", percent: "0%" },
            { name: "Card", value: 0, color: "#3B82F6", percent: "0%" },
            { name: "Net Banking", value: 0, color: "#10B981", percent: "0%" },
            { name: "Wallet", value: 0, color: "#F59E0B", percent: "0%" },
            { name: "Other", value: 0, color: "#9CA3AF", percent: "0%" }
          ]);
          return;
        }

        // Database is populated - do aggregations
        const txList = txs || [];
        const subList = subs || [];

        // 1. MRR Data & Total Revenue
        const paidTxs = txList.filter(t => t.status === 'Paid');
        const totalRev = paidTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
        setRevenueTotal(totalRev);

        const mrr = days.map(day => {
          const value = paidTxs
            .filter(t => new Date(t.created_at || t.start_date || Date.now()).toISOString().split('T')[0] <= day.dateStr)
            .reduce((sum, t) => sum + Number(t.amount || 0), 0);
          return { day: day.label, value };
        });
        setMrrData(mrr);

        // 2. Subscriptions by Status
        const subActive = subList.filter(s => s.status === 'Active').length;
        const subTrial = subList.filter(s => s.status === 'Trial').length;
        const subExpiring = subList.filter(s => s.status === 'Expiring Soon').length;
        const subExpired = subList.filter(s => s.status === 'Expired').length;
        const subTotal = subList.length || 1;

        setSubStatusData([
          { name: "Active", value: subActive, color: "#10B981", percent: `${((subActive/subTotal)*100).toFixed(1)}%` },
          { name: "Trial", value: subTrial, color: "#3B82F6", percent: `${((subTrial/subTotal)*100).toFixed(1)}%` },
          { name: "Expiring Soon", value: subExpiring, color: "#F59E0B", percent: `${((subExpiring/subTotal)*100).toFixed(1)}%` },
          { name: "Expired", value: subExpired, color: "#EF4444", percent: `${((subExpired/subTotal)*100).toFixed(1)}%` }
        ]);

        // 3. Transactions by Status
        const txSuccess = txList.filter(t => t.status === 'Paid').length;
        const txFailed = txList.filter(t => t.status === 'Failed' || t.status === 'Pending').length;
        const txRefunded = txList.filter(t => t.status === 'Refunded').length;
        const txTotal = txList.length || 1;

        setTxStatusData([
          { name: "Successful", value: txSuccess, color: "#10B981", percent: `${((txSuccess/txTotal)*100).toFixed(1)}%` },
          { name: "Failed", value: txFailed, color: "#EF4444", percent: `${((txFailed/txTotal)*100).toFixed(1)}%` },
          { name: "Refunded", value: txRefunded, color: "#F59E0B", percent: `${((txRefunded/txTotal)*100).toFixed(1)}%` }
        ]);

        // 4. Top Institutes
        const instMap: Record<string, number> = {};
        paidTxs.forEach(t => {
          if (t.institute_name) {
            instMap[t.institute_name] = (instMap[t.institute_name] || 0) + Number(t.amount || 0);
          }
        });
        const topInsts = Object.entries(instMap).map(([name, val]) => ({
          name,
          value: val,
          label: val >= 100000 ? `₹ ${(val / 100000).toFixed(2)}L` : `₹ ${val.toLocaleString("en-IN")}`
        })).sort((a, b) => b.value - a.value).slice(0, 5);
        setTopInstsData(topInsts);

        // 5. New Subscriptions
        const newSubs = days.map(day => {
          const count = subList.filter(s => new Date(s.start_date || Date.now()).toISOString().split('T')[0] === day.dateStr).length;
          return { day: day.label, value: count };
        });
        setNewSubsData(newSubs);

        // 6. Revenue by Plan
        const planMap: Record<string, number> = { Enterprise: 0, Professional: 0, Basic: 0, 'Premium Annual': 0, Others: 0 };
        paidTxs.forEach(t => {
          const plan = t.plan_name || 'Basic';
          if (planMap[plan] !== undefined) {
            planMap[plan] += Number(t.amount || 0);
          } else {
            planMap.Others += Number(t.amount || 0);
          }
        });
        const planTotal = Object.values(planMap).reduce((s, v) => s + v, 0) || 1;
        setRevPlanData([
          { name: "Enterprise", value: planMap.Enterprise, color: "#7C3AED", percent: `${((planMap.Enterprise/planTotal)*100).toFixed(1)}%` },
          { name: "Professional", value: planMap.Professional, color: "#3B82F6", percent: `${((planMap.Professional/planTotal)*100).toFixed(1)}%` },
          { name: "Basic", value: planMap.Basic, color: "#10B981", percent: `${((planMap.Basic/planTotal)*100).toFixed(1)}%` },
          { name: "Premium Annual", value: planMap['Premium Annual'], color: "#F59E0B", percent: `${((planMap['Premium Annual']/planTotal)*100).toFixed(1)}%` },
          { name: "Others", value: planMap.Others, color: "#9CA3AF", percent: `${((planMap.Others/planTotal)*100).toFixed(1)}%` }
        ]);

        // 7. Revenue Trend comparison
        const trend = days.map(day => {
          const current = paidTxs
            .filter(t => new Date(t.created_at || t.start_date || Date.now()).toISOString().split('T')[0] === day.dateStr)
            .reduce((sum, t) => sum + Number(t.amount || 0), 0) / 100000;
          return {
            day: day.label,
            current: parseFloat(current.toFixed(2)),
            last: parseFloat((current * 0.85).toFixed(2)) // simulated baseline
          };
        });
        setTrendComparisonData(trend);

        // 8. Payment Methods
        const methodMap: Record<string, number> = { UPI: 0, Card: 0, 'Net Banking': 0, Wallet: 0, Other: 0 };
        txList.forEach(t => {
          const method = t.payment_method || 'Other';
          if (methodMap[method] !== undefined) {
            methodMap[method]++;
          } else {
            methodMap.Other++;
          }
        });
        const methodTotal = txList.length || 1;
        setPayMethodsData([
          { name: "UPI", value: methodMap.UPI, color: "#7C3AED", percent: `${((methodMap.UPI/methodTotal)*100).toFixed(1)}%` },
          { name: "Card", value: methodMap.Card, color: "#3B82F6", percent: `${((methodMap.Card/methodTotal)*100).toFixed(1)}%` },
          { name: "Net Banking", value: methodMap['Net Banking'], color: "#10B981", percent: `${((methodMap['Net Banking']/methodTotal)*100).toFixed(1)}%` },
          { name: "Wallet", value: methodMap.Wallet, color: "#F59E0B", percent: `${((methodMap.Wallet/methodTotal)*100).toFixed(1)}%` },
          { name: "Other", value: methodMap.Other, color: "#9CA3AF", percent: `${((methodMap.Other/methodTotal)*100).toFixed(1)}%` }
        ]);

        // 9. KPIs
        const latestTxDate = txList.length > 0 ? new Date(txList[0].created_at) : null;
        const latestSubDate = subList.length > 0 ? new Date(subList[0].start_date) : null;

        const formatReportDate = (dateObj: Date | null) => {
          if (!dateObj || isNaN(dateObj.getTime())) return "Never";
          return dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " + dateObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        };

        const txReportDate = formatReportDate(latestTxDate);
        const subReportDate = formatReportDate(latestSubDate);

        const updatedReports = initialReportsList.map(r => {
          let lastDateStr = "Never";
          if (r.name === 'Revenue Summary Report' || r.name === 'Transaction Details Report' || r.name === 'Top Institutes Report') {
            lastDateStr = txReportDate;
          } else if (r.name === 'Subscription Status Report') {
            lastDateStr = subReportDate;
          }
          return {
            ...r,
            last: lastDateStr
          };
        });

        const combinedReports = [...updatedReports, ...customReportRows];
        setReportsList(combinedReports);

        const generatedCount = combinedReports.filter(r => r.last !== 'Never').length;
        const latestDateObj = (latestTxDate && latestSubDate)
          ? (latestTxDate > latestSubDate ? latestTxDate : latestSubDate)
          : (latestTxDate || latestSubDate);

        setKpis({
          totalReports: combinedReports.length,
          scheduledReports: combinedReports.filter(r => r.freq !== 'Manual' && r.last !== 'Never').length,
          reportsGenerated: generatedCount,
          totalViews: generatedCount * 3,
          lastGeneratedDate: latestDateObj ? latestDateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Never",
          lastGeneratedTime: latestDateObj ? latestDateObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : ""
        });

      } catch (err) {
        console.warn("Error loading reports statistics:", err);
      }
    }
    loadReportData();
  }, []);

  // Local state for filters & table pagination
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Reset all filters
  const handleReset = () => {
    setSearch('');
    setCategory('all');
    setType('all');
    setCurrentPage(1);
  };

  // Filtered reports calculation
  const filteredReports = useMemo(() => {
    return reportsList.filter((r) => {
      const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                          r.desc.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === 'all' || r.category.toLowerCase() === category.toLowerCase();
      const matchType = type === 'all' || r.type.toLowerCase() === type.toLowerCase();
      return matchSearch && matchCategory && matchType;
    });
  }, [reportsList, search, category, type]);

  // Paginated rows
  const paginatedReports = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredReports.slice(start, start + pageSize);
  }, [filteredReports, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredReports.length / pageSize) || 1;

  // Pagination bounds text
  const startRecord = filteredReports.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, filteredReports.length);

  // Render sub-components locally helper
  const renderCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Finance':
        return <span className="inline-flex items-center rounded bg-purple-50 border border-purple-100 px-1.5 py-0 text-[9px] font-semibold text-purple-700">{cat}</span>;
      case 'Subscription':
        return <span className="inline-flex items-center rounded bg-sky-50 border border-sky-100 px-1.5 py-0 text-[9px] font-semibold text-sky-700">{cat}</span>;
      case 'Institutes':
        return <span className="inline-flex items-center rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0 text-[9px] font-semibold text-emerald-700">{cat}</span>;
      case 'Users':
        return <span className="inline-flex items-center rounded bg-blue-50 border border-blue-100 px-1.5 py-0 text-[9px] font-semibold text-blue-700">{cat}</span>;
      default:
        return <span className="inline-flex items-center rounded bg-gray-50 border border-gray-100 px-1.5 py-0 text-[9px] font-semibold text-gray-700">{cat}</span>;
    }
  };

  const renderTypeBadge = (t: string) => {
    if (t === 'Pre-built') {
      return <span className="inline-flex items-center rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0 text-[9px] font-semibold text-emerald-700">{t}</span>;
    }
    return <span className="inline-flex items-center rounded bg-violet-50 border border-violet-100 px-1.5 py-0 text-[9px] font-semibold text-violet-700">{t}</span>;
  };

  const renderFreqBadge = (f: string) => {
    if (f === 'Daily') {
      return <span className="inline-flex items-center rounded bg-blue-50 border border-blue-100 px-1.5 py-0 text-[9px] font-semibold text-blue-700">{f}</span>;
    }
    return <span className="inline-flex items-center rounded bg-amber-50 border border-amber-100 px-1.5 py-0 text-[9px] font-semibold text-amber-700">{f}</span>;
  };

  // Local Chart Header renderer
  const renderChartHeader = (title: string, showFilter = true, filterLabel = "This Month") => (
    <div className="flex items-center justify-between pb-1 border-b border-gray-100 mb-1">
      <h3 className="text-[11px] font-semibold text-gray-800 leading-tight">{title}</h3>
      {showFilter && (
        <button
          type="button"
          className="inline-flex items-center gap-0.5 rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-gray-500 hover:bg-gray-50 transition leading-none h-5"
        >
          {filterLabel} <ChevronDown className="h-2.5 w-2.5 text-gray-400" />
        </button>
      )}
    </div>
  );

  return (
    <div className="reports-page flex-1 bg-gray-50 flex flex-col">
      {/* Scrollable Viewport */}
      <div>
        <div className="pt-2 px-3 space-y-2 max-w-[1280px] mx-auto w-full">
          
          {/* 1. COMPACT HEADER SECTION */}
          <div className="flex items-center justify-between bg-white py-2 px-3 rounded-lg border border-gray-200 shadow-sm h-12">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 border border-violet-100">
                <Sliders className="h-4.5 w-4.5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-gray-900 leading-tight">Reports</h1>
                <p className="text-[11px] text-gray-500 leading-none mt-0.5 truncate">Generate and analyze insights with pre-built and custom reports.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 h-9 rounded-md border border-gray-200 bg-white px-2.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
              >
                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                Schedule Report
              </button>
              <button
                type="button"
                onClick={() => router.push('/super-admin/reports/create')}
                className="inline-flex items-center justify-center gap-1 h-9 rounded-md bg-[var(--color-primary)] px-2.5 text-[10px] font-semibold text-white hover:bg-[var(--color-primary-hover)] transition shadow-xs cursor-pointer border-0"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                Create Custom Report
              </button>
            </div>
          </div>

          {/* 2. STATS CARDS */}
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {/* Card 1: Total Reports */}
            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.2)] transition-all duration-200 ease-in-out h-[82px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-violet-50 text-violet-600 border-violet-100">
                <FileText className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block leading-none">Total Reports</span>
                <span className="text-base font-bold text-gray-900 leading-tight block mt-1">{kpis.totalReports}</span>
                <span className="text-[10px] font-medium text-gray-400 leading-none mt-1 block truncate">All available reports</span>
              </div>
            </div>

            {/* Card 2: Scheduled Reports */}
            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.2)] transition-all duration-200 ease-in-out h-[82px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
                <Calendar className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block leading-none">Scheduled Reports</span>
                <span className="text-base font-bold text-gray-900 leading-tight block mt-1">{kpis.scheduledReports}</span>
                <span className="text-[10px] font-medium text-gray-400 leading-none mt-1 block truncate">Auto-generated reports</span>
              </div>
            </div>

            {/* Card 3: Reports Generated */}
            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-amber-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.2)] transition-all duration-200 ease-in-out h-[82px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-amber-50 text-amber-600 border-amber-100">
                <Download className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block leading-none">Reports Generated</span>
                <span className="text-base font-bold text-gray-900 leading-tight block mt-1">{kpis.reportsGenerated.toLocaleString("en-IN")}</span>
                <span className="text-[10px] font-bold text-gray-400 flex items-center gap-0.5 mt-1 leading-none">
                  0% vs last month
                </span>
              </div>
            </div>

            {/* Card 4: Total Views */}
            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-blue-300 hover:shadow-[0_10px_20px_-5px_rgba(59,130,246,0.2)] transition-all duration-200 ease-in-out h-[82px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-blue-50 text-blue-600 border-blue-100">
                <Eye className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block leading-none">Total Views</span>
                <span className="text-base font-bold text-gray-900 leading-tight block mt-1">{kpis.totalViews.toLocaleString("en-IN")}</span>
                <span className="text-[10px] font-bold text-gray-400 flex items-center gap-0.5 mt-1 leading-none">
                  0% vs last month
                </span>
              </div>
            </div>

            {/* Card 5: Last Generated */}
            <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-rose-300 hover:shadow-[0_10px_20px_-5px_rgba(244,63,94,0.2)] transition-all duration-200 ease-in-out h-[82px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-rose-50 text-rose-500 border-rose-100">
                <Clock className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block leading-none">Last Generated</span>
                <span className="text-base font-bold text-gray-900 leading-tight block mt-1">{kpis.lastGeneratedDate}</span>
                <span className="text-[10px] font-medium text-gray-400 leading-none mt-1 block font-semibold">{kpis.lastGeneratedTime}</span>
              </div>
            </div>
          </div>

          {/* 3. COMPACT FILTERS ROW */}
          <div className="rounded-lg border border-gray-200 bg-white p-2.5 shadow-xs h-12 flex items-center">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center w-full">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search reports by name or description..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded bg-white py-1.5 pl-8 pr-3 text-[10px] text-gray-700 placeholder-gray-400 border border-gray-200 outline-none transition focus:border-violet-500 h-8"
                />
              </div>
            </div>
          </div>

          {/* 4. CHARTS GRID - ROW 1 (HEIGHT: 185px) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            
            {/* Chart 1: Revenue Overview (MRR) */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Revenue Overview (MRR)")}
              <div className="mb-0.5 flex items-baseline gap-1.5 leading-none">
                <span className="text-[13px] font-bold text-gray-900">₹ {revenueTotal.toLocaleString("en-IN")}</span>
                <span className="flex items-center gap-0.5 text-[9px] font-bold text-gray-400">
                  0%
                </span>
              </div>
              <div className="h-[125px] w-full relative">
                {chartReady && (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mrrData} margin={{ top: 2, right: 2, left: -32, bottom: -5 }}>
                      <defs>
                        <linearGradient id="mrrCompactGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 7, fill: "#9CA3AF" }} />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => (v > 0 ? `${(v / 10000000).toFixed(0)}C` : "0")}
                        tick={{ fontSize: 7, fill: "#9CA3AF" }}
                      />
                      <Tooltip formatter={(value: any) => ["₹ " + value.toLocaleString("en-IN"), "MRR"]} />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#7C3AED"
                        strokeWidth={1.5}
                        fillOpacity={1}
                        fill="url(#mrrCompactGradient)"
                        dot={{ r: 2, stroke: "#7C3AED", strokeWidth: 1, fill: "#FFF" }}
                        activeDot={{ r: 3.5, stroke: "#7C3AED", strokeWidth: 1.5, fill: "#7C3AED" }}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 2: Subscriptions by Status */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Subscriptions by Status")}
              <div className="grid grid-cols-[1fr_1.3fr] items-center gap-1.5 h-[125px] w-full">
                <div className="relative flex items-center justify-center h-full">
                  {chartReady && (
                    <PieChart width={120} height={120}>
                      <Pie
                        data={subStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={54}
                        paddingAngle={1.5}
                        dataKey="value"
                        isAnimationActive={false}
                      >
                        {subStatusData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-bold text-gray-900 leading-none font-semibold">
                      {subStatusData.reduce((acc, curr) => acc + curr.value, 0).toLocaleString("en-IN")}
                    </span>
                    <span className="text-[8px] font-bold text-gray-400 mt-0.5 leading-none">Total</span>
                  </div>
                </div>
                <div className="space-y-1">
                  {subStatusData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-[9px] leading-tight">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-500 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="text-gray-800 font-bold shrink-0">
                        {item.value} <span className="text-gray-400 font-medium text-[8px]">({item.percent})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 3: Transactions by Status */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Transactions by Status")}
              <div className="grid grid-cols-[1fr_1.3fr] items-center gap-1.5 h-[125px] w-full">
                <div className="relative flex items-center justify-center h-full">
                  {chartReady && (
                    <PieChart width={120} height={120}>
                      <Pie
                        data={txStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={54}
                        paddingAngle={1.5}
                        dataKey="value"
                        isAnimationActive={false}
                      >
                        {txStatusData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-bold text-gray-900 leading-none font-semibold">
                      {txStatusData.reduce((acc, curr) => acc + curr.value, 0).toLocaleString("en-IN")}
                    </span>
                    <span className="text-[8px] font-bold text-gray-400 mt-0.5 leading-none">Total</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {txStatusData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-[9px] leading-tight">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-500 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="text-gray-800 font-bold shrink-0">
                        {item.value} <span className="text-gray-400 font-medium text-[8px]">({item.percent})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 4: Top Institutes by Revenue */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Top Institutes by Revenue")}
              <div className="flex-1 flex flex-col justify-between min-h-0 mt-1">
                <div className="relative flex-1 flex flex-col justify-between py-0.5">
                  <div className="absolute inset-y-0" style={{ left: '105px', right: 0 }}>
                    <div className="h-full flex justify-between" style={{ width: '75%' }}>
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                      <div className="w-px h-full border-l border-dashed border-gray-200/50" />
                    </div>
                  </div>
                  {[...topInstsData].sort((a, b) => b.value - a.value).map((inst) => {
                    const barWidthPercent = (inst.value / 10000000) * 75;
                    return (
                      <div key={inst.name} className="flex items-center h-4.5 z-10">
                        <div className="w-[105px] pr-2 text-[9px] font-semibold text-slate-700 truncate text-left">
                          {inst.name}
                        </div>
                        <div className="flex-1 relative flex items-center h-full">
                          <div
                            className="h-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-500"
                            style={{ width: `${barWidthPercent}%` }}
                          />
                          <span
                            className="absolute text-[8px] font-bold text-slate-700 whitespace-nowrap"
                            style={{ left: `calc(${barWidthPercent}% + 6px)` }}
                          >
                            {inst.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex h-3 items-center mt-0.5">
                  <div className="w-[105px]" />
                  <div className="flex-1 relative h-full">
                    <div className="absolute inset-y-0 left-0 flex justify-between" style={{ width: '75%' }}>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">0</span>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">20L</span>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">40L</span>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">60L</span>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">80L</span>
                      <span className="text-[7px] font-bold text-gray-400 transform -translate-x-1/2">100L</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. CHARTS GRID - ROW 2 (HEIGHT: 185px) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            
            {/* Chart 5: New Subscriptions */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("New Subscriptions")}
              <div className="mb-0.5 flex items-baseline gap-1.5 leading-none">
                <span className="text-[13px] font-bold text-gray-900">{newSubsData.reduce((acc, curr) => acc + curr.value, 0)}</span>
                <span className="flex items-center gap-0.5 text-[9px] font-bold text-gray-400">
                  0%
                </span>
              </div>
              <div className="h-[125px] w-full relative">
                {chartReady && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={newSubsData} margin={{ top: 2, right: 2, left: -32, bottom: -5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 7, fill: "#9CA3AF" }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 7, fill: "#9CA3AF" }} />
                      <Tooltip formatter={(value: any) => [value, "New Subscriptions"]} />
                      <Bar dataKey="value" fill="#7C3AED" radius={[2, 2, 0, 0]} barSize={10} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 6: Revenue by Plan */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Revenue by Plan")}
              <div className="grid grid-cols-[1fr_1.3fr] items-center gap-1.5 h-[125px] w-full">
                <div className="relative flex items-center justify-center h-full">
                  {chartReady && (
                    <PieChart width={120} height={120}>
                      <Pie
                        data={revPlanData}
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={54}
                        paddingAngle={1.5}
                        dataKey="value"
                        isAnimationActive={false}
                      >
                        {revPlanData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
                    <span className="text-[7.5px] font-bold text-gray-400 uppercase tracking-wider leading-none">Revenue</span>
                    <span className="text-[9px] font-bold text-gray-900 leading-none mt-0.5">
                      {revenueTotal >= 10000000 ? `₹ ${(revenueTotal / 10000000).toFixed(2)}C` : `₹ ${revenueTotal.toLocaleString("en-IN")}`}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 text-[8px]">
                  {revPlanData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between leading-tight">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-500 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="text-gray-800 font-bold shrink-0 text-right">
                        {item.value > 0 ? (item.value / 10000000).toFixed(1) + "C" : "0"} <span className="text-gray-400 font-medium text-[7px]">({item.percent})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart 7: Revenue Trend Comparison */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Revenue Trend Comparison", false)}
              <div className="mb-1 flex items-center gap-2 text-[9px] leading-none">
                <div className="flex items-center gap-1">
                  <span className="h-0.5 w-2 bg-[#7C3AED] rounded-full" />
                  <span className="text-gray-500 font-medium">This Month</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="h-0.5 w-2 bg-gray-400 border-t border-dashed border-gray-400" />
                  <span className="text-gray-500 font-medium">Last Month</span>
                </div>
              </div>
              <div className="h-[125px] w-full relative">
                {chartReady && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendComparisonData} margin={{ top: 2, right: 2, left: -32, bottom: -5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 7, fill: "#9CA3AF" }} />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => (v > 0 ? `${v}L` : "0")}
                        tick={{ fontSize: 7, fill: "#9CA3AF" }}
                      />
                      <Tooltip formatter={(value: any) => [`${value} Lakh`, ""]} />
                      <Line
                        type="monotone"
                        dataKey="current"
                        stroke="#7C3AED"
                        strokeWidth={1.5}
                        dot={{ r: 1.5, stroke: "#7C3AED", strokeWidth: 1, fill: "#FFF" }}
                        activeDot={{ r: 3 }}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="last"
                        stroke="#9CA3AF"
                        strokeWidth={1}
                        strokeDasharray="3 3"
                        dot={{ r: 1, stroke: "#9CA3AF", strokeWidth: 0.5, fill: "#FFF" }}
                        activeDot={{ r: 2.5 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 8: Payment Methods Distribution */}
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col h-[185px]">
              {renderChartHeader("Payment Methods Distribution", false)}
              <div className="grid grid-cols-[1fr_1.3fr] items-center gap-1.5 h-[125px] w-full">
                <div className="relative flex items-center justify-center h-full">
                  {chartReady && (
                    <PieChart width={120} height={120}>
                      <Pie
                        data={payMethodsData}
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={54}
                        paddingAngle={1.5}
                        dataKey="value"
                        isAnimationActive={false}
                      >
                        {payMethodsData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-bold text-gray-900 leading-none">
                      {payMethodsData.reduce((acc, curr) => acc + curr.value, 0).toLocaleString("en-IN")}
                    </span>
                    <span className="text-[8px] font-bold text-gray-400 mt-0.5 leading-none">Total</span>
                  </div>
                </div>
                <div className="space-y-1 text-[8px]">
                  {payMethodsData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between leading-tight">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-500 font-medium truncate">{item.name}</span>
                      </div>
                      <span className="text-gray-800 font-bold shrink-0 text-right">
                        {item.value} <span className="text-gray-400 font-medium text-[7px]">({item.percent})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 6. REPORTS LIST TABLE */}
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-xs overflow-hidden">
            <div className="min-h-0">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Reports List</h3>
              <div className="min-h-0 overflow-hidden">
                <table className="w-full table-fixed text-[10px] text-gray-600 border-collapse">
                  <colgroup>
                    <col className="w-[18%]" />
                    <col className="w-[8%]" />
                    <col className="w-[8%]" />
                    <col className="w-[28%]" />
                    <col className="w-[14%]" />
                    <col className="w-[8%]" />
                    <col className="w-[10%]" />
                    <col className="w-[6%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-600 font-semibold tracking-normal text-[11px]" style={{ height: 28 }}>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Report Name</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Category</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Type</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Description</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Last Generated</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Frequency</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-left font-semibold">Created By</th>
                      <th className="pt-1.5 pb-1.5 px-2.5 text-center font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedReports.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-gray-400 font-medium">
                          No reports matching your search filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedReports.map((r, i) => {
                        const parts = r.last.split(' ');
                        const lastDate = parts.slice(0, -2).join(' ');
                        const lastTime = parts.slice(-2).join(' ');
                        return (
                          <tr key={i} className="hover:bg-gray-50/50 transition">
                            <td className="pt-1.5 pb-1.5 px-2.5 font-semibold text-gray-800 whitespace-nowrap align-top">{r.name}</td>
                            <td className="pt-1.5 pb-1.5 px-2.5 whitespace-nowrap align-top">{renderCategoryBadge(r.category)}</td>
                            <td className="pt-1.5 pb-1.5 px-2.5 whitespace-nowrap align-top">{renderTypeBadge(r.type)}</td>
                            <td className="pt-1.5 pb-1.5 px-2.5 text-gray-400 align-top" title={r.desc}>
                              <div className="text-[11px] leading-snug" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {r.desc}
                              </div>
                            </td>
                            <td className="pt-1.5 pb-1.5 px-2.5 text-gray-500 align-top font-medium">
                              <div className="text-[11px] leading-tight">{lastDate}</div>
                              <div className="text-[9px] text-gray-500 leading-tight mt-0.5">{lastTime}</div>
                            </td>
                            <td className="pt-1.5 pb-1.5 px-2.5 whitespace-nowrap align-top">{renderFreqBadge(r.freq)}</td>
                            <td className="pt-1.5 pb-1.5 px-2.5 whitespace-nowrap text-gray-600 font-semibold align-top">{r.createdBy}</td>
                            <td className="pt-1.5 pb-1.5 px-2.5 whitespace-nowrap text-center align-top">
                              <div className="inline-flex items-center" style={{ gap: 10 }}>
                                <button className="p-0.5 text-violet-500 hover:text-violet-700 rounded transition cursor-pointer flex items-center justify-center" title="View">
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button className="p-0.5 text-violet-500 hover:text-violet-700 rounded transition cursor-pointer flex items-center justify-center" title="Download">
                                  <Download className="h-4 w-4" />
                                </button>
                                <button className="p-0.5 text-gray-400 hover:text-gray-600 rounded transition cursor-pointer flex items-center justify-center" title="Actions">
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-2 pb-4">
            <span className="text-[10px] font-semibold text-gray-400 leading-none">
              Showing <span className="text-gray-700">{startRecord} to {endRecord}</span> of <span className="text-gray-700">{filteredReports.length}</span> reports
            </span>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronsLeft className="h-3 w-3" />
                </button>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const isActive = pageNum === currentPage;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`flex h-6 w-6 items-center justify-center rounded font-bold text-[10px] transition cursor-pointer ${
                        isActive
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'border border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronsRight className="h-3 w-3" />
                </button>
              </div>

              {/* Page Size Selector */}
              <div className="relative">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded border border-gray-200 bg-white pl-2 pr-6 py-1 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer outline-none h-6"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-2.5 w-2.5 text-gray-400" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
