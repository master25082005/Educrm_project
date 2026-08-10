import type { SupabaseClient } from "@supabase/supabase-js";

export function buildAssignmentsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("assignments")
    .select(`
      id,
      title,
      description,
      status,
      total_marks,
      due_at,
      created_at,
      classes!inner (
        id,
        title,
        batches!inner (
          id,
          title,
          batch_students (
            student_id,
            is_active
          )
        )
      ),
      assignment_submissions (
        id,
        marks_obtained,
        submitted_at
      )
    `)
    .eq("classes.batches.instructor_name", trainerName)
    .is("deleted_at", null);
}

export function buildAssignmentKPIsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("assignments")
    .select(`
      status,
      due_at,
      classes!inner (
        id,
        batches!inner (
          id,
          instructor_name
        )
      ),
      assignment_submissions (
        id,
        marks_obtained
      )
    `)
    .eq("classes.batches.instructor_name", trainerName)
    .is("deleted_at", null);
}

export function buildAssignmentFiltersQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("classes")
    .select(`
      id,
      title,
      batches!inner (
        id,
        title,
        instructor_name
      )
    `)
    .eq("batches.instructor_name", trainerName)
    .is("deleted_at", null);
}

export function buildAssignmentStatsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("assignments")
    .select(`
      id,
      title,
      classes!inner (
        id,
        batches!inner (
          id,
          instructor_name,
          batch_students ( student_id, is_active )
        )
      ),
      assignment_submissions (
        id
      )
    `)
    .eq("classes.batches.instructor_name", trainerName)
    .is("deleted_at", null);
}

export function buildAssignmentDetailsQuery(supabase: SupabaseClient, assignmentId: string) {
  return supabase
    .from("assignments")
    .select(`
      id,
      class_id,
      title,
      description,
      status,
      total_marks,
      due_at,
      created_at,
      classes!inner (
        id,
        title,
        batches!inner (
          id,
          title
        )
      )
    `)
    .eq("id", assignmentId)
    .is("deleted_at", null)
    .single();
}

export function buildAssignmentAttachmentsQuery(supabase: SupabaseClient, assignmentId: string) {
  return supabase
    .from("assignment_attachments")
    .select(`
      id,
      file_name,
      file_path,
      mime_type,
      file_size
    `)
    .eq("assignment_id", assignmentId);
}

export function buildAssignmentSubmissionSummaryQuery(supabase: SupabaseClient, assignmentId: string, batchId: string) {
  const studentsPromise = supabase
    .from("batch_students")
    .select("student_id", { count: "exact", head: true })
    .eq("batch_id", batchId)
    .eq("is_active", true);

  const submissionsPromise = supabase
    .from("assignment_submissions")
    .select("id", { count: "exact", head: true })
    .eq("assignment_id", assignmentId);

  const gradedPromise = supabase
    .from("assignment_submissions")
    .select("id", { count: "exact", head: true })
    .eq("assignment_id", assignmentId)
    .not("marks_obtained", "is", null);

  return Promise.all([studentsPromise, submissionsPromise, gradedPromise]);
}

export function buildAssignmentStudentListQuery(supabase: SupabaseClient, assignmentId: string, batchId: string) {
  return supabase
    .from("batch_students")
    .select(`
      student_id,
      students!inner (
        id,
        roll_number,
        student_profiles!inner (
          users!inner ( id, full_name, profile_photo_path )
        ),
        assignment_submissions (
          id,
          submitted_at,
          marks_obtained,
          assignment_id
        )
      )
    `)
    .eq("batch_id", batchId)
    .eq("is_active", true)
    .eq("students.assignment_submissions.assignment_id", assignmentId);
}

export function insertAssignment(supabase: SupabaseClient, row: any) {
  return supabase
    .from("assignments")
    .insert([row])
    .select("id")
    .single();
}

export function insertAssignmentAttachments(supabase: SupabaseClient, rows: any[]) {
  return supabase
    .from("assignment_attachments")
    .insert(rows);
}

export function verifyClassOwnership(supabase: SupabaseClient, classId: string, trainerName: string) {
  return supabase
    .from("classes")
    .select("id, title, batches!inner(instructor_name)")
    .eq("id", classId)
    .eq("batches.instructor_name", trainerName)
    .single();
}

export function updateAssignmentRow(supabase: SupabaseClient, id: string, row: any) {
  return supabase
    .from("assignments")
    .update(row)
    .eq("id", id);
}

export function deleteAssignmentAttachments(supabase: SupabaseClient, ids: string[]) {
  return supabase
    .from("assignment_attachments")
    .delete()
    .in("id", ids);
}
