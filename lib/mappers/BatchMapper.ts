import type { DBBatch } from "../types/database.types";
import type { UIBatch } from "../types/ui.types";
import { parseDateRange } from "../utils/formatDate";

export class BatchMapper {
  static toUIBatch(
    db: DBBatch,
    options: {
      studentsEnrolled: number;
      attendanceAvg: number;
      attendanceTrend: string;
      attendanceTrendDirection: 'up' | 'down' | 'none';
      progress: number;
      courseName: string;
      courseId?: string;
    }
  ): UIBatch {
    const { startDateStr, endDateStr } = parseDateRange(db.date_range);
    const startDate = startDateStr;
    const endDate = endDateStr;

    let status: UIBatch['status'] = 'Live';
    const dbStatus = (db.status || "").toLowerCase();
    if (options.progress >= 100) {
      status = 'Completed';
    } else if (dbStatus === 'completed') {
      status = 'Completed';
    } else if (dbStatus === 'cancelled') {
      status = 'Cancelled';
    } else if (dbStatus === 'planned' || dbStatus === 'upcoming') {
      status = 'Upcoming';
    } else if (dbStatus === 'active') {
      status = 'Live';
    }

    const courseName = options.courseName || "No Course";
    const courseId = options.courseId || courseName.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    return {
      id: db.id,
      title: db.title || "",
      code: db.code || "NO-CODE",
      status: status,
      scheduleDays: db.schedule_days || "—",
      scheduleTime: db.schedule_time || "—",
      duration: db.duration || "—",
      dateRange: db.date_range || "—",
      instructorName: db.instructor_name || "—",
      theme: db.theme || "indigo",
      // UI expected properties
      name: db.title || "Unnamed Batch",
      course: courseName,
      courseId: courseId,
      course_id: courseId,
      branch: "Offline",
      startDate,
      endDate,
      days: db.schedule_days || "—",
      time: db.schedule_time || "—",
      studentsEnrolled: options.studentsEnrolled,
      studentsCapacity: 30,
      attendanceAvg: options.attendanceAvg,
      attendanceTrend: options.attendanceTrend,
      attendanceTrendDirection: options.attendanceTrendDirection,
      progress: options.progress
    };
  }

  static toDBBatch(ui: Partial<UIBatch>): Partial<DBBatch> {
    const db: Partial<DBBatch> = {};
    if (ui.id !== undefined) db.id = ui.id;
    if (ui.title !== undefined) db.title = ui.title;
    if (ui.code !== undefined) db.code = ui.code;
    if (ui.status !== undefined) {
      db.status = String(ui.status).toLowerCase();
    }
    if (ui.scheduleDays !== undefined) db.schedule_days = ui.scheduleDays;
    if (ui.scheduleTime !== undefined) db.schedule_time = ui.scheduleTime;
    if (ui.duration !== undefined) db.duration = ui.duration;
    if (ui.dateRange !== undefined) db.date_range = ui.dateRange;
    if (ui.instructorName !== undefined) db.instructor_name = ui.instructorName;
    if (ui.theme !== undefined) db.theme = ui.theme;
    return db;
  }
}
