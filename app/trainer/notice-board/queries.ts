import type { SupabaseClient } from "@supabase/supabase-js";

export function buildNoticesListQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("announcements")
    .select(`
      id,
      title,
      content,
      type,
      target_audience,
      status,
      publish_date,
      publish_time,
      pin_to_top,
      priority,
      sender,
      is_new,
      created_at
    `, { count: "exact" })
    .eq("sender", trainerName)
    .order("created_at", { ascending: false });
}

export function buildNoticeKPIsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("announcements")
    .select("status, publish_date, publish_time")
    .eq("sender", trainerName);
}

// ─── Phase 2: Notice Details ─────────────────────────────────────────────────

export function buildNoticeDetailsQuery(supabase: SupabaseClient, noticeId: string) {
  const query = supabase
    .from("announcements")
    .select(`
      id,
      title,
      content,
      type,
      target_audience,
      status,
      publish_date,
      publish_time,
      pin_to_top,
      priority,
      sender,
      is_new,
      created_at
    `);

  // Allow integer ID matching
  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).single();
  }
  return query.eq("id", noticeId).single();
}

export function buildNoticeAudienceQuery(supabase: SupabaseClient, noticeId: string) {
  // announcements table doesn't have a separate audience join table.
  // We resolve the audience directly in the mapper from the target_audience column.
  // Return a resolved promise to avoid DB schema errors.
  return Promise.resolve({ data: [] as any[], error: null });
}

// ─── Phase 3: Create Notice ───────────────────────────────────────────────────

export function insertNotice(supabase: SupabaseClient, noticeRow: {
  title: string;
  content: string;
  type: string;
  target_audience: string;
  status: string;
  publish_date: string | null;
  publish_time: string | null;
  sender: string;
  pin_to_top: boolean;
  priority: string;
  is_new: boolean;
}) {
  return supabase
    .from("announcements")
    .insert(noticeRow)
    .select("id")
    .single();
}

export function insertNoticeAudience(supabase: SupabaseClient, rows: any[]) {
  // No-op since audience table doesn't exist
  return Promise.resolve({ data: null, error: null });
}

export function buildNoticeFormOptionsQuery(supabase: SupabaseClient, trainerName: string) {
  // Fetch the trainer's batches to populate selection options
  return supabase
    .from("batches")
    .select("id, title")
    .eq("instructor_name", trainerName);
}

export function fetchAllCoursesQuery(supabase: SupabaseClient) {
  return supabase
    .from("courses")
    .select("id, name");
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────────

export function buildNoticeForEditQuery(supabase: SupabaseClient, noticeId: string) {
  const query = supabase
    .from("announcements")
    .select(`
      id,
      title,
      content,
      type,
      target_audience,
      status,
      publish_date,
      publish_time,
      pin_to_top,
      priority,
      sender,
      is_new,
      created_at
    `);

  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).single();
  }
  return query.eq("id", noticeId).single();
}

export function updateNoticeQuery(
  supabase: SupabaseClient,
  noticeId: string,
  updates: {
    title: string;
    content: string;
    status: string;
    publish_date: string | null;
    publish_time: string | null;
    target_audience?: string;
  }
) {
  const query = supabase.from("announcements").update(updates);
  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).select("id").single();
  }
  return query.eq("id", noticeId).select("id").single();
}

// ─── Phase 5: Delete Notice ───────────────────────────────────────────────────

export function getNoticeForDelete(supabase: SupabaseClient, noticeId: string) {
  const query = supabase
    .from("announcements")
    .select("id, sender, title, status");

  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).single();
  }
  return query.eq("id", noticeId).single();
}

export function getNoticeAttachments(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ data: [] as any[], error: null });
}

export function getNoticeAudienceMappings(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ data: [] as any[], error: null });
}

export function deleteNoticeAttachments(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ error: null });
}

export function deleteNoticeAudienceMappings(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ error: null });
}

export function softDeleteNotice(supabase: SupabaseClient, noticeId: string) {
  // Announcements doesn't support soft delete (no deleted_at column).
  // We perform a hard delete instead.
  const query = supabase.from("announcements").delete();
  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).select("id").single();
  }
  return query.eq("id", noticeId).select("id").single();
}
