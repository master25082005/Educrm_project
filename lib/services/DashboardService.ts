import type { BatchService } from "./BatchService";
import type { AttendanceService } from "./AttendanceService";
import type { AssignmentService } from "./AssignmentService";
import type { AnnouncementService } from "./AnnouncementService";
import type { FeedbackService } from "./FeedbackService";
import type { PerformanceService } from "./PerformanceService";
import type { ClassService } from "./ClassService";
import type { StudentRepository } from "../repositories/StudentRepository";
import type { BatchRepository } from "../repositories/BatchRepository";
import { normalizeName } from "../utils/string";
import type {
  DashboardPageData,
  DashboardStats,
  DashboardClass,
  DashboardAnnouncement,
  DashboardStudent,
  DashboardAssignment,
  DashboardFeedback,
} from "../../app/trainer/dashboard/types";

// ─── Standard Widget Result Contract ──────────────────────────────────────────

/**
 * Standard contract returned by all dashboard widget/module fetchers.
 * Standardizing this makes it simple to plug in new widgets (e.g. certificates, placement metrics)
 * in the future with a uniform validation/fallback structure.
 */
export interface DashboardWidgetResult<T> {
  success: boolean;
  data: T;
  warning?: string;
}

// ─── Date formatter ───────────────────────────────────────────────────────────

