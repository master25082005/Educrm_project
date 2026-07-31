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

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (localSessionUser && localSessionUser.name) {
    const isTcSession =
      typeof window !== "undefined" && !!localStorage.getItem("telecaller_session");
    const rawAvatar = localSessionUser.avatar || "";
    const cleanAvatar = rawAvatar.startsWith("PWD:") ? "" : rawAvatar;
    return {
      id: String(authUser?.id || localSessionUser.id || localSessionUser.email || "current-user"),
      name: localSessionUser.name,
      email: localSessionUser.email || authUser?.email || "",
      role: localSessionUser.role || (isTcSession ? "Telecaller" : "Admission Manager"),
      avatar: cleanAvatar,
    };
  }

  if (!authUser) return null;

  // Search by email or id in public.users table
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
      role: dbUser.role || "Admission Manager",
      avatar: dbUser.avatar || "",
    };
  }

  // Fallback to telecallers table if auth user is in telecallers
  if (authUser.email) {
    const { data: tcUser } = await supabase
      .from("telecallers")
      .select("*")
      .eq("email", authUser.email.toLowerCase().trim())
      .maybeSingle();

    if (tcUser && tcUser.name) {
      const rawAv = tcUser.avatar || "";
      return {
        id: String(authUser.id || tcUser.id),
        name: tcUser.name,
        email: tcUser.email,
        role: "Telecaller",
        avatar: rawAv.startsWith("PWD:") ? "" : rawAv,
      };
    }
  }

  const derivedName =
    authUser.user_metadata?.name ||
    (authUser.email ? formatDisplayName(authUser.email) : "User");

  return {
    id: String(authUser.id),
    name: derivedName,
    email: authUser.email || "",
    role: authUser.user_metadata?.role || "Admission Manager",
    avatar: authUser.user_metadata?.avatar || "",
  };
}

// Search users across users, telecallers, and students tables
export async function searchUsers(query: string, currentUserId: string): Promise<User[]> {
  const currentUserIdStr = String(currentUserId).toLowerCase().trim();

  // Get current user alias IDs to filter out self
  const currentAliases = await getPossibleUserIds(currentUserId);
  const aliasSet = new Set(currentAliases.map((a) => a.toLowerCase().trim()));
  aliasSet.add(currentUserIdStr);

  const resultMap = new Map<string, User>();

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

  return Array.from(resultMap.values());
}

// Helper to ensure user ID exists in public.users table (prevents foreign key constraint violations)
export async function ensureUserInUsersTable(userId: string): Promise<void> {
  const uId = String(userId).trim();
  if (!uId) return;

  try {
    // 1. Check if user already exists in public.users table
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("id", uId)
      .maybeSingle();

    if (existingUser) return;

    // 2. Query telecallers table
    const isNumeric = /^\d+$/.test(uId);
    let tcUser: any = null;

    if (isNumeric) {
      const { data } = await supabase
        .from("telecallers")
        .select("id, name, email, phone, avatar")
        .eq("id", parseInt(uId, 10))
        .maybeSingle();
      tcUser = data;
    } else if (uId.includes("@")) {
      const { data } = await supabase
        .from("telecallers")
        .select("id, name, email, phone, avatar")
        .eq("email", uId.toLowerCase().trim())
        .maybeSingle();
      tcUser = data;
    }

    if (tcUser) {
      const rawAvatar = tcUser.avatar || "";
      const { error: tcUpsertErr } = await supabase.from("users").upsert(
        {
          id: uId,
          name: tcUser.name || "Telecaller",
          email: tcUser.email || `${uId}@telecaller.educrm.ai`,
          phone: tcUser.phone || "",
          role: "Telecaller",
          status: "Active",
          avatar: rawAvatar.startsWith("PWD:") ? "" : rawAvatar,
        },
        { onConflict: "id" }
      );
      if (!tcUpsertErr) return;
    }

    // 3. Query students table
    let stUser: any = null;
    if (isNumeric) {
      const { data } = await supabase
        .from("students")
        .select("id, name, email, phone, avatar_url, username")
        .eq("id", parseInt(uId, 10))
        .maybeSingle();
      stUser = data;
    } else if (uId.includes("@")) {
      const { data } = await supabase
        .from("students")
        .select("id, name, email, phone, avatar_url, username")
        .eq("email", uId.toLowerCase().trim())
        .maybeSingle();
      stUser = data;
    }

    if (stUser) {
      const { error: stUpsertErr } = await supabase.from("users").upsert(
        {
          id: uId,
          name: stUser.name || "Student",
          email: stUser.email || `${uId}@student.educrm.ai`,
          phone: stUser.phone || "",
          role: "Student",
          status: "Active",
          avatar: stUser.avatar_url || "",
        },
        { onConflict: "id" }
      );
      if (!stUpsertErr) return;
    }

    // 4. Check local storage session for telecaller/crm name & email
    let localName = "";
    let localEmail = "";
    if (typeof window !== "undefined") {
      const tcStr = localStorage.getItem("telecaller_session");
      if (tcStr) {
        try {
          const parsed = JSON.parse(tcStr);
          if (parsed && (String(parsed.id) === uId || parsed.email === uId)) {
            localName = parsed.name || "";
            localEmail = parsed.email || "";
          }
        } catch (e) {}
      }
    }

    // 5. Check current auth user
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    const derivedName =
      localName ||
      authUser?.user_metadata?.name ||
      (authUser?.email ? formatDisplayName(authUser.email) : `User ${uId.slice(0, 8)}`);

    const derivedEmail =
      localEmail ||
      authUser?.email ||
      (uId.includes("@") ? uId : `${uId}@user.educrm.ai`);

    // 6. Upsert fallback row into public.users to satisfy foreign key constraint
    await supabase.from("users").upsert(
      {
        id: uId,
        name: derivedName,
        email: derivedEmail,
        role: authUser?.user_metadata?.role || "Admission Manager",
        status: "Active",
      },
      { onConflict: "id" }
    );
  } catch (err: any) {
    console.warn("ensureUserInUsersTable notice:", err?.message || err);
  }
}

