"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  Home,
  MoreVertical,
  BookOpen,
  Users,
  GraduationCap,
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

interface AttendanceRecord {
  id: number;
  date: string;
  day: string;
  course: string;
  batch: string;
  time: string;
  status: 'Present' | 'Absent';
  remarks: string;
}

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  status?: 'present' | 'absent' | 'noclass';
  isToday?: boolean;
}

export default function AttendancePage() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });
      if (data) {
        setRecords(data.map((r: any) => ({
          id: r.id,
          date: r.date,
          day: r.day,
          course: r.course,
          batch: r.batch,
          time: r.time,
          status: r.status,
          remarks: r.remarks || '-',
        })));
      }
      setLoading(false);
    };
    fetchAttendance();
  }, []);


  // States
  const [activeTab, setActiveTab] = useState<'Date' | 'Course' | 'Batch'>('Date');
  const [courseFilter, setCourseFilter] = useState('All Courses');
  const [batchFilter, setBatchFilter] = useState('All Batches');
  const [dateRangeFilter, setDateRangeFilter] = useState('May 1 - May 31, 2025');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Dynamic Calendar Logic
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const getDaysInMonthGrid = (date: Date): CalendarDay[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = firstDay.getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevTotalDays = new Date(year, month, 0).getDate();
    const grid: CalendarDay[] = [];

    for (let i = startDay - 1; i >= 0; i--) {
      grid.push({ day: prevTotalDays - i, isCurrentMonth: false });
    }

    const today = new Date();
    for (let i = 1; i <= totalDays; i++) {
      let status: 'present' | 'absent' | 'noclass' = 'noclass';
      let isToday = false;
      if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
        isToday = true;
      }
      if (year === 2025 && month === 4) { // May 2025
        if ([2, 3, 5, 6, 7, 9, 10, 12, 14, 15, 16].includes(i)) {
          status = 'present';
        } else if ([8, 13].includes(i)) {
          status = 'absent';
        }
      } else {
        const dayOfWeek = new Date(year, month, i).getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          status = 'noclass';
        } else {
          const isFutureDay = year === today.getFullYear() && month === today.getMonth() && i > today.getDate();
          if (isFutureDay) {
            status = 'noclass';
          } else {
            if (i % 9 === 0) status = 'absent';
            else status = 'present';
          }
        }
      }
      grid.push({ day: i, isCurrentMonth: true, status, isToday });
    }

    const totalCells = grid.length <= 35 ? 35 : 42;
    const nextDays = totalCells - grid.length;
    for (let i = 1; i <= nextDays; i++) {
      grid.push({ day: i, isCurrentMonth: false });
    }
    return grid;
  };

  const calendarDays = getDaysInMonthGrid(currentDate);

  const getTooltipEvents = (cd: CalendarDay) => {
    if (!cd.isCurrentMonth || !cd.status || cd.status === 'noclass') return [];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dayStr = cd.day < 10 ? `0${cd.day}` : `${cd.day}`;
    const monthAbbrev = monthNames[month].substring(0, 3);
    const dateQuery = `${monthAbbrev} ${dayStr}, ${year}`;

    const matched = records.filter((r: AttendanceRecord) => r.date === dateQuery);
    if (matched.length > 0) {
      return matched.map((r: AttendanceRecord) => ({
        time: r.time.split(' - ')[0],
        name: r.course,
        type: r.status,
        color: r.status === 'Present' ? '#10b981' : '#ef4444'
      }));
    }

    return [{
      time: "09:00 AM",
      name: "Class Scheduled",
      type: cd.status === 'present' ? 'Present' : 'Absent',
      color: cd.status === 'present' ? '#10b981' : '#ef4444'
    }];
  };

  // Filter logic
  const filteredRecords = useMemo(() => {
    return records.filter((rec: AttendanceRecord) => {
      if (courseFilter !== 'All Courses' && rec.course !== courseFilter) return false;
      if (batchFilter !== 'All Batches' && rec.batch !== batchFilter) return false;

      // Text search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesCourse = rec.course.toLowerCase().includes(query);
        const matchesRemarks = rec.remarks.toLowerCase().includes(query);
        const matchesBatch = rec.batch.toLowerCase().includes(query);
        if (!matchesCourse && !matchesRemarks && !matchesBatch) return false;
      }

      return true;
    });
  }, [courseFilter, batchFilter, searchQuery]);

  // Pagination Logic
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredRecords.slice(startIndex, startIndex + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;

  const courseGroupedRecords = useMemo(() => {
    const groups: { [key: string]: { course: string; total: number; attended: number; missed: number } } = {};
    filteredRecords.forEach((rec: AttendanceRecord) => {
      if (!groups[rec.course]) {
        groups[rec.course] = { course: rec.course, total: 0, attended: 0, missed: 0 };
      }
      groups[rec.course].total += 1;
      if (rec.status === 'Present') {
        groups[rec.course].attended += 1;
      } else {
        groups[rec.course].missed += 1;
      }
    });
    return Object.values(groups);
  }, [filteredRecords]);

  const batchGroupedRecords = useMemo(() => {
    const groups: { [key: string]: { batch: string; course: string; total: number; attended: number; missed: number } } = {};
    filteredRecords.forEach((rec: AttendanceRecord) => {
      const key = `${rec.batch}-${rec.course}`;
      if (!groups[key]) {
        groups[key] = { batch: rec.batch, course: rec.course, total: 0, attended: 0, missed: 0 };
      }
      groups[key].total += 1;
      if (rec.status === 'Present') {
        groups[key].attended += 1;
      } else {
        groups[key].missed += 1;
      }
    });
    return Object.values(groups);
  }, [filteredRecords]);

  // Reset page on filters changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [courseFilter, batchFilter, searchQuery, pageSize]);

  const handleExportExcel = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (activeTab === 'Date') {
      headers = ["Date", "Day", "Course", "Batch", "Time", "Status", "Remarks"];
      rows = filteredRecords.map((rec: AttendanceRecord) => [
        rec.date,
        rec.day,
        rec.course,
        rec.batch,
        rec.time,
        rec.status,
        rec.remarks
      ]);
      filename = `Attendance_By_Date`;
    } else if (activeTab === 'Course') {
      headers = ["Course Name", "Total Classes", "Attended", "Missed", "Attendance %", "Status"];
      rows = courseGroupedRecords.map(rec => {
        const percent = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
        let statusText = 'Low';
        if (percent >= 85) statusText = 'Good';
        else if (percent >= 75) statusText = 'Average';
        return [
          rec.course,
          rec.total.toString(),
          rec.attended.toString(),
          rec.missed.toString(),
          `${percent}%`,
          statusText
        ];
      });
      filename = `Attendance_By_Course`;
    } else {
      headers = ["Batch Name", "Course", "Total Classes", "Attended", "Missed", "Attendance %", "Status"];
      rows = batchGroupedRecords.map(rec => {
        const percent = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
        let statusText = 'Low';
        if (percent >= 85) statusText = 'Good';
        else if (percent >= 75) statusText = 'Average';
        return [
          rec.batch,
          rec.course,
          rec.total.toString(),
          rec.attended.toString(),
          rec.missed.toString(),
          `${percent}%`,
          statusText
        ];
      });
      filename = `Attendance_By_Batch`;
    }

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${(val || '').toString().replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamic Stats
  const totalClasses = records.length;
  const attendedClasses = records.filter(r => r.status === 'Present').length;
  const missedClasses = records.filter(r => r.status === 'Absent').length;
  const overallPercent = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;
  const totalBatches = new Set(records.map(r => r.batch)).size;

  // SVG ring math
  const radius = 20;
  const circumference = 2 * Math.PI * radius; // ~125.66
  const presentPercent = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;
  const absentPercent = totalClasses > 0 ? (missedClasses / totalClasses) * 100 : 0;
  const presentOffset = 0;
  const absentOffset = (presentPercent / 100) * circumference;

  return (
    <div className={`px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans pr-6 md:pr-8 ${scrollbarHideClass}`}>
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translate(-50%, 4px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.15s ease-out forwards;
        }
      `}} />

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Attendance</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
            <Clock className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Attendance</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              Track your class attendance and view detailed records.
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Row (5 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 flex-shrink-0 mb-1.5">
        {/* Overall Attendance */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-2 px-3 shadow-xs flex items-center gap-2.5 card-hover-emerald">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0">
            <TrendingUp className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold block leading-none">Overall Attendance</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-[11px] font-black text-slate-800 leading-none">{overallPercent}%</span>
              <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-1 py-px rounded-sm">{overallPercent >= 75 ? 'Good' : 'Needs Improvement'}</span>
            </div>
            <span className="text-[8.5px] text-emerald-600 font-bold block mt-1 leading-none">{totalClasses} total recorded</span>
          </div>
        </div>

        {/* Classes Attended */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-2 px-3 shadow-xs flex items-center gap-2.5 card-hover-blue">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
            <Calendar className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold block leading-none">Classes Attended</span>
            <span className="text-[11px] font-black text-slate-800 leading-none mt-1 block">{attendedClasses}</span>
            <span className="text-[9px] text-blue-500 font-bold block mt-1 leading-none">of {totalClasses} classes</span>
          </div>
        </div>

        {/* Classes Missed */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-2 px-3 shadow-xs flex items-center gap-2.5 card-hover-rose">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold block leading-none">Classes Missed</span>
            <span className="text-[11px] font-black text-slate-800 leading-none mt-1 block">{missedClasses}</span>
            <span className="text-[9px] text-rose-500 font-bold block mt-1 leading-none">of {totalClasses} classes</span>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-2 px-3 shadow-xs flex items-center gap-2.5 card-hover-amber">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100 shrink-0">
            <Clock className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold block leading-none">This Month</span>
            <span className="text-[11px] font-black text-slate-800 leading-none mt-1 block">{overallPercent}%</span>
            <span className="text-[8.5px] text-emerald-600 font-bold block mt-1 leading-none">Current average</span>
          </div>
        </div>

        {/* Total Batches */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-2 px-3 shadow-xs flex items-center gap-2.5 card-hover-indigo">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
            <GraduationCap className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-500 font-semibold block leading-none">Total Batches</span>
            <span className="text-[11px] font-black text-slate-800 leading-none mt-1 block">{totalBatches}</span>
            <span className="text-[9px] text-indigo-500 font-bold block mt-1 leading-none">Active Enrollments</span>
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="flex flex-col lg:flex-row gap-3 items-start">

        {/* Left: Attendance Table - fixed height matching right sidebar: Calendar(215)+gap+Breakdown(155)+gap+Summary(200) ≈ 582px */}
        <div className="flex-1 min-w-0 flex flex-col bg-white border border-slate-200/60 rounded-xl shadow-xs overflow-hidden lg:h-[582px]">

          {/* Tabs header */}
          <div className="border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-slate-50/20 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
            {(['Date', 'Course', 'Batch'] as const).map((tab) => {
              const tabLabel = tab === 'Date' ? `By Date` : tab === 'Course' ? `By Course` : `By Batch`;
              const isTabActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                    ? 'text-[#4f46e5]'
                    : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  {tabLabel}
                  {isTabActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Filter controls row */}
          <div className="py-1 px-3 border-b border-slate-100 flex-shrink-0 flex items-center justify-between gap-2">
            {/* Search query in bar */}
            <div className="relative w-full max-w-[160px]">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-2.5 w-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-6 rounded-lg border border-slate-200 bg-white pl-6.5 pr-2 text-[8px] font-medium outline-none placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
              />
            </div>

            {/* Export button */}
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1 bg-white border border-slate-200 hover:border-indigo-200 hover:text-indigo-600 bg-white rounded-md py-0.5 px-1.5 text-[7.5px] font-semibold text-slate-600 shadow-xs transition-all cursor-pointer h-6"
            >
              <Download className="h-2.5 w-2.5 text-slate-400" />
              <span>Export</span>
            </button>
          </div>

          {/* Scrollable table wrapper */}
          <div className="overflow-y-auto overflow-x-hidden flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {activeTab === 'Date' && (
              <table className="w-full border-collapse text-left min-w-[650px]">
                <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Date</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap">Day</th>
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Course</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap">Batch</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap">Time</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap">Status</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[10px]">
                  {paginatedRecords.length > 0 ? (
                    paginatedRecords.map((rec: AttendanceRecord) => (
                      <tr key={rec.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                        <td className="py-1.5 px-3 font-normal text-slate-800 whitespace-nowrap">{rec.date}</td>
                        <td className="py-1.5 px-2 font-normal text-slate-500 whitespace-nowrap">{rec.day}</td>
                        <td className="py-1.5 px-3 font-normal text-slate-700">{rec.course}</td>
                        <td className="py-1.5 px-2 text-slate-500 font-normal whitespace-nowrap">{rec.batch}</td>
                        <td className="py-1.5 px-2 text-slate-500 font-normal whitespace-nowrap">{rec.time}</td>
                        <td className="py-1.5 px-2 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold leading-none ${rec.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-1.5 px-2 text-slate-500 font-normal">{rec.remarks}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 text-[10px]">
                        No matching attendance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'Course' && (
              <table className="w-full border-collapse text-left min-w-[650px]">
                <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Course Name</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Total Classes</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Attended</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Missed</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Attendance %</th>
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[10px]">
                  {courseGroupedRecords.length > 0 ? (
                    courseGroupedRecords.map((rec) => {
                      const percent = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
                      let statusText = 'Low';
                      let statusClass = 'bg-rose-50 text-rose-700 border border-rose-100';
                      if (percent >= 85) {
                        statusText = 'Good';
                        statusClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                      } else if (percent >= 75) {
                        statusText = 'Average';
                        statusClass = 'bg-amber-50 text-amber-700 border border-amber-100';
                      }
                      return (
                        <tr key={rec.course} className="hover:bg-slate-50/40 transition-colors duration-150">
                          <td className="py-2.5 px-3 font-normal text-slate-800">{rec.course}</td>
                          <td className="py-2.5 px-2 font-normal text-slate-500 text-center">{rec.total}</td>
                          <td className="py-2.5 px-2 font-medium text-emerald-600 text-center">{rec.attended}</td>
                          <td className="py-2.5 px-2 font-medium text-rose-600 text-center">{rec.missed}</td>
                          <td className="py-2.5 px-2 font-medium text-slate-800 text-center">{percent}%</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold leading-none ${statusClass}`}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 text-[10px]">
                        No records available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'Batch' && (
              <table className="w-full border-collapse text-left min-w-[650px]">
                <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Batch Name</th>
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Course</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Total Classes</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Attended</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Missed</th>
                    <th className="py-1.5 px-2 font-extrabold whitespace-nowrap text-center">Attendance %</th>
                    <th className="py-1.5 px-3 font-extrabold whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[10px]">
                  {batchGroupedRecords.length > 0 ? (
                    batchGroupedRecords.map((rec) => {
                      const percent = rec.total > 0 ? Math.round((rec.attended / rec.total) * 100) : 0;
                      let statusText = 'Low';
                      let statusClass = 'bg-rose-50 text-rose-700 border border-rose-100';
                      if (percent >= 85) {
                        statusText = 'Good';
                        statusClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                      } else if (percent >= 75) {
                        statusText = 'Average';
                        statusClass = 'bg-amber-50 text-amber-700 border border-amber-100';
                      }
                      return (
                        <tr key={`${rec.batch}-${rec.course}`} className="hover:bg-slate-50/40 transition-colors duration-150">
                          <td className="py-2.5 px-3 font-normal text-slate-800">{rec.batch}</td>
                          <td className="py-2.5 px-3 font-normal text-slate-600">{rec.course}</td>
                          <td className="py-2.5 px-2 font-normal text-slate-500 text-center">{rec.total}</td>
                          <td className="py-2.5 px-2 font-medium text-emerald-600 text-center">{rec.attended}</td>
                          <td className="py-2.5 px-2 font-medium text-rose-600 text-center">{rec.missed}</td>
                          <td className="py-2.5 px-2 font-medium text-slate-800 text-center">{percent}%</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold leading-none ${statusClass}`}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 text-[10px]">
                        No records available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Sidebar: Attendance Calendar & Attendance Breakdown (1 Column) */}
        <div className="flex flex-col space-y-1.5 lg:h-fit lg:min-h-0 shrink-0 lg:w-[270px]">

          {/* Card 1: Attendance Calendar */}
          <div className="bg-white border border-slate-200/60 rounded-xl pt-4 pl-4.5 pr-4 pb-3 shadow-xs select-none lg:h-[215px] flex flex-col justify-between overflow-visible">
            <div className="lg:flex lg:flex-col lg:justify-start lg:flex-1 overflow-visible">
              <h2 className="text-[10px] font-black text-slate-800 mb-2.5">Attendance Calendar</h2>

              {/* Month selector */}
              <div className="flex items-center justify-between mb-1.5">
                <button
                  onClick={handlePrevMonth}
                  className="text-slate-400 hover:text-slate-700 p-0.5 transition-colors cursor-pointer font-semibold"
                >
                  <ChevronLeft className="h-2 w-2" />
                </button>
                <span className="text-[8.5px] font-extrabold text-slate-700">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <button
                  onClick={handleNextMonth}
                  className="text-slate-400 hover:text-slate-700 p-0.5 transition-colors cursor-pointer font-semibold"
                >
                  <ChevronRight className="h-2 w-2" />
                </button>
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-y-0.75 text-center font-sans overflow-visible">
                {/* Day headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <span key={d} className="text-[8.5px] font-extrabold text-slate-400 uppercase tracking-wider">
                    {d[0]}
                  </span>
                ))}

                {/* Month dates */}
                {calendarDays.map((cd, idx) => {
                  const isHovered =
                    hoveredDay === idx &&
                    cd.isCurrentMonth &&
                    cd.status &&
                    cd.status !== 'noclass';

                  return (
                    <div
                      key={idx}
                      className="relative flex items-center justify-center h-4.5 font-sans"
                      onMouseEnter={() => setHoveredDay(idx)}
                      onMouseLeave={() => setHoveredDay(null)}
                    >
                      <span
                        className={`h-4.5 w-4.5 rounded-full flex items-center justify-center text-[8.5px] font-bold transition-all relative ${!cd.isCurrentMonth
                          ? 'text-slate-300'
                          : cd.isToday
                            ? 'bg-[#4f46e5] text-white shadow-sm font-black' // Today
                            : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                          }`}
                      >
                        {cd.day}
                      </span>

                      {/* Status Circle Indicators */}
                      {cd.isCurrentMonth && cd.status && cd.status !== 'noclass' && (
                        <div className="absolute bottom-0.5 flex items-center justify-center h-0.5">
                          <span
                            className={`h-0.75 w-0.75 rounded-full ${cd.status === 'present' ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                          />
                        </div>
                      )}

                      {/* Hover tooltip showing event type(s) for this day */}
                      {isHovered && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-30 whitespace-nowrap pointer-events-none">
                          <div className="bg-slate-900 text-white text-[7.5px] font-semibold rounded-md px-2 py-1.5 shadow-lg flex flex-col gap-1 min-w-[120px] border border-slate-700/50 animate-fadeIn">
                            <div className="text-[7.5px] border-b border-slate-700/60 pb-0.5 mb-0.5 text-slate-300 font-bold">
                              {monthNames[currentDate.getMonth()]} {cd.day}, {currentDate.getFullYear()}
                            </div>
                            {getTooltipEvents(cd).map((ev: any, evIdx: number) => (
                              <div key={evIdx} className="flex flex-col gap-0.5 leading-tight">
                                <span className="flex items-center gap-1 font-bold" style={{ color: ev.color }}>
                                  <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                                  {ev.type}: {ev.time}
                                </span>
                                <span className="text-[7px] text-slate-300 pl-2.5 font-medium">{ev.name}</span>
                              </div>
                            ))}
                          </div>
                          {/* arrow */}
                          <div className="w-1.5 h-1.5 bg-slate-900 rotate-45 absolute left-1/2 -translate-x-1/2 -bottom-[3px]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 border-t border-slate-100 mt-2 pt-1.5 justify-center text-[7.5px] font-semibold text-slate-500 flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>Present</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                <span>Absent</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span>No Class</span>
              </div>
            </div>
          </div>

          {/* Card 2: Attendance Breakdown (Doughnut Chart) */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-xs flex flex-col justify-between select-none flex-shrink-0 h-[155px]">
            <h2 className="text-[10px] font-black text-slate-800 flex-shrink-0 mb-2">Attendance Breakdown</h2>

            <div className="flex items-center gap-4 my-auto lg:my-0 lg:flex-1 lg:justify-center">
              {/* Doughnut Chart SVG */}
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    className="stroke-slate-100 fill-none"
                    strokeWidth="6"
                  />
                  {/* Present segment (green) */}
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    className="stroke-emerald-500 fill-none transition-all duration-1000 animate-progress-circle"
                    strokeWidth="6"
                    strokeDashoffset={presentOffset}
                    strokeDasharray={`${(presentPercent / 100) * circumference} ${circumference}`}
                  />
                  {/* Absent segment (red) */}
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    className="stroke-rose-500 fill-none transition-all duration-1000 animate-progress-circle"
                    strokeWidth="6"
                    strokeDashoffset={-absentOffset}
                    strokeDasharray={`${(absentPercent / 100) * circumference} ${circumference}`}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-[12px] font-black text-slate-855 leading-none">{overallPercent}%</span>
                  <span className="text-[7px] text-slate-400 font-extrabold leading-none mt-0.5 uppercase">Overall</span>
                </div>
              </div>

              {/* Labels list */}
              <div className="flex-1 flex flex-col gap-2 text-[9.5px] font-semibold text-slate-655 justify-center">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-slate-600">Present ({attendedClasses})</span>
                  </div>
                  <span className="text-slate-800 font-bold">{presentPercent.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    <span className="text-slate-600">Absent ({missedClasses})</span>
                  </div>
                  <span className="text-slate-800 font-bold">{absentPercent.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="text-slate-600">No Class (0)</span>
                  </div>
                  <span className="text-slate-800 font-bold">0%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Absence Summary */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-xs flex flex-col select-none flex-shrink-0 h-[200px]">
            <h2 className="text-[10px] font-black text-slate-800 flex-shrink-0 mb-3">Absence Summary</h2>

            <div className="flex-1 flex flex-col gap-2.5 text-[10px] font-semibold">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Total Absent</span>
                <span className="text-slate-800 font-black">{missedClasses} Classes</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">With Reason</span>
                <span className="font-bold text-indigo-600">{records.filter(r => r.status === 'Absent' && r.remarks && r.remarks !== '-').length} Classes</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Without Reason</span>
                <span className="font-bold text-rose-500">{records.filter(r => r.status === 'Absent' && (!r.remarks || r.remarks === '-')).length} Classes</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Total Recorded</span>
                <span className="text-slate-700 font-semibold">{totalClasses} Classes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Current Status</span>
                <span className="font-bold text-emerald-600">{overallPercent >= 75 ? 'On Track' : 'Low Attendance'}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
