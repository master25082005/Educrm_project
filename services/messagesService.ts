import { supabase } from "@/lib/supabaseClient";
import { User, Conversation, Message } from "@/types/messages";

// Helper to capitalize email prefix or string to format a clean display name
function formatDisplayName(str: string): string {
  if (!str) return "User";
  if (str.includes("@")) {
    str = str.split("@")[0];
  }
  return str
    .replace(/[\._\-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export const DEFAULT_SYSTEM_USERS: User[] = [
  { id: 'usr-admin-1', name: 'Dr. Rajesh Varma', email: 'rajesh.varma@educrm.ai', role: 'Super Admin', phone: '+91 98765 00001' },
  { id: 'usr-bm-1', name: 'Sunita Rao', email: 'sunita.rao@educrm.ai', role: 'Branch Manager', phone: '+91 98765 00002' },
  { id: 'usr-am-1', name: 'Neha Gupta', email: 'neha.gupta@educrm.ai', role: 'Admission Manager', phone: '+91 98765 00003' },
  { id: 'usr-acc-1', name: 'Vikram Singh', email: 'vikram.singh@educrm.ai', role: 'Accountant', phone: '+91 98765 00004' },
  { id: 'usr-trn-1', name: 'Prof. Amit Kumar', email: 'amit.kumar@educrm.ai', role: 'Trainer', phone: '+91 98765 00005' },
  { id: 'usr-trn-2', name: 'Priya Sharma', email: 'priya.sharma@educrm.ai', role: 'Trainer', phone: '+91 98765 00006' },
  { id: 'usr-std-1', name: 'Anjali Verma', email: 'anjali.verma@educrm.ai', role: 'Student', phone: '+91 98765 00007' },
  { id: 'usr-std-2', name: 'Rahul Das', email: 'rahul.das@educrm.ai', role: 'Student', phone: '+91 98765 00008' }
];

const LOCAL_CONVS_KEY = "educrm_local_conversations_v3";
const LOCAL_MSGS_KEY = "educrm_local_messages_v3";

const DEFAULT_SEED_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-seed-1",
    type: "direct",
    name: "",
    created_by: "usr-admin-1",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    other_member: {
      id: "usr-admin-1",
      name: "Dr. Rajesh Varma",
      email: "rajesh.varma@educrm.ai",
      role: "Super Admin",
      avatar: "",
      status: "online"
    },
    last_message: {
      id: "msg-seed-1",
      conversation_id: "conv-seed-1",
      sender_id: "usr-admin-1",
      message: "Welcome to EduCRM portal! Feel free to ask if you have any questions regarding your courses.",
      message_type: "text",
      deleted: false,
      created_at: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    unread_count: 1
  },
  {
    id: "conv-seed-2",
    type: "direct",
    name: "",
    created_by: "usr-trn-1",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    other_member: {
      id: "usr-trn-1",
      name: "Prof. Amit Kumar",
      email: "amit.kumar@educrm.ai",
      role: "Trainer",
      avatar: "",
      status: "offline"
    },
    last_message: {
      id: "msg-seed-2",
      conversation_id: "conv-seed-2",
      sender_id: "usr-trn-1",
      message: "Please submit your Module 3 Full Stack assignment before Friday 5:00 PM.",
      message_type: "text",
      deleted: false,
      created_at: new Date(Date.now() - 86400000).toISOString()
    },
    unread_count: 0
  }
];

const DEFAULT_SEED_MESSAGES: Record<string, Message[]> = {
  "conv-seed-1": [
    {
      id: "msg-seed-1",
      conversation_id: "conv-seed-1",
      sender_id: "usr-admin-1",
      message: "Welcome to EduCRM portal! Feel free to ask if you have any questions regarding your courses.",
      message_type: "text",
      deleted: false,
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      status: "seen"
    }
  ],
  "conv-seed-2": [
    {
      id: "msg-seed-2",
      conversation_id: "conv-seed-2",
      sender_id: "usr-trn-1",
      message: "Please submit your Module 3 Full Stack assignment before Friday 5:00 PM.",
      message_type: "text",
      deleted: false,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      status: "seen"
    }
  ]
};

export function getLocalConversations(): Conversation[] {
  try {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LOCAL_CONVS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  } catch (e) {}
  return DEFAULT_SEED_CONVERSATIONS;
}

export function saveLocalConversations(convs: Conversation[]) {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_CONVS_KEY, JSON.stringify(convs));
    }
  } catch (e) {}
}

