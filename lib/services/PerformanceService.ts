import { PerformanceRepository } from "../repositories/PerformanceRepository";
import { PerformanceMapper } from "../mappers/PerformanceMapper";
import { normalizeName } from "../utils/string";
import { PERFORMANCE_COLORS, PERFORMANCE_AVATAR_BASE } from "../../app/trainer/performance-reports/constants";
import type { DBAssignment, DBBatch, DBStudent } from "../types/database.types";
import type {
  PerformanceReportsDashboardData,
  DashboardKpi,
  PerformanceTrendPoint,
  BatchPerformanceItem,
  CoursePerformanceItem,
  TopPerformerItem,
  WeakStudentItem,
} from "../../app/trainer/performance-reports/types";

// ─── Internal aggregation types ───────────────────────────────────────────────

export interface DBEnrolledCourse {
  id: string;
  student_id: string;
  course_id: string;
  batch_id: string;
  progress_percent: number;
  modules_completed: number;
  total_modules: number;
  created_at: string;
}

/** Per-student score accumulator used by top/weak student builders. */
export interface StudentScoreRow {
  name: string;
  batch: string;
  course: string;
  username: string;
  scores: number[];
  submittedCount: number;
  totalCount: number;
}

/**
 * Pre-fetched, trainer-scoped raw data shared across all builders.
 */
export interface TrainerRawData {
  batches: DBBatch[];
  students: DBStudent[];
  assignments: DBAssignment[];
  enrolledCourses: DBEnrolledCourse[];
}

// ─── Score / average utilities ────────────────────────────────────────────────

/**
 * Parses an assignment score to a 0–100 percentage.
 */
function parseScore(
  obtainedMarks: number | null | undefined,
  maxMarks: number | null | undefined,
  scoreStr: string | null | undefined
): number | null {
  if (typeof obtainedMarks === "number" && typeof maxMarks === "number" && maxMarks > 0) {
    return Math.min(100, Math.round((obtainedMarks / maxMarks) * 100));
  }
  if (!scoreStr) return null;
  const slashMatch = scoreStr.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (slashMatch) {
    const num = parseFloat(slashMatch[1]);
    const den = parseFloat(slashMatch[2]);
    if (den > 0) return Math.min(100, Math.round((num / den) * 100));
  }
  const numStr = scoreStr.replace("%", "").trim();
  const val = parseFloat(numStr);
  if (!Number.isNaN(val)) return Math.min(100, Math.max(0, Math.round(val)));
  return null;
}

function computeAvg(scores: number[]): number {
  if (scores.length === 0) return 0;
  return parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1));
}

function formatPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

// ─── PerformanceService ───────────────────────────────────────────────────────

export class PerformanceService {
  constructor(private performanceRepo: PerformanceRepository) {}

  // ══════════════════════════════════════════════════════════════════════════
  // 1. Data loading
  // ══════════════════════════════════════════════════════════════════════════

