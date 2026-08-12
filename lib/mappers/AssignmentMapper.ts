import type { DBAssignment } from "../types/database.types";
import type { AssignmentItem, AssignmentKPIMetrics, AssignmentDetails, AssignmentSubmissionItem } from "../../app/trainer/assignments/types";

export class AssignmentMapper {
  
  /**
   * Groups individual student assignment rows into a unified Trainer view item.
   * Calculates submissions, graded counts, and percentage.
   */
  static toAssignmentItem(
    title: string,
    batch: string,
    records: DBAssignment[],
    totalStudents: number
  ): AssignmentItem {
    let type = "Problem Set";
    const titleLower = title.toLowerCase();
    if (titleLower.includes("quiz")) type = "Quiz";
    else if (titleLower.includes("project")) type = "Project";
    else if (titleLower.includes("code") || titleLower.includes("programming")) type = "Coding Assignment";

    const course = records.length > 0 ? (records[0].course || "—") : "—";
    
    // Submissions calculations
    let submissionsCount = 0;
    let gradedCount = 0;
    
    records.forEach(r => {
      if (r.submitted_at) submissionsCount++;
      if (r.obtained_marks !== null && r.obtained_marks !== undefined) gradedCount++;
    });

    const subPct = totalStudents > 0 ? Math.round((submissionsCount / totalStudents) * 100) : 0;

    // Due Date parse
    const firstRecord = records[0] || {};
    let dueDate = "—";
    let dueTime = "—";
    const dueObj = firstRecord.due_date ? new Date(firstRecord.due_date) : null;
    
    if (dueObj) {
      dueDate = dueObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      dueTime = firstRecord.due_time || dueObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    // Status logic
    let status: 'Active' | 'Upcoming' | 'Submitted' | 'Graded' | 'Overdue' = 'Active';
    const now = new Date();
    
    if (firstRecord.status === 'draft') {
      status = 'Upcoming';
    } else if (dueObj && dueObj < now) {
      status = 'Overdue';
    } else if (submissionsCount > 0) {
      if (gradedCount === submissionsCount) status = 'Graded';
      else status = 'Submitted';
    } else {
      status = 'Active';
    }

    return {
      id: firstRecord.id || "",
      title,
      type,
      course,
      batch,
      dueDate,
      dueTime,
      submissions: submissionsCount,
      totalStudents,
      subPct,
      status
    };
  }

  static toAssignmentKPIs(items: AssignmentItem[]): AssignmentKPIMetrics {
    let total = 0;
    let active = 0;
    let upcoming = 0;
    let submitted = 0;
    let graded = 0;
    let overdue = 0;

    items.forEach(item => {
      total++;
      if (item.status === 'Upcoming') upcoming++;
      else if (item.status === 'Overdue') overdue++;
      else if (item.status === 'Graded') graded++;
      else if (item.status === 'Submitted') submitted++;
      else active++;
    });

    return { total, active, upcoming, submitted, graded, overdue };
  }

  static toAssignmentDetails(
    title: string,
    batch: string,
    records: DBAssignment[]
  ): AssignmentDetails {
    const firstRecord = records[0] || {};
    const courseName = firstRecord.course || "—";
    const className = `${courseName} - ${batch}`;
    
    let type = "Problem Set";
    const titleLower = title.toLowerCase();
    if (titleLower.includes("quiz")) type = "Quiz";
    else if (titleLower.includes("project")) type = "Project";
    else if (titleLower.includes("code") || titleLower.includes("programming")) type = "Coding Assignment";

    let dueDate = "—";
    let dueTime = "—";
    const dueObj = firstRecord.due_date ? new Date(firstRecord.due_date) : null;
    if (dueObj) {
      dueDate = dueObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      dueTime = firstRecord.due_time || dueObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    let createdDate = "—";
    if (firstRecord.created_at) {
      createdDate = new Date(firstRecord.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    return {
      id: `${title}-${batch}`,
      title,
      description: firstRecord.description || null,
      status: 'Active', // Fallback, normally passed differently or not critically used in details header
      totalMarks: firstRecord.max_marks || null,
      dueDate,
      dueTime,
      createdDate,
      courseName,
      batchName: batch,
      className,
      dueAt: firstRecord.due_date || "",
      classId: ""
    };
  }

  static toSubmissionItem(
    record: DBAssignment,
    studentName: string,
    rollNumber: string,
    avatar: string
  ): AssignmentSubmissionItem {
    let status: 'Pending' | 'Submitted' | 'Graded' = 'Pending';
    if (record.obtained_marks !== null && record.obtained_marks !== undefined) {
      status = 'Graded';
    } else if (record.submitted_at) {
      status = 'Submitted';
    }

    let submittedAt = '—';
    if (record.submitted_at) {
      const subDate = new Date(record.submitted_at);
      submittedAt = subDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " + subDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    const marks = record.obtained_marks !== null && record.obtained_marks !== undefined
      ? `${record.obtained_marks}`
      : '—';

    return {
      studentId: record.student_id || "",
      studentName,
      rollNumber,
      avatar,
      status,
      submittedAt,
      marks
    };
  }
}
