'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import {
  AlertCircle,
  ArrowUp,
  BarChart2,
  Download,
  Info,
  RefreshCw,
  RotateCcw,
  Star,
  Trophy,
  TrendingUp,
  Users,
  AlertTriangle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  BatchPerformanceItem,
  CoursePerformanceItem,
  DashboardKpi,
  PerformanceReportsActionResponse,
  PerformanceTrendPoint,
  TopPerformerItem,
  WeakStudentItem,
  KPIIconName,
} from './types';

interface PerformanceReportsClientProps {
  response: PerformanceReportsActionResponse;
}

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import { Button } from "@/components/ui/button";

const iconMap: Record<KPIIconName, LucideIcon> = {
  Users,
  TrendingUp,
  Star,
  AlertCircle,
};

export default function PerformanceReportsClient({ response }: PerformanceReportsClientProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const { sidebarOpen } = useUIStore();

  const dashboard = response.data;

  const lineChartData = useMemo<PerformanceTrendPoint[]>(() => {
    if (dashboard?.trend && dashboard.trend.length > 0) {
      return dashboard.trend;
    }

    return [];
  }, [dashboard?.trend]);

  const pieChartData = useMemo<BatchPerformanceItem[]>(() => {
    if (dashboard?.batchPerformance && dashboard.batchPerformance.length > 0) {
      return dashboard.batchPerformance;
    }

    return [];
  }, [dashboard?.batchPerformance]);

  const subjectPerformance = useMemo<CoursePerformanceItem[]>(() => {
    if (dashboard?.coursePerformance && dashboard.coursePerformance.length > 0) {
      return dashboard.coursePerformance;
    }

    return [];
  }, [dashboard?.coursePerformance]);

  const topPerformers = useMemo<TopPerformerItem[]>(() => {
    if (dashboard?.topPerformers && dashboard.topPerformers.length > 0) {
      return dashboard.topPerformers;
    }

    return [];
  }, [dashboard?.topPerformers]);

  const weakStudents = useMemo<WeakStudentItem[]>(() => {
    if (dashboard?.weakStudents && dashboard.weakStudents.length > 0) {
      return dashboard.weakStudents;
    }

    return [];
  }, [dashboard?.weakStudents]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!response.success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center bg-white rounded-[12px] border border-[#e2e8f0] shadow-sm max-w-md mx-auto my-16 select-none font-inter">
        <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6 text-[#EF4444]" />
        </div>
        <h3 className="text-[15px] font-extrabold text-[#1E1B4B] mb-2 tracking-tight">Failed to Load Dashboard</h3>
        <p className="text-[11.5px] font-semibold text-[#64748B] mb-6 max-w-[280px] leading-relaxed">
          {response.error?.message ?? 'An unexpected database error occurred.'}
        </p>
        <button
          onClick={() => router.refresh()}
          className="bg-[#5D2DF5] hover:bg-[#4b22ec] text-white px-5 py-2.5 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-2 shadow-sm active:scale-95 duration-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const downloadReport = () => {
    const headers = 'Date,Metric,Value\n';
    const sample = '2025-05-22,Performance Report,Generated\n';
    const blob = new Blob([headers + sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'performance_report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const performanceOverviewCard = (
    <div className="w-full bg-white rounded-[12px] p-5 shadow-sm border border-[#e2e8f0] flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[13px] font-extrabold text-[#1E1B4B]">Performance Overview</h3>
      </div>

      <div className="flex items-center justify-center gap-6 mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-1 bg-[#9333EA] rounded-full"></div>
          <span className="text-[10px] font-bold text-[#64748B]">Average Score</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-1 bg-[#10B981] rounded-full"></div>
          <span className="text-[10px] font-bold text-[#64748B]">Pass Percentage</span>
        </div>
      </div>

      <div className="flex-1 w-full mt-4 overflow-x-auto no-scrollbar">
        <div className="h-[220px] w-full min-w-[500px] md:min-w-0 flex items-center justify-center">
          {!isMounted ? (
            <div className="w-full h-full flex items-center justify-center text-[#94A3B8] text-[11px] font-bold">Loading chart...</div>
          ) : lineChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 700 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 700 }} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(val) => `${val}%`} />
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold' }} />
                <Line type="monotone" dataKey="avg" stroke="#9333EA" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} name="Average Score" />
                <Line type="monotone" dataKey="pass" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} name="Pass Percentage" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-[11.5px] font-semibold text-[#64748B]">No performance trend data available.</div>
          )}
        </div>
      </div>
    </div>
  );

  const performanceByBatchCard = (
    <div className="w-full bg-white rounded-[12px] p-5 shadow-sm border border-[#e2e8f0] flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md h-full min-w-0 overflow-hidden">
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <h3 className="text-[13px] font-extrabold text-[#1E1B4B]">Performance by Batch</h3>
      </div>

      {pieChartData.length > 0 ? (
        <div className="flex flex-col md:flex-row lg:flex-col min-[1441px]:flex-row flex-1 items-center gap-5 min-w-0 w-full overflow-hidden">
          <div className="relative w-[180px] h-[180px] flex-shrink-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ fontSize: '11px', fontWeight: 'bold', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-full border-[18px] border-[#F1F5F9]" />
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[24px] font-black text-[#1E1B4B] leading-none mb-1">
                {dashboard?.batchPerformance?.length ?? 0}
              </span>
              <span className="text-[10px] font-bold text-[#64748B]">Batches</span>
            </div>
          </div>

          <div className="flex-1 w-full flex flex-col gap-3">
            <div className="flex items-center justify-between text-[9px] font-extrabold text-[#94A3B8] uppercase tracking-wider mb-1 border-b border-[#F1F5F9] pb-1">
              <span>Batch</span>
              <span className="whitespace-nowrap">Average Score</span>
            </div>
            {pieChartData.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: item.color }}></div>
                  <span className="text-[10px] font-extrabold text-[#1E1B4B] leading-tight">{item.name}</span>
                </div>
                <span className="text-[11px] font-black text-[#1E1B4B] flex-shrink-0 leading-tight">{item.score}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-[11.5px] font-semibold text-[#64748B] min-h-[180px]">
          No batch performance data available.
        </div>
      )}
    </div>
  );

  const topPerformersCard = (
    <div className="w-full bg-white rounded-[12px] p-5 shadow-sm border border-[#e2e8f0] flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md h-full">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#F59E0B]" /> Top Performers
        </h3>
      </div>

      <div className="overflow-x-auto no-scrollbar flex-1">
        <div className="min-w-[420px] flex flex-col">
          <div className="grid grid-cols-[30px_minmax(0,1.2fr)_minmax(0,0.8fr)_60px_50px] gap-2 text-[9px] font-extrabold text-[#94A3B8] uppercase tracking-wider mb-3 pb-2 border-b border-[#F1F5F9] items-center">
            <div className="whitespace-nowrap">Rank</div>
            <div className="whitespace-nowrap">Student</div>
            <div className="whitespace-nowrap">Batch</div>
            <div className="text-right whitespace-nowrap">Average Score</div>
            <div className="text-right whitespace-nowrap">Trend</div>
          </div>

          <div className="flex flex-col gap-4">
            {topPerformers.length > 0 ? (
              topPerformers.map((student) => (
                <div key={student.rank} className="grid grid-cols-[30px_minmax(0,1.2fr)_minmax(0,0.8fr)_60px_50px] gap-2 items-center">
                  <div className="flex justify-center flex-shrink-0">
                    {student.rank === 1 ? (
                      <div className="w-5 h-5 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center text-[10px] font-black">1</div>
                    ) : student.rank === 2 ? (
                      <div className="w-5 h-5 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center text-[10px] font-black">2</div>
                    ) : student.rank === 3 ? (
                      <div className="w-5 h-5 rounded-full bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center text-[10px] font-black">3</div>
                    ) : (
                      <div className="w-5 h-5 flex items-center justify-center text-[10px] font-extrabold text-[#94A3B8]">{student.rank}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={student.avatar} alt={student.name} className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                    <span className="text-[11px] font-extrabold text-[#1E1B4B] leading-tight">{student.name}</span>
                  </div>
                  <div className="text-[10px] font-bold text-[#64748B] leading-tight">{student.batch}</div>
                  <div className="text-[11px] font-black text-[#1E1B4B] text-right whitespace-nowrap">{student.score}</div>
                  <div className="flex items-center justify-end gap-1 text-[10px] font-bold text-[#10B981] whitespace-nowrap">
                    <ArrowUp className="w-3 h-3 flex-shrink-0" />
                    {student.trend.replace('+ ', '')}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-[11px] font-semibold text-[#64748B]">Performance rankings are not available yet.</div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-5 text-[9px] font-bold text-[#94A3B8]">Showing {topPerformers.length > 0 ? topPerformers.length : 0} students</div>
    </div>
  );

  const subjectWiseCard = (
    <div className="w-full bg-white rounded-[12px] p-5 shadow-sm border border-[#e2e8f0] flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md h-full">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-[#3B82F6]" /> Subject Wise Performance
        </h3>
      </div>

      <div className="overflow-x-auto no-scrollbar flex-1">
        <div className="min-w-[350px] flex flex-col">
          <div className="grid grid-cols-[110px_1fr_35px] gap-3 text-[9px] font-extrabold text-[#94A3B8] uppercase tracking-wider mb-4 pb-2 border-b border-[#F1F5F9] items-center">
            <div className="whitespace-nowrap">Subject</div>
            <div></div>
            <div className="text-right whitespace-nowrap">Average Score</div>
          </div>

          <div className="flex flex-col gap-4">
            {subjectPerformance.length > 0 ? (
              subjectPerformance.map((subject, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="text-[10.5px] font-extrabold text-[#1E1B4B] w-[110px] leading-tight">{subject.name}</div>
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: subject.score, backgroundColor: subject.color }}></div>
                  </div>
                  <div className="text-[11px] font-black text-[#1E1B4B] w-[35px] text-right whitespace-nowrap">{subject.score}</div>
                </div>
              ))
            ) : (
              <div className="text-[11px] font-semibold text-[#64748B]">No subject performance data available.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const weakStudentsCard = (
    <div className="w-full bg-white rounded-[12px] p-5 shadow-sm border border-[#e2e8f0] flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md h-full min-w-0 overflow-hidden">
      <div className="flex items-center justify-between mb-5 flex-shrink-0">
        <h3 className="text-[13px] font-extrabold text-[#EF4444] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Weak Performance Students
        </h3>
      </div>

      <div className="overflow-x-auto pb-2 flex-1 w-full min-w-0 [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 hover:[&::-webkit-scrollbar-thumb]:bg-[#5D2DF5]/40 [&::-webkit-scrollbar-thumb]:rounded-full">
        <div className="min-w-[400px] w-full flex flex-col">
          <div className="grid grid-cols-[1fr_1.2fr_70px] gap-2 text-[9px] font-extrabold text-[#94A3B8] uppercase tracking-wider mb-4 pb-2 border-b border-[#F1F5F9] items-center w-full">
            <div className="whitespace-nowrap">Student</div>
            <div className="whitespace-nowrap">Batch</div>
            <div className="text-right whitespace-nowrap">Average Score</div>
          </div>

          <div className="flex flex-col gap-4">
            {weakStudents.length > 0 ? (
              weakStudents.map((student, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_1.2fr_70px] gap-2 items-center w-full">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B] leading-tight whitespace-nowrap">{student.name}</div>
                  <div className="text-[10px] font-bold text-[#64748B] leading-tight whitespace-nowrap">{student.batch}</div>
                  <div className="text-[11px] font-black text-[#EF4444] text-right whitespace-nowrap">{student.score}</div>
                </div>
              ))
            ) : (
              <div className="text-[11px] font-semibold text-[#64748B]">No students currently require additional attention.</div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-auto pt-5 text-[9px] font-bold text-[#94A3B8] flex-shrink-0">Showing {weakStudents.length} at-risk students</div>
    </div>
  );

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Header section */}
      <PageHeader
        title="Performance Reports"
        description="Track and analyze student performance across batches, assessments and time periods."
        actions={
          <div className="flex items-center gap-2">
            {response.error ? (
              <div className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-semibold text-amber-700">
                <Info className="w-3.5 h-3.5" />
                {response.error.message}
              </div>
            ) : null}
            <Button
              onClick={downloadReport}
              variant="primary"
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export Report
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6 flex-shrink-0">
        {(dashboard.summary ?? []).map((kpi, index) => {
          const Icon = iconMap[kpi.icon];
          return (
            <KpiCard
              key={`${kpi.title}-${index}`}
              title={kpi.title}
              value={kpi.value}
              icon={Icon}
              color={kpi.color}
              bgColor={kpi.bgColor}
            />
          );
        })}
      </div>

      <div className="hidden lg:grid min-[1441px]:hidden grid-cols-2 gap-4 mb-4">
        <div className="col-span-2">{performanceOverviewCard}</div>
        <div className="col-span-1">{performanceByBatchCard}</div>
        <div className="col-span-1">{topPerformersCard}</div>
        <div className="col-span-1">{subjectWiseCard}</div>
        <div className="col-span-1">{weakStudentsCard}</div>
      </div>

      <div className="flex flex-col lg:hidden min-[1441px]:flex min-[1441px]:flex-row gap-4 mb-4">
        <div className="flex-1 min-w-0">{performanceOverviewCard}</div>
        <div className="w-full lg:w-[420px] min-[1441px]:w-[480px] flex-shrink-0">{performanceByBatchCard}</div>
      </div>

      <div className={cn(
        "grid grid-cols-1 lg:hidden min-[1441px]:grid gap-4 mb-4 flex-shrink-0",
        sidebarOpen 
          ? "min-[1441px]:grid-cols-[1fr_1fr_1.2fr]" 
          : "min-[1441px]:grid-cols-[1.15fr_1fr_0.85fr]"
      )}>
        {topPerformersCard}
        {subjectWiseCard}
        {weakStudentsCard}
      </div>
    </TrainerPageLayout>
  );
}
