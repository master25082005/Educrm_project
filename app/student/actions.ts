'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getStudentOrThrow, StudentContext } from "@/lib/auth/studentAuth";

// ─────────────────────────────────────────────────────────
// INTERNAL: resolve student context (DRY helper)
// ─────────────────────────────────────────────────────────
async function resolveStudent(): Promise<StudentContext> {
  const supabase = await createSupabaseServerClient();
  return getStudentOrThrow(supabase);
}

// ─────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────
// INTERNAL: resolve student identifiers (DRY helper)
// ─────────────────────────────────────────────────────────
async function getStudentIdentifiers(supabase: any) {
  const ctx = await getStudentOrThrow(supabase);
  const ids = [
    ctx.studentUsername,
    ctx.student?.email,
    ctx.student?.id ? String(ctx.student.id) : null,
    ctx.email,
    ctx.authUserId
  ].filter(Boolean) as string[];
  return { ctx, studentIdentifiers: ids };
}

// ─────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────
export async function fetchStudentDashboardData() {
  try {
    const supabase = await createSupabaseServerClient();
    const { ctx, studentIdentifiers } = await getStudentIdentifiers(supabase);

    const annosRes = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(3);

    if (studentIdentifiers.length === 0) {
      return {
        studentUsername: null,
        enrolledCourses: [],
        pendingAssignments: [],
        dueFee: [],
        recentPayments: [],
        announcements: annosRes.data ?? [],
        attendanceRecords: [],
        error: null,
      };
    }

    const [
      enrolledRes,
      assignmentsRes,
      feesRes,
      paymentsRes,
      attendanceRes,
    ] = await Promise.all([
      supabase
        .from("enrolled_courses")
        .select("*, batch:batches(*)")
        .in("student_id", studentIdentifiers),
      supabase
        .from("assignments")
        .select("*")
        .in("student_id", studentIdentifiers)
        .eq("status", "Pending"),
      supabase
        .from("fee_invoices")
        .select("*")
        .in("student_id", studentIdentifiers)
        .in("status", ["Due Soon", "Overdue"]),
      supabase
        .from("fee_invoices")
        .select("*")
        .in("student_id", studentIdentifiers)
        .eq("status", "Paid")
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("attendance_records")
        .select("status")
        .in("student_id", studentIdentifiers),
    ]);

    return {
      studentUsername: ctx.studentUsername,
      enrolledCourses: enrolledRes.data ?? [],
      pendingAssignments: assignmentsRes.data ?? [],
      dueFee: feesRes.data ?? [],
      recentPayments: paymentsRes.data ?? [],
      announcements: annosRes.data ?? [],
      attendanceRecords: attendanceRes.data ?? [],
      error: null,
    };
  } catch (err: any) {
    console.error("[fetchStudentDashboardData]", err);
    return {
      studentUsername: null,
      enrolledCourses: [],
      pendingAssignments: [],
      dueFee: [],
      recentPayments: [],
      announcements: [],
      attendanceRecords: [],
      error: err.message as string,
    };
  }
}

