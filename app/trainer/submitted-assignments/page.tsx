"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileText, Search, Download, ChevronRight, CheckCircle2,
  Clock, Award, UserCheck, RefreshCw, Check, Loader2, X
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface SubmittedAssignmentRecord {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name?: string;
  student_roll?: string;
  assignment_title?: string;
  course_name?: string;
  batch_name?: string;
  due_date?: string;
  due_time?: string;
  file_url: string;
  file_name: string;
  remarks?: string;
  submitted_at: string;
  status: "Submitted" | "Graded" | string;
  score?: string;
  grade?: string;
  feedback?: string;
  institute_id?: number | null;
}

export default function SubmittedAssignmentsPage() {
  const [submissions, setSubmissions] = useState<SubmittedAssignmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Grade Modal State
  const [selectedSub, setSelectedSub] = useState<SubmittedAssignmentRecord | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);
  const [gradeSuccess, setGradeSuccess] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);

      // Get authenticated user identity
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      // Query submissions
      let query = supabase.from("student_assignment_submissions").select("*").order("submitted_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data: subData, error: subErr } = await query;

      if (subErr) {
        console.warn("Error fetching student submissions:", subErr);
        setSubmissions([]);
      } else if (subData) {
        // Fetch assignment metadata and student metadata for context
        const assignmentIds = Array.from(new Set(subData.map(s => s.assignment_id).filter(Boolean)));
        const studentIds = Array.from(new Set(subData.map(s => s.student_id).filter(Boolean)));

        let assignMap = new Map<string, any>();
        if (assignmentIds.length > 0) {
          const { data: aData } = await supabase
            .from("assignments")
            .select("id, title, course, batch, due_date, due_time")
            .in("id", assignmentIds);
          (aData || []).forEach(a => assignMap.set(String(a.id), a));
        }

        let studentMap = new Map<string, any>();
        if (studentIds.length > 0) {
          const { data: stData } = await supabase
            .from("students")
            .select("username, name, roll_no")
            .in("username", studentIds);
          (stData || []).forEach(st => studentMap.set(st.username, st));
        }

        const merged: SubmittedAssignmentRecord[] = subData.map(s => {
          const assign = assignMap.get(String(s.assignment_id));
          const student = studentMap.get(s.student_id);

          return {
            id: s.id,
            assignment_id: s.assignment_id,
            student_id: s.student_id,
            student_name: student?.name || s.student_id || "Student",
            student_roll: student?.roll_no || s.student_id,
            assignment_title: assign?.title || "Assignment Task",
            course_name: assign?.course || "Course",
            batch_name: assign?.batch || "Batch",
            due_date: assign?.due_date,
            due_time: assign?.due_time,
            file_url: s.file_url,
            file_name: s.file_name,
            remarks: s.remarks,
            submitted_at: s.submitted_at || s.created_at,
            status: s.status || "Submitted",
            score: s.score,
            grade: s.grade,
            feedback: s.feedback,
            institute_id: s.institute_id
          };
        });

        setSubmissions(merged);
      }
    } catch (e) {
      console.warn("Fetch submissions exception:", e);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();

    const channel = supabase
      .channel("trainer-submitted-assignments-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "student_assignment_submissions" }, () => fetchSubmissions())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleOpenGradeModal = (sub: SubmittedAssignmentRecord) => {
    setSelectedSub(sub);
    setScoreInput(sub.score || sub.grade || "");
    setFeedbackInput(sub.feedback || "");
    setGradeError(null);
    setGradeSuccess(false);
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    setSavingGrade(true);
    setGradeError(null);

    try {
      // 1. Update submission record
      const { error: subErr } = await supabase
        .from("student_assignment_submissions")
        .update({
          status: "Graded",
          score: scoreInput.trim() || undefined,
          grade: scoreInput.trim() || undefined,
          feedback: feedbackInput.trim() || undefined,
          updated_at: new Date().toISOString()
        })
        .eq("id", selectedSub.id);

      if (subErr) throw subErr;

      // 2. Also update assignments record if available
      await supabase
        .from("assignments")
        .update({
          status: "Graded",
          score: scoreInput.trim() || undefined,
          grade: scoreInput.trim() || undefined,
          feedback: feedbackInput.trim() || undefined
        })
        .eq("id", selectedSub.assignment_id);

      setGradeSuccess(true);
      setTimeout(() => {
        setGradeSuccess(false);
        setSelectedSub(null);
        fetchSubmissions();
      }, 1000);

    } catch (err: any) {
      console.error("Grade update error:", err);
      setGradeError(err.message || "Failed to update grade.");
    } finally {
      setSavingGrade(false);
    }
  };

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const matchesStatus = statusFilter === "All" || (s.status || "Submitted").toLowerCase() === statusFilter.toLowerCase();
      const q = searchQuery.toLowerCase().trim();
      const name = (s.student_name || "").toLowerCase();
      const roll = (s.student_roll || "").toLowerCase();
      const title = (s.assignment_title || "").toLowerCase();
      const course = (s.course_name || "").toLowerCase();
      const matchesSearch = !q || name.includes(q) || roll.includes(q) || title.includes(q) || course.includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [submissions, statusFilter, searchQuery]);

  const totalCount = submissions.length;
  const submittedCount = submissions.filter(s => (s.status || "").toLowerCase() === "submitted").length;
  const gradedCount = submissions.filter(s => (s.status || "").toLowerCase() === "graded").length;

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen p-4 md:p-6 flex flex-col space-y-4 max-w-7xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
            <div className="flex items-center text-[10px] font-bold">
              <Link href="/trainer/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                Dashboard
              </Link>
            </div>
            <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
            <span className="text-[10px] font-bold text-[#64748B]">Submitted Assignments</span>
          </nav>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
            Student Submissions
          </h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
            Review and grade completed student assignment uploads in real-time.
          </p>
        </div>

        <button
          onClick={() => fetchSubmissions()}
          className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Submissions</span>
            <span className="text-xl font-extrabold text-slate-900 leading-tight block mt-0.5">{totalCount}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Review</span>
            <span className="text-xl font-extrabold text-slate-900 leading-tight block mt-0.5">{submittedCount}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Graded & Reviewed</span>
            <span className="text-xl font-extrabold text-slate-900 leading-tight block mt-0.5">{gradedCount}</span>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs flex flex-col">
        {/* Controls Bar */}
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
            {(["All", "Submitted", "Graded"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  statusFilter === tab ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab === "All" ? `All (${totalCount})` : tab === "Submitted" ? `Pending Review (${submittedCount})` : `Graded (${gradedCount})`}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student, assignment..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5]"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Student Name / Roll</th>
                <th className="py-3 px-4">Assignment Title</th>
                <th className="py-3 px-4">Course / Batch</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-center">Submitted File</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-1 text-[#613AF5]" />
                    <span>Loading student submissions...</span>
                  </td>
                </tr>
              ) : filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                    No student submissions found.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map(sub => {
                  const isGraded = (sub.status || "").toLowerCase() === "graded";
                  const subDate = sub.submitted_at ? new Date(sub.submitted_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A";

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="leading-tight">
                          <span className="font-bold text-slate-900 text-xs block">{sub.student_name}</span>
                          <span className="text-[10px] text-slate-400 block">{sub.student_roll}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 text-xs block max-w-[200px] truncate">{sub.assignment_title}</span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="leading-tight">
                          <span className="font-bold text-slate-800 text-xs block">{sub.course_name}</span>
                          <span className="text-[10px] text-slate-400 block">{sub.batch_name}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {subDate}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isGraded ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          {sub.status || "Submitted"}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <a
                          href={sub.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                        >
                          <Download className="w-3 h-3" />
                          <span className="max-w-[100px] truncate">{sub.file_name}</span>
                        </a>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleOpenGradeModal(sub)}
                          className="bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg px-3 py-1.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
                        >
                          {isGraded ? "Edit Grade" : "Review & Grade"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Grade Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 w-full max-w-lg overflow-hidden text-left font-sans">
            <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Review & Grade Submission</span>
              <button onClick={() => setSelectedSub(null)} className="h-6 w-6 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-sm font-bold">&times;</button>
            </div>

            <form onSubmit={handleSaveGrade} className="p-5 space-y-4">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Student Name:</span>
                  <span className="font-bold text-slate-900">{selectedSub.student_name} ({selectedSub.student_roll})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Assignment:</span>
                  <span className="font-bold text-indigo-700">{selectedSub.assignment_title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Course / Batch:</span>
                  <span className="font-semibold text-slate-700">{selectedSub.course_name} ({selectedSub.batch_name})</span>
                </div>
              </div>

              {/* Submitted File Link */}
              <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <span className="text-[10px] font-bold text-indigo-500 uppercase block">Uploaded Document</span>
                  <span className="text-xs font-bold text-indigo-900 truncate block">{selectedSub.file_name}</span>
                </div>
                <a
                  href={selectedSub.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-1.5 text-xs font-bold shadow-xs transition-colors flex items-center gap-1 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </a>
              </div>

              {selectedSub.remarks && (
                <div className="text-xs font-medium text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Student Remarks</span>
                  <p>{selectedSub.remarks}</p>
                </div>
              )}

              {/* Score / Grade Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Marks / Score / Grade *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 95/100 or Grade A"
                  value={scoreInput}
                  onChange={e => setScoreInput(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-[#613AF5]"
                />
              </div>

              {/* Trainer Feedback Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Trainer Feedback / Remarks
                </label>
                <textarea
                  rows={3}
                  placeholder="Add evaluation notes or feedback for the student..."
                  value={feedbackInput}
                  onChange={e => setFeedbackInput(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-[#613AF5] resize-none"
                />
              </div>

              {gradeError && (
                <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl p-2.5">
                  {gradeError}
                </div>
              )}

              {gradeSuccess && (
                <div className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl p-2.5 flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Grade and feedback saved successfully!</span>
                </div>
              )}

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingGrade || !scoreInput.trim()}
                  className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
                >
                  {savingGrade ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Grade & Feedback</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
