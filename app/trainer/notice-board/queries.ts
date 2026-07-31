import type { SupabaseClient } from "@supabase/supabase-js";

export function buildNoticesListQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("notices")
    .select(`
      id,
      institution_id,
      created_by_user_id,
      title,
      content,
      status,
      published_at,
      expires_at,
      created_at,
      updated_at,
      users (
        full_name,
        roles (
          name
        )
      ),
      notice_audience (
        batch_id,
        batches (
          name
        ),
        course_id,
        courses (
          name
        ),
        department_id,
        departments (
          name
        )
      )
    `, { count: "exact" })
    .eq("created_by_user_id", trainerId)
    .is("deleted_at", null);
}

export function buildNoticeKPIsQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("notices")
    .select("status, published_at, expires_at")
    .eq("created_by_user_id", trainerId)
    .is("deleted_at", null);
}

// ─── Phase 2: Notice Details ─────────────────────────────────────────────────

/**
 * Fetches a single notice row by ID, including the creator's user record.
 * RLS ensures only the owning trainer can retrieve their own notices.
 */
export function buildNoticeDetailsQuery(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notices")
    .select(`
      id,
      institution_id,
      created_by_user_id,
      title,
      content,
      status,
      published_at,
      expires_at,
      created_at,
      updated_at,
      users (
        full_name,
        roles (
          name
        )
      )
    `)
    .eq("id", noticeId)
    .is("deleted_at", null)
    .single();
}

/**
 * Fetches all audience rows for a given notice, resolving the name
 * of the linked batch, course, or department via a JOIN.
 * Each row satisfies exactly one of batch_id / course_id / department_id
 * (enforced by chk_notice_target).
 */
export function buildNoticeAudienceQuery(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notice_audience")
    .select(`
      id,
      notice_id,
      batch_id,
      batches (
        id,
        name
      ),
      course_id,
      courses (
        id,
        name
      ),
      department_id,
      departments (
        id,
        name
      )
    `)
    .eq("notice_id", noticeId);
}

// ─── Phase 3: Create Notice ───────────────────────────────────────────────────

/**
 * Inserts a single notice row. The caller supplies the ID so it can be
 * used for storage paths before the insert is committed.
 */
export function insertNotice(supabase: SupabaseClient, noticeRow: {
  id: string;
  institution_id: string;
  created_by_user_id: string;
  title: string;
  content: string;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  expires_at: string | null;
}) {
  return supabase
    .from("notices")
    .insert(noticeRow)
    .select("id")
    .single();
}

/**
 * Bulk-inserts one row per audience target.
 * Each row has exactly one non-null FK (batch_id, course_id, or department_id)
 * matching the chk_notice_target constraint.
 */
export function insertNoticeAudience(supabase: SupabaseClient, rows: Array<{
  notice_id: string;
  batch_id: string | null;
  course_id: string | null;
  department_id: string | null;
}>) {
  return supabase.from("notice_audience").insert(rows);
}

/**
 * Fetches the trainer's batches and their linked courses for use in the
 * audience selector on the create form.
 */
export function buildNoticeFormOptionsQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("batches")
    .select(`
      id,
      name,
      courses (
        id,
        name
      )
    `)
    .eq("trainer_user_id", trainerId)
    .is("deleted_at", null);
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────────

/**
 * Fetches the minimal notice row needed to pre-fill the edit form.
 * Includes audience via notice_audience join for the read-only label.
 * RLS enforces created_by_user_id = auth.uid().
 */
export function buildNoticeForEditQuery(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notices")
    .select(`
      id,
      created_by_user_id,
      title,
      content,
      status,
      published_at,
      expires_at,
      notice_audience (
        batch_id,
        batches ( name ),
        course_id,
        courses ( name ),
        department_id,
        departments ( name )
      )
    `)
    .eq("id", noticeId)
    .is("deleted_at", null)
    .single();
}

/**
 * Updates the editable columns of a notice row.
 * Does NOT touch created_by_user_id, institution_id, or deleted_at.
 */
export function updateNoticeQuery(
  supabase: SupabaseClient,
  noticeId: string,
  updates: {
    title: string;
    content: string;
    status: "draft" | "published" | "archived";
    published_at: string | null;
    expires_at: string | null;
    updated_at: string;
  }
) {
  return supabase
    .from("notices")
    .update(updates)
    .eq("id", noticeId)
    .select("id")
    .single();
}

// ─── Phase 5: Delete Notice ───────────────────────────────────────────────────

/**
 * Fetches notice detail before deletion to verify existence, status, and ownership.
 */
export function getNoticeForDelete(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notices")
    .select("id, created_by_user_id, title, status")
    .eq("id", noticeId)
    .is("deleted_at", null)
    .single();
}

/**
 * Fetches notice attachments.
 * Since there is no notice_attachments table in the DB, this returns a promise
 * that resolves to an empty array to align with design expectations.
 */
export function getNoticeAttachments(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ data: [] as any[], error: null });
}

/**
 * Fetches notice audience mapping records.
 */
export function getNoticeAudienceMappings(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notice_audience")
    .select("id, notice_id, batch_id, course_id, department_id")
    .eq("notice_id", noticeId);
}

/**
 * Deletes notice attachments.
 * Since there is no notice_attachments table, this is a no-op that resolves immediately.
 */
export function deleteNoticeAttachments(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ error: null });
}

/**
 * Deletes notice audience mapping records.
 */
export function deleteNoticeAudienceMappings(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notice_audience")
    .delete()
    .eq("notice_id", noticeId);
}

/**
 * Soft deletes the notice by setting deleted_at to current time.
 */
export function softDeleteNotice(supabase: SupabaseClient, noticeId: string) {
  return supabase
    .from("notices")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq("id", noticeId)
    .select("id")
    .single();
}

