"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { 
  buildConversationsListQuery,
  buildConversationDetailsQuery,
  buildConversationMembershipCheckQuery,
  buildConversationMessagesQuery,
  insertConversation,
  insertConversationMembers,
  insertMessage,
  insertMessageAttachment,
  buildTrainerBatchesQuery,
  buildTrainerStudentsQuery,
  buildInstitutionStaffQuery,
  buildBatchStudentsUserIdsQuery
} from "./queries";
import { 
  mapConversationListItem, 
  mapConversationMessage,
  formatActivityTime
} from "./mapper";
import { 
  validateMessagesFilters, 
  validateConversationId, 
  validateConversationInput, 
  validateMessageAttachments 
} from "./validation";
import { 
  MessagesFilterOptions, 
  MessagesListResult, 
  ConversationThreadResult, 
  ConversationType,
  CreateConversationResult,
  SendMessageResult,
  MessageOptionsResult,
  OptionItem,
  MessageListItem
} from "./types";

function translateMessagesError(error: any): string {
  if (!error) return "Unknown database error occurred.";
  if (error.code === "42501") {
    return "Permission Denied: Missing row level security (RLS) policies for conversations or membership creation.";
  }
  return error.message || "An unexpected system error occurred.";
}

export async function getTrainerConversationsList(
  options: MessagesFilterOptions = {}
): Promise<MessagesListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, conversations: [], totalCount: 0, error: "Unauthorized access." };
    }

    const sanitized = validateMessagesFilters(options);
    let query = buildConversationsListQuery(supabase, user.id);

    // Apply database-side search matching
    if (sanitized.search) {
      query = query.ilike("title", `%${sanitized.search}%`);
    }

    // Apply offset range pagination
    const page = sanitized.page ?? 1;
    const limit = sanitized.limit ?? 10;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) throw error;

    const conversations = (data ?? []).map(mapConversationListItem);

    return {
      success: true,
      conversations,
      totalCount: count ?? 0
    };
  } catch (err: any) {
    console.error("Error in getTrainerConversationsList Server Action:", err);
    return {
      success: false,
      conversations: [],
      totalCount: 0,
      error: translateMessagesError(err)
    };
  }
}

export async function getConversationThread(
  conversationId: string
): Promise<ConversationThreadResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    if (!validateConversationId(conversationId)) {
      return { success: false, error: "Invalid conversation ID format." };
    }

    // 1. Verify conversation membership
    const { data: membership, error: membershipErr } = await buildConversationMembershipCheckQuery(
      supabase,
      conversationId,
      user.id
    );

    if (membershipErr || !membership || membership.length === 0) {
      return { success: false, error: "Access denied. You are not a member of this conversation." };
    }

    // 2. Fetch conversation details
    const { data: details, error: detailsErr } = await buildConversationDetailsQuery(supabase, conversationId);
    if (detailsErr || !details) {
      console.error("Failed to load conversation details:", detailsErr);
      return { success: false, error: "Conversation not found." };
    }

    // 3. Fetch ordered messages
    const { data: messagesRaw, error: messagesErr } = await buildConversationMessagesQuery(supabase, conversationId);
    if (messagesErr) throw messagesErr;

    // 4. Generate signed URLs for attachments in this conversation
    const signedUrls: Record<string, string> = {};
    for (const msg of (messagesRaw || [])) {
      const attachments = msg.message_attachments || [];
      for (const att of attachments) {
        if (att.file_path) {
          const { data: signedData, error: signedErr } = await supabase.storage
            .from("message-attachments")
            .createSignedUrl(att.file_path, 3600); // 1 hour token expiration
          
          if (!signedErr && signedData?.signedUrl) {
            signedUrls[att.id] = signedData.signedUrl;
          } else {
            console.error("Failed to generate signed download token for attachment:", att.file_path, signedErr);
          }
        }
      }
    }

    // 5. Map messages into UI list items
    const messages = (messagesRaw || []).map((msg: any) => 
      mapConversationMessage(msg, user.id, signedUrls)
    );

    const convType: ConversationType = details.conversation_type === "group" ? "group" : "direct";

    return {
      success: true,
      data: {
        id: details.id,
        title: details.title || "Conversation",
        type: convType,
        description: details.description || null,
        lastActivity: formatActivityTime(details.updated_at || details.created_at),
        messages
      }
    };

  } catch (err: any) {
    console.error("Error in getConversationThread Server Action:", err);
    return {
      success: false,
      error: translateMessagesError(err)
    };
  }
}