// ─────────────────────────────────────────────────────────
// MY COURSES
// ─────────────────────────────────────────────────────────
export async function fetchStudentCourses() {
  try {
    const supabase = await createSupabaseServerClient();
    const { ctx, studentIdentifiers } = await getStudentIdentifiers(supabase);

    if (studentIdentifiers.length === 0) {
      return { studentUsername: null, courses: [], error: null };
    }

    const { data, error } = await supabase
      .from("enrolled_courses")
      .select("*, batch:batches(*)")
      .in("student_id", studentIdentifiers);

    if (error) throw error;
    return { studentUsername: ctx.studentUsername, courses: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentCourses]", err);
    return { studentUsername: null, courses: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// ASSIGNMENTS
// ─────────────────────────────────────────────────────────
export async function fetchStudentAssignments() {
  try {
    const supabase = await createSupabaseServerClient();
    const ctx = await getStudentOrThrow(supabase);
    const studentUsername = ctx.studentUsername;
    const studentBatch = ctx.student?.batch;
    const studentCourse = ctx.student?.course;

    // Fetch assignments for student_id OR for student's batch/course
    let query = supabase.from("assignments").select("*");
    if (studentUsername && studentBatch) {
      query = query.or(`student_id.eq.${studentUsername},and(student_id.is.null,batch.eq."${studentBatch}")`);
    } else if (studentUsername) {
      query = query.or(`student_id.eq.${studentUsername},student_id.is.null`);
    }

    const { data: assignmentsData, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;

    // Fetch submissions from student_assignment_submissions
    let submissions: any[] = [];
    if (studentUsername) {
      const { data: subData } = await supabase
        .from("student_assignment_submissions")
        .select("*")
        .eq("student_id", studentUsername);
      submissions = subData || [];
    }

    const subMap = new Map<string, any>();
    submissions.forEach((s) => {
      subMap.set(String(s.assignment_id), s);
    });

    const merged = (assignmentsData || []).map((a: any) => {
      const sub = subMap.get(String(a.id));
      if (sub) {
        return {
          ...a,
          status: sub.status || "Submitted",
          submitted_at: sub.submitted_at || sub.created_at,
          submission_file_url: sub.file_url,
          submission_file_name: sub.file_name,
          submission_remarks: sub.remarks,
          score: sub.score || a.score || "-",
          grade: sub.grade || a.grade,
          feedback: sub.feedback || a.feedback,
        };
      }
      return a;
    });

    return { studentUsername, studentBatch, studentCourse, assignments: merged, error: null };
  } catch (err: any) {
    console.error("[fetchStudentAssignments]", err);
    return { studentUsername: null, assignments: [], error: err.message as string };
  }
}

export async function submitAssignment(assignmentId: string) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data: existing } = await supabase
      .from("assignments")
      .select("id, student_id")
      .eq("id", assignmentId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Assignment not found.");
    }

    const { error } = await supabase
      .from("assignments")
      .update({ status: "Submitted", submitted_at: new Date().toISOString() })
      .eq("id", assignmentId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("[submitAssignment]", err);
    return { success: false, error: err.message as string };
  }
}

export async function submitStudentAssignmentUpload(payload: {
  assignmentId: string;
  fileUrl: string;
  fileName: string;
  remarks?: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    const ctx = await getStudentOrThrow(supabase);
    const studentUsername = ctx.studentUsername || String(ctx.authUserId);
    const instituteId = ctx.userProfile.institute_id || null;

    if (!payload.assignmentId || !payload.fileUrl || !payload.fileName) {
      throw new Error("Assignment ID, file URL, and file name are required.");
    }

    // Insert or update submission record
    const { data: subData, error: subErr } = await supabase
      .from("student_assignment_submissions")
      .upsert(
        [
          {
            assignment_id: payload.assignmentId,
            student_id: studentUsername,
            institute_id: instituteId,
            file_url: payload.fileUrl,
            file_name: payload.fileName,
            remarks: payload.remarks || null,
            submitted_at: new Date().toISOString(),
            status: "Submitted",
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: "assignment_id,student_id" }
      )
      .select()
      .single();

    if (subErr) {
      console.warn("Supabase submission upsert notice:", subErr);
      // Fallback insert without onConflict
      await supabase.from("student_assignment_submissions").insert([
        {
          assignment_id: payload.assignmentId,
          student_id: studentUsername,
          institute_id: instituteId,
          file_url: payload.fileUrl,
          file_name: payload.fileName,
          remarks: payload.remarks || null,
          submitted_at: new Date().toISOString(),
          status: "Submitted",
        },
      ]);
    }

    // Also update parent assignment status to Submitted
    await supabase
      .from("assignments")
      .update({ status: "Submitted", submitted_at: new Date().toISOString() })
      .eq("id", payload.assignmentId);

    return { success: true, submission: subData, error: null };
  } catch (err: any) {
    console.error("[submitStudentAssignmentUpload]", err);
    return { success: false, submission: null, error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// ATTENDANCE
// ─────────────────────────────────────────────────────────
export async function fetchStudentAttendance() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("attendance_records")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, records: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentAttendance]", err);
    return { studentUsername: null, records: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// BATCH SCHEDULE
// ─────────────────────────────────────────────────────────
export async function fetchStudentBatchSchedule() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data: enrolled } = await supabase
      .from("enrolled_courses")
      .select("batch_id")
      .eq("student_id", studentUsername);

    const batchIds = (enrolled ?? []).map((e: any) => e.batch_id).filter(Boolean);

    if (batchIds.length === 0) {
      return { studentUsername, batches: [], error: null };
    }

    const { data, error } = await supabase
      .from("batches")
      .select("*")
      .in("id", batchIds)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, batches: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentBatchSchedule]", err);
    return { studentUsername: null, batches: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// FEE INVOICES
// ─────────────────────────────────────────────────────────
export async function fetchStudentFeeInvoices() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("fee_invoices")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, invoices: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentFeeInvoices]", err);
    return { studentUsername: null, invoices: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// CERTIFICATES
// ─────────────────────────────────────────────────────────
export async function fetchStudentCertificates() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, certificates: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentCertificates]", err);
    return { studentUsername: null, certificates: [], error: err.message as string };
  }
}

export async function addStudentCertificate(payload: {
  title: string;
  issuer: string;
  category: string;
  issued_date: string;
  credential_id: string;
  status: string;
  logo_text: string;
  logo_bg: string;
  logo_color: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("certificates")
      .insert({ ...payload, student_id: studentUsername })
      .select()
      .single();

    if (error) throw error;
    return { certificate: data, error: null };
  } catch (err: any) {
    console.error("[addStudentCertificate]", err);
    return { certificate: null, error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// FEEDBACK
// ─────────────────────────────────────────────────────────
export async function fetchStudentFeedback() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("feedback")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, feedbacks: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentFeedback]", err);
    return { studentUsername: null, feedbacks: [], error: err.message as string };
  }
}

export async function submitStudentFeedback(payload: {
  title: string;
  description: string;
  category: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("feedback")
      .insert([{ ...payload, student_id: studentUsername, status: "Under Review" }])
      .select()
      .single();

    if (error) throw error;
    return { feedback: data, error: null };
  } catch (err: any) {
    console.error("[submitStudentFeedback]", err);
    return { feedback: null, error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// DOCUMENTS
// ─────────────────────────────────────────────────────────
export async function fetchStudentDocuments() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("student_documents")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, documents: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentDocuments]", err);
    return { studentUsername: null, documents: [], error: err.message as string };
  }
}

export async function uploadStudentDocument(payload: Record<string, unknown>) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("student_documents")
      .insert([{ ...payload, student_id: studentUsername }])
      .select()
      .single();

    if (error) throw error;
    return { document: data, error: null };
  } catch (err: any) {
    console.error("[uploadStudentDocument]", err);
    return { document: null, error: err.message as string };
  }
}

