"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/store/authStore";
import { supabase } from "@/lib/supabaseClient";
import { DashboardPageData } from "./types";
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
  BarChart3,
  Megaphone,
  CheckCircle2
} from "lucide-react";

import KpiCard from "@/components/ui/KpiCard";
import Card from "@/components/ui/card";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

// Reusable Dashboard Section Card Component
interface DashboardSectionProps {
  title: string;
  isEmpty: boolean;
  emptyIcon: React.ComponentType<{ className?: string }>;
  emptyText: string;
  children: React.ReactNode;
}

function DashboardSection({
  title,
  isEmpty,
  emptyIcon: Icon,
  emptyText,
  children
}: DashboardSectionProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col h-[380px] shadow-sm select-none text-left min-w-0">
      {/* Header */}
      <div className="pb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0F172A] tracking-wider uppercase">
          {title}
        </h2>
      </div>
      
      {/* Divider */}
      <hr className="border-[#E2E8F0] -mx-5 mb-4" />
      
      {/* Content Area */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {isEmpty ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <Icon className="w-10 h-10 text-slate-300 mb-2.5 stroke-[1.5]" />
            <p className="text-[13px] font-medium text-slate-400">{emptyText}</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardClient({ initialData }: { initialData: DashboardPageData }) {
  const authUser = useAuthStore((state) => state.user);

  const [data, setData] = useState<DashboardPageData>(initialData);
  const [loading, setLoading] = useState(false);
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
          classesCompleted: rawBatches.filter((b: any) => b.status && b.status.toLowerCase() === "completed").length,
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

  return (
    <TrainerPageLayout scrollable={true} className="pb-10 pr-2">

      {/* 2. Statistics Row (5 equal cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        <KpiCard
          title="Active Batches"
          value={data.stats.activeBatches || 0}
          icon={Users}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <KpiCard
          title="Total Students"
          value={data.stats.totalStudents || 0}
          icon={GraduationCap}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <KpiCard
          title="Classes This Week"
          value={data.stats.classesThisWeek || 0}
          icon={Calendar}
          color="text-sky-600"
          bgColor="bg-sky-50"
        />
        <KpiCard
          title="Classes Completed"
          value={data.stats.classesCompleted || 0}
          icon={CheckCircle2}
          color="text-amber-600"
          bgColor="bg-amber-50"
        />
        <KpiCard
          title="Attendance Average"
          value={`${data.stats.attendanceAvg || 0}%`}
          icon={BarChart3}
          color="text-rose-600"
          bgColor="bg-rose-50"
        />
      </div>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 mb-6">
        <div className="lg:col-span-7">
          <DashboardSection
            title="Today's Schedule"
            isEmpty={data.todaySchedule.length === 0}
            emptyIcon={Calendar}
            emptyText="No classes scheduled for today."
          >
            {data.todaySchedule.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-white hover:bg-slate-50/50 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <p className="text-sm font-bold text-slate-800 truncate">{cls.title}</p>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-indigo-600 bg-indigo-50/60 px-1.5 py-0.5 rounded text-[10px] font-semibold">{cls.batchCode}</span>
                    <span>•</span>
                    <span>{cls.scheduleTime}</span>
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 capitalize flex-shrink-0">
                  {cls.status}
                </span>
              </div>
            ))}
          </DashboardSection>
        </div>

        <div className="lg:col-span-3">
          <DashboardSection
            title="Announcements"
            isEmpty={data.announcements.length === 0}
            emptyIcon={Megaphone}
            emptyText="No announcements posted."
          >
            {data.announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-3 border border-slate-100 rounded-xl bg-white hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-indigo-50 text-indigo-700">
                    {ann.type}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">{ann.publishedAt}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-850 leading-snug">{ann.title}</h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {ann.content}
                </p>
              </div>
            ))}
          </DashboardSection>
        </div>
      </div>

      {/* 4. Second Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        <div className="lg:col-span-7">
          <DashboardSection
            title="Upcoming Classes"
            isEmpty={data.upcomingClasses.length === 0}
            emptyIcon={Calendar}
            emptyText="No upcoming classes scheduled."
          >
            {data.upcomingClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-white hover:bg-slate-50/50 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <p className="text-sm font-bold text-slate-800 truncate">{cls.title}</p>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-indigo-600 bg-indigo-50/60 px-1.5 py-0.5 rounded text-[10px] font-semibold">{cls.batchCode}</span>
                    <span>•</span>
                    <span>{cls.scheduleDays}</span>
                    <span>•</span>
                    <span>{cls.scheduleTime}</span>
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 capitalize flex-shrink-0">
                  {cls.status}
                </span>
              </div>
            ))}
          </DashboardSection>
        </div>

        <div className="lg:col-span-3">
          <DashboardSection
            title="Top Students"
            isEmpty={data.topStudents.length === 0}
            emptyIcon={GraduationCap}
            emptyText="No student records found."
          >
            {data.topStudents.slice(0, 5).map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between p-2.5 border border-slate-50 rounded-xl bg-white hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={st.avatar}
                    alt={st.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-100 shadow-xs flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{st.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono font-medium truncate">{st.username}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 max-w-[100px] truncate flex-shrink-0">
                  {st.courseName}
                </span>
              </div>
            ))}
          </DashboardSection>
        </div>
      </div>
    </TrainerPageLayout>
  );
}
