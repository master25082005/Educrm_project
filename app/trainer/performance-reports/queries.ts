import type { SupabaseClient } from "@supabase/supabase-js";

function getPerformanceFieldSelection() {
  return `
    trainer_user_id,
    trainer_name,
    total_batches,
    total_students,
    total_classes,
    attendance_records,
    present_count,
    absent_count,
    late_count,
    excused_count,
    total_assignments,
    assignment_submissions,
    average_assignment_marks,
    total_assessments,
    assessment_submissions,
    average_assessment_marks
  `;
}

export function getPerformanceSummaryQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_trainer_performance")
    .select(getPerformanceFieldSelection())
    .eq("trainer_user_id", userId)
    .limit(1)
    .maybeSingle();
}

export function getPerformanceTrendQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_batch_performance")
    .select(`
      batch_id,
      batch_name,
      total_students,
      average_assignment_marks,
      average_assessment_marks
    `)
    .eq("trainer_user_id", userId)
    .order("batch_name", { ascending: true })
    .limit(6);
}

export function getBatchPerformanceQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_batch_performance")
    .select(`
      batch_name,
      total_students,
      average_assignment_marks,
      average_assessment_marks
    `)
    .eq("trainer_user_id", userId)
    .order("batch_name", { ascending: true })
    .limit(8);
}

export function getCoursePerformanceQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_course_performance")
    .select(`
      course_name,
      total_students,
      average_assignment_marks,
      average_assessment_marks
    `)
    .order("course_name", { ascending: true })
    .limit(6);
}

export function getTopPerformersQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_student_performance")
    .select(`
      student_name,
      batch_name,
      average_assignment_marks,
      average_assessment_marks,
      student_id
    `)
    .eq("trainer_user_id", userId)
    .order("average_assessment_marks", { ascending: false })
    .order("average_assignment_marks", { ascending: false })
    .limit(5);
}

export function getWeakStudentsQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("vw_student_performance")
    .select(`
      student_name,
      batch_name,
      average_assignment_marks,
      average_assessment_marks
    `)
    .eq("trainer_user_id", userId)
    .order("average_assessment_marks", { ascending: true })
    .order("average_assignment_marks", { ascending: true })
    .limit(5);
}