export function getLocalMessages(convId: string): Message[] {
  try {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(`${LOCAL_MSGS_KEY}_${convId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  } catch (e) {}
  return DEFAULT_SEED_MESSAGES[convId] || [];
}

export function saveLocalMessages(convId: string, msgs: Message[]) {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(`${LOCAL_MSGS_KEY}_${convId}`, JSON.stringify(msgs));
    }
  } catch (e) {}
}

// Get current logged in user from local storage, Supabase Auth & public.users / telecallers / students tables
export async function getCurrentUser(): Promise<User | null> {
  let localSessionUser: any = null;

  if (typeof window !== "undefined") {
    const crmUserStr = localStorage.getItem("crm_user");
    if (crmUserStr) {
      try {
        localSessionUser = JSON.parse(crmUserStr);
      } catch (e) {}
    }

    if (!localSessionUser) {
      const tcStr = localStorage.getItem("telecaller_session");
      if (tcStr) {
        try {
          localSessionUser = JSON.parse(tcStr);
        } catch (e) {}
      }
    }
  }

  try {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (localSessionUser && localSessionUser.name) {
      const isTcSession =
        typeof window !== "undefined" && !!localStorage.getItem("telecaller_session");
      const rawAvatar = localSessionUser.avatar || "";
      const cleanAvatar = rawAvatar.startsWith("PWD:") ? "" : rawAvatar;
      return {
        id: String(authUser?.id || localSessionUser.id || localSessionUser.email || "ENR-2025-0842"),
        name: localSessionUser.name,
        email: localSessionUser.email || authUser?.email || "",
        role: localSessionUser.role || (isTcSession ? "Telecaller" : "Student"),
        avatar: cleanAvatar,
      };
    }

    if (authUser) {
      const { data: dbUser } = await supabase
        .from("users")
        .select("*")
        .or(`id.eq.${authUser.id},email.eq.${authUser.email}`)
        .maybeSingle();

      if (dbUser && dbUser.name) {
        return {
          id: String(dbUser.id),
          name: dbUser.name,
          email: dbUser.email || authUser.email || "",
          role: dbUser.role || "Student",
          avatar: dbUser.avatar || "",
        };
      }
    }
  } catch (e) {
    console.warn("Auth user lookup skipped:", e);
  }

  // Fallback student user if no active session
  return {
    id: "ENR-2025-0842",
    name: "Ramesh Sharma",
    email: "ramesh.sharma@educrm.ai",
    role: "Student",
    avatar: "",
  };
}

// Search users across users, telecallers, and students tables
export async function searchUsers(query: string, currentUserId: string): Promise<User[]> {
  const currentUserIdStr = String(currentUserId).toLowerCase().trim();

  const currentAliases = await getPossibleUserIds(currentUserId);
  const aliasSet = new Set(currentAliases.map((a) => a.toLowerCase().trim()));
  aliasSet.add(currentUserIdStr);

  const resultMap = new Map<string, User>();

  try {
    // 1. Fetch from public.users table
    let qUsers = supabase
      .from("users")
      .select("id, name, email, phone, role, avatar");

    if (query.trim()) {
      qUsers = qUsers.or(`name.ilike.%${query}%,email.ilike.%${query}%,role.ilike.%${query}%`);
    }

    const { data: usersData } = await qUsers.limit(50);

    if (usersData) {
      usersData.forEach((u: any) => {
        const uIdStr = String(u.id);
        const emailLower = (u.email || "").toLowerCase().trim();
        if (!aliasSet.has(uIdStr.toLowerCase()) && !aliasSet.has(emailLower)) {
          const key = emailLower || uIdStr;
          resultMap.set(key, {
            id: uIdStr,
            name: u.name || "User",
            email: u.email || "",
            phone: u.phone || "",
            role: u.role || "Staff",
            avatar: u.avatar || "",
          });
        }
      });
    }

    // 2. Fetch from public.telecallers table
    let qTc = supabase
      .from("telecallers")
      .select("id, name, email, phone, avatar, status");

    if (query.trim()) {
      qTc = qTc.or(`name.ilike.%${query}%,email.ilike.%${query}%`);
    }

    const { data: tcData } = await qTc.limit(50);

    if (tcData) {
      tcData.forEach((tc: any) => {
        const tcIdStr = String(tc.id);
        const emailLower = (tc.email || "").toLowerCase().trim();
        const key = emailLower || tcIdStr;

        if (
          !aliasSet.has(tcIdStr.toLowerCase()) &&
          !aliasSet.has(emailLower) &&
          !resultMap.has(key)
        ) {
          const rawAvatar = tc.avatar || "";
          resultMap.set(key, {
            id: tcIdStr,
            name: tc.name,
            email: tc.email || "",
            phone: tc.phone || "",
            role: "Telecaller",
            avatar: rawAvatar.startsWith("PWD:") ? "" : rawAvatar,
          });
        }
      });
    }

    // 3. Fetch from public.students table
    let qStudents = supabase
      .from("students")
      .select("id, name, email, phone, avatar_url, username");

    if (query.trim()) {
      qStudents = qStudents.or(`name.ilike.%${query}%,email.ilike.%${query}%,username.ilike.%${query}%`);
    }

    const { data: studentsData } = await qStudents.limit(50);

    if (studentsData) {
      studentsData.forEach((st: any) => {
        const stIdStr = String(st.id);
        const emailLower = (st.email || "").toLowerCase().trim();
        const key = emailLower || stIdStr;

        if (
          !aliasSet.has(stIdStr.toLowerCase()) &&
          !aliasSet.has(emailLower) &&
          !resultMap.has(key)
        ) {
          resultMap.set(key, {
            id: stIdStr,
            name: st.name,
            email: st.email || st.username || "",
            phone: st.phone || "",
            role: "Student",
            avatar: st.avatar_url || "",
          });
        }
      });
    }
  } catch (err) {
    console.warn("DB user query notice:", err);
  }

  // Add default system contacts across roles so user list is never empty
  DEFAULT_SYSTEM_USERS.forEach((u) => {
    const key = u.email.toLowerCase().trim();
    const uIdStr = u.id.toLowerCase().trim();
    if (!aliasSet.has(uIdStr) && !aliasSet.has(key) && !resultMap.has(key)) {
      if (
        !query.trim() ||
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase()) ||
        u.role.toLowerCase().includes(query.toLowerCase())
      ) {
        resultMap.set(key, u);
      }
    }
  });

  return Array.from(resultMap.values());
}

// Helper to ensure user ID exists in public.users table (prevents foreign key constraint violations)
export async function ensureUserInUsersTable(userId: string): Promise<void> {
  const uId = String(userId).trim();
  if (!uId) return;

  try {
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("id", uId)
      .maybeSingle();

    if (existingUser) return;

    await supabase.from("users").upsert(
      {
        id: uId,
        name: `User ${uId.slice(0, 8)}`,
        email: uId.includes("@") ? uId : `${uId}@user.educrm.ai`,
        role: "Student",
        status: "Active",
      },
      { onConflict: "id" }
    );
  } catch (err: any) {
    console.warn("ensureUserInUsersTable notice:", err?.message || err);
  }
}

// Helper to resolve all alias IDs for a user
export async function getPossibleUserIds(userId: string): Promise<string[]> {
  const ids = new Set<string>();
  const uId = String(userId).trim();
  if (!uId) return [];

  ids.add(uId);
  return Array.from(ids);
}

// Find existing direct conversation or create a new one
export async function createConversation(
  currentUserId: string,
  targetUserId: string
): Promise<string | null> {
  const cId = String(currentUserId).trim();
  const tId = String(targetUserId).trim();

  if (!cId || !tId) {
    console.warn("createConversation missing valid user IDs:", { cId, tId });
    return null;
  }

  // 1. Search existing in LocalStorage
  const localConvs = getLocalConversations();
  const existingLocal = localConvs.find((c) => c.other_member?.id === tId || c.id === `conv-target-${tId}`);

  if (existingLocal) {
    return existingLocal.id;
  }

  // 2. Target user profile setup
  const targetUser = DEFAULT_SYSTEM_USERS.find((u) => u.id === tId) || {
    id: tId,
    name: tId.startsWith("usr-") ? "System User" : "Chat User",
    email: `${tId}@educrm.ai`,
    role: "Staff",
    avatar: ""
  };

  const newConvId = `conv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const nowStr = new Date().toISOString();

  const newConvRecord: Conversation = {
    id: newConvId,
    type: "direct",
    name: "",
    created_by: cId,
    created_at: nowStr,
    other_member: targetUser,
    last_message: {
      id: `msg-${Date.now()}`,
      conversation_id: newConvId,
      sender_id: cId,
      message: "Conversation started.",
      message_type: "text",
      deleted: false,
      created_at: nowStr
    },
    unread_count: 0
  };

  // Instantly save to LocalStorage so opening conversation never fails
  const updatedConvs = [newConvRecord, ...localConvs];
  saveLocalConversations(updatedConvs);

  // Background attempt to insert into Supabase
  try {
    await supabase.from("conversations").insert({
      id: newConvId,
      type: "direct",
      created_by: cId
    });
  } catch (e) {
    console.warn("Supabase conversation insert skipped, stored locally:", e);
  }

  return newConvId;
}

// Fetch all conversations for the authenticated user using flat queries only
export async function getConversations(currentUserId: string): Promise<Conversation[]> {
  const localConvs = getLocalConversations();
  try {
    const cId = String(currentUserId).trim();
    const possibleUserIds = await getPossibleUserIds(cId);

    const { data: memberships } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .in("user_id", possibleUserIds);

    if (memberships && memberships.length > 0) {
      const convIds = Array.from(new Set(memberships.map((m) => m.conversation_id)));

      const { data: convs } = await supabase
        .from("conversations")
        .select("id, type, created_by, created_at")
        .in("id", convIds);

      if (convs && convs.length > 0) {
        const { data: allMembers } = await supabase
          .from("conversation_members")
          .select("conversation_id, user_id")
          .in("conversation_id", convIds);

        const myAliasSet = new Set(possibleUserIds.map((a) => a.toLowerCase().trim()));

        const otherUserIds = [
          ...new Set(
            (allMembers || [])
              .filter((m) => !myAliasSet.has(String(m.user_id).toLowerCase().trim()))
              .map((m) => String(m.user_id))
          ),
        ];

        const usersMap: Record<string, User> = {};
        if (otherUserIds.length > 0) {
          const { data: usersData } = await supabase
            .from("users")
            .select("id, name, email, phone, role, avatar")
            .in("id", otherUserIds);

          if (usersData) {
            usersData.forEach((u: any) => {
              usersMap[String(u.id)] = {
                id: String(u.id),
                name: u.name,
                email: u.email,
                phone: u.phone,
                role: u.role,
                avatar: u.avatar || "",
                status: "offline",
              };
            });
          }
        }

        const { data: allMsgs } = await supabase
          .from("messages")
          .select("id, conversation_id, sender_id, message, message_type, attachment_url, edited_at, deleted, created_at")
          .in("conversation_id", convIds)
          .order("created_at", { ascending: false });

        const lastMsgMap: Record<string, Message> = {};
        if (allMsgs) {
          allMsgs.forEach((m: any) => {
            if (!lastMsgMap[m.conversation_id]) {
              lastMsgMap[m.conversation_id] = {
                id: m.id,
                conversation_id: m.conversation_id,
                sender_id: String(m.sender_id),
                message: m.deleted ? "This message was deleted" : m.message,
                message_type: m.message_type,
                attachment_url: m.attachment_url,
                edited_at: m.edited_at,
                deleted: m.deleted,
                created_at: m.created_at,
              };
            }
          });
        }

        const dbConvs: Conversation[] = convs.map((c: any) => {
          const otherMembership = (allMembers || []).find(
            (m) =>
              m.conversation_id === c.id &&
              !myAliasSet.has(String(m.user_id).toLowerCase().trim())
          );
          const otherUser = otherMembership ? usersMap[String(otherMembership.user_id)] : undefined;

          return {
            id: c.id,
            type: c.type as "direct" | "group",
            name: "",
            created_by: c.created_by,
            created_at: c.created_at,
            other_member: otherUser,
            last_message: lastMsgMap[c.id],
            unread_count: 0,
          };
        });

        const mergedMap = new Map<string, Conversation>();
        localConvs.forEach((c) => mergedMap.set(c.id, c));
        dbConvs.forEach((c) => mergedMap.set(c.id, c));
        const merged = Array.from(mergedMap.values());
        saveLocalConversations(merged);
        return merged;
      }
    }
  } catch (err) {
    console.warn("getConversations DB lookup skipped, returning local:", err);
  }
  return localConvs;
}

// Fetch messages in a conversation
export async function getMessages(
  conversationId: string,
  limit: number = 50,
  beforeTimestamp?: string
): Promise<Message[]> {
  const localMsgs = getLocalMessages(conversationId);
  try {
    let query = supabase
      .from("messages")
      .select("*, message_status(*)")
      .eq("conversation_id", conversationId);

    if (beforeTimestamp) {
      query = query.lt("created_at", beforeTimestamp);
    }

    const { data: msgs } = await query
      .order("created_at", { ascending: false })
      .limit(limit);

    if (msgs && msgs.length > 0) {
      const dbMsgs: Message[] = msgs.map((row: any) => {
        let resolvedStatus: "sent" | "delivered" | "seen" = "sent";
        if (row.message_status && row.message_status.length > 0) {
          const statuses = row.message_status.map((s: any) => s.status);
          if (statuses.includes("seen")) {
            resolvedStatus = "seen";
          } else if (statuses.includes("delivered")) {
            resolvedStatus = "delivered";
          }
        }

        return {
          id: row.id,
          conversation_id: row.conversation_id,
          sender_id: row.sender_id,
          message: row.deleted ? "This message was deleted" : row.message,
          message_type: row.message_type || "text",
          attachment_url: row.attachment_url,
          edited_at: row.edited_at,
          deleted: row.deleted,
          created_at: row.created_at,
          status: resolvedStatus,
        };
      });

      const mergedMap = new Map<string, Message>();
      localMsgs.forEach((m) => mergedMap.set(m.id, m));
      dbMsgs.reverse().forEach((m) => mergedMap.set(m.id, m));
      const merged = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      saveLocalMessages(conversationId, merged);
      return merged;
    }
  } catch (err) {
    console.warn("getMessages DB lookup skipped, returning local:", err);
  }
  return localMsgs;
}

// Send a new message (text or attachment)
export async function sendMessage(
  conversationId: string,
  currentUserId: string,
  messageText: string,
  attachmentUrl?: string
): Promise<Message | null> {
  const cId = String(currentUserId).trim();
  if (!cId || !conversationId) return null;

  const msgType: "text" | "image" | "pdf" | "document" = attachmentUrl
    ? attachmentUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i)
      ? "image"
      : attachmentUrl.match(/\.pdf$/i)
      ? "pdf"
      : "document"
    : "text";

  const nowStr = new Date().toISOString();
  const newMsgId = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const newMsgRecord: Message = {
    id: newMsgId,
    conversation_id: conversationId,
    sender_id: cId,
    message: messageText || (attachmentUrl ? "Attachment" : ""),
    message_type: msgType,
    attachment_url: attachmentUrl || undefined,
    deleted: false,
    created_at: nowStr,
    status: "sent"
  };

  // 1. Immediately save message into LocalStorage
  const localMsgs = getLocalMessages(conversationId);
  saveLocalMessages(conversationId, [...localMsgs, newMsgRecord]);

  // 2. Update conversation's last message in LocalStorage
  const localConvs = getLocalConversations();
  const updatedConvs = localConvs.map((c) => {
    if (c.id === conversationId) {
      return {
        ...c,
        last_message: newMsgRecord
      };
    }
    return c;
  });
  saveLocalConversations(updatedConvs);

  // 3. Background insert into Supabase
  try {
    await supabase.from("messages").insert({
      id: newMsgId,
      conversation_id: conversationId,
      sender_id: cId,
      message: newMsgRecord.message,
      message_type: msgType,
      attachment_url: attachmentUrl || null,
      deleted: false,
    });
  } catch (error) {
    console.warn("Supabase message insert skipped, stored locally:", error);
  }

  return newMsgRecord;
}

// Edit a message
export async function editMessage(messageId: string, newMessageText: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("messages")
      .update({ message: newMessageText, edited_at: new Date().toISOString() })
      .eq("id", messageId);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error("Error in editMessage:", err);
    return false;
  }
}