// Helper to resolve all alias IDs for a user (Auth UUID, email, telecaller integer ID, student ID)
export async function getPossibleUserIds(userId: string): Promise<string[]> {
  const ids = new Set<string>();
  const uId = String(userId).trim();
  if (!uId) return [];

  ids.add(uId);

  try {
    if (uId.includes("@")) {
      const emailLower = uId.toLowerCase().trim();
      const { data: u } = await supabase
        .from("users")
        .select("id")
        .eq("email", emailLower)
        .maybeSingle();
      if (u) ids.add(String(u.id));

      const { data: tc } = await supabase
        .from("telecallers")
        .select("id")
        .eq("email", emailLower)
        .maybeSingle();
      if (tc) ids.add(String(tc.id));

      const { data: st } = await supabase
        .from("students")
        .select("id")
        .eq("email", emailLower)
        .maybeSingle();
      if (st) ids.add(String(st.id));
    } else if (/^\d+$/.test(uId)) {
      const num = parseInt(uId, 10);
      const { data: tc } = await supabase.from("telecallers").select("email").eq("id", num).maybeSingle();
      if (tc && tc.email) {
        ids.add(tc.email);
        const { data: u } = await supabase.from("users").select("id").eq("email", tc.email.toLowerCase().trim()).maybeSingle();
        if (u) ids.add(String(u.id));
      }

      const { data: st } = await supabase.from("students").select("email").eq("id", num).maybeSingle();
      if (st && st.email) {
        ids.add(st.email);
        const { data: u } = await supabase.from("users").select("id").eq("email", st.email.toLowerCase().trim()).maybeSingle();
        if (u) ids.add(String(u.id));
      }
    } else {
      const { data: u } = await supabase.from("users").select("email").eq("id", uId).maybeSingle();
      if (u && u.email) {
        ids.add(u.email);
        const { data: tc } = await supabase.from("telecallers").select("id").eq("email", u.email.toLowerCase().trim()).maybeSingle();
        if (tc) ids.add(String(tc.id));
        const { data: st } = await supabase.from("students").select("id").eq("email", u.email.toLowerCase().trim()).maybeSingle();
        if (st) ids.add(String(st.id));
      }
    }
  } catch (err) {
    console.warn("getPossibleUserIds notice:", err);
  }

  return Array.from(ids);
}

