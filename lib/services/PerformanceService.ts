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

/** Per-student score accumulator used by top/weak student builders. */
export interface StudentScoreRow {
  name: string;
  batch: string;
  username: string;
  scores: number[];
  submittedCount: number;
  totalCount: number;
}

/**
 * Pre-fetched, trainer-scoped raw data shared across all builders.
 * Callers may obtain this via fetchTrainerData() to avoid redundant DB calls
 * when composing multiple metrics in one request (e.g. Dashboard).
 */
export interface TrainerRawData {
  batches: DBBatch[];
  students: DBStudent[];
  assignments: DBAssignment[];
}

// ─── Score / average utilities ────────────────────────────────────────────────

/**
 * Parses an assignment score to a 0–100 percentage.
 * Priority: obtained_marks/max_marks > "85/100" string > "85%" > "85"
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

  /**
   * Fetches and returns all trainer-scoped raw data in a single round-trip.
   *
   * Use this when you need multiple metrics at once (e.g. Dashboard) to avoid
   * redundant DB calls. Pass the result directly to any of the public metric
   * methods below.
   *
   * @example
   * const raw = await performanceService.fetchTrainerData(trainerName);
   * const kpis   = performanceService.getKPIs(raw);
   * const top    = performanceService.getTopStudents(raw);
   */
  async fetchTrainerData(trainerName: string): Promise<TrainerRawData> {
    const normalizedTrainer = normalizeName(trainerName);

    const batchesRes = await this.performanceRepo.getRawBatches({ instructorName: trainerName });
    if (batchesRes.error) throw batchesRes.error;

    const batches = (batchesRes.data || []).filter(
      b => normalizeName(b.instructor_name || "") === normalizedTrainer
    );
    const batchNames = batches.map(b => b.title).filter(Boolean) as string[];

    const [studentsRes, assignmentsRes] = await Promise.all([
      batchNames.length > 0
        ? this.performanceRepo.getRawStudents({ batches: batchNames })
        : Promise.resolve({ data: [] as DBStudent[], error: null }),
      batchNames.length > 0
        ? this.performanceRepo.getRawAssignments({ batches: batchNames })
        : Promise.resolve({ data: [] as DBAssignment[], error: null }),
    ]);

    if (studentsRes.error) throw studentsRes.error;
    if (assignmentsRes.error) throw assignmentsRes.error;

    return {
      batches,
      students: studentsRes.data || [],
      assignments: assignmentsRes.data || [],
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 2. Public metric methods — accept pre-fetched TrainerRawData
  //    Dashboard (or any consumer) can call these individually after a single
  //    fetchTrainerData() call, with no redundant queries.
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Returns the five KPI cards (Total Students, Average Score, Top Performer,
   * Pass Percentage, At Risk Students).
   *
   * @example
   * const raw  = await performanceService.fetchTrainerData(name);
   * const kpis = performanceService.getKPIs(raw);
   */
  getKPIs({ batches, students, assignments }: TrainerRawData): DashboardKpi[] {
    const graded = assignments.filter(
      a => a.status === "Graded" && (a.obtained_marks !== null || a.score !== null)
    );
    const scores = graded
      .map(a => parseScore(a.obtained_marks, a.max_marks, a.score))
      .filter((s): s is number => s !== null);

    const avgScore = computeAvg(scores);
    const submitted = assignments.filter(
      a => a.status === "Submitted" || a.status === "Graded"
    ).length;
    const totalAssignments = assignments.length;
    const completionRate =
      totalAssignments > 0
        ? parseFloat(((submitted / totalAssignments) * 100).toFixed(1))
        : 0;

    // Top performer & at-risk are injected by the caller via getKPIsWithRankings,
    // or computed inline when called standalone.
    const topStudents = this.getTopStudents({ batches, students, assignments }, 1);
    const weakStudents = this.getWeakStudents({ batches, students, assignments });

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
        subtitle: `${totalAssignments} assignments • ${graded.length} graded`,
        icon: "TrendingUp",
        color: "text-[#10B981]",
        bgColor: "bg-[#ECFDF5]",
        subtitleColor: "text-[#10B981]",
        hoverBorder: "hover:border-[#10B981]",
      },
      {
        title: "Top Performer",
        value: topStudents[0]?.score ?? formatPct(avgScore),
        subtitle: topStudents[0]?.name ?? "No top performer yet",
        icon: "Star",
        color: "text-[#F59E0B]",
        bgColor: "bg-[#FFF4E5]",
        hoverBorder: "hover:border-[#F59E0B]",
      },
      {
        title: "Pass Percentage",
        value: formatPct(completionRate),
        subtitle: "Based on current dashboard metrics",
        icon: "TrendingUp",
        color: "text-[#0EA5E9]",
        bgColor: "bg-[#E0F2FE]",
        subtitleColor: "text-[#10B981]",
        hoverBorder: "hover:border-[#0EA5E9]",
      },
      {
        title: "At Risk Students",
        value: `${weakStudents.length}`,
        subtitle: weakStudents.length > 0 ? "Need attention" : "No at-risk students",
        icon: "AlertCircle",
        color: "text-[#EF4444]",
        bgColor: "bg-[#FEF2F2]",
        subtitleColor: "text-[#64748B]",
        hoverBorder: "hover:border-[#EF4444]",
      },
    ];
  }

  /**
   * Returns per-batch trend points (up to 6), ordered by batch creation date.
   * Each point carries avg score and submission rate for that batch.
   *
   * @example
   * const trend = performanceService.getTrend(raw);
   */
  getTrend({ batches, assignments }: TrainerRawData): PerformanceTrendPoint[] {
    return batches.slice(0, 6).map((batch, index) => {
      const batchAssignments = assignments.filter(
        a => a.batch === batch.title || a.batch === batch.code
      );
      const scores = batchAssignments
        .filter(a => a.status === "Graded")
        .map(a => parseScore(a.obtained_marks, a.max_marks, a.score))
        .filter((s): s is number => s !== null);

      const avg = computeAvg(scores);
      const submitted = batchAssignments.filter(
        a => a.status === "Submitted" || a.status === "Graded"
      ).length;
      const total = batchAssignments.length;
      const pass = total > 0 ? parseFloat(((submitted / total) * 100).toFixed(1)) : 0;

      return {
        name: (batch.title ?? `Batch ${index + 1}`).slice(0, 18),
        avg,
        pass,
      };
    });
  }

  /**
   * Returns per-batch performance items (up to 8) for the pie/bar chart.
   *
   * @example
   * const batchPerf = performanceService.getBatchPerformance(raw);
   */
  getBatchPerformance({ batches, students, assignments }: TrainerRawData): BatchPerformanceItem[] {
    return batches.slice(0, 8).map((batch, index) => {
      const batchStudents = students.filter(
        s => s.batch === batch.title || s.batch === batch.code
      );
      const scores = assignments
        .filter(
          a =>
            (a.batch === batch.title || a.batch === batch.code) &&
            a.status === "Graded"
        )
        .map(a => parseScore(a.obtained_marks, a.max_marks, a.score))
        .filter((s): s is number => s !== null);

      const avg = computeAvg(scores);

      return {
        name: batch.title ?? `Batch ${index + 1}`,
        value: Math.max(0, Math.round(avg)),
        score: formatPct(avg),
        color: PERFORMANCE_COLORS[index % PERFORMANCE_COLORS.length],
      };
    });
  }

  /**
   * Returns per-course performance items (up to 6) for the subject breakdown chart.
   * Every enrolled course appears even if no assignments have been graded yet.
   *
   * @example
   * const coursePerf = performanceService.getCoursePerformance(raw);
   */
  getCoursePerformance({ students, assignments }: TrainerRawData): CoursePerformanceItem[] {
    const courseScoreMap = new Map<string, number[]>();

    for (const a of assignments) {
      if (a.status !== "Graded" || !a.course) continue;
      const score = parseScore(a.obtained_marks, a.max_marks, a.score);
      if (score === null) continue;
      const list = courseScoreMap.get(a.course) ?? [];
      list.push(score);
      courseScoreMap.set(a.course, list);
    }

    // Ensure every enrolled course appears, even with 0 graded assignments
    for (const s of students) {
      if (!s.course) continue;
      if (!courseScoreMap.has(s.course)) {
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

  /**
   * Returns the top N students by average assignment score.
   * Only students with at least one graded assignment are ranked.
   *
   * @param limit  Number of students to return. Defaults to 5.
   *
   * @example
   * const top = performanceService.getTopStudents(raw);
   * const top3 = performanceService.getTopStudents(raw, 3);
   */
  getTopStudents(
    { students, assignments }: TrainerRawData,
    limit = 5
  ): TopPerformerItem[] {
    const rows = this.buildStudentRows(students, assignments);
    return [...rows]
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

  /**
   * Returns the bottom N students by average assignment score.
   * Only students with at least one graded assignment are ranked.
   *
   * @param limit  Number of students to return. Defaults to 5.
   *
   * @example
   * const weak = performanceService.getWeakStudents(raw);
   * const weak10 = performanceService.getWeakStudents(raw, 10);
   */
  getWeakStudents(
    { students, assignments }: TrainerRawData,
    limit = 5
  ): WeakStudentItem[] {
    const rows = this.buildStudentRows(students, assignments);
    return [...rows]
      .sort((a, b) => computeAvg(a.scores) - computeAvg(b.scores))
      .slice(0, limit)
      .map(s => ({
        name: s.name,
        batch: s.batch,
        score: formatPct(computeAvg(s.scores)),
      }));
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 3. Composite method — full dashboard in one call
  //    Calls fetchTrainerData() once, then composes all builders.
  //    The Performance Reports page uses this; Dashboard can too.
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Fetches all trainer data and returns the complete dashboard payload.
   * Internally calls fetchTrainerData() once and composes all metric methods.
   *
   * @example
   * // Performance Reports page
   * const data = await performanceService.getTrainerDashboard(trainer.name);
   *
   * // Dashboard page (if it needs everything)
   * const data = await performanceService.getTrainerDashboard(trainer.name);
   *
   * // Dashboard page (if it needs only a subset)
   * const raw = await performanceService.fetchTrainerData(trainer.name);
   * const kpis = performanceService.getKPIs(raw);
   * const top  = performanceService.getTopStudents(raw, 3);
   */
  async getTrainerDashboard(trainerName: string): Promise<PerformanceReportsDashboardData> {
    const raw = await this.fetchTrainerData(trainerName);

    const summary          = this.getKPIs(raw);
    const trend            = this.getTrend(raw);
    const batchPerformance = this.getBatchPerformance(raw);
    const coursePerformance = this.getCoursePerformance(raw);
    const topPerformers    = this.getTopStudents(raw);
    const weakStudents     = this.getWeakStudents(raw);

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
  // 4. Internal helpers
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Builds per-student score accumulators from raw assignment data.
   * Only includes students with at least one graded assignment.
   */
  private buildStudentRows(
    students: DBStudent[],
    assignments: DBAssignment[]
  ): StudentScoreRow[] {
    const map = new Map<string, StudentScoreRow>();
    for (const s of students) {
      map.set(s.username, {
        name: s.name,
        batch: s.batch ?? "Unassigned",
        username: s.username,
        scores: [],
        submittedCount: 0,
        totalCount: 0,
      });
    }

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

    return Array.from(map.values()).filter(s => s.scores.length > 0);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 5. Legacy per-entity methods (preserved for backwards compatibility)
  // ══════════════════════════════════════════════════════════════════════════

  async getBatchPerformanceSummary(batchName: string) {
    const res = await this.performanceRepo.getRawAssignments({ batch: batchName });
    if (res.error) throw res.error;
    return this.calculateSummaryLegacy(res.data || []);
  }

  async getStudentPerformanceSummary(studentId: string) {
    const res = await this.performanceRepo.getRawAssignments({ studentId });
    if (res.error) throw res.error;
    return this.calculateSummaryLegacy(res.data || []);
  }

  async getCoursePerformanceSummary(courseName: string) {
    const res = await this.performanceRepo.getRawAssignments({ course: courseName });
    if (res.error) throw res.error;
    return this.calculateSummaryLegacy(res.data || []);
  }

  private calculateSummaryLegacy(assignments: DBAssignment[]) {
    const graded = assignments.filter(
      a => a.status === "Graded" && a.obtained_marks !== null && a.obtained_marks !== undefined
    );

    if (assignments.length === 0 || graded.length === 0) {
      return PerformanceMapper.toUIPerformanceSummary({
        averageScore: 0, highestScore: 0, lowestScore: 0,
        passPercentage: 0, completionRate: 0, totalSubmissions: 0,
      });
    }

    let totalObtained = 0, totalMax = 0, highestPct = 0, lowestPct = 100, passedCount = 0;
    graded.forEach(a => {
      const obtained = a.obtained_marks || 0;
      const max = a.max_marks || 100;
      totalObtained += obtained;
      totalMax += max;
      const pct = (obtained / max) * 100;
      if (pct > highestPct) highestPct = pct;
      if (pct < lowestPct) lowestPct = pct;
      if (pct >= 60) passedCount++;
    });

    const averageScore = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    const passPercentage = (passedCount / graded.length) * 100;
    const submittedCount = assignments.filter(
      a => a.status === "Submitted" || a.status === "Graded"
    ).length;
    const completionRate = (submittedCount / assignments.length) * 100;

    return PerformanceMapper.toUIPerformanceSummary({
      averageScore,
      highestScore: highestPct,
      lowestScore: lowestPct === 100 && graded.length === 0 ? 0 : lowestPct,
      passPercentage,
      completionRate,
      totalSubmissions: submittedCount,
    });
  }
}