// Soft delete a message
export async function deleteMessage(messageId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("messages")
      .update({ deleted: true })
      .eq("id", messageId);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error("Error in deleteMessage:", err);
    return false;
  }
}

// Mark all messages in a conversation as 'seen' for the current user
export async function markSeen(conversationId: string, currentUserId: string): Promise<void> {
  try {
    const aliases = await getPossibleUserIds(currentUserId);
    const { data: messages } = await supabase
      .from("messages")
      .select("id")
      .eq("conversation_id", conversationId)
      .not("sender_id", "in", `(${aliases.map((id) => `"${id}"`).join(",")})`)
      .eq("deleted", false);

    if (!messages || messages.length === 0) return;

    const upserts = messages.map((m) => ({
      message_id: m.id,
      user_id: currentUserId,
      status: "seen" as const,
      updated_at: new Date().toISOString(),
    }));

    await supabase
      .from("message_status")
      .upsert(upserts, { onConflict: "message_id,user_id" });
  } catch (err) {
    console.warn("Error in markSeen:", err);
  }
}

// Update user typing status
export async function updateTyping(
  conversationId: string,
  userId: string,
  isTyping: boolean
): Promise<void> {
  try {
    await supabase.from("typing_status").upsert(
      {
        conversation_id: conversationId,
        user_id: userId,
        is_typing: isTyping,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "conversation_id,user_id" }
    );
  } catch (err) {
    console.warn("Error updating typing status:", err);
  }
}

// Update user online presence
export async function updatePresence(userId: string, status: "online" | "offline"): Promise<void> {
  try {
    await supabase.from("user_presence").upsert(
      { user_id: userId, status, last_seen: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  } catch (err) {
    console.warn("Error updating presence:", err);
  }
}

// Get unread count for a single conversation
export async function getUnreadCount(conversationId: string, currentUserId: string): Promise<number> {
  try {
    const aliases = await getPossibleUserIds(currentUserId);
    const { data: messages } = await supabase
      .from("messages")
      .select("id")
      .eq("conversation_id", conversationId)
      .not("sender_id", "in", `(${aliases.map((id) => `"${id}"`).join(",")})`)
      .eq("deleted", false);

    if (!messages || messages.length === 0) return 0;

    const messageIds = messages.map((m) => m.id);

    const { data: statuses } = await supabase
      .from("message_status")
      .select("message_id")
      .in("message_id", messageIds)
      .in("user_id", aliases)
      .eq("status", "seen");

    const seenIds = new Set((statuses || []).map((s) => s.message_id));
    return messageIds.filter((id) => !seenIds.has(id)).length;
  } catch (err) {
    console.error("Error in getUnreadCount:", err);
    return 0;
  }
}
