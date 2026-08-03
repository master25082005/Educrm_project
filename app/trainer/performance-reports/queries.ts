import type { SupabaseClient } from "@supabase/supabase-js";

// ============================================================================
// Raw row types — deployed schema (setup_complete_system_schema.sql)
// ============================================================================
// The Supabase instance runs the old flat schema. Migration files 16f–16i which
// define the Postgres performance views were never applied. These types match
// the actual deployed tables.

export type RawStudent = {
  id: number;
  name: string;
  username: string;
  course: string | null;
  batch: string | null;
  status: string | null;
};

export type RawBatch = {
  id: string;
  title: string;
  code: string;
  status: string | null;
  instructor_name: string | null;
  created_at: string | null;
};

export type RawAssignment = {
  id: string;
  student_id: string | null;
  title: string | null;
  status: string | null;
  score: string | null;
  max_score: string | null;
  obtained_marks: number | null;
  max_marks: number | null;
  batch: string | null;
  course: string | null;
};

// ============================================================================
// View-based row types — future schema (migrations 16f–16i)
// ============================================================================
// Used when the performance views are deployed to Supabase. The action layer
// automatically falls back to table-based aggregation when PGRST205 indicates
// the views are not yet present.

export type ViewTrainerPerformanceRow = {
  trainer_user_id: string | null;
  trainer_name: string | null;
  total_batches: number | null;
  total_students: number | null;
  total_classes: number | null;
  attendance_records: number | null;
  present_count: number | null;
  absent_count: number | null;
  late_count: number | null;
  excused_count: number | null;
  total_assignments: number | null;
  assignment_submissions: number | null;
  average_assignment_marks: number | null;
  total_assessments: number | null;
  assessment_submissions: number | null;
  average_assessment_marks: number | null;
};

export type ViewBatchPerformanceRow = {
  batch_name: string | null;
  total_students: number | null;
  average_assignment_marks: number | null;
  average_assessment_marks: number | null;
};

export type ViewCoursePerformanceRow = {
  course_name: string | null;
  total_students: number | null;
  average_assignment_marks: number | null;
  average_assessment_marks: number | null;
};

export type ViewStudentPerformanceRow = {
  student_name: string | null;
  batch_name: string | null;
  average_assignment_marks: number | null;
  average_assessment_marks: number | null;
};

// ============================================================================
// Table-based queries — deployed schema
// ============================================================================

/**
 * Fetches all students.
 * Used for: total student count, per-batch student counts, course breakdown.
 */
export function getStudentsSummaryQuery(supabase: SupabaseClient) {
  return supabase
    .from("students")
    .select("id, name, username, course, batch, status");
}

/**
 * Fetches all batches ordered chronologically.
 * Used for: batch count, trend line (one point per batch), batch performance chart.
 */
export function getBatchesSummaryQuery(supabase: SupabaseClient) {
  return supabase
    .from("batches")
    .select("id, title, code, status, instructor_name, created_at")
    .order("created_at", { ascending: true });
}

/**
 * Fetches all assignments.
 * Used for: submission stats, score aggregation, top/weak performers, course scores.
 */
export function getAssignmentsSummaryQuery(supabase: SupabaseClient) {
  return supabase
    .from("assignments")
    .select(
      "id, student_id, title, status, score, max_score, obtained_marks, max_marks, batch, course"
    );
}

// ============================================================================
// View-based queries — future schema (automatic upgrade path)
// ============================================================================
// These functions target the Postgres views defined in migrations 16f–16i.
// The action layer calls these first. If Supabase returns PGRST205 (relation
// not found), the action falls back to the table-based queries above.

/**
 * Queries the trainer-level performance summary view.
 * Falls back to table aggregation if the view does not exist (PGRST205).
 */
export function getViewTrainerPerformanceSummary(
  supabase: SupabaseClient,
  userId: string
) {
  return supabase
    .from("vw_trainer_performance")
    .select(
      `trainer_user_id, trainer_name, total_batches, total_students,
       total_classes, attendance_records, present_count, absent_count,
       late_count, excused_count, total_assignments, assignment_submissions,
       average_assignment_marks, total_assessments, assessment_submissions,
       average_assessment_marks`
    )
    .eq("trainer_user_id", userId)
    .limit(1)
    .maybeSingle();
}

/**
 * Queries the batch performance view (used for trend + pie chart).
 * Falls back if the view does not exist.
 */
export function getViewBatchPerformance(
  supabase: SupabaseClient,
  userId: string
) {
  return supabase
    .from("vw_batch_performance")
    .select(
      "batch_name, total_students, average_assignment_marks, average_assessment_marks"
    )
    .eq("trainer_user_id", userId)
    .order("batch_name", { ascending: true })
    .limit(8);
}

/**
 * Queries the course performance view (subject breakdown bar chart).
 * Falls back if the view does not exist.
 */
export function getViewCoursePerformance(supabase: SupabaseClient) {
  return supabase
    .from("vw_course_performance")
    .select(
      "course_name, total_students, average_assignment_marks, average_assessment_marks"
    )
    .order("course_name", { ascending: true })
    .limit(6);
}

/**
 * Queries top-performing students from the student performance view.
 * Falls back if the view does not exist.
 */
export function getViewTopPerformers(
  supabase: SupabaseClient,
  userId: string
) {
  return supabase
    .from("vw_student_performance")
    .select(
      "student_name, batch_name, average_assignment_marks, average_assessment_marks"
    )
    .eq("trainer_user_id", userId)
    .order("average_assessment_marks", { ascending: false })
    .order("average_assignment_marks", { ascending: false })
    .limit(5);
}

/**
 * Queries at-risk students from the student performance view.
 * Falls back if the view does not exist.
 */
export function getViewWeakStudents(
  supabase: SupabaseClient,
  userId: string
) {
  return supabase
    .from("vw_student_performance")
    .select(
      "student_name, batch_name, average_assignment_marks, average_assessment_marks"
    )
    .eq("trainer_user_id", userId)
    .order("average_assessment_marks", { ascending: true })
    .order("average_assignment_marks", { ascending: true })
    .limit(5);
}
