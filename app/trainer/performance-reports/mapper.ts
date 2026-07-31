import { EMPTY_PERFORMANCE_SUMMARY, PERFORMANCE_AVATAR_BASE, PERFORMANCE_COLORS } from "./constants";
import type {
  BatchPerformanceItem,
  CoursePerformanceItem,
  DashboardKpi,
  PerformanceReportsDashboardData,
  PerformanceTrendPoint,
  TopPerformerItem,
  WeakStudentItem,
} from "./types";

type TrainerPerformanceRow = {
  trainer_user_id?: string | null;
  trainer_name?: string | null;
  total_batches?: number | null;
  total_students?: number | null;
  total_classes?: number | null;
  attendance_records?: number | null;
  present_count?: number | null;
  absent_count?: number | null;
  late_count?: number | null;
  excused_count?: number | null;
  total_assignments?: number | null;
  assignment_submissions?: number | null;
  average_assignment_marks?: number | null;
  total_assessments?: number | null;
  assessment_submissions?: number | null;
  average_assessment_marks?: number | null;
};

type BatchPerformanceRow = {
  batch_name?: string | null;
  total_students?: number | null;
  average_assignment_marks?: number | null;
  average_assessment_marks?: number | null;
};

type CoursePerformanceRow = {
  course_name?: string | null;
  total_students?: number | null;
  average_assignment_marks?: number | null;
  average_assessment_marks?: number | null;
};

type TopPerformerRow = {
  student_name?: string | null;
  batch_name?: string | null;
  average_assignment_marks?: number | null;
  average_assessment_marks?: number | null;
};

type WeakStudentRow = {
  student_name?: string | null;
  batch_name?: string | null;
  average_assignment_marks?: number | null;
  average_assessment_marks?: number | null;
};

function roundMetric(value: number | null | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }

  return Number(value.toFixed(1));
}

function formatPercent(value: number | null | undefined): string {
  return `${roundMetric(value).toFixed(1)}%`;
}

function formatInteger(value: number | null | undefined): string {
  return `${Math.max(0, Math.round(Number(value ?? 0)))}`;
}

function getAverageScore(assignmentMarks: number | null | undefined, assessmentMarks: number | null | undefined): number {
  const assignmentScore = typeof assignmentMarks === "number" ? assignmentMarks : 0;
  const assessmentScore = typeof assessmentMarks === "number" ? assessmentMarks : 0;
  return roundMetric((assignmentScore + assessmentScore) / 2);
}

function getPassPercentage(assignmentMarks: number | null | undefined, assessmentMarks: number | null | undefined): number {
  const score = getAverageScore(assignmentMarks, assessmentMarks);
  return Math.min(100, Math.max(0, score));
}

export function mapTrainerPerformanceSummary(
  row: TrainerPerformanceRow | null,
  topPerformer?: { name: string; score: string },
  atRiskCount = 0
): DashboardKpi[] {
  if (!row) {
    return EMPTY_PERFORMANCE_SUMMARY;
  }

  const averageScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
  const passPercentage = getPassPercentage(row.average_assignment_marks, row.average_assessment_marks);

  return [
    {
      title: "Total Students",
      value: formatInteger(row.total_students),
      subtitle: `Across ${formatInteger(row.total_batches)} batches`,
      icon: "Users",
      color: "text-[#9333EA]",
      bgColor: "bg-[#F3E8FF]",
      hoverBorder: "hover:border-[#9333EA]",
    },
    {
      title: "Average Score",
      value: formatPercent(averageScore),
      subtitle: `${formatInteger(row.total_assignments)} assignments • ${formatInteger(row.total_assessments)} assessments`,
      icon: "TrendingUp",
      color: "text-[#10B981]",
      bgColor: "bg-[#ECFDF5]",
      subtitleColor: "text-[#10B981]",
      hoverBorder: "hover:border-[#10B981]",
    },
    {
      title: "Top Performer",
      value: topPerformer?.score ?? formatPercent(averageScore),
      subtitle: topPerformer?.name ?? "No top performer yet",
      icon: "Star",
      color: "text-[#F59E0B]",
      bgColor: "bg-[#FFF4E5]",
      hoverBorder: "hover:border-[#F59E0B]",
    },
    {
      title: "Pass Percentage",
      value: formatPercent(passPercentage),
      subtitle: "Based on current dashboard metrics",
      icon: "TrendingUp",
      color: "text-[#0EA5E9]",
      bgColor: "bg-[#E0F2FE]",
      subtitleColor: "text-[#10B981]",
      hoverBorder: "hover:border-[#0EA5E9]",
    },
    {
      title: "At Risk Students",
      value: formatInteger(atRiskCount),
      subtitle: atRiskCount > 0 ? "Need attention" : "No at-risk students",
      icon: "AlertCircle",
      color: "text-[#EF4444]",
      bgColor: "bg-[#FEF2F2]",
      subtitleColor: "text-[#64748B]",
      hoverBorder: "hover:border-[#EF4444]",
    },
  ];
}

export function mapPerformanceTrend(rows: BatchPerformanceRow[]): PerformanceTrendPoint[] {
  return (rows ?? []).map((row, index) => {
    const avgScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
    const passPercentage = getPassPercentage(row.average_assignment_marks, row.average_assessment_marks);

    return {
      name: (row.batch_name ?? `Batch ${index + 1}`).slice(0, 18),
      avg: avgScore,
      pass: passPercentage,
    };
  });
}

export function mapBatchPerformance(rows: BatchPerformanceRow[]): BatchPerformanceItem[] {
  return (rows ?? []).map((row, index) => {
    const avgScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
    return {
      name: row.batch_name ?? `Batch ${index + 1}`,
      value: Math.max(0, Math.round(avgScore)),
      score: formatPercent(avgScore),
      color: PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length],
    };
  });
}

export function mapCoursePerformance(rows: CoursePerformanceRow[]): CoursePerformanceItem[] {
  return (rows ?? []).map((row, index) => {
    const avgScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
    return {
      name: row.course_name ?? `Course ${index + 1}`,
      score: formatPercent(avgScore),
      color: PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length],
    };
  });
}

export function mapTopPerformers(rows: TopPerformerRow[]): TopPerformerItem[] {
  return (rows ?? []).map((row, index) => {
    const avgScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
    return {
      rank: index + 1,
      name: row.student_name ?? `Student ${index + 1}`,
      avatar: `${PERFORMANCE_AVATAR_BASE}${index + 1}`,
      batch: row.batch_name ?? "Unassigned",
      score: formatPercent(avgScore),
      trend: "+ 0.0%",
    };
  });
}

export function mapWeakStudents(rows: WeakStudentRow[]): WeakStudentItem[] {
  return (rows ?? []).map((row, index) => {
    const avgScore = getAverageScore(row.average_assignment_marks, row.average_assessment_marks);
    return {
      name: row.student_name ?? `Student ${index + 1}`,
      batch: row.batch_name ?? "Unassigned",
      score: formatPercent(avgScore),
    };
  });
}

export function buildEmptyDashboardData(): PerformanceReportsDashboardData {
  return {
    summary: EMPTY_PERFORMANCE_SUMMARY,
    trend: [],
    batchPerformance: [],
    coursePerformance: [],
    topPerformers: [],
    weakStudents: [],
  };
}
