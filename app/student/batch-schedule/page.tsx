"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Calendar, ChevronLeft, ChevronRight, CalendarDays, Clock,
  Users, X, Download, Home, Code2, PieChart, Layers, Loader2
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import type { Batch, EnrolledCourse } from '@/lib/supabase';

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isToday?: boolean;
  dots?: ('blue' | 'green')[];
  events?: Batch[];
  fullDate?: Date;
}

const defaultFallbackBatches: Batch[] = [
  {
    id: 'bch-fsd-01',
    title: 'Full Stack Web Development',
    code: 'FSD-2026A',
    status: 'Active',
    schedule_days: 'Mon, Wed, Fri',
    schedule_time: '10:00 AM - 12:00 PM',
    duration: '6 Months',
    date_range: 'Jan 2026 - Jun 2026',
    instructor_name: 'Donia Patel',
    instructor_role: 'Senior Lead Trainer',
    next_class_date: 'Aug 03, 2026',
    next_class_time: '10:00 AM',
    next_class_subject: 'React State Management & Hooks',
    students_enrolled: 24,
    max_students: 30,
    theme: 'indigo'
  },
  {
    id: 'bch-ds-02',
    title: 'Data Science & Machine Learning',
    code: 'DS-2026B',
    status: 'Active',
    schedule_days: 'Tue, Thu, Sat',
    schedule_time: '02:00 PM - 04:00 PM',
    duration: '6 Months',
    date_range: 'Feb 2026 - Jul 2026',
    instructor_name: 'Ritu Phogat',
    instructor_role: 'AI/ML Specialist',
    next_class_date: 'Aug 04, 2026',
    next_class_time: '02:00 PM',
    next_class_subject: 'Python Data Analysis with Pandas',
    students_enrolled: 18,
    max_students: 25,
    theme: 'blue'
  },
  {
    id: 'bch-ui-03',
    title: 'UI/UX Design Masterclass',
    code: 'UX-2026C',
    status: 'Completed',
    schedule_days: 'Sat, Sun',
    schedule_time: '11:00 AM - 01:00 PM',
    duration: '3 Months',
    date_range: 'Mar 2026 - May 2026',
    instructor_name: 'Amit Sharma',
    instructor_role: 'Design System Lead',
    next_class_date: 'N/A',
    next_class_time: 'N/A',
    next_class_subject: 'Completed',
    students_enrolled: 20,
    max_students: 20,
    theme: 'emerald'
  }
];

