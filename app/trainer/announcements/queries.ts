import type { SupabaseClient } from "@supabase/supabase-js";

export function buildAnnouncementsListQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("announcements")
    .select(`
      id,
      title,
      content,
      announcement_type,
      status,
      published_at,
      expires_at,
      created_at,
      updated_at,
      created_by_user_id,
      announcement_audience (
        id,
        department_id,
        course_id,
        batch_id,
        courses (id, name),
        batches (id, name)
      )
    `, { count: "exact" })
    .eq("created_by_user_id", trainerId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
}

export function buildAnnouncementsKPIsQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("announcements")
    .select("id, status, published_at, expires_at")
    .eq("created_by_user_id", trainerId)
    .is("deleted_at", null);
}

export function buildAnnouncementDetailsQuery(supabase: SupabaseClient, id: string) {
  return supabase
    .from("announcements")
    .select(`
      id,
      title,
      content,
      announcement_type,
      status,
      published_at,
      expires_at,
      created_at,
      updated_at,
      created_by_user_id
    `)
    .eq("id", id)
    .is("deleted_at", null)
    .single();
}

export function buildAnnouncementAudienceQuery(supabase: SupabaseClient, id: string) {
  return supabase
    .from("announcement_audience")
    .select(`
      id,
      department_id,
      course_id,
      batch_id,
      courses (id, name),
      batches (id, name)
    `)
    .eq("announcement_id", id);
}

export function buildTrainerBatchesWithCoursesQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("batches")
    .select(`
      id,
      name,
      courses!inner (
        id,
        name
      )
    `)
    .eq("trainer_user_id", trainerId)
    .is("deleted_at", null);
}

export function insertAnnouncement(supabase: SupabaseClient, announcementRow: any) {
  return supabase
    .from("announcements")
    .insert(announcementRow)
    .select("id")
    .single();
}

export function insertAnnouncementAudience(supabase: SupabaseClient, audienceRows: any[]) {
  return supabase
    .from("announcement_audience")
    .insert(audienceRows);
}

export function updateAnnouncement(supabase: SupabaseClient, id: string, announcementRow: any) {
  return supabase
    .from("announcements")
    .update(announcementRow)
    .eq("id", id)
    .select("id")
    .single();
}

export function deleteAnnouncementAudienceAll(supabase: SupabaseClient, announcementId: string) {
  return supabase
    .from("announcement_audience")
    .delete()
    .eq("announcement_id", announcementId);
}

export function deleteAnnouncementAudienceRows(
  supabase: SupabaseClient,
  announcementId: string,
  audienceIds: string[]
) {
  return supabase
    .from("announcement_audience")
    .delete()
    .eq("announcement_id", announcementId)
    .or(`batch_id.in.(${audienceIds.join(",")}),course_id.in.(${audienceIds.join(",")})`);
}

export function softDeleteAnnouncement(supabase: SupabaseClient, id: string) {
  return supabase
    .from("announcements")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
}