export async function getTrainerMessageOptions(): Promise<MessageOptionsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { batches: [], classes: [], students: [], staff: [] };
    }

    // Retrieve Trainer profile to find institution context
    const { data: profile } = await supabase
      .from("trainer_profiles")
      .select("institution_id")
      .eq("user_id", user.id)
      .single();

    const institutionId = profile?.institution_id;

    // Load Option groups in parallel
    const [batchesRes, studentsRes, staffRes] = await Promise.all([
      buildTrainerBatchesQuery(supabase, user.id),
      buildTrainerStudentsQuery(supabase, user.id),
      institutionId ? buildInstitutionStaffQuery(supabase, institutionId, user.id) : { data: [] }
    ]);

    const batches: OptionItem[] = (batchesRes.data || []).map((b: any) => ({
      id: b.id,
      title: b.name
    }));

    // Deduplicate students list by user_id
    const studentMap: Record<string, OptionItem> = {};
    for (const s of (studentsRes.data || [])) {
      if (s.user_id) {
        const name = `${s.first_name || ""} ${s.last_name || ""}`.trim() || "Student";
        studentMap[s.user_id] = { id: s.user_id, title: name };
      }
    }
    const students = Object.values(studentMap);

    const staff: OptionItem[] = (staffRes.data || []).map((st: any) => ({
      id: st.id,
      title: st.full_name || "Staff Member"
    }));

    return {
      batches,
      classes: [], // Classes list not explicitly required in selections
      students,
      staff
    };
  } catch (err) {
    console.error("Failed to load message options:", err);
    return { batches: [], classes: [], students: [], staff: [] };
  }
}

export async function createConversation(
  formData: FormData
): Promise<CreateConversationResult> {
  const uploadedFiles: string[] = [];
  let conversationId: string | undefined = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 1. Extract inputs
    const recipientType = formData.get("recipientType") as "students" | "staff" | "individual";
    const recipientIdsRaw = formData.get("recipientIds") as string;
    const subject = formData.get("subject") as string;
    const content = formData.get("content") as string;
    const files = formData.getAll("attachments") as File[];

    let recipientIds: string[] = [];
    try {
      recipientIds = JSON.parse(recipientIdsRaw || "[]");
    } catch {
      return { success: false, message: "Invalid recipients data formatting." };
    }

    // 2. Run input validation checks
    const valErrors = validateConversationInput({
      recipientType,
      recipientIds,
      subject,
      content
    });

    if (Object.keys(valErrors).length > 0) {
      return { success: false, validationErrors: valErrors, message: "Validation checks failed." };
    }

    const fileValErr = validateMessageAttachments(files);
    if (fileValErr) {
      return { success: false, message: fileValErr };
    }

    // 3. Resolve actual target User IDs
    let memberUserIds: string[] = [];
    if (recipientType === "students") {
      // Find students belonging to selected batches
      const { data: batchStuds, error: batchErr } = await buildBatchStudentsUserIdsQuery(supabase, recipientIds);
      if (batchErr) throw batchErr;

      memberUserIds = (batchStuds || [])
        .map((bs: any) => bs.students?.user_id)
        .filter(Boolean);
    } else {
      // For individual and staff, IDs are user_ids directly
      memberUserIds = recipientIds;
    }

    if (memberUserIds.length === 0) {
      return { success: false, message: "No active recipient users found to message." };
    }

    // 4. Insert conversation row
    const convType = (recipientType === "students" || memberUserIds.length > 1) ? "group" : "direct";
    const { data: convData, error: convErr } = await insertConversation(supabase, {
      title: subject,
      conversation_type: convType,
      created_by_user_id: user.id
    });

    if (convErr) throw convErr;
    conversationId = convData.id;

    // 5. Insert conversation member records (Creator + Recipients)
    const membersList = [
      { conversation_id: conversationId!, user_id: user.id },
      ...Array.from(new Set(memberUserIds)).map(uid => ({
        conversation_id: conversationId!,
        user_id: uid
      }))
    ];

    const { error: membersErr } = await insertConversationMembers(supabase, membersList);
    if (membersErr) throw membersErr;

    // 6. Insert first message
    const hasAttachments = files.length > 0;
    const msgType = hasAttachments ? "file" : "text";
    
    const { data: msgData, error: msgErr } = await insertMessage(supabase, {
      conversation_id: conversationId!,
      sender_user_id: user.id,
      message_type: msgType,
      content: content
    });

    if (msgErr) throw msgErr;
    const messageId = msgData.id;

    // 7. Upload attachment files
    for (const file of files) {
      if (file.size === 0) continue;
      const fileId = crypto.randomUUID();
      const filePath = `conversations/${conversationId}/${fileId}-${file.name}`;
      
      const { error: uploadErr } = await supabase.storage
        .from("message-attachments")
        .upload(filePath, file);

      if (uploadErr) throw uploadErr;
      uploadedFiles.push(filePath);

      // Insert attachment metadata
      const { error: attMetadataErr } = await insertMessageAttachment(supabase, {
        message_id: messageId,
        file_name: file.name,
        file_path: filePath,
        mime_type: file.type,
        file_size: file.size
      });

      if (attMetadataErr) throw attMetadataErr;
    }

    return {
      success: true,
      conversationId,
      redirectTo: "/trainer/messages"
    };

  } catch (err: any) {
    console.error("Transaction failed inside createConversation server action:", err);

    // Compensating Cleanup rollbacks on transaction failures
    if (uploadedFiles.length > 0) {
      const supabase = await createSupabaseServerClient();
      await supabase.storage.from("message-attachments").remove(uploadedFiles);
    }

    if (conversationId) {
      const supabase = await createSupabaseServerClient();
      await supabase.from("conversations").delete().eq("id", conversationId);
    }

    return {
      success: false,
      message: translateMessagesError(err)
    };
  }
}

