import type { DBAttendanceRecord } from "../types/database.types";
import type { UIAttendance } from "../types/ui.types";

export class AttendanceMapper {
  static toUIAttendance(db: DBAttendanceRecord): UIAttendance {
    return {
      id: db.id,
      studentId: db.student_id,
      date: db.date,
      day: db.day,
      course: db.course,
      batch: db.batch,
      time: db.time,
      status: db.status,
      remarks: db.remarks
    };
  }

  static toDBAttendance(ui: Partial<UIAttendance>): Partial<DBAttendanceRecord> {
    const db: Partial<DBAttendanceRecord> = {};
    if (ui.id !== undefined) db.id = ui.id;
    if (ui.studentId !== undefined) db.student_id = ui.studentId;
    if (ui.date !== undefined) db.date = ui.date;
    if (ui.day !== undefined) db.day = ui.day;
    if (ui.course !== undefined) db.course = ui.course;
    if (ui.batch !== undefined) db.batch = ui.batch;
    if (ui.time !== undefined) db.time = ui.time;
    if (ui.status !== undefined) db.status = ui.status;
    if (ui.remarks !== undefined) db.remarks = ui.remarks;
    return db;
  }
}
