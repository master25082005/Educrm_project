"use client";

import React from "react";
import { Users, UserCheck, UserPlus, FileCheck, CheckCircle2 } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import { StudentStats } from "../types";

interface OverviewCardsProps {
  stats: StudentStats;
  onToast: (msg: string) => void;
}

export default function OverviewCards({ stats, onToast }: OverviewCardsProps) {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6">
      <KpiCard
        title="Total Students"
        value={stats.totalStudents}
        icon={Users}
        color="text-[#613AF5]"
        bgColor="bg-[#F5F2FF]"
        onClick={() => onToast("Viewing Total Students")}
      />
      <KpiCard
        title="Active Students"
        value={stats.activeStudents}
        icon={UserCheck}
        color="text-emerald-600"
        bgColor="bg-emerald-50"
        onClick={() => onToast("Viewing Active Students")}
      />
      <KpiCard
        title="New This Month"
        value={stats.newThisMonth}
        icon={UserPlus}
        color="text-[#0284C7]"
        bgColor="bg-[#E0F2FE]"
        onClick={() => onToast("Viewing New Enrollments")}
      />
      <KpiCard
        title="Total Enrolled"
        value={stats.totalEnrolled}
        icon={FileCheck}
        color="text-[#F59E0B]"
        bgColor="bg-[#FFF4E5]"
        onClick={() => onToast("Viewing Total Enrolled")}
      />
      <KpiCard
        title="Placed / Completed"
        value={stats.placedCompleted}
        icon={CheckCircle2}
        color="text-rose-600"
        bgColor="bg-rose-50"
        onClick={() => onToast("Viewing Placed / Completed")}
      />
    </div>
  );
}
