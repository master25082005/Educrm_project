import type { SupabaseClient } from "@supabase/supabase-js";

// ─── Phase 1: List & KPIs ───────────────────────────────────────────────────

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
    .or("type.ilike.%notice%,type.ilike.%circular%,type.ilike.%alert%,type.ilike.%exam%,type.ilike.%holiday%")
    .order("created_at", { ascending: false });
}

export function buildNoticeKPIsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("announcements")
    .select("status, publish_date, publish_time, type")
    .eq("sender", trainerName)
    .or("type.ilike.%notice%,type.ilike.%circular%,type.ilike.%alert%,type.ilike.%exam%,type.ilike.%holiday%");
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

  // Allow integer/numeric or UUID ID matching
  if (/^\d+$/.test(noticeId)) {
    return query.eq("id", parseInt(noticeId, 10)).single();
  }
  return query.eq("id", noticeId).single();
}

export function buildNoticeAudienceQuery(supabase: SupabaseClient, noticeId: string) {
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
    .insert({
      ...noticeRow,
      type: noticeRow.type || "Notice"
    })
    .select("id")
    .single();
}

export function insertNoticeAudience(supabase: SupabaseClient, rows: any[]) {
  return Promise.resolve({ data: null, error: null });
}

export function buildNoticeFormOptionsQuery(supabase: SupabaseClient, trainerName: string) {
  return supabase
    .from("batches")
    .select("id, title, code, instructor_name");
}

export async function fetchAllCoursesQuery(supabase: SupabaseClient) {
  try {
    const { data: students, error } = await supabase
      .from("students")
      .select("course");

    if (error) {
      return { data: [], error: null };
    }

    const uniqueCourses = Array.from(
      new Set(
        (students || [])
          .map((s) => s.course)
          .filter(Boolean)
      )
    );

    const courses = uniqueCourses.map((c) => ({
      id: c,
      name: c
    }));

    return { data: courses, error: null };
  } catch (err: any) {
    return { data: [], error: null };
  }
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
    type?: string;
    target_audience?: string;
    status?: string;
    publish_date?: string | null;
    publish_time?: string | null;
    priority?: string;
  }
) {
  const query = supabase.from("announcements");
  if (/^\d+$/.test(noticeId)) {
    return query.update(updates).eq("id", parseInt(noticeId, 10));
  }
  return query.update(updates).eq("id", noticeId);
}

// ─── Phase 5: Delete Notice ───────────────────────────────────────────────────

export function getNoticeForDelete(supabase: SupabaseClient, noticeId: string) {
  const query = supabase
    .from("announcements")
    .select("id, sender, title");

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
  return Promise.resolve({ data: null, error: null });
}

export function deleteNoticeAudienceMappings(supabase: SupabaseClient, noticeId: string) {
  return Promise.resolve({ data: null, error: null });
}

export function softDeleteNotice(supabase: SupabaseClient, noticeId: string) {
  const query = supabase.from("announcements");
  if (/^\d+$/.test(noticeId)) {
    return query.delete().eq("id", parseInt(noticeId, 10));
  }
  return query.delete().eq("id", noticeId);
}
