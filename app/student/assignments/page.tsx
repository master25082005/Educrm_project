"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText, Clock, CheckCircle, AlertCircle, Calendar, Award,
  Search, ChevronRight, HelpCircle, Home, Code2, Layers,
  ArrowRight, Sparkles, ChevronDown, Plus, Upload, Loader2
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import type { Assignment } from '@/lib/supabase';

export default function AssignmentsPage() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Submitted' | 'Graded'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    const fetchAssignments = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('assignments')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });
      if (!error) setAssignments(data || []);
      setLoading(false);
    };

    fetchAssignments();

    // Realtime subscription
    const channel = supabase
      .channel('assignments-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignments', filter: `student_id=eq.${STUDENT_ID}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setAssignments(prev => [payload.new as Assignment, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setAssignments(prev => prev.map(a => a.id === payload.new.id ? payload.new as Assignment : a));
        } else if (payload.eventType === 'DELETE') {
          setAssignments(prev => prev.filter(a => a.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadSuccess(false);
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile || !selectedAssignment) return;
    setUploadingFile(true);
    const { error } = await supabase
      .from('assignments')
      .update({ status: 'Submitted' })
      .eq('id', selectedAssignment.id);
    if (!error) {
      setAssignments(prev => prev.map(a => a.id === selectedAssignment.id ? { ...a, status: 'Submitted' } : a));
      setSelectedAssignment(prev => prev ? { ...prev, status: 'Submitted' } : null);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    }
    setUploadingFile(false);
    setSelectedFile(null);
  };

  const tabCounts = useMemo(() => ({
    All: assignments.length,
    Pending: assignments.filter(a => a.status === 'Pending').length,
    Submitted: assignments.filter(a => a.status === 'Submitted').length,
    Graded: assignments.filter(a => a.status === 'Graded').length,
  }), [assignments]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => {
      if (activeTab !== 'All' && a.status !== activeTab) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!a.title.toLowerCase().includes(q) && !a.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [assignments, activeTab, searchQuery]);

  const getThemeStyle = (theme: string) => {
    const themes: Record<string, any> = {
      indigo: { bg: 'bg-indigo-50/50', text: 'text-indigo-600', border: 'border-indigo-100', badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-100', pill: 'bg-indigo-500' },
      blue: { bg: 'bg-blue-50/50', text: 'text-blue-600', border: 'border-blue-100', badgeBg: 'bg-blue-50 text-blue-700 border-blue-100', pill: 'bg-blue-500' },
      emerald: { bg: 'bg-emerald-50/50', text: 'text-emerald-600', border: 'border-emerald-100', badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100', pill: 'bg-emerald-500' },
      amber: { bg: 'bg-amber-50/50', text: 'text-amber-600', border: 'border-amber-100', badgeBg: 'bg-amber-50 text-amber-700 border-amber-100', pill: 'bg-amber-500' },
      rose: { bg: 'bg-rose-50/50', text: 'text-rose-600', border: 'border-rose-100', badgeBg: 'bg-rose-50 text-rose-700 border-rose-100', pill: 'bg-rose-500' },
    };
    return themes[theme] || themes.indigo;
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Pending') return 'bg-amber-50 text-amber-700 border border-amber-100';
    if (status === 'Submitted') return 'bg-blue-50 text-blue-700 border border-blue-100';
    return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const totalCount = assignments.length;
  const pendingCount = assignments.filter(a => a.status === 'Pending').length;
  const submittedCount = assignments.filter(a => a.status === 'Submitted').length;
  const gradedCount = assignments.filter(a => a.status === 'Graded').length;
  const pendingPercent = totalCount > 0 ? (pendingCount / totalCount) * 100 : 0;
  const submittedPercent = totalCount > 0 ? (submittedCount / totalCount) * 100 : 0;
  const gradedPercent = totalCount > 0 ? (gradedCount / totalCount) * 100 : 0;
  const submittedOffset = (pendingPercent / 100) * circumference;
  const gradedOffset = ((pendingPercent + submittedPercent) / 100) * circumference;

  const gradedAssignments = assignments.filter(a => a.status === 'Graded');
  const avgScore = gradedAssignments.length > 0
    ? Math.round(gradedAssignments.reduce((acc, a) => acc + (parseInt(a.score.replace('%', ''), 10) || 0), 0) / gradedAssignments.length)
    : 0;

  // Upcoming deadlines from pending assignments
  const upcomingDeadlines = assignments.filter(a => a.status === 'Pending').slice(0, 4);

  return (
    <div className={`px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans ${scrollbarHideClass}`}>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Assignments</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
            <FileText className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Assignments</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">View and manage your course assignments.</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        </div>
      ) : (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 flex-shrink-0 mb-1.5">
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><FileText className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex flex-col justify-center gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium leading-none">Total Assignments</span>
                <span className="text-[11px] font-black text-slate-800 leading-none mt-0.5">{totalCount}</span>
                <span className="text-[8px] text-indigo-500 font-semibold leading-none mt-0.5">Across all courses</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-amber-200 cursor-pointer group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-100 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Clock className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex flex-col justify-center gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium leading-none">Pending</span>
                <span className="text-[11px] font-black text-slate-800 leading-none mt-0.5">{pendingCount}</span>
                <span className="text-[8px] text-amber-500 font-semibold leading-none mt-0.5">Due in future</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><CheckCircle className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex flex-col justify-center gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium leading-none">Submitted</span>
                <span className="text-[11px] font-black text-slate-800 leading-none mt-0.5">{submittedCount}</span>
                <span className="text-[8px] text-blue-500 font-semibold leading-none mt-0.5">Awaiting evaluation</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Award className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex flex-col justify-center gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium leading-none">Graded</span>
                <span className="text-[11px] font-black text-slate-800 leading-none mt-0.5">{gradedCount}</span>
                <span className="text-[8px] text-emerald-600 font-semibold leading-none mt-0.5">Completed</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Calendar className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex flex-col justify-center gap-0.5 flex-1">
                <span className="text-[9px] text-slate-500 font-medium leading-none">Average Score</span>
                <span className="text-[11px] font-black text-slate-800 leading-none mt-0.5">{gradedCount > 0 ? `${avgScore}%` : '—'}</span>
                <span className="text-[8px] text-rose-500 font-semibold leading-none mt-0.5">Across graded</span>
              </div>
            </div>
          </div>

          {/* Main Split Grid */}
          <div className="flex flex-col lg:flex-row gap-3 items-start">

            {/* Left: Table */}
            <div className="flex-1 min-w-0 bg-white border border-slate-200/60 rounded-xl h-[410px] flex flex-col overflow-hidden">
              {/* Tabs */}
              <div className={`border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-slate-50/20 overflow-x-auto select-none ${scrollbarHideClass}`}>
                {(['All', 'Pending', 'Submitted', 'Graded'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${activeTab === tab ? 'text-[#4f46e5]' : 'text-slate-500 hover:text-slate-800'}`}>
                    {tab === 'All' ? 'All Assignments' : tab}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full" />}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="py-1 px-3 border-b border-slate-100 flex-shrink-0 flex justify-start items-center">
                <div className="relative w-full max-w-[160px]">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-2.5 w-2.5 text-slate-400" />
                  <input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full h-6 rounded-lg border border-slate-200 bg-white pl-6.5 pr-2 text-[8px] font-medium outline-none placeholder-slate-400 focus:border-indigo-500" />
                </div>
              </div>

              {/* Table */}
              <div className={`overflow-y-auto overflow-x-hidden flex-1 ${scrollbarHideClass}`}>
                <table className="w-full border-collapse text-left table-fixed">
                  <colgroup>
                    <col className="w-[32%]" /><col className="w-[23%]" /><col className="w-[65px]" />
                    <col className="w-[80px]" /><col className="w-[65px]" /><col className="w-[40px]" /><col className="w-[105px]" />
                  </colgroup>
                  <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100">
                    <tr className="text-[8.5px] font-semibold text-slate-400 uppercase select-none">
                      <th className="py-2.5 pl-4 pr-1.5 text-left">Assignment Title</th>
                      <th className="py-2.5 px-1.5 text-left">Course</th>
                      <th className="py-2.5 px-1.5 text-center">Type</th>
                      <th className="py-2.5 px-1.5 text-center">Due Date</th>
                      <th className="py-2.5 px-1.5 text-center">Status</th>
                      <th className="py-2.5 px-1.5 text-center">Score</th>
                      <th className="py-2.5 px-1.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[9px]">
                    {filteredAssignments.length > 0 ? filteredAssignments.map(a => {
                      const style = getThemeStyle(a.theme);
                      return (
                        <tr key={a.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                          <td className="py-2.5 pl-4 pr-1.5 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-7 h-7 rounded-md flex items-center justify-center border shrink-0 ${style.bg} ${style.border}`}>
                                {a.type === 'Project' ? <Code2 className={`h-3.5 w-3.5 ${style.text}`} /> : a.type === 'Quiz' ? <Layers className={`h-3.5 w-3.5 ${style.text}`} /> : <FileText className={`h-3.5 w-3.5 ${style.text}`} />}
                              </div>
                              <div className="min-w-0">
                                <span className="block text-[9px] font-medium text-slate-800 truncate hover:text-indigo-600 cursor-pointer" onClick={() => setSelectedAssignment(a)}>{a.title}</span>
                                <span className="block text-[8px] text-slate-400 truncate mt-0.5">{a.description}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 min-w-0">
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-slate-800 text-xs sm:text-sm truncate">{a.course}</span>
                              <span className="text-xs text-slate-400 mt-0.5 truncate">{a.batch}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold border uppercase tracking-wider ${style.badgeBg}`}>{a.type}</span>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center">
                              <span className="font-medium text-slate-800 text-xs sm:text-sm">{a.due_date}</span>
                              <span className="text-xs text-slate-400 mt-0.5">{a.due_time}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getStatusBadge(a.status || '')}`}>{a.status}</span>
                          </td>
                          <td className="py-3 px-3 text-center font-medium whitespace-nowrap text-xs sm:text-sm">
                            {a.status === 'Graded' ? <span className="text-emerald-600 font-bold">{a.score}</span> : <span className="text-slate-400">-</span>}
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <button onClick={() => setSelectedAssignment(a)}
                              className="border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 bg-white rounded-lg py-1 px-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5">
                              <FileText className="h-3.5 w-3.5 text-slate-400" />
                              <span>{a.status === 'Graded' ? 'View Feedback' : 'View Details'}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan={7} className="py-12 text-center text-slate-400 text-xs sm:text-sm font-medium">
                        {totalCount === 0 ? 'No assignments found. Check back later.' : 'No matching assignments found.'}
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Panel */}
            <div className="flex flex-col space-y-4 lg:h-fit lg:min-h-0 shrink-0 lg:w-[280px]">

              {/* Upcoming Deadlines */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs select-none flex flex-col justify-start gap-3">
                <div className="flex items-center justify-between mb-1 flex-shrink-0">
                  <h2 className="text-sm font-bold text-slate-900">Upcoming Deadlines</h2>
                </div>
                <div className={`flex flex-col gap-2 overflow-y-auto flex-1 ${scrollbarHideClass}`}>
                  {upcomingDeadlines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <Clock className="h-6 w-6 text-slate-300" />
                      <span className="text-[8px] text-slate-400 font-medium text-center">No pending deadlines</span>
                    </div>
                  ) : upcomingDeadlines.map((a, idx) => (
                    <div key={a.id} className={`flex items-center justify-between gap-2 ${idx < upcomingDeadlines.length - 1 ? 'border-b border-slate-100 pb-2' : ''}`}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="flex flex-col items-center justify-center w-8 h-8 shrink-0 bg-indigo-50 border border-indigo-100 rounded-lg font-sans text-indigo-700">
                          <span className="text-[6px] font-black uppercase leading-none tracking-wider">{a.due_date?.split(' ')[0] || 'DUE'}</span>
                          <span className="text-[11px] font-black leading-none mt-0.5">{a.due_date?.split(' ')[1] || '--'}</span>
                        </div>
                        <div className="min-w-0 pr-1">
                          <h3 className="text-[8px] font-black text-slate-800 leading-tight mb-0.5">{a.title}</h3>
                          <span className="text-[6.5px] text-slate-400 block leading-tight">{a.course}</span>
                          <span className="text-[6.5px] text-slate-300 block leading-none mt-0.5">{a.batch} · {a.due_time}</span>
                        </div>
                      </div>
                      <span className="bg-orange-50 border border-orange-100 text-orange-500 rounded-full px-2 py-0.75 text-[7px] font-bold shrink-0 whitespace-nowrap leading-none">Pending</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submission Summary */}
              <div className="bg-white border border-slate-200/60 rounded-xl pt-4.5 pb-3 px-3.5 shadow-xs lg:h-[136px] flex flex-col select-none justify-between">
                <h2 className="text-[11px] font-bold text-slate-800 mb-2.5 flex-shrink-0">Submission Summary</h2>
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative w-15 h-15 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                      <circle cx="32" cy="32" r={radius} className="stroke-slate-100 fill-none" strokeWidth="6" />
                      {totalCount > 0 && <>
                        <circle cx="32" cy="32" r={radius} className="stroke-amber-500 fill-none" strokeWidth="6" strokeDashoffset={0} strokeDasharray={`${(pendingPercent / 100) * circumference} ${circumference}`} />
                        <circle cx="32" cy="32" r={radius} className="stroke-blue-500 fill-none" strokeWidth="6" strokeDashoffset={-submittedOffset} strokeDasharray={`${(submittedPercent / 100) * circumference} ${circumference}`} />
                        <circle cx="32" cy="32" r={radius} className="stroke-emerald-500 fill-none" strokeWidth="6" strokeDashoffset={-gradedOffset} strokeDasharray={`${(gradedPercent / 100) * circumference} ${circumference}`} />
                      </>}
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-[10px] font-black text-slate-800 leading-none">{totalCount}</span>
                      <span className="text-[6px] text-slate-400 font-extrabold leading-none mt-0.5 uppercase">Total</span>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-1 text-[8px] font-semibold justify-center pr-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" /><span className="text-slate-500 font-bold">Pending</span></div>
                      <span className="text-slate-800 font-bold ml-1">{pendingCount} ({pendingPercent.toFixed(1)}%)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" /><span className="text-slate-500 font-bold">Submitted</span></div>
                      <span className="text-slate-800 font-bold ml-1">{submittedCount} ({submittedPercent.toFixed(1)}%)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" /><span className="text-slate-500 font-bold">Graded</span></div>
                      <span className="text-slate-800 font-bold ml-1">{gradedCount} ({gradedPercent.toFixed(1)}%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Assignment Detail Modal */}
          {selectedAssignment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400">Assignment Details</span>
                  <button onClick={() => setSelectedAssignment(null)} className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs">&times;</button>
                </div>
                <div className="p-4 space-y-3.5">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 leading-tight">{selectedAssignment.title}</h3>
                    <span className="text-[8px] text-slate-400 font-bold block mt-1">{selectedAssignment.course} ({selectedAssignment.batch})</span>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 grid grid-cols-2 gap-3 text-[9px] font-semibold text-slate-600">
                    <div><span className="text-[7.5px] text-slate-400 block">Due Date:</span><span className="font-extrabold text-slate-800">{selectedAssignment.due_date} at {selectedAssignment.due_time}</span></div>
                    <div><span className="text-[7.5px] text-slate-400 block">Status:</span><span className={`inline-block px-1.5 py-0.25 rounded text-[8px] font-black mt-0.5 ${getStatusBadge(selectedAssignment.status || '')}`}>{selectedAssignment.status}</span></div>
                    <div><span className="text-[7.5px] text-slate-400 block">Maximum Score:</span><span className="font-extrabold text-slate-800">{selectedAssignment.max_score} Points</span></div>
                    <div><span className="text-[7.5px] text-slate-400 block">Score Achieved:</span><span className={`font-black text-[9.5px] ${selectedAssignment.status === 'Graded' ? 'text-emerald-600' : 'text-slate-400'}`}>{selectedAssignment.score}</span></div>
                  </div>
                  {selectedAssignment.status === 'Pending' && (
                    <div className="border border-slate-200/80 rounded-xl p-3 bg-slate-50/50 flex flex-col items-center justify-center gap-2">
                      <div className="flex items-center gap-1.5 text-slate-500 text-[8px] font-bold">
                        <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Upload your submission document (.pdf, .zip, .docx)</span>
                      </div>
                      <div className="flex items-center gap-2 w-full mt-1">
                        <input type="file" id="assignment-file-upload" className="hidden" onChange={handleFileChange} />
                        <label htmlFor="assignment-file-upload" className="flex-1 flex items-center justify-center gap-1 border border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/10 rounded-lg py-1.5 px-2.5 text-[8.5px] font-bold text-slate-650 hover:text-indigo-600 cursor-pointer transition-all truncate">
                          {uploadingFile ? <span className="animate-pulse">Uploading...</span> : selectedFile ? <span className="truncate max-w-[130px]">{selectedFile.name}</span> : <><Plus className="h-3 w-3 shrink-0" /><span>Select Document</span></>}
                        </label>
                        {(selectedFile || uploadingFile) && (
                          <button onClick={handleUploadSubmit} disabled={uploadingFile}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-1.5 px-3 text-[8.5px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1">
                            <Upload className="h-2.5 w-2.5 shrink-0" />
                            <span>{uploadingFile ? 'Uploading...' : 'Submit'}</span>
                          </button>
                        )}
                      </div>
                      {uploadSuccess && <p className="text-[8px] text-emerald-600 font-bold">✓ Submitted successfully!</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
