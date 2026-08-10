import type { DBStudent } from "../types/database.types";
import type { UIStudent, UIStudentDetails } from "../types/ui.types";

export class StudentMapper {
  static toUIStudent(db: DBStudent & { enrolled_courses?: any[] }): UIStudent {
    // Resolve batch title and course name
    let batchName = db.batch || "—";
    let batchId = db.batch || "";
    let courseName = db.course || "—";
    let courseId = db.course || "";

    if (db.enrolled_courses && db.enrolled_courses.length > 0) {
      const activeEnrollment = db.enrolled_courses[0];
      if (activeEnrollment.batches) {
        batchName = activeEnrollment.batches.title || batchName;
        batchId = activeEnrollment.batches.id || batchId;
      }
      courseId = activeEnrollment.course_id || courseId;
      courseName = activeEnrollment.course_id || courseName;
    }

    return {
      id: db.id,
      name: db.name || "",
      roll: db.username || "—",
      course: courseName,
      courseId: courseId,
      batch: batchName,
      batchId: batchId,
      branch: db.city || "Main Campus",
      phone: db.phone || "",
      email: db.email || "",
      date: db.admission_date || "—",
      status: db.status || "Inactive",
      avatar: db.avatar_url || "",
      enrollmentDate: db.admission_date || null,
      gender: db.gender || null as any,
      dateOfBirth: db.dob || null as any,
      guardianPhone: db.notes ? db.notes.substring(0, 15) : null as any,
      admissionDate: db.admission_date || null as any
    };
  }

  static toUIStudentDetails(db: DBStudent & { enrolled_courses?: any[] }): UIStudentDetails {
    let batchName = db.batch || "—";
    let batchId = db.batch || "";
    let courseName = db.course || "—";
    let courseId = db.course || "";

    if (db.enrolled_courses && db.enrolled_courses.length > 0) {
      const activeEnrollment = db.enrolled_courses[0];
      if (activeEnrollment.batches) {
        batchName = activeEnrollment.batches.title || batchName;
        batchId = activeEnrollment.batches.id || batchId;
      }
      courseId = activeEnrollment.course_id || courseId;
      courseName = activeEnrollment.course_id || courseName;
    }

    return {
      id: String(db.id),
      name: db.name || "",
      avatar: db.avatar_url || "",
      rollNumber: db.username || "—",
      admissionNumber: db.username || "—",
      guardianName: "Parent of " + (db.name || "Student"),
      guardianPhone: "",
      gender: db.gender || "Not Specified",
      dateOfBirth: db.dob || "",
      admissionDate: db.admission_date || "",
      phone: db.phone || "",
      courseName: courseName,
      courseId: courseId,
      batchName: batchName,
      batchId: batchId,
      enrollmentDate: db.admission_date || "",
      status: db.status || "Inactive",
      branchName: db.city || "Main Campus",
      createdAt: db.created_at || "",
      updatedAt: db.created_at || ""
    };
  }

  static toDBStudent(ui: Partial<UIStudent>): Partial<DBStudent> {
    const db: Partial<DBStudent> = {};
    if (ui.name !== undefined) db.name = ui.name;
    if (ui.roll !== undefined) db.username = ui.roll;
    if (ui.course !== undefined) db.course = ui.course;
    if (ui.batch !== undefined) db.batch = ui.batch;
    if (ui.phone !== undefined) db.phone = ui.phone;
    if (ui.email !== undefined) db.email = ui.email;
    if (ui.status !== undefined) db.status = ui.status;
    if (ui.avatar !== undefined) db.avatar_url = ui.avatar;
    if (ui.enrollmentDate !== undefined) db.admission_date = ui.enrollmentDate;
    if (ui.gender !== undefined) db.gender = ui.gender;
    if (ui.dateOfBirth !== undefined) db.dob = ui.dateOfBirth;
    return db;
  }
}