// Find existing direct conversation or create a new one
export async function createConversation(
  currentUserId: string,
  targetUserId: string
): Promise<string | null> {
  try {
    const cId = String(currentUserId).trim();
    const tId = String(targetUserId).trim();

    if (!cId || !tId) {
      console.warn("createConversation missing valid user IDs:", { cId, tId });
      return null;
    }

    const [cAliases, tAliases] = await Promise.all([
      getPossibleUserIds(cId),
      getPossibleUserIds(tId),
    ]);

    // Ensure all member user IDs exist in public.users to satisfy foreign key constraints
    await Promise.all([
      ...cAliases.map((id) => ensureUserInUsersTable(id)),
      ...tAliases.map((id) => ensureUserInUsersTable(id)),
    ]);

    // Step 1: Get all conversation IDs current user aliases are part of
    const { data: myMemberships } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .in("user_id", cAliases);

    if (myMemberships && myMemberships.length > 0) {
      const myConvIds = Array.from(new Set(myMemberships.map((m) => m.conversation_id)));

      // Step 2: Find conversations target user aliases are also in
      const { data: targetMemberships } = await supabase
        .from("conversation_members")
        .select("conversation_id")
        .in("conversation_id", myConvIds)
        .in("user_id", tAliases);

      if (targetMemberships && targetMemberships.length > 0) {
        const sharedConvIds = Array.from(
          new Set(targetMemberships.map((m) => m.conversation_id))
        );

        // Step 3: Among shared conversations, find one that is type 'direct'
        const { data: directConvs } = await supabase
          .from("conversations")
          .select("id")
          .in("id", sharedConvIds)
          .eq("type", "direct")
          .limit(1);

        if (directConvs && directConvs.length > 0) {
          return directConvs[0].id;
        }
      }
    }

    // Step 4: No existing conversation — create a new one
    const { data: conversation, error: createErr } = await supabase
      .from("conversations")
      .insert({
        type: "direct",
        created_by: cId,
      })
      .select()
      .single();

    if (createErr || !conversation) {
      console.error("Insert Conversation Error:", createErr);
      throw createErr;
    }

    // Step 5: Add user alias IDs as members
    const memberUserIds = Array.from(new Set([...cAliases, ...tAliases]));
    const memberInserts = memberUserIds.map((uid) => ({
      conversation_id: conversation.id,
      user_id: uid,
    }));

    await supabase
      .from("conversation_members")
      .upsert(memberInserts, { onConflict: "conversation_id,user_id" });

    return conversation.id;
  } catch (err: any) {
    console.error("Exception in createConversation:", err?.message || err);
    return null;
  }
}

// Fetch all conversations for the authenticated user using flat queries only
export async function getConversations(currentUserId: string): Promise<Conversation[]> {
  try {
    const cId = String(currentUserId).trim();
    const possibleUserIds = await getPossibleUserIds(cId);

    // Step 1: Get conversation IDs current user aliases belong to
    const { data: memberships, error: memberErr } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .in("user_id", possibleUserIds);

    if (memberErr) throw memberErr;
    if (!memberships || memberships.length === 0) return [];

    const convIds = Array.from(new Set(memberships.map((m) => m.conversation_id)));

    // Step 2: Fetch flat conversation rows
    const { data: convs, error: convsErr } = await supabase
      .from("conversations")
      .select("id, type, created_by, created_at")
      .in("id", convIds);

    if (convsErr) throw convsErr;
    if (!convs || convs.length === 0) return [];

    // Step 3: Fetch ALL members for these conversations in one query
    const { data: allMembers, error: allMembersErr } = await supabase
      .from("conversation_members")
      .select("conversation_id, user_id")
      .in("conversation_id", convIds);

    if (allMembersErr) throw allMembersErr;

    const myAliasSet = new Set(possibleUserIds.map((a) => a.toLowerCase().trim()));

    // Step 4: Get unique other user IDs (excluding current user aliases)
    const otherUserIds = [
      ...new Set(
        (allMembers || [])
          .filter((m) => !myAliasSet.has(String(m.user_id).toLowerCase().trim()))
          .map((m) => String(m.user_id))
      ),
    ];

    // Step 5: Fetch profile data for other users across users, telecallers, and students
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

      // Check telecallers table
      const missingUserIds = otherUserIds.filter((id) => !usersMap[id]);
      if (missingUserIds.length > 0) {
        const { data: tcData } = await supabase
          .from("telecallers")
          .select("id, name, email, phone, avatar")
          .in("id", missingUserIds);

        if (tcData) {
          tcData.forEach((tc: any) => {
            const rawAvatar = tc.avatar || "";
            usersMap[String(tc.id)] = {
              id: String(tc.id),
              name: tc.name,
              email: tc.email || "",
              phone: tc.phone || "",
              role: "Telecaller",
              avatar: rawAvatar.startsWith("PWD:") ? "" : rawAvatar,
              status: "offline",
            };
          });
        }
      }

      // Check students table
      const stillMissingIds = otherUserIds.filter((id) => !usersMap[id]);
      if (stillMissingIds.length > 0) {
        const { data: stData } = await supabase
          .from("students")
          .select("id, name, email, phone, avatar_url, username")
          .in("id", stillMissingIds);

        if (stData) {
          stData.forEach((st: any) => {
            usersMap[String(st.id)] = {
              id: String(st.id),
              name: st.name,
              email: st.email || st.username || "",
              phone: st.phone || "",
              role: "Student",
              avatar: st.avatar_url || "",
              status: "offline",
            };
          });
        }
      }
    }

    // Step 6: Fetch presence for other users
    if (otherUserIds.length > 0) {
      const { data: presenceData } = await supabase
        .from("user_presence")
        .select("user_id, status, last_seen")
        .in("user_id", otherUserIds);

      if (presenceData) {
        presenceData.forEach((p: any) => {
          const key = String(p.user_id);
          if (usersMap[key]) {
            usersMap[key].status = p.status;
            usersMap[key].last_seen = p.last_seen;
          }
        });
      }
    }

    // Step 7: Fetch last messages for all conversations
    const { data: allMsgs } = await supabase
      .from("messages")
      .select(
        "id, conversation_id, sender_id, message, message_type, attachment_url, edited_at, deleted, created_at"
      )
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

    // Step 8: Bulk unread count calculation
    const { data: receivedMsgs } = await supabase
      .from("messages")
      .select("id, conversation_id")
      .in("conversation_id", convIds)
      .not("sender_id", "in", `(${possibleUserIds.map((id) => `"${id}"`).join(",")})`)
      .eq("deleted", false);

    const unreadMap: Record<string, number> = {};
    if (receivedMsgs && receivedMsgs.length > 0) {
      const allMsgIds = receivedMsgs.map((m: any) => m.id);

      const { data: seenStatuses } = await supabase
        .from("message_status")
        .select("message_id")
        .in("message_id", allMsgIds)
        .in("user_id", possibleUserIds)
        .eq("status", "seen");

      const seenSet = new Set((seenStatuses || []).map((s: any) => s.message_id));

      receivedMsgs.forEach((m: any) => {
        if (!seenSet.has(m.id)) {
          unreadMap[m.conversation_id] = (unreadMap[m.conversation_id] || 0) + 1;
        }
      });
    }

    // Step 9: Assemble final result
    const result: Conversation[] = convs.map((c: any) => {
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
        unread_count: unreadMap[c.id] || 0,
      };
    });

    return result;
  } catch (err) {
    console.error("Error in getConversations:", err);
    return [];
  }
}