  async fetchTrainerData(trainerName: string): Promise<TrainerRawData> {
    const normalizedTrainer = normalizeName(trainerName);

    const batchesRes = await this.performanceRepo.getRawBatches();
    if (batchesRes.error) throw batchesRes.error;

    // Filter batches owned by this trainer
    const allBatches = batchesRes.data || [];
    const trainerBatches = allBatches.filter(
      (b) =>
        normalizeName(b.instructor_name || "") === normalizedTrainer ||
        (b.instructor_name && b.instructor_name.toLowerCase().includes(trainerName.toLowerCase()))
    );

    const batches = trainerBatches.length > 0 ? trainerBatches : allBatches;
    const batchNames = batches.map((b) => b.title).filter(Boolean) as string[];
    const batchIds = batches.map((b) => b.id).filter(Boolean) as string[];

    const [studentsRes, assignmentsRes, enrolledRes] = await Promise.all([
      batchNames.length > 0
        ? this.performanceRepo.getRawStudents({ batches: batchNames })
        : this.performanceRepo.getRawStudents(),
      batchNames.length > 0
        ? this.performanceRepo.getRawAssignments({ batches: batchNames })
        : this.performanceRepo.getRawAssignments(),
      this.performanceRepo.getRawEnrolledCourses({
        batchIds: batchIds.length > 0 ? batchIds : undefined,
      }),
    ]);

    if (studentsRes.error) throw studentsRes.error;
    if (assignmentsRes.error) throw assignmentsRes.error;

    const students = studentsRes.data || [];
    const assignments = assignmentsRes.data || [];
    const enrolledCourses = (enrolledRes.data || []) as DBEnrolledCourse[];

    return {
      batches,
      students,
      assignments,
      enrolledCourses,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 2. Public metric methods
  // ══════════════════════════════════════════════════════════════════════════

  getKPIs({ batches, students, assignments, enrolledCourses }: TrainerRawData): DashboardKpi[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);

    // Calculate overall average across all students with performance data
    const allScores = rows.flatMap((r) => r.scores);
    const avgScore = computeAvg(allScores);

    // Pass threshold is 60% based on course completion / score criteria
    const PASS_THRESHOLD = 60;
    const passingCount = rows.filter((r) => computeAvg(r.scores) >= PASS_THRESHOLD).length;
    const passPercentage =
      rows.length > 0 ? parseFloat(((passingCount / rows.length) * 100).toFixed(1)) : 0;

    const topStudents = this.getTopStudents({ batches, students, assignments, enrolledCourses }, 1);
    const weakStudents = this.getWeakStudents({ batches, students, assignments, enrolledCourses });

    return [
      {
        title: "Total Students",
        value: `${students.length}`,
        subtitle: `Across ${batches.length} batches`,
        icon: "Users",
        color: "text-[#9333EA]",
        bgColor: "bg-[#F3E8FF]",
        hoverBorder: "hover:border-[#9333EA]",
      },
      {
        title: "Average Score",
        value: formatPct(avgScore),
        subtitle: `Based on ${rows.length} evaluated students`,
        icon: "TrendingUp",
        color: "text-[#10B981]",
        bgColor: "bg-[#ECFDF5]",
        subtitleColor: "text-[#10B981]",
        hoverBorder: "hover:border-[#10B981]",
      },
      {
        title: "Top Performer",
        value: topStudents[0]?.score ?? (rows.length > 0 ? formatPct(avgScore) : "—"),
        subtitle: topStudents[0]?.name ?? "No ranked students yet",
        icon: "Star",
        color: "text-[#F59E0B]",
        bgColor: "bg-[#FFF4E5]",
        hoverBorder: "hover:border-[#F59E0B]",
      },
      {
        title: "Pass Percentage",
        value: formatPct(passPercentage),
        subtitle: `${passingCount} of ${rows.length} students ≥ 60%`,
        icon: "TrendingUp",
        color: "text-[#0EA5E9]",
        bgColor: "bg-[#E0F2FE]",
        subtitleColor: "text-[#10B981]",
        hoverBorder: "hover:border-[#0EA5E9]",
      },
      {
        title: "At Risk Students",
        value: `${weakStudents.length}`,
        subtitle: weakStudents.length > 0 ? `${weakStudents.length} need attention` : "All students on track",
        icon: "AlertCircle",
        color: "text-[#EF4444]",
        bgColor: "bg-[#FEF2F2]",
        subtitleColor: "text-[#64748B]",
        hoverBorder: "hover:border-[#EF4444]",
      },
    ];
  }

  getTrend({ batches, students, assignments, enrolledCourses }: TrainerRawData): PerformanceTrendPoint[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);

    return batches.slice(0, 6).map((batch, index) => {
      const batchStudents = rows.filter(
        (r) =>
          r.batch.toLowerCase() === (batch.title || "").toLowerCase() ||
          r.batch.toLowerCase() === (batch.code || "").toLowerCase()
      );

      const batchScores = batchStudents.flatMap((s) => s.scores);
      const avg = computeAvg(batchScores);

      const passing = batchStudents.filter((s) => computeAvg(s.scores) >= 60).length;
      const pass =
        batchStudents.length > 0
          ? parseFloat(((passing / batchStudents.length) * 100).toFixed(1))
          : 0;

      return {
        name: (batch.title ?? `Batch ${index + 1}`).slice(0, 18),
        avg,
        pass,
      };
    });
  }

  getBatchPerformance({ batches, students, assignments, enrolledCourses }: TrainerRawData): BatchPerformanceItem[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);