export default function BatchSchedulePage() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";
  const [activeTab, setActiveTab] = useState<'My' | 'Completed'>('My');
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const tableCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchBatches = async () => {
      setLoading(true);
      try {
        const { data: enrolled } = await supabase
          .from('enrolled_courses')
          .select('batch_id')
          .eq('student_id', STUDENT_ID);

        const batchIds = (enrolled || []).map((e: any) => e.batch_id);

        if (batchIds.length === 0) {
          setBatches(defaultFallbackBatches);
          setLoading(false);
          return;
        }

        const { data } = await supabase
          .from('batches')
          .select('*')
          .in('id', batchIds)
          .order('created_at', { ascending: false });

        setBatches(data && data.length > 0 ? data : defaultFallbackBatches);
      } catch (err) {
        setBatches(defaultFallbackBatches);
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, []);

  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const handlePrevMonth = () => setCurrentDate(prev => { const d = new Date(prev); d.setMonth(d.getMonth() - 1); return d; });
  const handleNextMonth = () => setCurrentDate(prev => { const d = new Date(prev); d.setMonth(d.getMonth() + 1); return d; });

  const getEventsForDay = (year: number, month: number, day: number) => {
    const dateObj = new Date(year, month, day);
    const dayOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDayName = dayOfWeekNames[dateObj.getDay()];

    return batches.filter(b => {
      if (b.status !== 'Active') return false;
      const sDays = (b.schedule_days || '').toLowerCase();
      let matchesSchedule = false;
      if (sDays.includes('everyday') || sDays.includes('daily')) {
        matchesSchedule = true;
      } else if (sDays.includes('mon-fri') || sDays.includes('weekdays')) {
        matchesSchedule = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(currentDayName);
      } else if (sDays.includes('sat, sun') || sDays.includes('weekends')) {
        matchesSchedule = ['Sat', 'Sun'].includes(currentDayName);
      } else {
        matchesSchedule = sDays.includes(currentDayName.toLowerCase());
      }

      let matchesNextClass = false;
      if (b.next_class_date) {
        const parsedNext = new Date(b.next_class_date);
        if (!isNaN(parsedNext.getTime())) {
          matchesNextClass = parsedNext.getFullYear() === year && parsedNext.getMonth() === month && parsedNext.getDate() === day;
        }
      }

      return matchesSchedule || matchesNextClass;
    });
  };

  const getDaysInMonthGrid = (date: Date): CalendarDay[] => {
    const year = date.getFullYear(), month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevTotalDays = new Date(year, month, 0).getDate();
    const today = new Date();
    const grid: CalendarDay[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      grid.push({ day: prevTotalDays - i, isCurrentMonth: false });
    }

    for (let i = 1; i <= totalDays; i++) {
      const fullDate = new Date(year, month, i);
      const isToday = year === today.getFullYear() && month === today.getMonth() && i === today.getDate();
      const events = getEventsForDay(year, month, i);
      let dots: ('blue' | 'green')[] = [];
      if (events.length > 0) {
        dots.push('blue');
        if (events.some(e => e.status === 'Active')) {
          dots.push('green');
        }
      }
      grid.push({ day: i, isCurrentMonth: true, isToday, dots, events, fullDate });
    }

    const totalCells = grid.length <= 35 ? 35 : 42;
    for (let i = 1; i <= totalCells - grid.length; i++) {
      grid.push({ day: i, isCurrentMonth: false });
    }
    return grid;
  };

  const calendarDays = getDaysInMonthGrid(currentDate);

  const selectedDateEvents = selectedDate 
    ? getEventsForDay(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
    : [];

  const filteredBatches = batches.filter(b => {
    if (activeTab === 'Completed' && b.status !== 'Completed') return false;
    if (activeTab === 'My' && b.status !== 'Active') return false;
    return true;
  });

  const handleExportExcel = () => {
    const headers = ["Course Title","Batch Code","Status","Schedule Days","Schedule Time","Duration","Date Range","Instructor Name","Instructor Role","Next Class Date","Next Class Time","Next Class Subject"];
    const rows = filteredBatches.map(b => [b.title, b.code, b.status, b.schedule_days, b.schedule_time, b.duration, b.date_range, b.instructor_name, b.instructor_role, b.next_class_date, b.next_class_time, b.next_class_subject]);
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${(v || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `Batch_Schedule_${activeTab}.csv`; a.click();
  };

  function getModalTheme(theme: 'indigo' | 'blue' | 'emerald') {
    const themes = {
      indigo: { gradient: 'from-indigo-600 to-violet-600', accent: 'text-indigo-600', bgLight: 'bg-indigo-50/50', border: 'border-indigo-100', progressBg: 'bg-indigo-600' },
      blue: { gradient: 'from-blue-600 to-sky-600', accent: 'text-blue-600', bgLight: 'bg-blue-50/50', border: 'border-blue-100', progressBg: 'bg-blue-600' },
      emerald: { gradient: 'from-emerald-600 to-teal-600', accent: 'text-emerald-600', bgLight: 'bg-emerald-50/50', border: 'border-emerald-100', progressBg: 'bg-emerald-600' },
    };
    return themes[theme];
  }

  const getThemeStyle = (theme: 'indigo' | 'blue' | 'emerald') => {
    const themes = {
      indigo: { bg: 'bg-[#eff2ff]', text: 'text-[#4f46e5]', border: 'border-[#e0e7ff]' },
      blue: { bg: 'bg-[#eff6ff]', text: 'text-[#2563eb]', border: 'border-[#dbeafe]' },
      emerald: { bg: 'bg-[#f0fdf4]', text: 'text-[#16a34a]', border: 'border-[#dcfce7]' },
    };
    return themes[theme];
  };

  const mTheme = selectedBatch ? getModalTheme(selectedBatch.theme) : null;

  return (
    <div className={`px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 py-3 font-sans overflow-x-hidden ${scrollbarHideClass}`}>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" /><span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Batch & Schedule</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs"><Calendar className="h-3.5 w-3.5" /></div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Batch & Schedule</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">View your enrolled batches and class schedules.</p>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 mb-1.5 items-stretch">
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Users className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Enrolled Batches</span>
            <span className="text-[11px] font-medium text-slate-800 leading-tight">{batches.filter(b => b.status === 'Active').length}</span>
            <div className="flex items-center gap-1"><span className="h-1 w-1 shrink-0 rounded-full bg-emerald-500" /><span className="text-[8px] font-medium text-indigo-600 truncate leading-tight">Active</span></div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><CalendarDays className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Batches</span>
            <span className="text-[11px] font-medium text-slate-800 leading-tight">{batches.length}</span>
            <div className="flex items-center gap-1"><span className="text-[8px] font-medium text-indigo-600 truncate leading-tight">All enrolled</span></div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-orange-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500 border border-orange-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Clock className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Completed Batches</span>
            <span className="text-[11px] font-medium text-slate-800 leading-tight">{batches.filter(b => b.status === 'Completed').length}</span>
            <div className="flex items-center gap-1"><span className="text-[8px] font-medium text-indigo-600 truncate leading-tight">Done</span></div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><PieChart className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Instructors</span>
            <span className="text-[11px] font-medium text-slate-800 leading-tight">{new Set(batches.map(b => b.instructor_name).filter(Boolean)).size}</span>
            <div className="flex items-center gap-1"><span className="h-1 w-1 shrink-0 rounded-full bg-emerald-500" /><span className="text-[8px] font-medium text-indigo-600 truncate leading-tight">Assigned</span></div>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 border border-rose-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><CalendarDays className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Max Students</span>
            <span className="text-[11px] font-medium text-slate-800 leading-tight">{batches.reduce((s, b) => s + (b.max_students || 0), 0)}</span>
            <div className="flex items-center gap-1"><span className="text-[8px] font-medium text-indigo-600 truncate leading-tight">Total capacity</span></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 items-stretch">

        {/* Left: Batches Table */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div ref={tableCardRef} className="bg-white border border-slate-200/60 rounded-xl shadow-xs flex flex-col overflow-hidden h-[346px]">
            <div className="px-4 pt-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className={`flex items-center gap-16 pb-px overflow-x-auto select-none ${scrollbarHideClass}`}>
                {(['My', 'Completed'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${activeTab === tab ? 'text-[#4f46e5]' : 'text-slate-500 hover:text-slate-800'}`}>
                    {tab === 'My' ? 'My Batches' : 'Completed Batches'}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]" />}
                  </button>
                ))}
              </div>
              <button onClick={handleExportExcel}
                className="flex items-center gap-0.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg py-1 px-2.5 text-[8.5px] font-semibold text-slate-700 shadow-xs transition-all cursor-pointer mb-1.5">
                <Download className="h-2.5 w-2.5 text-slate-400" /><span>Export Schedule</span>
              </button>
            </div>

            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
              </div>
            ) : (
              <div className={`overflow-x-auto overflow-y-auto flex-1 ${scrollbarHideClass}`}>
                <table className="min-w-full border-collapse text-left">
                  <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                    <tr className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3.5 font-extrabold whitespace-nowrap">Batch & Course</th>
                      <th className="py-3 px-3.5 font-extrabold whitespace-nowrap">Schedule</th>
                      <th className="py-3 px-3.5 font-extrabold whitespace-nowrap">Duration</th>
                      <th className="py-3 px-3.5 font-extrabold whitespace-nowrap">Instructor</th>
                      <th className="py-3 px-3.5 font-extrabold whitespace-nowrap">Next Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[8.5px]">
                    {filteredBatches.length > 0 ? filteredBatches.map(batch => {
                      const themeStyle = getThemeStyle(batch.theme);
                      return (
                        <tr key={batch.id} onClick={() => setSelectedBatch(batch)} className="hover:bg-slate-50/40 transition-colors duration-150 cursor-pointer">
                          <td className="py-3 px-3.5 align-middle">
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 rounded-md flex items-center justify-center border shrink-0 ${themeStyle.bg} ${themeStyle.border}`}>
                                {batch.theme === 'indigo' ? <Code2 className={`h-3 w-3 ${themeStyle.text}`} /> : batch.theme === 'blue' ? <PieChart className={`h-3 w-3 ${themeStyle.text}`} /> : <Layers className={`h-3 w-3 ${themeStyle.text}`} />}
                              </div>
                              <div className="min-w-0 space-y-0.5">
                                <span className="text-[10px] font-bold text-slate-800 leading-tight block truncate">{batch.title}</span>
                                <div className="flex items-center gap-1 text-[8px] text-slate-500 font-medium leading-none whitespace-nowrap">
                                  <span>{batch.code}</span><span className="text-slate-300">•</span>
                                  <span className={batch.status === 'Active' ? 'text-emerald-600 font-bold' : 'text-slate-500 font-bold'}>{batch.status}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" /><span className="text-[8.5px] font-medium text-slate-700">{batch.schedule_days}</span></div>
                              <div className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" /><span className="text-[8px] text-slate-500">{batch.schedule_time}</span></div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 align-middle">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" /><span className="text-[8.5px] font-medium text-slate-700">{batch.duration}</span></div>
                              <span className="text-[8px] text-slate-400 font-normal block">{batch.date_range}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 align-middle">
                            <div className="flex items-center gap-2">
                              {batch.instructor_avatar ? (
                                <img src={batch.instructor_avatar} alt={batch.instructor_name} className="h-6 w-6 rounded-full object-cover shadow-xs shrink-0" />
                              ) : (
                                <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                                  <span className="text-[8px] font-bold text-indigo-600">{batch.instructor_name?.charAt(0) || '?'}</span>
                                </div>
                              )}
                              <div className="min-w-0 space-y-0.5">
                                <span className="text-[8.5px] font-semibold text-slate-800 leading-none block truncate">{batch.instructor_name}</span>
                                <span className="text-[8px] text-slate-400 font-normal block truncate">{batch.instructor_role}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 align-middle">
                            <div className="space-y-1 min-w-[70px] max-w-[95px]">
                              <span className="text-[8.5px] font-bold text-slate-800 leading-none block">{batch.next_class_date}</span>
                              {batch.next_class_time !== 'N/A' && <span className="text-[8px] font-bold text-indigo-600 leading-none block">{batch.next_class_time}</span>}
                              <span className="text-[8px] text-slate-400 font-normal block leading-tight line-clamp-2">{batch.next_class_subject}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan={5} className="py-10 text-center text-slate-400 text-[11px]">
                        {batches.length === 0 ? 'No batches enrolled yet.' : 'No matching batches found.'}
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Calendar & Upcoming */}
        <div className="flex flex-col space-y-3 lg:h-fit lg:min-h-0 shrink-0 lg:w-[285px]">

          {/* Calendar */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 shadow-xs select-none flex flex-col justify-between overflow-visible">
            <div className="flex flex-col justify-start overflow-visible">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                <h2 className="text-[10px] font-black text-slate-800 flex items-center gap-1.5">
                  <Calendar className="h-3 w-3 text-indigo-600" />
                  Calendar
                </h2>
                {selectedDate && (
                  <button 
                    onClick={() => setSelectedDate(null)}
                    className="text-[8px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-2">
                <button 
                  onClick={handlePrevMonth} 
                  className="text-slate-500 hover:text-slate-800 p-1 hover:bg-slate-100 rounded-md transition-colors cursor-pointer" 
                  title="Previous Month"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9.5px] font-extrabold text-slate-800">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </span>
                  <button 
                    onClick={() => { setCurrentDate(new Date()); setSelectedDate(new Date()); }}
                    className="text-[7.5px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                  >
                    Today
                  </button>
                </div>
                <button 
                  onClick={handleNextMonth} 
                  className="text-slate-500 hover:text-slate-800 p-1 hover:bg-slate-100 rounded-md transition-colors cursor-pointer" 
                  title="Next Month"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center font-sans overflow-visible">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                  <span key={d} className="text-[8px] font-bold text-slate-400 uppercase tracking-wider py-0.5">{d[0]}</span>
                ))}
                {calendarDays.map((cd, idx) => {
                  const isSelected = selectedDate && cd.fullDate &&
                    selectedDate.getFullYear() === cd.fullDate.getFullYear() &&
                    selectedDate.getMonth() === cd.fullDate.getMonth() &&
                    selectedDate.getDate() === cd.fullDate.getDate();

                  const hasEvents = cd.events && cd.events.length > 0;

                  return (
                    <div key={idx} className="relative flex items-center justify-center h-6 font-sans overflow-visible"
                      onMouseEnter={() => setHoveredDay(idx)} onMouseLeave={() => setHoveredDay(null)}>
                      <button
                        onClick={() => {
                          if (cd.isCurrentMonth && cd.fullDate) {
                            setSelectedDate(prev => {
                              if (prev && prev.getTime() === cd.fullDate?.getTime()) return null;
                              return cd.fullDate || null;
                            });
                          }
                        }}
                        disabled={!cd.isCurrentMonth}
                        className={`h-5.5 w-5.5 rounded-full flex items-center justify-center text-[8.5px] font-semibold transition-all relative ${
                          !cd.isCurrentMonth 
                            ? 'text-slate-300 pointer-events-none' 
                            : isSelected
                              ? 'bg-indigo-600 text-white shadow-md font-black ring-2 ring-indigo-300 scale-105'
                              : cd.isToday
                                ? 'bg-indigo-100 text-indigo-700 font-extrabold border border-indigo-300'
                                : hasEvents
                                  ? 'text-slate-800 font-bold hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer'
                                  : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                        }`}
                      >
                        {cd.day}
                      </button>

                      {/* Dot indicators */}
                      {cd.isCurrentMonth && cd.dots && cd.dots.length > 0 && !isSelected && (
                        <div className="absolute bottom-0 flex items-center justify-center gap-0.5">
                          {cd.dots.map((color, dotIdx) => (
                            <span key={dotIdx} className={`h-1 w-1 rounded-full ${color === 'blue' ? 'bg-indigo-600' : 'bg-emerald-500'}`} />
                          ))}
                        </div>
                      )}

                      {/* Tooltip on Hover */}
                      {hoveredDay === idx && cd.isCurrentMonth && cd.events && cd.events.length > 0 && (
                        <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white p-2 rounded-lg shadow-xl text-[8.5px] w-48 pointer-events-none border border-slate-700 animate-in fade-in zoom-in-95 duration-150">
                          <div className="font-bold text-indigo-300 border-b border-slate-700 pb-1 mb-1 flex items-center justify-between">
                            <span>{cd.fullDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}</span>
                            <span className="text-[7.5px] text-slate-400 font-normal">{cd.events.length} {cd.events.length === 1 ? 'class' : 'classes'}</span>
                          </div>
                          {cd.events.map(ev => (
                            <div key={ev.id} className="space-y-0.5 mt-1">
                              <div className="font-bold text-slate-100 truncate">{ev.title}</div>
                              <div className="text-[7.5px] text-slate-300 flex items-center gap-1">
                                <Clock className="h-2 w-2 text-indigo-400 shrink-0" />
                                <span>{ev.schedule_time}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Calendar Legend */}
            <div className="flex items-center gap-4 border-t border-slate-100 mt-2 pt-2 justify-center text-[7.5px] font-medium text-slate-500">
              <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-indigo-600" /><span>Scheduled</span></div>
              <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /><span>Your Classes</span></div>
            </div>
          </div>

          {/* Upcoming Classes */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 shadow-xs flex flex-col justify-between select-none">
            <div className="flex items-center justify-between mb-2.5 flex-shrink-0">
              <h2 className="text-[10px] font-black text-slate-800 flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-indigo-600" />
                {selectedDate 
                  ? `Classes on ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                  : 'Upcoming Classes'}
              </h2>
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate(null)}
                  className="text-[7.5px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Show All
                </button>
              )}
            </div>

            <div className={`flex flex-col gap-1.5 font-sans ${scrollbarHideClass}`}>
              {selectedDate ? (
                selectedDateEvents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 gap-1.5">
                    <CalendarDays className="h-6 w-6 text-slate-300" />
                    <span className="text-[8.5px] text-slate-400 font-medium text-center">No classes scheduled on this date</span>
                  </div>
                ) : (
                  selectedDateEvents.map((batch) => (
                    <div key={batch.id} onClick={() => setSelectedBatch(batch)} className="flex items-start justify-between gap-1.5 p-2 rounded-lg bg-indigo-50/50 border border-indigo-100/80 hover:border-indigo-200 cursor-pointer transition-all">
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <h3 className="text-[8.5px] font-extrabold text-slate-800 truncate leading-tight">{batch.next_class_subject || batch.title}</h3>
                        <span className="text-[7.5px] text-slate-500 font-medium block truncate">{batch.title} ({batch.code})</span>
                        <span className="text-[7.5px] font-bold text-indigo-600 block">{batch.schedule_time}</span>
                      </div>
                      <span className="bg-indigo-600 text-white text-[7px] font-bold px-1.5 py-0.5 rounded shrink-0">Selected</span>
                    </div>
                  ))
                )
              ) : batches.filter(b => b.status === 'Active').length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 gap-1.5">
                  <CalendarDays className="h-6 w-6 text-slate-300" />
                  <span className="text-[8.5px] text-slate-400 font-medium text-center">No upcoming classes</span>
                </div>
              ) : (
                batches.filter(b => b.status === 'Active').slice(0, 3).map((batch, idx) => {
                  const bgs = ['bg-indigo-50 border-indigo-100 text-indigo-700', 'bg-blue-50 border-blue-100 text-blue-700', 'bg-emerald-50 border-emerald-100 text-emerald-700'];
                  const tColors = ['text-indigo-600', 'text-blue-600', 'text-emerald-600'];
                  return (
                    <div key={batch.id} onClick={() => setSelectedBatch(batch)} className={`flex items-start justify-between gap-1.5 cursor-pointer hover:bg-slate-50/80 p-1.5 rounded-lg transition-colors ${idx < 2 ? 'border-b border-slate-100' : ''}`}>
                      <div className="flex-1 min-w-0 flex items-start gap-1.5">
                        <div className={`flex flex-col items-center justify-center h-5 w-5 rounded border shrink-0 font-sans ${bgs[idx % 3]}`}>
                          <span className="text-[6px] font-extrabold uppercase leading-none">{batch.next_class_date?.split(' ')[0] || 'CLASS'}</span>
                          <span className="text-[7px] font-black leading-none mt-0.5">{batch.next_class_date?.split(' ')[1] || '#'}</span>
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <h3 className="text-[8px] font-extrabold text-slate-800 truncate leading-tight">{batch.next_class_subject}</h3>
                          <span className="text-[7px] text-slate-400 font-semibold block leading-tight truncate">{batch.title} ({batch.code})</span>
                          <span className={`text-[7.5px] font-bold block leading-tight ${tColors[idx % 3]}`}>{batch.next_class_time}</span>
                        </div>
                      </div>
                      <span className={`border rounded px-1 py-0.5 text-[7px] font-bold shrink-0 whitespace-nowrap leading-none align-middle self-center ${bgs[idx % 3]}`}>Soon</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Batch Detail Modal */}
      {selectedBatch && mTheme && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedBatch(null)}>
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-sm w-full overflow-hidden relative flex flex-col font-sans" onClick={e => e.stopPropagation()}>
            <div className={`p-5 bg-gradient-to-br ${mTheme.gradient} text-white relative overflow-hidden flex-shrink-0`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
              <div className="flex items-center justify-between mb-3">
                <span className="text-[8px] font-black tracking-wider uppercase bg-white/15 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">{selectedBatch.code}</span>
                <span className={`text-[8px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${selectedBatch.status === 'Active' ? 'bg-emerald-500/90 text-white border-emerald-400' : 'bg-slate-500/95 text-white border-slate-400'}`}>{selectedBatch.status}</span>
              </div>
              <h3 className="text-sm font-extrabold tracking-tight leading-snug pr-8">{selectedBatch.title}</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className={`rounded-lg p-3 border ${mTheme.bgLight} ${mTheme.border}`}>
                  <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wide block mb-1">Schedule Days</span>
                  <span className="text-[9px] font-extrabold text-slate-800">{selectedBatch.schedule_days}</span>
                </div>
                <div className={`rounded-lg p-3 border ${mTheme.bgLight} ${mTheme.border}`}>
                  <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wide block mb-1">Time</span>
                  <span className="text-[9px] font-extrabold text-slate-800">{selectedBatch.schedule_time}</span>
                </div>
                <div className={`rounded-lg p-3 border ${mTheme.bgLight} ${mTheme.border}`}>
                  <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wide block mb-1">Duration</span>
                  <span className="text-[9px] font-extrabold text-slate-800">{selectedBatch.duration}</span>
                </div>
                <div className={`rounded-lg p-3 border ${mTheme.bgLight} ${mTheme.border}`}>
                  <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wide block mb-1">Students</span>
                  <span className="text-[9px] font-extrabold text-slate-800">{selectedBatch.students_enrolled}/{selectedBatch.max_students}</span>
                </div>
              </div>
              <div className={`rounded-lg p-3 border ${mTheme.bgLight} ${mTheme.border} flex items-center gap-3`}>
                {selectedBatch.instructor_avatar ? (
                  <img src={selectedBatch.instructor_avatar} alt={selectedBatch.instructor_name} className="h-9 w-9 rounded-full object-cover shadow-sm shrink-0" />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-white flex items-center justify-center shrink-0 border border-slate-200">
                    <span className="text-[12px] font-black text-slate-600">{selectedBatch.instructor_name?.charAt(0)}</span>
                  </div>
                )}
                <div>
                  <span className="text-[9.5px] font-extrabold text-slate-800 block">{selectedBatch.instructor_name}</span>
                  <span className="text-[7.5px] text-slate-500 font-semibold block">{selectedBatch.instructor_role}</span>
                </div>
              </div>
              {selectedBatch.status === 'Active' && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wide block mb-1">Next Class</span>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-extrabold text-slate-800">{selectedBatch.next_class_date}</span>
                    <span className={`text-[9px] font-bold ${mTheme.accent}`}>{selectedBatch.next_class_time}</span>
                  </div>
                  <span className="text-[8px] text-slate-500 mt-0.5 block">{selectedBatch.next_class_subject}</span>
                </div>
              )}
            </div>
            <div className="px-5 pb-5 flex justify-end">
              <button onClick={() => setSelectedBatch(null)} className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-4 py-2 hover:bg-slate-50 transition-colors cursor-pointer">Close</button>
            </div>
            <button onClick={() => setSelectedBatch(null)} className="absolute top-3 right-3 h-6 w-6 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer">
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