// Fetch messages in a conversation
export async function getMessages(
  conversationId: string,
  limit: number = 50,
  beforeTimestamp?: string
): Promise<Message[]> {
  try {
    let query = supabase
      .from("messages")
      .select("*, message_status(*)")
      .eq("conversation_id", conversationId);

    if (beforeTimestamp) {
      query = query.lt("created_at", beforeTimestamp);
    }

    const { data: msgs, error } = await query
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    if (!msgs) return [];

    const result: Message[] = msgs.map((row: any) => {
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

    return result.reverse();
  } catch (err) {
    console.error("Error in getMessages:", err);
    return [];
  }
}

// Send a new message (text or attachment)
export async function sendMessage(
  conversationId: string,
  currentUserId: string,
  messageText: string,
  attachmentUrl?: string
): Promise<Message | null> {
  try {
    const cId = String(currentUserId).trim();
    if (!cId || !conversationId) return null;

    // Ensure sender user ID exists in public.users to satisfy messages.sender_id foreign key constraint
    await ensureUserInUsersTable(cId);

    const msgType = attachmentUrl ? (attachmentUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? "image" : "file") : "text";

    const { data: msg, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: cId,
        message: messageText || (attachmentUrl ? "Attachment" : ""),
        message_type: msgType,
        attachment_url: attachmentUrl || null,
        deleted: false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error inserting message:", error);
      throw error;
    }

    // Fetch other conversation members to create status entries
    const { data: members } = await supabase
      .from("conversation_members")
      .select("user_id")
      .eq("conversation_id", conversationId);

    if (members && members.length > 0) {
      const senderAliases = await getPossibleUserIds(cId);
      const senderAliasSet = new Set(senderAliases.map((a) => a.toLowerCase().trim()));

      const otherMembers = members.filter(
        (m) => !senderAliasSet.has(String(m.user_id).toLowerCase().trim())
      );

      if (otherMembers.length > 0) {
        const otherIds = otherMembers.map((m) => String(m.user_id));

        await Promise.all(otherIds.map((id) => ensureUserInUsersTable(id)));

        const { data: presenceData } = await supabase
          .from("user_presence")
          .select("user_id, status")
          .in("user_id", otherIds);

        const onlineSet = new Set(
          (presenceData || [])
            .filter((p: any) => p.status === "online")
            .map((p: any) => String(p.user_id))
        );

        const statusInserts = otherMembers.map((member) => ({
          message_id: msg.id,
          user_id: String(member.user_id),
          status: onlineSet.has(String(member.user_id)) ? "delivered" : "sent",
        }));

        await supabase
          .from("message_status")
          .upsert(statusInserts, { onConflict: "message_id,user_id" });
      }
    }

    return {
      id: msg.id,
      conversation_id: msg.conversation_id,
      sender_id: String(msg.sender_id),
      message: msg.message,
      message_type: msg.message_type,
      attachment_url: msg.attachment_url,
      edited_at: msg.edited_at,
      deleted: msg.deleted,
      created_at: msg.created_at,
      status: "sent",
    };
  } catch (err: any) {
    console.error("Error in sendMessage:", err?.message || err);
    return null;
  }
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
