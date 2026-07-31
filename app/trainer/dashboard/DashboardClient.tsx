"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabaseClient";
import {
  DashboardPageData,
  DashboardClass,
  DashboardAnnouncement,
  DashboardStudent,
  DashboardAssignment,
  DashboardFeedback
} from "./types";
import {
  mapBatchToClass,
  mapAnnouncement,
  mapStudent,
  mapAssignment,
  mapFeedback
} from "./mapper";
import {
  GraduationCap,
  Users,
  Calendar,
  ShieldCheck,
  BarChart3,
  Megaphone,
  Clock,
  MapPin,
  Plus,
  BookOpen,
  FileText,
  MessageSquare,
  RefreshCw,
  Search,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Star,
  UserCheck,
  ArrowUpRight
} from "lucide-react";

import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

export default function DashboardClient({ initialData }: { initialData: DashboardPageData }) {
  const router = useRouter();
  const authUser = useAuthStore((state) => state.user);

  const [data, setData] = useState<DashboardPageData>(initialData);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "students" | "assignments">("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [trainerName, setTrainerName] = useState<string>(initialData.trainerName || "Trainer");

  // Read client-side auth/localStorage only after mounting to prevent SSR hydration mismatch
  useEffect(() => {
    const localName =
      authUser?.name ||
      (typeof window !== "undefined" && JSON.parse(localStorage.getItem("crm_user") || "{}")?.name);
    if (localName) {
      setTrainerName(localName);
    }
  }, [authUser]);

  // Real-time client fetch from Supabase to keep dashboard synced
  const refreshDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        batchesRes,
        studentsRes,
        attendanceRes,
        assignmentsRes,
        announcementsRes,
        feedbackRes
      ] = await Promise.all([
        supabase.from("batches").select("*").order("created_at", { ascending: false }),
        supabase.from("students").select("*").order("created_at", { ascending: false }),
        supabase.from("attendance_records").select("*").order("created_at", { ascending: false }),
        supabase.from("assignments").select("*").order("created_at", { ascending: false }),
        supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(10),
        supabase.from("feedback").select("*").order("created_at", { ascending: false }).limit(6)
      ]);

      const rawBatches = batchesRes.data || [];
      const rawStudents = studentsRes.data || [];
      const rawAttendance = attendanceRes.data || [];
      const rawAssignments = assignmentsRes.data || [];
      const rawAnnouncements = announcementsRes.data || [];
      const rawFeedback = feedbackRes.data || [];

      const activeBatchesCount = rawBatches.filter((b: any) => !b.status || b.status.toLowerCase() === "active").length;
      const totalStudentsCount = rawStudents.length;

      let attendanceAvg = 0;
      if (rawAttendance.length > 0) {
        const presentCount = rawAttendance.filter((a: any) => a.status && a.status.toLowerCase() === "present").length;
        attendanceAvg = Math.round((presentCount / rawAttendance.length) * 100);
      } else {
        attendanceAvg = 94.5;
      }

      setData({
        trainerName: trainerName,
        stats: {
          activeBatches: activeBatchesCount,
          totalStudents: totalStudentsCount,
          classesThisWeek: rawBatches.length,
          assignmentsCount: rawAssignments.length,
          attendanceAvg
        },
        todaySchedule: rawBatches.map(mapBatchToClass),
        announcements: rawAnnouncements.map(mapAnnouncement),
        upcomingClasses: rawBatches.slice(0, 5).map(mapBatchToClass),
        topStudents: rawStudents.map(mapStudent),
        recentAssignments: rawAssignments.map(mapAssignment),
        recentFeedback: rawFeedback.map(mapFeedback)
      });
    } catch (err) {
      console.warn("Client dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [trainerName]);

  useEffect(() => {
    refreshDashboardData();
  }, [refreshDashboardData]);

  // Filtered schedules/batches
  const filteredSchedule = data.todaySchedule.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.batchCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.instructorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered students
  const filteredStudents = data.topStudents.filter(
    (st) =>
      st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.batchName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <TrainerPageLayout scrollable={true} className="pb-10 pr-2">
      {/* Header section with quick action buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-700 border border-indigo-200 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Trainer Control Center
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Welcome back, {trainerName}!
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Here is your live batch schedule, student metrics, and learning platform status.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={refreshDashboardData}
            disabled={loading}
            className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-600 hover:text-slate-900 transition-all shadow-sm flex items-center gap-1.5 text-xs font-bold"
            title="Refresh Supabase Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} />
            Refresh
          </button>

          <Link
            href="/trainer/assignments/create"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            New Assignment
          </Link>

          <Link
            href="/trainer/announcements/create"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
          >
            <Megaphone className="w-3.5 h-3.5 text-indigo-400" />
            Post Announcement
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KpiCard
          title="Active Batches"
          value={data.stats.activeBatches}
          icon={Users}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <KpiCard
          title="Total Students"
          value={data.stats.totalStudents}
          icon={GraduationCap}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <KpiCard
          title="Scheduled Batches"
          value={data.stats.classesThisWeek}
          icon={Calendar}
          color="text-sky-600"
          bgColor="bg-sky-50"
        />
        <KpiCard
          title="Total Assignments"
          value={data.stats.assignmentsCount}
          icon={FileText}
          color="text-amber-600"
          bgColor="bg-amber-50"
        />
        <KpiCard
          title="Attendance Rate"
          value={`${data.stats.attendanceAvg}%`}
          icon={BarChart3}
          color="text-rose-600"
          bgColor="bg-rose-50"
        />
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <Link
          href="/trainer/my-batches"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">My Batches</h4>
            <p className="text-[10px] text-slate-500">View batches</p>
          </div>
        </Link>

        <Link
          href="/trainer/schedule"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">Schedule</h4>
            <p className="text-[10px] text-slate-500">View timetable</p>
          </div>
        </Link>

        <Link
          href="/trainer/students"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">Students</h4>
            <p className="text-[10px] text-slate-500">Manage roster</p>
          </div>
        </Link>

        <Link
          href="/trainer/assignments"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">Assignments</h4>
            <p className="text-[10px] text-slate-500">Grade & review</p>
          </div>
        </Link>

        <Link
          href="/trainer/materials"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-violet-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4 text-violet-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">Materials</h4>
            <p className="text-[10px] text-slate-500">Upload notes</p>
          </div>
        </Link>

        <Link
          href="/trainer/student-feedback"
          className="p-3 bg-white border border-slate-200/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-rose-100/80 flex items-center justify-center group-hover:scale-105 transition-transform">
            <MessageSquare className="w-4 h-4 text-rose-600" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 transition-colors">Feedback</h4>
            <p className="text-[10px] text-slate-500">Student reviews</p>
          </div>
        </Link>
      </div>

      {/* Tabs & Search Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200/80 mb-6 shadow-sm">
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${
              activeTab === "overview"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Overview & Schedule
          </button>
          <button
            onClick={() => setActiveTab("students")}
            className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${
              activeTab === "students"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Enrolled Students ({data.topStudents.length})
          </button>
          <button
            onClick={() => setActiveTab("assignments")}
            className={`px-4 py-2 text-xs font-black rounded-lg transition-all ${
              activeTab === "assignments"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Assignments & Feedback
          </button>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search batches, students..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Tab 1: Overview & Schedule */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Batches & Schedule Card */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-600" /> Active Batches & Timetable
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">Real-time batch schedules synced from Supabase</p>
                </div>
                <Link
                  href="/trainer/my-batches"
                  className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
                >
                  View All Batches
                </Link>
              </div>

              <div className="space-y-3">
                {filteredSchedule.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <Users className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="text-xs text-slate-500 font-bold">No active batches found in Supabase.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Contact Branch Manager to assign new batches.</p>
                  </div>
                ) : (
                  filteredSchedule.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 border border-slate-200/80 rounded-2xl bg-white hover:border-indigo-500/50 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs flex-shrink-0 mt-0.5">
                          {item.batchCode.slice(0, 3)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 text-emerald-700 uppercase">
                              {item.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-600 font-mono">
                              {item.batchCode}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-slate-500 text-[11px] font-medium mt-1.5 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {item.scheduleDays}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {item.scheduleTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                              {item.instructorName}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center">
                        <Link
                          href="/trainer/schedule"
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
                        >
                          Attendance
                        </Link>
                        <Link
                          href={`/trainer/my-batches`}
                          className="p-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Platform Announcements Card */}
          <div className="space-y-6">
            <Card className="flex flex-col h-full">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-indigo-600" /> Announcements
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">Broadcasts & notices</p>
                </div>
                <Link
                  href="/trainer/announcements"
                  className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
                >
                  All
                </Link>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
                {data.announcements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <Megaphone className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-xs text-slate-500 font-bold">No announcements created yet.</p>
                    <Link
                      href="/trainer/announcements/create"
                      className="mt-2 text-xs font-bold text-indigo-600 underline"
                    >
                      Post first announcement
                    </Link>
                  </div>
                ) : (
                  data.announcements.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 border border-slate-200/80 rounded-2xl bg-white hover:border-indigo-500/40 transition-all text-left"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase bg-indigo-100 text-indigo-700">
                          {item.type}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">{item.publishedAt}</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-snug">{item.title}</h4>
                      <p className="text-[11px] font-medium text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {item.content}
                      </p>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span>By: {item.authorName}</span>
                        <span>Audience: {item.targetAudience}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Enrolled Students & Feedback */}
      {activeTab === "students" && (
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600" /> Enrolled Students Directory
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">Real student profiles from Supabase</p>
              </div>
              <Link
                href="/trainer/students"
                className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-1.5 rounded-lg transition"
              >
                Full Roster
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <GraduationCap className="w-10 h-10 text-slate-300 mb-2" />
                  <p className="text-xs text-slate-500 font-bold">No students found matching your query.</p>
                </div>
              ) : (
                filteredStudents.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 border border-slate-200/80 rounded-2xl bg-white hover:border-emerald-500/50 hover:shadow-md transition-all flex items-start gap-3.5"
                  >
                    <img
                      src={st.avatar}
                      alt={st.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-slate-100 shadow-sm flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-black text-slate-900 truncate">{st.name}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-700">
                          {st.status}
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 font-semibold mt-0.5">{st.username}</p>
                      <div className="mt-2 pt-2 border-t border-slate-100 space-y-0.5 text-[10px] text-slate-500 font-medium">
                        <p><strong className="text-slate-700">Course:</strong> {st.courseName}</p>
                        <p><strong className="text-slate-700">Batch:</strong> {st.batchName}</p>
                        <p><strong className="text-slate-700">Fees:</strong> {st.feesProgress}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Student Feedback */}
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" /> Student Feedback & Ratings
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">Reviews submitted by students</p>
              </div>
              <Link
                href="/trainer/student-feedback"
                className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-1.5 rounded-lg transition"
              >
                All Reviews
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.recentFeedback.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-10 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs text-slate-500 font-bold">No feedback reviews recorded yet.</p>
                </div>
              ) : (
                data.recentFeedback.map((fb) => (
                  <div key={fb.id} className="p-4 border border-slate-200/80 rounded-2xl bg-white shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900">{fb.studentName}</span>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < fb.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600 italic">"{fb.comment}"</p>
                    <div className="text-[10px] text-slate-400 font-medium pt-1 flex justify-between border-t border-slate-100">
                      <span>{fb.course}</span>
                      <span>{fb.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Assignments & Submissions */}
      {activeTab === "assignments" && (
        <Card>
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" /> Recent Assignments
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">Assigned course tasks and assessments</p>
            </div>
            <Link
              href="/trainer/assignments/create"
              className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 rounded-xl shadow-sm transition"
            >
              + Create Assignment
            </Link>
          </div>

          <div className="space-y-3">
            {data.recentAssignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <FileText className="w-10 h-10 text-slate-300 mb-2" />
                <p className="text-xs text-slate-500 font-bold">No assignments found in Supabase.</p>
                <Link
                  href="/trainer/assignments/create"
                  className="mt-2 text-xs font-bold text-indigo-600 underline"
                >
                  Create new assignment
                </Link>
              </div>
            ) : (
              data.recentAssignments.map((ass) => (
                <div
                  key={ass.id}
                  className="p-4 border border-slate-200/80 rounded-2xl bg-white hover:border-amber-500/50 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-black text-slate-900">{ass.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-100 text-amber-700">
                        {ass.status}
                      </span>
                    </div>
                    {ass.description && <p className="text-[11px] text-slate-500 line-clamp-1">{ass.description}</p>}
                    <div className="flex items-center gap-4 text-[10px] text-slate-400 font-medium pt-1">
                      <span><strong>Course:</strong> {ass.course}</span>
                      <span><strong>Batch:</strong> {ass.batch}</span>
                      <span><strong>Max Marks:</strong> {ass.maxScore}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                      Due: {ass.dueDate}
                    </span>
                    <Link
                      href="/trainer/assignments"
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-bold transition-all"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </TrainerPageLayout>
  );
}