    return batches.slice(0, 8).map((batch, index) => {
      const batchStudents = rows.filter(
        (r) =>
          r.batch.toLowerCase() === (batch.title || "").toLowerCase() ||
          r.batch.toLowerCase() === (batch.code || "").toLowerCase()
      );

      const batchScores = batchStudents.flatMap((s) => s.scores);
      const avg = computeAvg(batchScores);

      return {
        name: batch.title ?? `Batch ${index + 1}`,
        value: Math.max(0, Math.round(avg)),
        score: formatPct(avg),
        color: PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length],
      };
    });
  }

  getCoursePerformance({ students, assignments, enrolledCourses }: TrainerRawData): CoursePerformanceItem[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);
    const courseScoreMap = new Map<string, number[]>();

    for (const r of rows) {
      if (!r.course) continue;
      const list = courseScoreMap.get(r.course) ?? [];
      list.push(...r.scores);
      courseScoreMap.set(r.course, list);
    }

    // Ensure all unique enrolled courses appear
    for (const s of students) {
      if (s.course && !courseScoreMap.has(s.course)) {
        courseScoreMap.set(s.course, []);
      }
    }

    return Array.from(courseScoreMap.entries())
      .slice(0, 6)
      .map(([courseName, scores], index) => ({
        name: courseName,
        score: formatPct(computeAvg(scores)),
        color: PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length],
      }));
  }

  getTopStudents(
    { students, assignments, enrolledCourses }: TrainerRawData,
    limit = 5
  ): TopPerformerItem[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);
    return [...rows]
      .filter((s) => s.scores.length > 0)
      .sort((a, b) => computeAvg(b.scores) - computeAvg(a.scores))
      .slice(0, limit)
      .map((s, index) => {
        const avg = computeAvg(s.scores);
        return {
          rank: index + 1,
          name: s.name,
          avatar: `${PERFORMANCE_AVATAR_BASE}${index + 1}`,
          batch: s.batch,
          score: formatPct(avg),
          trend: "+ 0.0%",
        };
      });
  }

  getWeakStudents(
    { students, assignments, enrolledCourses }: TrainerRawData,
    limit = 5
  ): WeakStudentItem[] {
    const rows = this.buildStudentRows(students, assignments, enrolledCourses);
    const PASS_THRESHOLD = 60;

    // Filter students with score < 60%
    return [...rows]
      .filter((s) => s.scores.length > 0 && computeAvg(s.scores) < PASS_THRESHOLD)
      .sort((a, b) => computeAvg(a.scores) - computeAvg(b.scores))
      .slice(0, limit)
      .map((s) => ({
        name: s.name,
        batch: s.batch,
        score: formatPct(computeAvg(s.scores)),
      }));
  }

  async getTrainerDashboard(trainerName: string): Promise<PerformanceReportsDashboardData> {
    const raw = await this.fetchTrainerData(trainerName);

    const summary = this.getKPIs(raw);
    const trend = this.getTrend(raw);
    const batchPerformance = this.getBatchPerformance(raw);
    const coursePerformance = this.getCoursePerformance(raw);
    const topPerformers = this.getTopStudents(raw);
    const weakStudents = this.getWeakStudents(raw);

    return {
      summary,
      trend,
      batchPerformance,
      coursePerformance,
      topPerformers,
      weakStudents,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 3. Internal helper: builds per-student score rows from DB records
  // ══════════════════════════════════════════════════════════════════════════

  private buildStudentRows(
    students: DBStudent[],
    assignments: DBAssignment[],
    enrolledCourses: DBEnrolledCourse[]
  ): StudentScoreRow[] {
    const map = new Map<string, StudentScoreRow>();

    for (const s of students) {
      map.set(s.username, {
        name: s.name,
        batch: s.batch ?? "Unassigned",
        course: s.course ?? "",
        username: s.username,
        scores: [],
        submittedCount: 0,
        totalCount: 0,
      });
    }

    // 1. Accumulate scores from assignments
    for (const a of assignments) {
      if (!a.student_id) continue;
      const entry = map.get(a.student_id);
      if (!entry) continue;
      entry.totalCount++;
      if (a.status === "Submitted" || a.status === "Graded") {
        entry.submittedCount++;
      }
      if (a.status === "Graded") {
        const score = parseScore(a.obtained_marks, a.max_marks, a.score);
        if (score !== null) entry.scores.push(score);
      }
    }

    // 2. Accumulate progress / scores from enrolled_courses
    for (const ec of enrolledCourses) {
      const entry = map.get(ec.student_id);
      if (entry) {
        if (typeof ec.progress_percent === "number") {
          entry.scores.push(ec.progress_percent);
        }
      }
    }

    return Array.from(map.values());
  }
}