export async function deleteStudentDocument(documentId: string) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    // Verify ownership before deleting
    const { error } = await supabase
      .from("student_documents")
      .delete()
      .eq("id", documentId)
      .eq("student_id", studentUsername);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("[deleteStudentDocument]", err);
    return { success: false, error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// INTERNSHIP
// ─────────────────────────────────────────────────────────
export async function fetchStudentInternships() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("internships")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, internships: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentInternships]", err);
    return { studentUsername: null, internships: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// PLACEMENT
// ─────────────────────────────────────────────────────────
export async function fetchStudentPlacements() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("placements")
      .select("*")
      .eq("student_id", studentUsername)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, placements: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentPlacements]", err);
    return { studentUsername: null, placements: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// SCHOLARSHIPS
// ─────────────────────────────────────────────────────────
export async function fetchStudentScholarships() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("scholarships")
      .select("*")
      .or(`student_id.eq.${studentUsername},student_id.is.null`);

    if (error) throw error;
    return { studentUsername, scholarships: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentScholarships]", err);
    return { studentUsername: null, scholarships: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// SUPPORT TICKETS
// ─────────────────────────────────────────────────────────
export async function fetchStudentSupportTickets() {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("support_tickets")
      .select("*")
      .or(`student_id.eq.${studentUsername},student_id.is.null`)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { studentUsername, tickets: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudentSupportTickets]", err);
    return { studentUsername: null, tickets: [], error: err.message as string };
  }
}

export async function createSupportTicket(payload: {
  subject: string;
  description: string;
  category: string;
  priority: string;
  ticket_number: string;
  requester_name: string;
  institute_name: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("support_tickets")
      .insert([{ ...payload, student_id: studentUsername, status: "Open" }])
      .select()
      .single();

    if (error) throw error;
    return { ticket: data, error: null };
  } catch (err: any) {
    console.error("[createSupportTicket]", err);
    return { ticket: null, error: err.message as string };
  }
}

export async function updateTicketStatus(ticketNumber: string, newStatus: string) {
  try {
    const supabase = await createSupabaseServerClient();
    const { studentUsername } = await getStudentOrThrow(supabase);

    // Verify ticket belongs to this student before updating
    const { error } = await supabase
      .from("support_tickets")
      .update({ status: newStatus })
      .eq("ticket_number", ticketNumber)
      .eq("student_id", studentUsername);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("[updateTicketStatus]", err);
    return { success: false, error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// STUDY MATERIALS  (global table — no student filter)
// ─────────────────────────────────────────────────────────
export async function fetchStudyMaterials() {
  try {
    // Still verify the caller is an authenticated, active Student
    const supabase = await createSupabaseServerClient();
    await getStudentOrThrow(supabase); // throws if not authenticated student

    const { data, error } = await supabase
      .from("study_materials")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { materials: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchStudyMaterials]", err);
    return { materials: [], error: err.message as string };
  }
}

// ─────────────────────────────────────────────────────────
// ANNOUNCEMENTS  (global table — no student filter)
// ─────────────────────────────────────────────────────────
export async function fetchAnnouncements() {
  try {
    const supabase = await createSupabaseServerClient();
    await getStudentOrThrow(supabase);

    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { announcements: data ?? [], error: null };
  } catch (err: any) {
    console.error("[fetchAnnouncements]", err);
    return { announcements: [], error: err.message as string };
  }
}
