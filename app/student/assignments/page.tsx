"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText, Clock, CheckCircle, Award, Calendar,
  Search, ChevronRight, Code2, Layers,
  Upload, Loader2, Plus, Download, Check
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchStudentAssignments, submitStudentAssignmentUpload } from '../actions';

interface StudentAssignment {
  id: string;
  student_id?: string;
  title: string;
  description?: string;
  status: 'Pending' | 'Submitted' | 'Graded' | string;
  due_date?: string;
  due_time?: string;
  score?: string;
  max_score?: string;
  max_marks?: string;
  theme?: string;
  type?: string;
  course?: string;
  batch?: string;
  submitted_at?: string;
  submission_file_url?: string;
  submission_file_name?: string;
  submission_remarks?: string;
  grade?: string;
  feedback?: string;
  created_at?: string;
}

export default function AssignmentsPage() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Submitted' | 'Graded'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [selectedAssignment, setSelectedAssignment] = useState<StudentAssignment | null>(null);
  const [uploadModalAssignment, setUploadModalAssignment] = useState<StudentAssignment | null>(null);
  
  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [remarks, setRemarks] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const loadAssignments = async () => {
    setLoading(true);
    const result = await fetchStudentAssignments();
    if (!result.error && result.assignments) {
      setAssignments(result.assignments as StudentAssignment[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAssignments();

    // Realtime subscription
    const channel = supabase
      .channel('student-assignments-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignments' }, () => {
        loadAssignments();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'student_assignment_submissions' }, () => {
        loadAssignments();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 25 * 1024 * 1024) {
        setUploadError("File size must be under 25MB.");
        return;
      }
      setSelectedFile(file);
      setUploadError(null);
      setUploadSuccess(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !uploadModalAssignment) {
      setUploadError("Please select a file to upload.");
      return;
    }

    setUploadingFile(true);
    setUploadError(null);

    try {
      // 1. Upload to Supabase storage bucket
      const bucketName = 'assignment-submissions';
      const cleanFileName = selectedFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const filePath = `${uploadModalAssignment.id}/${Date.now()}_${cleanFileName}`;

      let publicUrl = '';
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from(bucketName)
        .upload(filePath, selectedFile, { upsert: true });

      if (uploadErr) {
        // Fallback to materials bucket if assignment-submissions bucket not accessible
        const { data: fbData, error: fbErr } = await supabase.storage
          .from('materials')
          .upload(`assignments/${filePath}`, selectedFile, { upsert: true });
        
        if (fbErr) {
          throw new Error("Storage upload failed: " + (uploadErr.message || fbErr.message));
        }
        const { data: pubData } = supabase.storage.from('materials').getPublicUrl(`assignments/${filePath}`);
        publicUrl = pubData.publicUrl;
      } else {
        const { data: pubData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
        publicUrl = pubData.publicUrl;
      }

      // 2. Call server action to store submission record
      const res = await submitStudentAssignmentUpload({
        assignmentId: uploadModalAssignment.id,
        fileUrl: publicUrl,
        fileName: selectedFile.name,
        remarks: remarks.trim() || undefined
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to save submission record.");
      }

      setUploadSuccess(true);
      setTimeout(() => {
        setUploadSuccess(false);
        setUploadModalAssignment(null);
        setSelectedFile(null);
        setRemarks('');
        loadAssignments();
      }, 1200);

    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "An error occurred during file upload.");
    } finally {
      setUploadingFile(false);
    }
  };

  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => {
      const aStatus = a.status || 'Pending';
      if (activeTab !== 'All' && aStatus.toLowerCase() !== activeTab.toLowerCase()) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const title = (a.title || '').toLowerCase();
        const desc = (a.description || '').toLowerCase();
        const course = (a.course || '').toLowerCase();
        if (!title.includes(q) && !desc.includes(q) && !course.includes(q)) return false;
      }
      return true;
    });
  }, [assignments, activeTab, searchQuery]);

  const getThemeStyle = (theme?: string) => {
    const themes: Record<string, any> = {
      indigo: { bg: 'bg-indigo-50/50', text: 'text-indigo-600', border: 'border-indigo-100', badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
      blue: { bg: 'bg-blue-50/50', text: 'text-blue-600', border: 'border-blue-100', badgeBg: 'bg-blue-50 text-blue-700 border-blue-100' },
      emerald: { bg: 'bg-emerald-50/50', text: 'text-emerald-600', border: 'border-emerald-100', badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
      amber: { bg: 'bg-amber-50/50', text: 'text-amber-600', border: 'border-amber-100', badgeBg: 'bg-amber-50 text-amber-700 border-amber-100' },
      rose: { bg: 'bg-rose-50/50', text: 'text-rose-600', border: 'border-rose-100', badgeBg: 'bg-rose-50 text-rose-700 border-rose-100' },
    };
    return themes[theme || 'indigo'] || themes.indigo;
  };

  const getStatusBadge = (statusStr: string) => {
    const st = statusStr ? statusStr.toLowerCase() : 'pending';
    if (st === 'pending') return 'bg-amber-50 text-amber-700 border border-amber-200';
    if (st === 'submitted') return 'bg-blue-50 text-blue-700 border border-blue-200';
    return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  };

  const totalCount = assignments.length;
  const pendingCount = assignments.filter(a => (a.status || 'Pending').toLowerCase() === 'pending').length;
  const submittedCount = assignments.filter(a => (a.status || '').toLowerCase() === 'submitted').length;
  const gradedCount = assignments.filter(a => (a.status || '').toLowerCase() === 'graded').length;

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const pendingPercent = totalCount > 0 ? (pendingCount / totalCount) * 100 : 0;
  const submittedPercent = totalCount > 0 ? (submittedCount / totalCount) * 100 : 0;
  const gradedPercent = totalCount > 0 ? (gradedCount / totalCount) * 100 : 0;
  const submittedOffset = (pendingPercent / 100) * circumference;
  const gradedOffset = ((pendingPercent + submittedPercent) / 100) * circumference;

  const gradedAssignments = assignments.filter(a => (a.status || '').toLowerCase() === 'graded');
  const avgScore = gradedAssignments.length > 0
    ? Math.round(gradedAssignments.reduce((acc, a) => acc + (parseInt(String(a.score || '0').replace('%', ''), 10) || 0), 0) / gradedAssignments.length)
    : 0;

  const upcomingDeadlines = assignments.filter(a => (a.status || 'Pending').toLowerCase() === 'pending').slice(0, 4);

  return (
    <div className={`px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans ${scrollbarHideClass}`}>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
        <span className="text-[10px] font-bold text-[#64748B]">Assignments</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Assignments</h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">View and submit your course assignments.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20 text-slate-400 font-semibold text-xs">
          <Loader2 className="h-6 w-6 animate-spin text-[#613AF5] mr-2" />
          <span>Loading assignments from database...</span>
        </div>
      ) : (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 mb-2.5">
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-xs transition-all duration-200 hover:border-violet-300 hover:shadow-md cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0"><FileText className="w-4.5 h-4.5" /></div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Total Assignments</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-xs transition-all duration-200 hover:border-amber-300 hover:shadow-md cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0"><Clock className="w-4.5 h-4.5" /></div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{pendingCount}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Pending</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-xs transition-all duration-200 hover:border-blue-300 hover:shadow-md cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0"><CheckCircle className="w-4.5 h-4.5" /></div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{submittedCount}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Submitted</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-xs transition-all duration-200 hover:border-emerald-300 hover:shadow-md cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0"><Award className="w-4.5 h-4.5" /></div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{gradedCount}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Graded</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-xs transition-all duration-200 hover:border-rose-300 hover:shadow-md cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0"><Calendar className="w-4.5 h-4.5" /></div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{gradedCount > 0 ? `${avgScore}%` : '—'}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">Average Score</span>
              </div>
            </div>
          </div>

          {/* Main Split Grid */}
          <div className="flex flex-col lg:flex-row gap-3 items-start">

            {/* Left: Table */}
            <div className="flex-1 min-w-0 bg-white border border-slate-200/80 rounded-2xl shadow-xs min-h-[410px] flex flex-col overflow-hidden w-full">
              {/* Tabs */}
              <div className={`border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-8 bg-slate-50/20 overflow-x-auto select-none ${scrollbarHideClass}`}>
                {(['All', 'Pending', 'Submitted', 'Graded'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${activeTab === tab ? 'text-[#613AF5]' : 'text-slate-500 hover:text-slate-800'}`}>
                    {tab === 'All' ? `All Assignments (${totalCount})` : `${tab} (${tab === 'Pending' ? pendingCount : tab === 'Submitted' ? submittedCount : gradedCount})`}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#613AF5] rounded-t-full" />}
                  </button>
                ))}
              </div>

              {/* Search Toolbar */}
              <div className="py-2 px-3 border-b border-slate-100 flex-shrink-0 flex justify-start items-center">
                <div className="relative w-full max-w-[240px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input type="text" placeholder="Search by title, course..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full h-8 rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-[12px] font-medium outline-none placeholder-slate-400 focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/20" />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto flex-1">
                <table className="w-full border-collapse text-left min-w-[700px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Assignment Title</th>
                      <th className="py-3 px-3">Course / Batch</th>
                      <th className="py-3 px-3 text-center">Type</th>
                      <th className="py-3 px-3 text-center">Due Date</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-center">Score</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {filteredAssignments.length > 0 ? filteredAssignments.map(a => {
                      const style = getThemeStyle(a.theme);
                      const isPending = (a.status || 'Pending').toLowerCase() === 'pending';

                      return (
                        <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${style.bg} ${style.border}`}>
                                {a.type === 'Project' ? <Code2 className={`h-4 w-4 ${style.text}`} /> : a.type === 'Quiz' ? <Layers className={`h-4 w-4 ${style.text}`} /> : <FileText className={`h-4 w-4 ${style.text}`} />}
                              </div>
                              <div className="min-w-0">
                                <span className="block font-bold text-slate-800 text-xs truncate hover:text-[#613AF5] cursor-pointer" onClick={() => setSelectedAssignment(a)}>
                                  {a.title}
                                </span>
                                {a.description && <span className="block text-[10px] text-slate-400 truncate max-w-[180px]">{a.description}</span>}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 text-xs block">{a.course || 'Core Course'}</span>
                              <span className="text-[10px] text-slate-400 block">{a.batch || 'Main Batch'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${style.badgeBg}`}>
                              {a.type || 'Task'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="leading-tight">
                              <span className="font-bold text-slate-800 text-xs block">{a.due_date || 'N/A'}</span>
                              {a.due_time && <span className="text-[10px] text-slate-400 block">{a.due_time}</span>}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(a.status || 'Pending')}`}>
                              {a.status || 'Pending'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-bold">
                            {a.status === 'Graded' ? (
                              <span className="text-emerald-600">{a.score || `${a.grade || 'A'}`}</span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {isPending ? (
                                <button
                                  onClick={() => {
                                    setUploadModalAssignment(a);
                                    setSelectedFile(null);
                                    setRemarks('');
                                    setUploadError(null);
                                  }}
                                  className="bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg px-2.5 py-1 text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Upload</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => setSelectedAssignment(a)}
                                  className="border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 bg-white rounded-lg px-2.5 py-1 text-xs font-bold text-slate-700 transition-all cursor-pointer flex items-center gap-1"
                                >
                                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View Submission</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400 text-xs font-medium">
                          {totalCount === 0 ? 'No assignments found. Check back later.' : 'No matching assignments found.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Panel */}
            <div className="flex flex-col space-y-4 shrink-0 lg:w-[280px] w-full">

              {/* Upcoming Deadlines */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs select-none flex flex-col justify-start gap-3">
                <div className="flex items-center justify-between mb-1 flex-shrink-0">
                  <h2 className="text-xs font-bold text-slate-900">Upcoming Deadlines</h2>
                </div>
                <div className="flex flex-col gap-2">
                  {upcomingDeadlines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 gap-1">
                      <Clock className="h-5 w-5 text-slate-300" />
                      <span className="text-[10px] text-slate-400 font-semibold text-center">No pending deadlines</span>
                    </div>
                  ) : upcomingDeadlines.map((a, idx) => (
                    <div key={a.id} className={`flex items-center justify-between gap-2 ${idx < upcomingDeadlines.length - 1 ? 'border-b border-slate-100 pb-2' : ''}`}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="flex flex-col items-center justify-center w-8 h-8 shrink-0 bg-indigo-50 border border-indigo-100 rounded-lg font-sans text-indigo-700">
                          <span className="text-[7px] font-black uppercase leading-none tracking-wider">{a.due_date?.split(' ')[0] || 'DUE'}</span>
                          <span className="text-[11px] font-black leading-none mt-0.5">{a.due_date?.split(' ')[1] || '--'}</span>
                        </div>
                        <div className="min-w-0 pr-1 text-left">
                          <h3 className="text-[10px] font-bold text-slate-800 leading-tight truncate">{a.title}</h3>
                          <span className="text-[9px] text-slate-400 block leading-tight truncate">{a.course || 'Course'}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setUploadModalAssignment(a);
                          setSelectedFile(null);
                          setRemarks('');
                          setUploadError(null);
                        }}
                        className="bg-amber-50 border border-amber-200 text-amber-700 rounded-lg px-2 py-1 text-[9.5px] font-bold shrink-0 hover:bg-amber-100 transition cursor-pointer"
                      >
                        Upload
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submission Summary */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col select-none justify-between">
                <h2 className="text-xs font-bold text-slate-800 mb-2.5">Submission Summary</h2>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                      <circle cx="32" cy="32" r={radius} className="stroke-slate-100 fill-none" strokeWidth="6" />
                      {totalCount > 0 && <>
                        <circle cx="32" cy="32" r={radius} className="stroke-amber-500 fill-none" strokeWidth="6" strokeDashoffset={0} strokeDasharray={`${(pendingPercent / 100) * circumference} ${circumference}`} />
                        <circle cx="32" cy="32" r={radius} className="stroke-blue-500 fill-none" strokeWidth="6" strokeDashoffset={-submittedOffset} strokeDasharray={`${(submittedPercent / 100) * circumference} ${circumference}`} />
                        <circle cx="32" cy="32" r={radius} className="stroke-emerald-500 fill-none" strokeWidth="6" strokeDashoffset={-gradedOffset} strokeDasharray={`${(gradedPercent / 100) * circumference} ${circumference}`} />
                      </>}
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-[11px] font-black text-slate-800 leading-none">{totalCount}</span>
                      <span className="text-[7px] text-slate-400 font-extrabold leading-none mt-0.5 uppercase">Total</span>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5 text-[10px] font-semibold justify-center text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" /><span className="text-slate-600 font-bold">Pending</span></div>
                      <span className="text-slate-800 font-bold">{pendingCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" /><span className="text-slate-600 font-bold">Submitted</span></div>
                      <span className="text-slate-800 font-bold">{submittedCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" /><span className="text-slate-600 font-bold">Graded</span></div>
                      <span className="text-slate-800 font-bold">{gradedCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── UPLOAD ASSIGNMENT MODAL ── */}
          {uploadModalAssignment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 w-full max-w-lg overflow-hidden text-left font-sans">
                <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Upload Assignment Submission</span>
                  <button onClick={() => setUploadModalAssignment(null)} className="h-6 w-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-sm font-bold">&times;</button>
                </div>

                <form onSubmit={handleUploadSubmit} className="p-5 space-y-4">
                  {/* Read-Only Assignment Title */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assignment Title</label>
                    <input
                      type="text"
                      readOnly
                      value={uploadModalAssignment.title}
                      className="w-full h-9 px-3 bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none cursor-not-allowed"
                    />
                  </div>

                  {/* Read-Only Due Date */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Due Date</label>
                    <input
                      type="text"
                      readOnly
                      value={`${uploadModalAssignment.due_date || 'N/A'} ${uploadModalAssignment.due_time || ''}`}
                      className="w-full h-9 px-3 bg-slate-100/80 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-not-allowed"
                    />
                  </div>

                  {/* Submission File Input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Submission File * (.pdf, .docx, .zip, .png, .jpg)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        id="assignment-file-upload-input"
                        className="hidden"
                        onChange={handleFileChange}
                        accept=".pdf,.docx,.doc,.zip,.rar,.png,.jpg,.jpeg"
                      />
                      <label
                        htmlFor="assignment-file-upload-input"
                        className="flex-1 flex items-center justify-between border border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/20 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 cursor-pointer transition-all truncate"
                      >
                        <span className="truncate">
                          {selectedFile ? selectedFile.name : 'Choose file to upload...'}
                        </span>
                        <Upload className="w-4 h-4 text-indigo-600 shrink-0 ml-2" />
                      </label>
                    </div>
                  </div>

                  {/* Remarks Input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Optional Remarks / Comments
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add any notes or comments for your trainer..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      className="w-full p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5] resize-none"
                    />
                  </div>

                  {uploadError && (
                    <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl p-2.5">
                      {uploadError}
                    </div>
                  )}

                  {uploadSuccess && (
                    <div className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl p-2.5 flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      <span>Assignment submitted successfully!</span>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setUploadModalAssignment(null)}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={uploadingFile || !selectedFile}
                      className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
                    >
                      {uploadingFile ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <span>Submit Assignment</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ── ASSIGNMENT DETAIL / SUBMISSION VIEW MODAL ── */}
          {selectedAssignment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 w-full max-w-md overflow-hidden text-left font-sans">
                <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Assignment & Submission Details</span>
                  <button onClick={() => setSelectedAssignment(null)} className="h-6 w-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-sm font-bold">&times;</button>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">{selectedAssignment.title}</h3>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{selectedAssignment.course} ({selectedAssignment.batch || 'Main Batch'})</span>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 grid grid-cols-2 gap-3 text-xs font-semibold text-slate-700">
                    <div><span className="text-[10px] text-slate-400 font-bold block uppercase">Due Date:</span><span className="font-bold text-slate-900">{selectedAssignment.due_date} {selectedAssignment.due_time}</span></div>
                    <div><span className="text-[10px] text-slate-400 font-bold block uppercase">Status:</span><span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mt-0.5 ${getStatusBadge(selectedAssignment.status || '')}`}>{selectedAssignment.status}</span></div>
                    <div><span className="text-[10px] text-slate-400 font-bold block uppercase">Max Score:</span><span className="font-bold text-slate-900">{selectedAssignment.max_score || selectedAssignment.max_marks || '100'} Points</span></div>
                    <div><span className="text-[10px] text-slate-400 font-bold block uppercase">Score / Grade:</span><span className={`font-bold ${selectedAssignment.status === 'Graded' ? 'text-emerald-600' : 'text-slate-400'}`}>{selectedAssignment.score || selectedAssignment.grade || '-'}</span></div>
                  </div>

                  {selectedAssignment.submission_file_url && (
                    <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="text-[10px] font-bold text-indigo-500 uppercase block">Submitted File</span>
                        <span className="text-xs font-bold text-indigo-900 truncate block">{selectedAssignment.submission_file_name || 'Submission document'}</span>
                      </div>
                      <a
                        href={selectedAssignment.submission_file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-2.5 py-1 text-xs font-bold shadow-xs transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  )}

                  {selectedAssignment.submission_remarks && (
                    <div className="text-xs font-medium text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Your Remarks</span>
                      <p>{selectedAssignment.submission_remarks}</p>
                    </div>
                  )}

                  {selectedAssignment.feedback && (
                    <div className="text-xs font-medium text-emerald-800 bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase block mb-0.5">Trainer Feedback</span>
                      <p>{selectedAssignment.feedback}</p>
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
