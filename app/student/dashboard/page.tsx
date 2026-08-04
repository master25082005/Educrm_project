'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CalendarDays,
  FileText,
  Clock,
  ChevronRight,
  TrendingUp,
  Download,
  MessageSquare,
  Award,
  Wallet,
  Megaphone,
  CreditCard,
  User,
  GraduationCap,
  Bell,
  Calendar,
  CheckCircle2,
  Trophy,
  PieChart,
  ClipboardList,
  CheckCircle,
  Headphones,
  Loader2
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import type { EnrolledCourse, Assignment, FeeInvoice, Announcement, AttendanceRecord } from '@/lib/supabase';

export default function Dashboard() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

  const [currentDateString, setCurrentDateString] = useState('');
  const [loading, setLoading] = useState(true);

  // Data state
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [pendingAssignments, setPendingAssignments] = useState<Assignment[]>([]);
  const [recentPayments, setRecentPayments] = useState<FeeInvoice[]>([]);
  const [dueFee, setDueFee] = useState<FeeInvoice[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [attendancePercent, setAttendancePercent] = useState<number | null>(null);
  const [todaysSchedule, setTodaysSchedule] = useState<any[]>([]);

  useEffect(() => {
    const today = new Date();
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    setCurrentDateString(`${monthNames[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()} (${dayNames[today.getDay()]})`);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchAll = async () => {
      setLoading(true);
      try {
        const [
          enrolledRes,
          assignmentsRes,
          feesRes,
          paymentsRes,
          annosRes,
          attendanceRes
        ] = await Promise.all([
          supabase
            .from('enrolled_courses')
            .select('*, batch:batches(*)')
            .eq('student_id', STUDENT_ID),
          supabase
            .from('assignments')
            .select('*')
            .eq('student_id', STUDENT_ID)
            .eq('status', 'Pending'),
          supabase
            .from('fee_invoices')
            .select('*')
            .eq('student_id', STUDENT_ID)
            .in('status', ['Due Soon', 'Overdue']),
          supabase
            .from('fee_invoices')
            .select('*')
            .eq('student_id', STUDENT_ID)
            .eq('status', 'Paid')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('announcements')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('attendance_records')
            .select('status')
            .eq('student_id', STUDENT_ID)
        ]);

        if (!isMounted) return;

        setEnrolledCourses(enrolledRes.data || []);
        setPendingAssignments(assignmentsRes.data || []);
        setDueFee(feesRes.data || []);
        setRecentPayments(paymentsRes.data || []);
        setAnnouncements(annosRes.data || []);

        if (attendanceRes.data && attendanceRes.data.length > 0) {
          const present = attendanceRes.data.filter((r: any) => r.status === 'Present').length;
          setAttendancePercent(Math.round((present / attendanceRes.data.length) * 100));
        } else {
          setAttendancePercent(null);
        }

      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAll();

    // Realtime: listen for new announcements
    const channel = supabase
      .channel('dashboard-announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setAnnouncements(prev => [payload.new as Announcement, ...prev].slice(0, 3));
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const totalFeesDue = dueFee.reduce((sum, inv) => sum + Number(inv.balance), 0);
  const totalFees = [...recentPayments, ...dueFee].reduce((sum, inv) => sum + Number(inv.amount), 0);
  const totalPaid = recentPayments.reduce((sum, inv) => sum + Number(inv.paid), 0);
  const totalDue = dueFee.reduce((sum, inv) => sum + Number(inv.balance), 0);

  const paidPercent = totalFees > 0 ? (totalPaid / totalFees) * 100 : 0;
  const duePercent = totalFees > 0 ? (totalDue / totalFees) * 100 : 0;
  const circumference = 2 * Math.PI * 40;

  return (
    <div className={`px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 ${scrollbarHideClass}`}>

      {/* Top Welcome Header & Today's Date */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-2">
            Welcome back! <span className="animate-bounce inline-block origin-bottom text-xl">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Here's what's happening with your learning journey.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl px-3 py-1.5 shadow-xs self-start sm:self-auto">
          <CalendarDays className="h-4 w-4 text-blue-600" />
          <span className="text-xs sm:text-sm font-semibold text-blue-700">{currentDateString}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <>
          {/* Metrics Row (5 Cards) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">

            {/* Enrolled Courses */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:border-indigo-300 cursor-pointer group">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-105 transition-transform">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-500 font-medium truncate">Enrolled Courses</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5">{enrolledCourses.length}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-indigo-600 truncate">
                    {enrolledCourses.length > 0 ? 'Active' : 'None enrolled'}
                  </span>
                </div>
              </div>
            </div>

            {/* Assignments Due */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:border-orange-300 cursor-pointer group">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 border border-orange-100 group-hover:scale-105 transition-transform">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-500 font-medium truncate">Assignments Due</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5">{pendingAssignments.length}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs font-semibold text-indigo-600 truncate">
                    {pendingAssignments.length === 0 ? 'All clear!' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Fee Due */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:border-rose-300 cursor-pointer group">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500 border border-rose-100 group-hover:scale-105 transition-transform">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-500 font-medium truncate">Fee Due</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5">
                  {totalFeesDue > 0 ? `₹ ${totalFeesDue.toLocaleString()}` : '—'}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {totalFeesDue > 0 && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />}
                  <span className="text-xs font-semibold text-indigo-600 truncate">
                    {totalFeesDue > 0 ? `${dueFee.length} invoice(s)` : 'No dues'}
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:border-emerald-300 cursor-pointer group">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 border border-emerald-100 group-hover:scale-105 transition-transform">
                <PieChart className="h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-500 font-medium truncate">Attendance</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5">
                  {attendancePercent !== null ? `${attendancePercent}%` : '—'}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {attendancePercent !== null && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
                  <span className="text-xs font-semibold text-indigo-600 truncate">
                    {attendancePercent === null ? 'No records' : attendancePercent >= 75 ? 'Good' : 'Needs attention'}
                  </span>
                </div>
              </div>
            </div>

            {/* Enrolled Batches */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:border-blue-300 cursor-pointer group">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-500 border border-blue-100 group-hover:scale-105 transition-transform">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-xs text-slate-500 font-medium truncate">Enrolled Batches</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5">{enrolledCourses.length}</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs font-semibold text-indigo-600 truncate">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Row (3 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* My Courses */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">My Courses</h2>
                <Link href="/student/my-courses" className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-slate-50 transition-colors">
                  View All
                </Link>
              </div>
              <div className="flex flex-col gap-3 my-auto overflow-y-auto">
                {enrolledCourses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 gap-2">
                    <BookOpen className="h-6 w-6 text-slate-300" />
                    <span className="text-xs text-slate-400 font-medium">No courses enrolled yet</span>
                  </div>
                ) : (
                  enrolledCourses.slice(0, 3).map((ec, idx) => {
                    const colors = ['bg-indigo-600', 'bg-blue-500', 'bg-emerald-500'];
                    const bgColors = ['bg-indigo-50 text-indigo-600', 'bg-blue-50 text-blue-500', 'bg-emerald-50 text-emerald-500'];
                    return (
                      <div key={ec.id} className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bgColors[idx % 3]}`}>
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 truncate leading-tight">
                            {(ec.batch as any)?.title || 'Course'}
                          </h3>
                          <span className="text-xs text-slate-400 font-medium block">
                            {(ec.batch as any)?.code || ''}
                          </span>
                        </div>
                        <div className="w-28 flex items-center justify-end gap-2">
                          <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                            <div className={`${colors[idx % 3]} h-1.5 rounded-full`} style={{ width: `${ec.progress_percent}%` }} />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">{ec.progress_percent}%</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Today's Schedule / My Batches */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">My Batches</h2>
                <Link href="/student/batch-schedule" className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-slate-50 transition-colors">
                  View All
                </Link>
              </div>
              <div className="flex flex-col gap-3 my-auto w-full">
                {enrolledCourses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 gap-2">
                    <Calendar className="h-6 w-6 text-slate-300" />
                    <span className="text-xs text-slate-400 font-medium">No batches enrolled yet</span>
                  </div>
                ) : (
                  enrolledCourses.slice(0, 3).map((ec, idx) => {
                    const batch = ec.batch as any;
                    const bgs = ['bg-indigo-50 text-indigo-600 border-indigo-100', 'bg-blue-50 text-blue-600 border-blue-100', 'bg-emerald-50 text-emerald-600 border-emerald-100'];
                    const [timePart, amPm] = (batch?.schedule_time || '').split(' ');
                    return (
                      <div key={ec.id} className="flex items-center gap-3 w-full">
                        <div className={`flex flex-col items-center justify-center h-10 w-10 shrink-0 rounded-lg border text-center ${bgs[idx % 3]}`}>
                          <span className="text-xs font-bold leading-none">{timePart || '--'}</span>
                          <span className="text-[10px] font-semibold leading-none mt-0.5">{amPm || ''}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 truncate leading-tight">{batch?.title || 'Batch'}</h3>
                          <span className="text-xs text-slate-500 font-medium block">{batch?.schedule_days || ''}</span>
                        </div>
                        <span className="rounded-md bg-emerald-50 text-emerald-700 px-2 py-0.5 text-xs font-bold border border-emerald-100">
                          {batch?.status || 'Active'}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Recent Announcements */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">Recent Announcements</h2>
                <Link href="/student/announcements" className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-600 hover:bg-slate-50 transition-colors">
                  View All
                </Link>
              </div>
              <div className="flex flex-col gap-3 my-auto overflow-y-auto">
                {announcements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 gap-2">
                    <Megaphone className="h-6 w-6 text-slate-300" />
                    <span className="text-xs text-slate-400 font-medium">No announcements yet</span>
                  </div>
                ) : (
                  announcements.map((ann, idx) => {
                    const icons = [Megaphone, CalendarDays, FileText];
                    const iconBgs = ['bg-indigo-50 text-indigo-600', 'bg-blue-50 text-blue-500', 'bg-emerald-50 text-emerald-500'];
                    const Icon = icons[idx % 3];
                    return (
                      <div key={ann.id} className="flex items-start gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconBgs[idx % 3]}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">{ann.title}</h3>
                          <p className="text-xs text-slate-500 font-normal leading-relaxed line-clamp-2 mt-0.5">{ann.content}</p>
                          <span className="text-[10px] text-slate-400 font-semibold block mt-1">
                            {new Date(ann.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* Bottom Row (3 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Fee Overview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="w-full flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">Fee Overview</h2>
              </div>

              {totalFees === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-6 gap-2">
                  <Wallet className="h-6 w-6 text-slate-300" />
                  <span className="text-xs text-slate-400 font-medium">No fee records found</span>
                </div>
              ) : (
                <div className="flex-1 flex w-full items-center justify-between gap-4 px-2 my-auto">
                  {/* Donut Chart */}
                  <div className="relative flex items-center justify-center h-24 w-24 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f8fafc" strokeWidth="10" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="10"
                        strokeDasharray={`${(paidPercent / 100) * circumference} ${circumference}`} strokeDashoffset="0" strokeLinecap="round" />
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="10"
                        strokeDasharray={`${(duePercent / 100) * circumference} ${circumference}`}
                        strokeDashoffset={`-${(paidPercent / 100) * circumference}`} strokeLinecap="round" />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">₹{totalFees.toLocaleString()}</span>
                      <span className="text-[10px] font-semibold text-slate-400 leading-tight">Total</span>
                    </div>
                  </div>
                  {/* Legend */}
                  <div className="flex flex-col gap-2 min-w-[140px]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#10b981] shrink-0" />
                        <span className="text-xs font-medium text-slate-600">Paid</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900">₹{totalPaid.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#3b82f6] shrink-0" />
                        <span className="text-xs font-medium text-slate-600">Due</span>
                      </div>
                      <span className="text-xs font-bold text-slate-900">₹{totalDue.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 w-full flex justify-center">
                <Link href="/student/fee-invoices" className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-slate-50 transition-colors">
                  View Fee Invoices
                </Link>
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">Recent Payments</h2>
              </div>
              <div className="flex flex-col gap-3 my-auto w-full">
                {recentPayments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 gap-2">
                    <CreditCard className="h-6 w-6 text-slate-300" />
                    <span className="text-xs text-slate-400 font-medium">No payments recorded</span>
                  </div>
                ) : (
                  recentPayments.map(inv => (
                    <div key={inv.id} className="flex items-center justify-between w-full border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <div>
                          <h3 className="text-xs sm:text-sm font-semibold text-slate-900 leading-tight">{inv.description}</h3>
                          <span className="text-xs text-slate-500 font-medium block">{inv.date}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">₹{Number(inv.paid).toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded mt-0.5">Paid</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-4 w-full flex justify-center">
                <Link href="/student/fee-invoices" className="flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-slate-50 transition-colors">
                  View Fee Invoices
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="mb-3">
                <h2 className="text-sm font-bold text-slate-900">Quick Links</h2>
              </div>
              <div className="grid grid-cols-4 gap-2 flex-1">
                <Link href="/student/my-courses" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-indigo-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <BookOpen className="h-5 w-5 text-indigo-600 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">My Courses</span>
                </Link>
                <Link href="/student/study-materials" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-emerald-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <FileText className="h-5 w-5 text-emerald-600 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Study Materials</span>
                </Link>
                <Link href="/student/assignments" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-orange-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <ClipboardList className="h-5 w-5 text-orange-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Assignments</span>
                </Link>
                <Link href="/student/attendance" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <User className="h-5 w-5 text-blue-600 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Attendance</span>
                </Link>
                <Link href="/student/fee-invoices" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-indigo-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <FileText className="h-5 w-5 text-indigo-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Fee Invoices</span>
                </Link>
                <Link href="/student/messages" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <MessageSquare className="h-5 w-5 text-blue-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Messages</span>
                </Link>
                <Link href="/student/support-tickets" className="flex flex-col items-center justify-center bg-slate-50 hover:bg-orange-50/60 border border-slate-100 rounded-xl p-2.5 transition-colors group">
                  <Headphones className="h-5 w-5 text-orange-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-700 text-center">Support</span>
                </Link>
              </div>
            </div>

          </div>

          {/* Learning Progress */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-5 mt-5">
            <div className="flex flex-col min-w-[160px] self-start lg:self-auto">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">My Learning Progress</h2>
              <p className="text-xs text-indigo-600 font-semibold mt-0.5">
                {enrolledCourses.length === 0 ? 'Enroll in a course to get started.' : "Keep going! You're doing great."}
              </p>
            </div>

            <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-5 w-full">
              {enrolledCourses.length === 0 ? (
                <span className="text-xs text-slate-400 font-medium">No courses enrolled yet</span>
              ) : (
                enrolledCourses.slice(0, 3).map((ec, idx) => {
                  const batch = ec.batch as any;
                  const colors = ['bg-indigo-600', 'bg-blue-600', 'bg-emerald-600'];
                  const iconBgs = [
                    'bg-indigo-50 border-indigo-100 text-indigo-600',
                    'bg-blue-50 border-blue-100 text-blue-600',
                    'bg-emerald-50 border-emerald-100 text-emerald-600'
                  ];
                  return (
                    <div key={ec.id} className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconBgs[idx % 3]}`}>
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col min-w-[130px]">
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 leading-tight">{batch?.title || 'Course'}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-16 bg-slate-100 rounded-full h-1.5">
                            <div className={`${colors[idx % 3]} h-1.5 rounded-full`} style={{ width: `${ec.progress_percent}%` }} />
                          </div>
                          <span className="text-xs font-bold text-slate-700">{ec.progress_percent}%</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium mt-0.5">
                          {ec.modules_completed} of {ec.total_modules} modules completed
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
