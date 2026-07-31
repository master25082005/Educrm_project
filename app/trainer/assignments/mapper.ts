import { AssignmentDatabaseRow, AssignmentItem, AssignmentKPIMetrics } from "./types";

export function mapAssignmentRow(row: any): AssignmentItem {
  const classData = Array.isArray(row.classes) ? row.classes[0] : row.classes;
  const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
  const coursesData = Array.isArray(batchData?.courses) ? batchData.courses[0] : batchData?.courses;

  const course = coursesData?.name ?? "—";
  const batch = batchData?.name ?? "—";

  // Calculate active students
  const activeStudentsList = batchData?.batch_students ?? [];
  const totalStudents = activeStudentsList.filter((s: any) => s.is_active).length || 0;

  // Calculate submission counts
  const submissionsList = row.assignment_submissions ?? [];
  const submissionsCount = Array.isArray(submissionsList) ? submissionsList.length : 0;
  const gradedCount = Array.isArray(submissionsList) ? submissionsList.filter((s: any) => s.marks_obtained !== null).length : 0;

  const subPct = totalStudents > 0 ? Math.round((submissionsCount / totalStudents) * 100) : 0;

  // Parse due date
  let dueDate = "—";
  let dueTime = "—";
  if (row.due_at) {
    const dueObj = new Date(row.due_at);
    dueDate = dueObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    dueTime = dueObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  // Determine Type based on Title
  let type = "Problem Set";
  const titleLower = row.title?.toLowerCase() ?? "";
  if (titleLower.includes("quiz")) {
    type = "Quiz";
  } else if (titleLower.includes("project")) {
    type = "Project";
  } else if (titleLower.includes("code") || titleLower.includes("programming")) {
    type = "Coding Assignment";
  }

  // Map UI status
  let status: 'Active' | 'Upcoming' | 'Submitted' | 'Graded' | 'Overdue' = 'Active';
  const now = new Date();
  const dueObj = row.due_at ? new Date(row.due_at) : null;

  if (row.status === 'draft') {
    status = 'Upcoming';
  } else if (dueObj && dueObj < now) {
    status = 'Overdue';
  } else if (submissionsCount > 0) {
    if (gradedCount === submissionsCount) {
      status = 'Graded';
    } else {
      status = 'Submitted';
    }
  } else {
    status = 'Active';
  }

  return {
    id: row.id,
    title: row.title ?? "Untitled Assignment",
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

export function mapAssignmentKPIs(rawList: any[]): AssignmentKPIMetrics {
  let total = 0;
  let active = 0;
  let upcoming = 0;
  let submitted = 0;
  let graded = 0;
  let overdue = 0;

  const now = new Date();

  rawList.forEach((row: any) => {
    total++;
    const dueObj = row.due_at ? new Date(row.due_at) : null;
    const submissionsList = row.assignment_submissions ?? [];
    const submissionsCount = Array.isArray(submissionsList) ? submissionsList.length : 0;
    const gradedCount = Array.isArray(submissionsList) ? submissionsList.filter((s: any) => s.marks_obtained !== null).length : 0;

    if (row.status === 'draft') {
      upcoming++;
    } else if (dueObj && dueObj < now) {
      overdue++;
    } else if (submissionsCount > 0) {
      if (gradedCount === submissionsCount) {
        graded++;
      } else {
        submitted++;
      }
    } else {
      active++;
    }
  });

  return { total, active, upcoming, submitted, graded, overdue };
}

export function mapAssignmentStats(rawStatsList: any[]) {
  let totalSubmissions = 0;
  let totalAssigned = 0;

  rawStatsList.forEach((row: any) => {
    const classData = Array.isArray(row.classes) ? row.classes[0] : row.classes;
    const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
    const activeStudentsList = batchData?.batch_students ?? [];
    const totalStudents = activeStudentsList.filter((s: any) => s.is_active).length || 0;

    const submissionsList = row.assignment_submissions ?? [];
    const submissionsCount = Array.isArray(submissionsList) ? submissionsList.length : 0;

    totalSubmissions += submissionsCount;
    totalAssigned += totalStudents;
  });

  const pending = Math.max(0, totalAssigned - totalSubmissions);

  return {
    submitted: totalSubmissions,
    pending,
    total: totalAssigned,
    submissionRate: totalAssigned > 0 ? Math.round((totalSubmissions / totalAssigned) * 100) : 0
  };
}

export function mapEmptyState(): { records: any[]; stats: AssignmentKPIMetrics; totalCount: number } {
  return {
    records: [],
    stats: { total: 0, active: 0, upcoming: 0, submitted: 0, graded: 0, overdue: 0 },
    totalCount: 0
  };
}

export function mapAssignmentDetails(row: any) {
  const classData = Array.isArray(row.classes) ? row.classes[0] : row.classes;
  const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
  const coursesData = Array.isArray(batchData?.courses) ? batchData.courses[0] : batchData?.courses;

  const courseName = coursesData?.name ?? "—";
  const batchName = batchData?.name ?? "—";
  const className = classData?.title ?? "—";

  // Parse due date
  let dueDate = "—";
  let dueTime = "—";
  if (row.due_at) {
    const dueObj = new Date(row.due_at);
    dueDate = dueObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    dueTime = dueObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  // Parse created date
  let createdDate = "—";
  if (row.created_at) {
    createdDate = new Date(row.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  // Determine Type based on Title
  let type = "Problem Set";
  const titleLower = row.title?.toLowerCase() ?? "";
  if (titleLower.includes("quiz")) {
    type = "Quiz";
  } else if (titleLower.includes("project")) {
    type = "Project";
  } else if (titleLower.includes("code") || titleLower.includes("programming")) {
    type = "Coding Assignment";
  }

  // Map UI status
  let status: 'Active' | 'Upcoming' | 'Submitted' | 'Graded' | 'Overdue' = 'Active';
  const now = new Date();
  const dueObj = row.due_at ? new Date(row.due_at) : null;

  if (row.status === 'draft') {
    status = 'Upcoming';
  } else if (dueObj && dueObj < now) {
    status = 'Overdue';
  } else {
    status = 'Active';
  }

  return {
    id: row.id,
    title: row.title ?? "Untitled Assignment",
    description: row.description,
    status,
    totalMarks: row.total_marks ? Number(row.total_marks) : null,
    dueDate,
    dueTime,
    createdDate,
    courseName,
    batchName,
    className,
    type,
    batchId: batchData?.id ?? null,
    dueAt: row.due_at,
    classId: row.class_id
  };
}

export function mapAssignmentAttachment(row: any, downloadUrl?: string) {
  return {
    id: row.id,
    fileName: row.file_name ?? "Attachment",
    filePath: row.file_path,
    mimeType: row.mime_type,
    fileSizeStr: formatBytes(row.file_size),
    downloadUrl: downloadUrl || ""
  };
}

export function mapSubmissionRow(row: any) {
  const student = Array.isArray(row.students) ? row.students[0] : row.students;
  const profile = Array.isArray(student?.student_profiles) ? student.student_profiles[0] : student?.student_profiles;
  const user = Array.isArray(profile?.users) ? profile.users[0] : profile?.users;
  const submissions = student?.assignment_submissions ?? [];
  const submission = Array.isArray(submissions) ? submissions[0] : submissions;

  const status: 'Pending' | 'Submitted' | 'Graded' = submission 
    ? (submission.marks_obtained !== null ? 'Graded' : 'Submitted') 
    : 'Pending';

  let submittedAt = '—';
  if (submission?.submitted_at) {
    const subDate = new Date(submission.submitted_at);
    submittedAt = subDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " + subDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  const marks = submission?.marks_obtained !== undefined && submission?.marks_obtained !== null
    ? `${submission.marks_obtained}`
    : '—';

  const defaultAvatar = `https://i.pravatar.cc/150?u=${student?.id ?? row.student_id}`;

  return {
    studentId: student?.id ?? row.student_id,
    studentName: user?.full_name ?? "Unknown Student",
    rollNumber: student?.roll_number ?? "—",
    avatar: user?.profile_photo_path ?? defaultAvatar,
    status,
    submittedAt,
    marks
  };
}

export function mapSubmissionSummary(totalStudents: number, submitted: number, graded: number) {
  return {
    totalStudents,
    submitted,
    pending: Math.max(0, totalStudents - submitted),
    graded,
    submissionRate: totalStudents > 0 ? Math.round((submitted / totalStudents) * 100) : 0
  };
}

function formatBytes(bytes: number | null): string {
  if (bytes === null || bytes === undefined) return "—";
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}