export async function sendMessage(
  formData: FormData
): Promise<SendMessageResult> {
  const uploadedFiles: string[] = [];

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    const conversationId = formData.get("conversationId") as string;
    const content = formData.get("content") as string;
    const files = formData.getAll("attachments") as File[];

    if (!validateConversationId(conversationId)) {
      return { success: false, error: "Invalid conversation ID format." };
    }

    // 1. Verify conversation membership
    const { data: membership, error: membershipErr } = await buildConversationMembershipCheckQuery(
      supabase,
      conversationId,
      user.id
    );

    if (membershipErr || !membership || membership.length === 0) {
      return { success: false, error: "Access denied. You are not a member of this conversation." };
    }

    const fileValErr = validateMessageAttachments(files);
    if (fileValErr) {
      return { success: false, error: fileValErr };
    }

    // 2. Insert message row
    const hasAttachments = files.length > 0;
    const msgType = hasAttachments ? "file" : "text";

    const { data: msgData, error: msgErr } = await insertMessage(supabase, {
      conversation_id: conversationId,
      sender_user_id: user.id,
      message_type: msgType,
      content: content || ""
    });

    if (msgErr) throw msgErr;
    const messageId = msgData.id;

    // 3. Upload file objects and save attachment metadata
    const attachmentsMetadata: any[] = [];
    const signedUrls: Record<string, string> = {};

    for (const file of files) {
      if (file.size === 0) continue;
      const fileId = crypto.randomUUID();
      const filePath = `conversations/${conversationId}/${fileId}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("message-attachments")
        .upload(filePath, file);

      if (uploadErr) throw uploadErr;
      uploadedFiles.push(filePath);

      const { data: attMeta, error: attMetadataErr } = await insertMessageAttachment(supabase, {
        message_id: messageId,
        file_name: file.name,
        file_path: filePath,
        mime_type: file.type,
        file_size: file.size
      });

      if (attMetadataErr) throw attMetadataErr;

      // Generate signed download URL
      const { data: signedData } = await supabase.storage
        .from("message-attachments")
        .createSignedUrl(filePath, 3600);

      if (signedData?.signedUrl) {
        signedUrls[attMeta.id] = signedData.signedUrl;
      }

      attachmentsMetadata.push({
        id: attMeta.id,
        file_name: file.name,
        file_path: filePath,
        mime_type: file.type,
        file_size: file.size
      });
    }

    // Trigger update on parent conversation updated_at for ordering listing activity DESC
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

    // Map new message output
    const rawMsg = {
      id: messageId,
      conversation_id: conversationId,
      sender_user_id: user.id,
      message_type: msgType,
      content: content || "",
      created_at: msgData.created_at,
      users: {
        id: user.id,
        name: user.user_metadata?.name || "Trainer"
      },
      message_attachments: attachmentsMetadata
    };

    const mappedMessage = mapConversationMessage(rawMsg, user.id, signedUrls);

    return {
      success: true,
      data: mappedMessage
    };

  } catch (err: any) {
    console.error("Failed inside sendMessage server action:", err);

    // Compensating Cleanup rollbacks on failures
    if (uploadedFiles.length > 0) {
      const supabase = await createSupabaseServerClient();
      await supabase.storage.from("message-attachments").remove(uploadedFiles);
    }

    return {
      success: false,
      error: translateMessagesError(err)
    };
  }
}