function formatDateLabel(dateStr?: string | null): string {
  if (!dateStr) return "Recent";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const days   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${days[d.getDay()]}`;
  } catch {
    return dateStr;
  }
}

// ─── DashboardService ─────────────────────────────────────────────────────────

/**
 * DashboardService — pure orchestration layer.
 *
 * Responsibilities:
 *   - Collects results from existing domain services in parallel
 *   - Orchestrates calls to modular, async widget methods
 *   - Contains NO business logic or calculations of its own
 */
export class DashboardService {
  constructor(
    private batchService: BatchService,
    private attendanceService: AttendanceService,
    private assignmentService: AssignmentService,
    private announcementService: AnnouncementService,
    private feedbackService: FeedbackService,
    private performanceService: PerformanceService,
    private studentRepo: StudentRepository,
    private batchRepo: BatchRepository,
    private classService?: ClassService
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // Main entry point
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Assembles the full dashboard payload for a trainer.
   *
   * Rather than one massive function doing all the fetching, mapping, and unwrapping,
   * it delegates to modular async methods that return a standardized `DashboardWidgetResult<T>`.
   *
   * It unwraps the widget results to match the flat structure expected by the client UI.
   */
  async getDashboardData(trainerName: string): Promise<DashboardPageData> {
    const normalizedTrainer = normalizeName(trainerName);

    // 1. Parallel fetch raw inputs from all domain services
    const [
      batchesResult,
      attendanceStatsResult,
      assignmentsResult,
      announcementsResult,
      feedbackPageResult,
      perfRawResult,
      classesResult,
    ] = await Promise.allSettled([
      this.batchService.getTrainerBatches(trainerName),
      this.attendanceService.getAttendanceStatistics(trainerName),
      this.assignmentService.getTrainerAssignments(trainerName),
      this.announcementService.getAnnouncements({ sender: trainerName }),
      this.feedbackService.getFeedbackPageData(trainerName),
      this.performanceService.fetchTrainerData(trainerName),
      this.classService ? this.classService.getTrainerClasses(trainerName) : Promise.resolve([]),
    ]);

    // 2. Unwrap raw inputs with safe fallbacks
    const uiBatches   = batchesResult.status === "fulfilled"    ? batchesResult.value    : [];
    const attStats    = attendanceStatsResult.status === "fulfilled" ? attendanceStatsResult.value : null;
    const assignments = assignmentsResult.status === "fulfilled"
      ? (assignmentsResult.value as any).items ?? []
      : [];
    const announcements = announcementsResult.status === "fulfilled" ? announcementsResult.value : [];
    const feedbackPage  = feedbackPageResult.status === "fulfilled"  ? feedbackPageResult.value   : null;
    const perfRaw       = perfRawResult.status === "fulfilled"       ? perfRawResult.value        : null;
    const trainerClasses = classesResult.status === "fulfilled"      ? classesResult.value        : [];

    // Trainer-scoped student list (one extra query to enrich Top Students)
    let trainerStudents: any[] = [];
    try {
      const batchNames = uiBatches.map((b: any) => b.title).filter(Boolean);
      if (batchNames.length > 0) {
        const studentsRes = await this.studentRepo.findMany({});
        if (!studentsRes.error && studentsRes.data) {
          trainerStudents = studentsRes.data.filter(
            (s: any) => s.batch && batchNames.includes(s.batch)
          );
        }
      }
    } catch {
      // Non-fatal
    }

    // 3. Resolve widgets in parallel using the modular widget methods
    const [
      kpisWidget,
      scheduleWidget,
      upcomingClassesWidget,
      announcementsWidget,
      topStudentsWidget,
      recentAssignmentsWidget,
      recentFeedbackWidget,
    ] = await Promise.all([
      this.getKPIs(uiBatches, attStats, perfRaw),
      this.getSchedule(trainerClasses, uiBatches, normalizedTrainer),
      this.getUpcomingClasses(trainerClasses, uiBatches, normalizedTrainer),
      this.getAnnouncements(announcements),
      this.getTopStudents(trainerStudents, perfRaw),
      this.getRecentAssignments(assignments),
      this.getRecentFeedback(feedbackPage?.feedback ?? []),
    ]);

    // Log warnings if any widgets reported anomalies
    const widgets = {
      kpisWidget,
      scheduleWidget,
      upcomingClassesWidget,
      announcementsWidget,
      topStudentsWidget,
      recentAssignmentsWidget,
      recentFeedbackWidget,
    };
    Object.entries(widgets).forEach(([name, widget]) => {
      if (widget.warning) {
        console.warn(`[DashboardService] Widget "${name}" returned warning: ${widget.warning}`);
      }
    });

    return {
      trainerName,
      stats: kpisWidget.data,
      todaySchedule: scheduleWidget.data,
      upcomingClasses: upcomingClassesWidget.data,
      topStudents: topStudentsWidget.data,
      announcements: announcementsWidget.data,
      recentAssignments: recentAssignmentsWidget.data,
      recentFeedback: recentFeedbackWidget.data,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Modular Widget Fetchers — returning standardized DashboardWidgetResult<T>
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Standardized widget fetcher for KPI Statistics.
   */
  async getKPIs(
    uiBatches: any[],
    attStats: any | null,
    perfRaw: any | null
  ): Promise<DashboardWidgetResult<DashboardStats>> {
    try {
      const activeBatches    = uiBatches.filter(b => b.status && b.status.toLowerCase() !== "completed").length;
      const totalStudents    = perfRaw?.students?.length ?? 0;
      const classesThisWeek  = uiBatches.length;
      const classesCompleted = uiBatches.filter(b => b.status && b.status.toLowerCase() === "completed").length;
      const attendanceAvg    = attStats?.overallPercentage ?? 0;

      return {
        success: true,
        data: {
          activeBatches,
          totalStudents,
          classesThisWeek,
          classesCompleted,
          attendanceAvg,
        },
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project KPIs.",
        data: {
          activeBatches: 0,
          totalStudents: 0,
          classesThisWeek: 0,
          classesCompleted: 0,
          attendanceAvg: 0,
        },
      };
    }
  }

  /**
   * Standardized widget fetcher for Today's Schedule.
   * Filters specifically for today's sessions, ordered strictly by start time ascending.
   */
  async getSchedule(
    trainerClasses: any[],
    uiBatches: any[],
    normalizedTrainer: string
  ): Promise<DashboardWidgetResult<DashboardClass[]>> {
    try {
      const today = new Date();
      const todayDateStr = today.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });

      // Filter classes for today
      const todayClasses = (trainerClasses || []).filter(c => {
        if (c.date === todayDateStr) return true;
        if (c.status === "Live") return true;
        if (c.startsAt) {
          const d = new Date(c.startsAt);
          return (
            d.getFullYear() === today.getFullYear() &&
            d.getMonth() === today.getMonth() &&
            d.getDate() === today.getDate()
          );
        }
        return false;
      });

      // Sort strictly chronologically by start time ascending (e.g. 09:00 AM, 10:00 AM, 02:00 PM)
      todayClasses.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

      if (todayClasses.length > 0) {
        const mapped = todayClasses.map(c => ({
          id:             String(c.id),
          title:          c.batch || c.course || "Class Session",
          batchCode:      c.batch || "BATCH",
          courseName:     c.course || "General Course",
          scheduleDays:   c.date || "Today",
          scheduleTime:   c.time || "—",
          scheduledDate:  c.date,
          startsAt:       c.startsAt,
          instructorName: c.instructor || normalizedTrainer,
          duration:       c.time || "—",
          dateRange:      c.date || "Today",
          status:         c.status || "Live",
          theme:          "indigo",
        }));

        return { success: true, data: mapped };
      }

      // Fallback: If no discrete session generated, map active batches
      const mapped = (uiBatches || []).map((b: any) => ({
        id:            String(b.id ?? b.code ?? Math.random()),
        title:         b.title ?? "Untitled Batch",
        batchCode:     b.code  ?? "BATCH",
        courseName:    b.title ?? "General Course",
        scheduleDays:  b.scheduleDays  ?? b.schedule_days  ?? "Weekdays",
        scheduleTime:  b.scheduleTime  ?? b.schedule_time  ?? "—",
        instructorName: b.instructorName ?? b.instructor_name ?? normalizedTrainer,
        duration:      b.duration  ?? "—",
        dateRange:     b.dateRange ?? b.date_range ?? "Ongoing",
        status:        b.status    ?? "Active",
        theme:         b.theme     ?? "indigo",
      }));

      return {
        success: true,
        data: mapped,
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project schedule.",
        data: [],
      };
    }
  }

  /**
   * Standardized widget fetcher for Upcoming Classes.
   * Returns future sessions sorted strictly chronologically (soonest upcoming first).
   */
  async getUpcomingClasses(
    trainerClasses: any[],
    uiBatches: any[],
    normalizedTrainer: string
  ): Promise<DashboardWidgetResult<DashboardClass[]>> {
    try {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      // Find future / upcoming classes
      const upcoming = (trainerClasses || []).filter(c => {
        if (c.status === "Completed" || c.status === "Cancelled") return false;
        if (c.startsAt) {
          const d = new Date(c.startsAt);
          return d.getTime() >= now.getTime();
        }
        return c.status === "Upcoming" || c.status === "Live";
      });

      // Sort strictly chronologically by start date + time ascending (soonest upcoming first)
      upcoming.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

      if (upcoming.length > 0) {
        const mapped = upcoming.slice(0, 5).map(c => ({
          id:             String(c.id),
          title:          c.batch || c.course || "Upcoming Session",
          batchCode:      c.batch || "BATCH",
          courseName:     c.course || "General Course",
          scheduleDays:   c.date || "Upcoming",
          scheduleTime:   c.time || "—",
          scheduledDate:  c.date,
          startsAt:       c.startsAt,
          instructorName: c.instructor || normalizedTrainer,
          duration:       c.time || "—",
          dateRange:      c.date || "Upcoming",
          status:         c.status || "Upcoming",
          theme:          "indigo",
        }));

        return { success: true, data: mapped };
      }

      // Fallback
      const scheduleResult = await this.getSchedule(trainerClasses, uiBatches, normalizedTrainer);
      return {
        success: scheduleResult.success,
        warning: scheduleResult.warning,
        data: scheduleResult.data.slice(0, 5),
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project upcoming classes.",
        data: [],
      };
    }
  }

  /**
   * Standardized widget fetcher for announcements.
   * Filters out Notice Board records and sorts chronologically: newest published announcement first.
   */
  async getAnnouncements(
    announcements: any[]
  ): Promise<DashboardWidgetResult<DashboardAnnouncement[]>> {
    try {
      // Exclude Notice Board records (Notice, Circular, Alert, Holiday)
      const filtered = (announcements || []).filter((a: any) => {
        const t = (a.type || "").toLowerCase();
        return !t.includes("notice") && !t.includes("circular") && !t.includes("alert") && !t.includes("holiday");
      });

      // Sort chronologically by newest publication timestamp first
      filtered.sort((a: any, b: any) => {
        const timeA = new Date(a.publishDateTime || a.publish_date || a.createdAt || a.created_at || (a.date && a.date !== "—" ? `${a.date} ${a.time || ""}` : 0)).getTime();
        const timeB = new Date(b.publishDateTime || b.publish_date || b.createdAt || b.created_at || (b.date && b.date !== "—" ? `${b.date} ${b.time || ""}` : 0)).getTime();
        return timeB - timeA;
      });

      const mapped = filtered.slice(0, 8).map((a: any) => ({
        id:             String(a.id),
        title:          a.title   ?? "Announcement",
        content:        a.content ?? "",
        publishedAt:    formatDateLabel(a.publishDateTime ?? a.publish_date ?? a.createdAt ?? a.created_at ?? a.date),
        type:           a.type          ?? "General",
        targetAudience: a.targetAudience ?? a.target_audience ?? "All Students",
        authorName:     a.sender        ?? a.authorName ?? "Admin",
        priority:       a.priority      ?? "Standard",
      }));

      return {
        success: true,
        data: mapped,
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project announcements.",
        data: [],
      };
    }
  }

  /**
   * Standardized widget fetcher for Top Students.
   */
  async getTopStudents(
    students: any[],
    perfRaw: any | null
  ): Promise<DashboardWidgetResult<DashboardStudent[]>> {
    try {
      const topPerformers: string[] = perfRaw
        ? this.performanceService
            .getTopStudents(perfRaw, 6)
            .map((tp: any) => tp.name)
        : [];

      const sorted = [...students];
      if (topPerformers.length > 0) {
        sorted.sort((a, b) => {
          const ai = topPerformers.indexOf(a.name);
          const bi = topPerformers.indexOf(b.name);
          if (ai === -1 && bi === -1) return 0;
          if (ai === -1) return 1;
          if (bi === -1) return -1;
          return ai - bi;
        });
      }

      const mapped = sorted.slice(0, 6).map((s: any) => ({
        id:           String(s.id ?? s.username),
        name:         s.name        ?? "Student",
        username:     s.username    ?? `ENR-${s.id}`,
        batchName:    s.batch       ?? "Unassigned",
        courseName:   s.course      ?? "General",
        status:       s.status      ?? "Active",
        feesProgress: s.fees_progress ?? "—",
        avatar:       s.avatar_url  ??
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(s.name ?? "student")}`,
      }));

      return {
        success: true,
        data: mapped,
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project top students.",
        data: [],
      };
    }
  }

  /**
   * Standardized widget fetcher for Recent Assignments.
   */
  async getRecentAssignments(
    assignments: any[]
  ): Promise<DashboardWidgetResult<DashboardAssignment[]>> {
    try {
      const mapped = assignments.slice(0, 5).map((a: any) => ({
        id:          String(a.id),
        title:       a.title       ?? "Assignment",
        description: a.description ?? "",
        course:      a.course      ?? "General",
        batch:       a.batch       ?? "All Batches",
        dueDate:     a.dueDate     ?? a.due_date ?? "Upcoming",
        dueTime:     a.dueTime     ?? a.due_time ?? "11:59 PM",
        status:      a.status      ?? "Pending",
        score:       a.score       ?? "-",
        maxScore:    a.maxScore    ?? a.max_score ?? String(a.max_marks ?? 100),
      }));

      return {
        success: true,
        data: mapped,
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project recent assignments.",
        data: [],
      };
    }
  }

  /**
   * Standardized widget fetcher for Recent Feedback.
   */
  async getRecentFeedback(
    feedbackItems: any[]
  ): Promise<DashboardWidgetResult<DashboardFeedback[]>> {
    try {
      const mapped = feedbackItems.slice(0, 5).map((f: any) => ({
        id:          String(f.id),
        studentName: f.name     ?? "Student",
        course:      f.course   ?? "General",
        rating:      0,
        comment:     f.feedback ?? "",
        date:        f.date     ?? formatDateLabel(f.created_at),
      }));

      return {
        success: true,
        data: mapped,
      };
    } catch (err: any) {
      return {
        success: false,
        warning: err?.message || "Failed to project recent feedback.",
        data: [],
      };
    }
  }
}
