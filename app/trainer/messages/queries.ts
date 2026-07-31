import type { SupabaseClient } from "@supabase/supabase-js";

export function buildConversationsListQuery(supabase: SupabaseClient, userId: string) {
  return supabase
    .from("conversations")
    .select(`
      id,
      conversation_type,
      title,
      description,
      created_at,
      updated_at,
      conversation_members!inner (
        user_id
      ),
      messages (
        content,
        message_type,
        created_at
      )
    `, { count: "exact" })
    .eq("conversation_members.user_id", userId)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .order("created_at", { foreignTable: "messages", ascending: false })
    .limit(1, { foreignTable: "messages" });
}

export function buildConversationDetailsQuery(supabase: SupabaseClient, conversationId: string) {
  return supabase
    .from("conversations")
    .select("id, conversation_type, title, description, created_at, updated_at")
    .eq("id", conversationId)
    .is("deleted_at", null)
    .single();
}

export function buildConversationMembershipCheckQuery(supabase: SupabaseClient, conversationId: string, userId: string) {
  return supabase
    .from("conversation_members")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .is("left_at", null);
}

export function buildConversationMessagesQuery(supabase: SupabaseClient, conversationId: string) {
  return supabase
    .from("messages")
    .select(`
      id,
      conversation_id,
      sender_user_id,
      message_type,
      content,
      created_at,
      users (
        id,
        full_name
      ),
      message_attachments (
        id,
        file_name,
        file_path,
        mime_type,
        file_size
      )
    `)
    .eq("conversation_id", conversationId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
}

// Phase 3 Inserts
export function insertConversation(supabase: SupabaseClient, row: {
  title: string;
  description?: string;
  conversation_type: "direct" | "group";
  created_by_user_id: string;
}) {
  return supabase
    .from("conversations")
    .insert([row])
    .select("id")
    .single();
}

export function insertConversationMembers(supabase: SupabaseClient, rows: Array<{
  conversation_id: string;
  user_id: string;
}>) {
  return supabase
    .from("conversation_members")
    .insert(rows);
}

export function insertMessage(supabase: SupabaseClient, row: {
  conversation_id: string;
  sender_user_id: string;
  message_type: "text" | "image" | "file" | "system";
  content: string;
}) {
  return supabase
    .from("messages")
    .insert([row])
    .select("id, created_at")
    .single();
}

export function insertMessageAttachment(supabase: SupabaseClient, row: {
  message_id: string;
  file_name: string;
  file_path: string;
  mime_type?: string;
  file_size?: number;
}) {
  return supabase
    .from("message_attachments")
    .insert([row])
    .select("id")
    .single();
}

// Recipient lookup options
export function buildTrainerBatchesQuery(supabase: SupabaseClient, trainerUserId: string) {
  // Finds batches where teacher_id matches
  return supabase
    .from("batches")
    .select("id, name")
    .eq("trainer_user_id", trainerUserId);
}

export function buildTrainerStudentsQuery(supabase: SupabaseClient, trainerUserId: string) {
  // Returns all students enrolled under the trainer's batches
  return supabase
    .from("students")
    .select(`
      id,
      user_id,
      first_name,
      last_name,
      batch_students!inner (
        batches!inner (
          trainer_user_id
        )
      )
    `)
    .eq("batch_students.batches.trainer_user_id", trainerUserId);
}

export function buildInstitutionStaffQuery(supabase: SupabaseClient, institutionId: string, trainerUserId: string) {
  // Returns all trainers/administrators inside the institution (except current user)
  return supabase
    .from("users")
    .select(`
      id,
      full_name,
      roles!inner (
        name
      )
    `)
    .eq("institution_id", institutionId)
    .neq("id", trainerUserId)
    .in("roles.name", ["trainer", "institute_admin", "super_admin"]);
}

export function buildBatchStudentsUserIdsQuery(supabase: SupabaseClient, batchIds: string[]) {
  // Resolves student profile user IDs from target batches
  return supabase
    .from("batch_students")
    .select(`
      student_id,
      students!inner (
        user_id
      )
    `)
    .in("batch_id", batchIds);
}
