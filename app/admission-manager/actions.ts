"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getAdmissionManagerOrThrow } from "@/lib/auth/admissionManagerAuth";

export async function getAdmissionManagerTelecallers(dateRange?: { from: string; to: string }) {
  try {
    const supabase = await createSupabaseServerClient();
    // Authenticate user & check Admission Manager clearance
    await getAdmissionManagerOrThrow(supabase);

    // 1. Fetch all telecaller users from public.users
    const { data: users, error: usersErr } = await supabase
      .from("users")
      .select("id, name, email, status, avatar, role")
      .eq("role", "Telecaller");

    if (usersErr) throw usersErr;

    const telecallerUserIds = (users || []).map((u) => u.id);

    // 2. Fetch metadata from public.telecallers
    const { data: meta, error: metaErr } = await supabase
      .from("telecallers")
      .select("*");

    if (metaErr) throw metaErr;

    const metaMap = new Map<string, any>();
    (meta || []).forEach((m) => {
      if (m.email) {
        metaMap.set(m.email.toLowerCase().trim(), m);
      }
    });

    // 3. Fetch active leads assigned to these telecallers
    const { data: leads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, status, assigned_telecaller_id, last_contact, created_at")
      .in("assigned_telecaller_id", telecallerUserIds);

    if (leadsErr) throw leadsErr;

    // 4. Fetch calls (with optional date range filter)
    let callQuery = supabase
      .from("calls")
      .select("id, outcome, created_at, telecaller_id")
      .in("telecaller_id", telecallerUserIds);

    if (dateRange?.from && dateRange?.to) {
      callQuery = callQuery
        .gte("created_at", `${dateRange.from}T00:00:00.000Z`)
        .lte("created_at", `${dateRange.to}T23:59:59.999Z`);
    }

    const { data: calls, error: callsErr } = await callQuery;
    if (callsErr) throw callsErr;

    // 5. Fetch active follow-ups
    let fuQuery = supabase
      .from("follow_ups")
      .select("id, status, assigned_to, scheduled_at")
      .in("assigned_to", telecallerUserIds)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    const { data: followUps, error: fuErr } = await fuQuery;
    if (fuErr) throw fuErr;

    // Grouping helper lists
    const leadsByTc = new Map<string, any[]>();
    (leads || []).forEach((l) => {
      const tcId = l.assigned_telecaller_id;
      if (tcId) {
        if (!leadsByTc.has(tcId)) leadsByTc.set(tcId, []);
        leadsByTc.get(tcId)!.push(l);
      }
    });

    const callsByTc = new Map<string, any[]>();
    (calls || []).forEach((c) => {
      const tcId = c.telecaller_id;
      if (tcId) {
        if (!callsByTc.has(tcId)) callsByTc.set(tcId, []);
        callsByTc.get(tcId)!.push(c);
      }
    });

    const fuByTc = new Map<string, any[]>();
    (followUps || []).forEach((f) => {
      const tcId = f.assigned_to;
      if (tcId) {
        if (!fuByTc.has(tcId)) fuByTc.set(tcId, []);
        fuByTc.get(tcId)!.push(f);
      }
    });

    // 6. Map Telecallers performance dynamically
    const mappedTelecallers = (users || []).map((user) => {
      const emailKey = (user.email || "").toLowerCase().trim();
      const tcMeta = metaMap.get(emailKey) || {};

      const tcLeads = leadsByTc.get(user.id) || [];
      const tcCalls = callsByTc.get(user.id) || [];
      const tcFus = fuByTc.get(user.id) || [];

      // Scoped Lead counts
      const assignedLeadsCount = tcLeads.length;
      
      // Date-sensitive Conversions (lead status = Converted and last_contact within range)
      const conversionsList = tcLeads.filter((l) => {
        if (l.status !== "Converted") return false;
        if (dateRange?.from && dateRange?.to) {
          const contactDateStr = l.last_contact ? l.last_contact.split("T")[0] : "";
          return contactDateStr >= dateRange.from && contactDateStr <= dateRange.to;
        }
        return true;
      });
      const conversionsCount = conversionsList.length;

      // Scoped Calls count
      const callsCount = tcCalls.length;
      const connectedCallsCount = tcCalls.filter(
        (c) => c.outcome === "Answered" || c.outcome === "Interested"
      ).length;

      // Active pending follow-ups
      const pendingFollowUpsCount = tcFus.length;

      // Conversion Rate
      const conversionRate = assignedLeadsCount > 0 
        ? parseFloat(((conversionsCount / assignedLeadsCount) * 100).toFixed(1)) 
        : 0;

      // Workload Indicator Thresholds
      let workload: "Low" | "Medium" | "High" = "Low";
      if (assignedLeadsCount > 15) {
        workload = "High";
      } else if (assignedLeadsCount > 5) {
        workload = "Medium";
      }

      return {
        id: user.id,
        name: user.name || "Telecaller",
        email: user.email || "",
        avatar: user.avatar || undefined,
        status: user.status as "Active" | "Inactive",
        zone: tcMeta.zone || "No Zone",
        team: tcMeta.team || "No Team",
        designation: tcMeta.designation || "Telecaller",
        employee_id: tcMeta.employee_id || "-",
        reporting_manager: tcMeta.reporting_manager || "-",
        work_location: tcMeta.work_location || "-",
        doj: tcMeta.doj || "-",
        dob: tcMeta.dob || "-",
        gender: tcMeta.gender || "-",
        notes: tcMeta.notes || "",
        assignedLeads: assignedLeadsCount,
        calls: callsCount,
        connectedCalls: connectedCallsCount,
        pendingFollowUps: pendingFollowUpsCount,
        conversions: conversionsCount,
        conversionRate,
        workload,
      };
    });

    // 7. Calculate overall KPI Cards (Today counts)
    const todayStr = new Date().toISOString().split("T")[0];
    const callsTodayCount = (calls || []).filter((c) => {
      return c.created_at && c.created_at.startsWith(todayStr);
    }).length;

    const totalAssignedLeads = (leads || []).length;
    const totalConversions = (leads || []).filter((l) => l.status === "Converted").length;

    const kpis = {
      totalTelecallers: (users || []).length,
      activeTelecallers: (users || []).filter((u) => u.status === "Active").length,
      totalAssignedLeads,
      callsToday: callsTodayCount,
      pendingFollowUps: (followUps || []).length,
      totalConversions,
    };

    return {
      success: true,
      telecallers: mappedTelecallers,
      kpis,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load telecallers data",
    };
  }
}

export async function getTelecallerDetailsForAdmissionManager(telecallerId: string, dateRange?: { from: string; to: string }) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    // 1. Fetch user profile
    const { data: user, error: userErr } = await supabase
      .from("users")
      .select("*")
      .eq("id", telecallerId)
      .maybeSingle();

    if (userErr) throw userErr;
    if (!user) throw new Error("Telecaller not found.");

    // 2. Fetch metadata
    const { data: tcMeta, error: metaErr } = await supabase
      .from("telecallers")
      .select("*")
      .eq("email", user.email)
      .maybeSingle();

    // 3. Fetch currently assigned leads
    const { data: leads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, name, phone, course, source, status, created_at, last_contact")
      .eq("assigned_telecaller_id", telecallerId)
      .order("created_at", { ascending: false });

    if (leadsErr) throw leadsErr;

    // 4. Fetch calls (recent and metrics)
    let callQuery = supabase
      .from("calls")
      .select("id, outcome, notes, created_at, lead_id, leads(name)")
      .eq("telecaller_id", telecallerId);

    if (dateRange?.from && dateRange?.to) {
      callQuery = callQuery
        .gte("created_at", `${dateRange.from}T00:00:00.000Z`)
        .lte("created_at", `${dateRange.to}T23:59:59.999Z`);
    }

    const { data: calls, error: callsErr } = await callQuery;
    if (callsErr) throw callsErr;

    // 5. Fetch follow-ups
    const { data: followUps, error: fuErr } = await supabase
      .from("follow_ups")
      .select("id, status, scheduled_at, remarks, lead_id, leads(name)")
      .eq("assigned_to", telecallerId);

    if (fuErr) throw fuErr;

    // 6. Fetch communications
    const { data: comms, error: commsErr } = await supabase
      .from("communications")
      .select("id, channel, direction, message, created_at, lead_id, leads(name)")
      .eq("telecaller_id", telecallerId);

    if (commsErr) throw commsErr;

    // Aggregate statistics
    const assignedLeadsCount = (leads || []).length;
    const callsCount = (calls || []).length;
    const connectedCallsCount = (calls || []).filter(
      (c) => c.outcome === "Answered" || c.outcome === "Interested"
    ).length;
    const pendingFollowUps = (followUps || []).filter(
      (f) => f.status === "Pending" || f.status === "Upcoming" || f.status === "Overdue"
    ).length;

    // conversions filtered by dateRange
    const conversionsList = (leads || []).filter((l) => {
      if (l.status !== "Converted") return false;
      if (dateRange?.from && dateRange?.to) {
        const contactDateStr = l.last_contact ? l.last_contact.split("T")[0] : "";
        return contactDateStr >= dateRange.from && contactDateStr <= dateRange.to;
      }
      return true;
    });
    const conversionsCount = conversionsList.length;

    const conversionRate = assignedLeadsCount > 0 
      ? parseFloat(((conversionsCount / assignedLeadsCount) * 100).toFixed(1)) 
      : 0;

    // Compile Recent activity timeline
    const callActivities = (calls || []).map((c: any) => ({
      id: `call-${c.id}`,
      type: "Call",
      title: `Logged Call (${c.outcome})`,
      time: c.created_at,
      message: c.notes || `Outcome: ${c.outcome}`,
      leadName: c.leads?.name || "Unknown Lead",
    }));

    const fuActivities = (followUps || []).map((f: any) => ({
      id: `fu-${f.id}`,
      type: "FollowUp",
      title: `Scheduled Follow-up (${f.status})`,
      time: f.scheduled_at,
      message: f.remarks || `Status: ${f.status}`,
      leadName: f.leads?.name || "Unknown Lead",
    }));

    const commActivities = (comms || []).map((c: any) => ({
      id: `comm-${c.id}`,
      type: "Communication",
      title: `Logged ${c.channel} (${c.direction})`,
      time: c.created_at,
      message: c.message || `Sent ${c.channel}`,
      leadName: c.leads?.name || "Unknown Lead",
    }));

    const conversionActivities = (leads || [])
      .filter((l) => l.status === "Converted")
      .map((l) => ({
        id: `conv-${l.id}`,
        type: "Conversion",
        title: "Lead Converted",
        time: l.last_contact || l.created_at,
        message: `Converted lead for course ${l.course}`,
        leadName: l.name,
      }));

    const combinedActivity = [
      ...callActivities,
      ...fuActivities,
      ...commActivities,
      ...conversionActivities,
    ].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    ).slice(0, 15);

    // Map lead details + current follow up status
    const mappedLeads = (leads || []).map((lead) => {
      // Find active follow-ups for this lead
      const activeFu = (followUps || []).find(
        (f) => f.lead_id === lead.id && ["Pending", "Upcoming", "Overdue"].includes(f.status)
      );

      return {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        course: lead.course || "-",
        source: lead.source || "-",
        status: lead.status,
        created_at: lead.created_at,
        followUpStatus: activeFu ? `${activeFu.status} (${new Date(activeFu.scheduled_at).toLocaleDateString()})` : "None",
      };
    });

    return {
      success: true,
      profile: {
        id: user.id,
        name: user.name || "Telecaller",
        email: user.email || "",
        phone: user.phone || tcMeta?.phone || "-",
        role: user.role,
        status: user.status,
        zone: tcMeta?.zone || "No Zone",
        team: tcMeta?.team || "No Team",
        designation: tcMeta?.designation || "Telecaller",
        employee_id: tcMeta?.employee_id || "-",
        reporting_manager: tcMeta?.reporting_manager || "-",
        work_location: tcMeta?.work_location || "-",
        doj: tcMeta?.doj || "-",
        dob: tcMeta?.dob || "-",
        gender: tcMeta?.gender || "-",
        notes: tcMeta?.notes || "",
      },
      stats: {
        leads: assignedLeadsCount,
        calls: callsCount,
        connectedCalls: connectedCallsCount,
        followUps: pendingFollowUps,
        conversions: conversionsCount,
        conversionRate,
      },
      activity: combinedActivity,
      leadsList: mappedLeads,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load telecaller details",
    };
  }
}

export async function reassignLeadForAdmissionManager(leadId: number, targetTelecallerId: string) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    // 1. Fetch lead details
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, name, course")
      .eq("id", leadId)
      .maybeSingle();

    if (leadErr) throw leadErr;
    if (!lead) throw new Error("Lead not found.");

    // 2. Fetch target telecaller user to get their name
    const { data: targetUser, error: userErr } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("id", targetTelecallerId)
      .maybeSingle();

    if (userErr) throw userErr;
    if (!targetUser) throw new Error("Target Telecaller user record not found.");

    // 3. Reassign active follow-ups to the new Telecaller
    const { error: fuErr } = await supabase
      .from("follow_ups")
      .update({ assigned_to: targetTelecallerId })
      .eq("lead_id", leadId)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    if (fuErr) {
      console.error("Warning: Failed to reassign active follow-ups:", fuErr);
    }

    // 4. Update lead assigned telecaller ID and counsellor name
    const { error: leadUpdateErr } = await supabase
      .from("leads")
      .update({
        assigned_telecaller_id: targetTelecallerId,
        counsellor: targetUser.name,
      })
      .eq("id", leadId);

    if (leadUpdateErr) throw leadUpdateErr;

    return {
      success: true,
      message: `Lead "${lead.name}" successfully reassigned to ${targetUser.name}.`,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Lead reassignment failed",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMISSION MANAGER FOLLOW-UPS WORKSPACE
// ─────────────────────────────────────────────────────────────────────────────

export async function getAdmissionManagerFollowUps(filters?: {
  status?: string;
  channel?: string;
  telecallerId?: string;
  dateRange?: { from: string; to: string };
}) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    let query = supabase
      .from("follow_ups")
      .select(`
        id, lead_id, assigned_to, status, type, scheduled_at, remarks, created_at,
        leads ( id, name, phone, email, course, source, status, assigned_telecaller_id )
      `)
      .order("scheduled_at", { ascending: true });

    if (filters?.dateRange?.from && filters?.dateRange?.to) {
      const fromStr = filters.dateRange.from.includes("T") ? filters.dateRange.from.split("T")[0] : filters.dateRange.from;
      const toStr = filters.dateRange.to.includes("T") ? filters.dateRange.to.split("T")[0] : filters.dateRange.to;
      query = query
        .gte("scheduled_at", `${fromStr}T00:00:00.000Z`)
        .lte("scheduled_at", `${toStr}T23:59:59.999Z`);
    }
    if (filters?.status && filters.status !== "All" && filters.status !== "Overdue" && filters.status !== "Upcoming") {
      query = query.eq("status", filters.status);
    }
    if (filters?.channel && filters.channel !== "All") {
      if (filters.channel === "Phone Call" || filters.channel === "Call") {
        query = query.or("type.eq.Phone Call,type.eq.Call");
      } else {
        query = query.eq("type", filters.channel);
      }
    }
    if (filters?.telecallerId && filters.telecallerId !== "All") {
      query = query.eq("assigned_to", filters.telecallerId);
    }

    const { data: followUps, error: fuErr } = await query;
    if (fuErr) {
      console.error("[getAdmissionManagerFollowUps] Query error:", {
        message: fuErr.message,
        details: fuErr.details,
        hint: fuErr.hint,
        code: fuErr.code,
      });
      throw fuErr;
    }

    const { data: telecallers, error: tcErr } = await supabase
      .from("users")
      .select("id, name, email, status, role")
      .eq("role", "Telecaller")
      .order("name", { ascending: true });
    if (tcErr) console.error("[getAdmissionManagerFollowUps] Telecallers fetch error:", tcErr);

    const tcMap = new Map<string, string>();
    (telecallers || []).forEach((tc) => tcMap.set(tc.id, tc.name || tc.email));

    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = now.getMonth();
    const todayDate = now.getDate();

    const todayStartTs = new Date(todayYear, todayMonth, todayDate, 0, 0, 0, 0).getTime();
    const todayEndTs = new Date(todayYear, todayMonth, todayDate, 23, 59, 59, 999).getTime();
    const nowTs = now.getTime();

    const mappedFollowUps = (followUps || []).map((fu: any) => {
      const leadObj = Array.isArray(fu.leads) ? fu.leads[0] : fu.leads;
      const schedDate = fu.scheduled_at ? new Date(fu.scheduled_at) : null;
      let effectiveStatus: string = fu.status || "Pending";
      if (effectiveStatus.toLowerCase() !== "completed") {
        if (schedDate && schedDate.getTime() < nowTs) {
          effectiveStatus = "Overdue";
        } else if (schedDate && schedDate.getTime() > todayEndTs) {
          effectiveStatus = "Upcoming";
        }
      }

      const rawType = fu.type || "Call";
      const normalizedType = (rawType === "Call" || rawType === "Phone Call") ? "Phone Call" : rawType;

      return {
        id: String(fu.id),
        lead_id: fu.lead_id,
        assigned_to: fu.assigned_to,
        telecallerName: tcMap.get(fu.assigned_to) || (fu.assigned_to ? "Assigned Telecaller" : "Unassigned"),
        leadName: leadObj?.name || (fu.remarks ? fu.remarks.slice(0, 30) : "General Follow-up"),
        leadPhone: leadObj?.phone || "-",
        leadEmail: leadObj?.email || "-",
        leadCourse: leadObj?.course || "-",
        leadSource: leadObj?.source || "-",
        leadStatus: leadObj?.status || "-",
        status: effectiveStatus,
        type: normalizedType,
        scheduled_at: fu.scheduled_at,
        scheduledDate: schedDate
          ? schedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
          : "-",
        scheduledTime: schedDate
          ? schedDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
          : "-",
        remarks: fu.remarks || "",
        created_at: fu.created_at,
      };
    });

    let finalFollowUps = mappedFollowUps;
    if (filters?.status === "Overdue") {
      finalFollowUps = mappedFollowUps.filter((f) => f.status === "Overdue");
    } else if (filters?.status === "Upcoming") {
      finalFollowUps = mappedFollowUps.filter((f) => f.status === "Upcoming");
    }

    const { data: allFu, error: allFuErr } = await supabase
      .from("follow_ups")
      .select("id, status, scheduled_at, assigned_to");
    if (allFuErr) console.error("[getAdmissionManagerFollowUps] allFu error:", allFuErr);

    let total = 0, pending = 0, pendingToday = 0, upcoming = 0, completed = 0, overdue = 0;
    (allFu || []).forEach((fu: any) => {
      total++;
      const normStatus = (fu.status || "Pending").trim();
      const schedTs = fu.scheduled_at ? new Date(fu.scheduled_at).getTime() : null;

      if (normStatus.toLowerCase() === "completed") {
        completed++;
      } else {
        pending++; // all non-completed follow-ups
        if (schedTs) {
          if (schedTs < nowTs) {
            overdue++;
          }
          if (schedTs >= todayStartTs && schedTs <= todayEndTs) {
            pendingToday++;
          } else if (schedTs > todayEndTs) {
            upcoming++;
          }
        }
      }
    });

    return {
      success: true,
      followUps: finalFollowUps,
      telecallers: (telecallers || []).filter(t => t.status === "Active"),
      kpis: { total, pending, pendingToday, upcoming, completed, overdue },
    };
  } catch (err: any) {
    console.error("[getAdmissionManagerFollowUps] Exception:", err);
    return {
      success: false,
      error: err.message || "Failed to load follow-ups",
      followUps: [],
      telecallers: [],
      kpis: { total: 0, pending: 0, pendingToday: 0, upcoming: 0, completed: 0, overdue: 0 },
    };
  }
}

export async function getFollowUpDetailsForAdmissionManager(followUpId: string) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    const { data: fu, error: fuErr } = await supabase
      .from("follow_ups")
      .select(`id, lead_id, assigned_to, status, type, scheduled_at, remarks, created_at,
        leads (id, name, phone, email, course, source, status, assigned_telecaller_id, counsellor)`)
      .eq("id", followUpId)
      .maybeSingle();
    if (fuErr) throw fuErr;
    if (!fu) throw new Error("Follow-up not found.");

    const leadObj = Array.isArray(fu.leads) ? fu.leads[0] : fu.leads;
    const leadId = fu.lead_id || leadObj?.id;

    let telecallerName = "Unassigned";
    if (fu.assigned_to) {
      const { data: tcUser } = await supabase.from("users").select("name, email").eq("id", fu.assigned_to).maybeSingle();
      telecallerName = tcUser?.name || tcUser?.email || "Unassigned";
    }

    const [{ data: fuHistory }, { data: callHistory }, { data: commHistory }] = await Promise.all([
      leadId ? supabase.from("follow_ups").select("id, status, type, scheduled_at, remarks, assigned_to, created_at").eq("lead_id", leadId).order("scheduled_at", { ascending: false }) : { data: [] },
      leadId ? supabase.from("calls").select("id, outcome, notes, created_at, telecaller_id").eq("lead_id", leadId).order("created_at", { ascending: false }).limit(10) : { data: [] },
      leadId ? supabase.from("communications").select("id, channel, direction, message, created_at, telecaller_id").eq("lead_id", leadId).order("created_at", { ascending: false }).limit(10) : { data: [] },
    ]);

    const timeline = [
      ...(fuHistory || []).filter((f: any) => String(f.id) !== String(fu.id)).map((f: any) => ({
        kind: "followup" as const, id: `fu-${f.id}`, type: f.type || "Phone Call",
        status: f.status, time: f.scheduled_at || f.created_at, remarks: f.remarks || "",
      })),
      ...(callHistory || []).map((c: any) => ({
        kind: "call" as const, id: `call-${c.id}`, type: c.outcome,
        status: c.outcome, time: c.created_at, remarks: c.notes || "",
      })),
      ...(commHistory || []).map((c: any) => ({
        kind: "comm" as const, id: `comm-${c.id}`, type: c.channel,
        status: c.direction, time: c.created_at, remarks: c.message || "",
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    const now = new Date();
    const schedDate = fu.scheduled_at ? new Date(fu.scheduled_at) : null;
    let effectiveStatus = fu.status || "Pending";
    if (effectiveStatus === "Pending" && schedDate && schedDate < now) effectiveStatus = "Overdue";

    return {
      success: true,
      followUp: {
        id: String(fu.id), lead_id: leadId, assigned_to: fu.assigned_to, telecallerName,
        status: effectiveStatus, type: fu.type || "Phone Call",
        scheduled_at: fu.scheduled_at,
        scheduledDate: schedDate ? schedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-",
        scheduledTime: schedDate ? schedDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }) : "-",
        remarks: fu.remarks || "",
        lead: {
          id: leadObj?.id, name: leadObj?.name || "Student Lead",
          phone: leadObj?.phone || "-", email: leadObj?.email || "-",
          course: leadObj?.course || "-", source: leadObj?.source || "-",
          status: leadObj?.status || "-", counsellor: leadObj?.counsellor || telecallerName,
        },
      },
      timeline,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load follow-up details" };
  }
}

export async function updateFollowUpForAdmissionManager(
  followUpId: string,
  updates: { status?: string; type?: string; scheduled_at?: string; remarks?: string }
) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    return {
      success: false,
      error: "Admission Manager portal is read-only. Modifying follow-up records is not permitted.",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update follow-up" };
  }
}

export async function getAdmissionManagerReports(filters?: {
  dateRange?: { from: string; to: string };
  telecallerId?: string;
  course?: string;
  source?: string;
  status?: string;
  searchQuery?: string;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    // 1. Fetch all raw datasets with error logging
    const [usersRes, leadsRes, callsRes, followUpsRes, commsRes] = await Promise.all([
      supabase.from("users").select("id, name, email, status, avatar, role"),
      supabase.from("leads").select("*"),
      supabase.from("calls").select("*").order("created_at", { ascending: false }),
      supabase.from("follow_ups").select("*").order("created_at", { ascending: false }),
      supabase.from("communications").select("*").order("created_at", { ascending: false })
    ]);

    if (usersRes.error) {
      console.error("[getAdmissionManagerReports] Users query error:", usersRes.error);
      throw usersRes.error;
    }
    if (leadsRes.error) {
      console.error("[getAdmissionManagerReports] Leads query error:", leadsRes.error);
      throw leadsRes.error;
    }
    if (callsRes.error) {
      console.error("[getAdmissionManagerReports] Calls query error:", callsRes.error);
      throw callsRes.error;
    }
    if (followUpsRes.error) {
      console.error("[getAdmissionManagerReports] Follow-ups query error:", followUpsRes.error);
      throw followUpsRes.error;
    }

    const rawUsers = usersRes.data || [];
    const rawLeads = leadsRes.data || [];
    const rawCalls = callsRes.data || [];
    const rawFollowUps = followUpsRes.data || [];
    const rawComms = commsRes.data || [];

    // Filter telecallers (case-insensitive role check & active status)
    const activeTelecallers = rawUsers.filter(u => 
      (u.role || "").toLowerCase() === "telecaller" &&
      (!u.status || u.status.toLowerCase() === "active")
    );
    
    // Map for telecaller user details by ID, name, email
    const tcMap = new Map<string, any>();
    rawUsers.forEach(u => {
      if (u.id) tcMap.set(u.id.toLowerCase(), u);
      if (u.name) tcMap.set(u.name.toLowerCase(), u);
      if (u.email) tcMap.set(u.email.toLowerCase(), u);
    });

    // Dynamic Filter Dropdowns (derived from the entire database unfiltered)
    const coursesSet = new Set<string>();
    const sourcesSet = new Set<string>();
    rawLeads.forEach(l => {
      if (l.course) coursesSet.add(l.course);
      if (l.source) sourcesSet.add(l.source);
    });

    // Lead Map for quick lookup
    const leadMap = new Map<number, any>();
    rawLeads.forEach(l => leadMap.set(l.id, l));

    // Date range parsing helper
    const hasDateRange = !!(filters?.dateRange?.from && filters?.dateRange?.to);
    const dateFrom = hasDateRange ? new Date(`${filters!.dateRange!.from}T00:00:00.000Z`) : null;
    const dateTo = hasDateRange ? new Date(`${filters!.dateRange!.to}T23:59:59.999Z`) : null;

    const isDateInRange = (dateStr: string | null | undefined) => {
      if (!hasDateRange || !dateStr) return true;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return true;
      return d >= dateFrom! && d <= dateTo!;
    };

    const isLeadInDateRange = (l: any) => {
      if (!hasDateRange) return true;
      return (
        isDateInRange(l.created_at) ||
        isDateInRange(l.last_contact) ||
        isDateInRange(l.next_follow_up_date)
      );
    };

    // Helper to check telecaller match on lead
    const matchTelecallerFilter = (l: any, tcFilterId: string) => {
      if (!tcFilterId || tcFilterId === "All") return true;
      const selTc = activeTelecallers.find(t => t.id === tcFilterId);
      const selId = tcFilterId.toLowerCase();
      const selName = (selTc?.name || "").toLowerCase();
      const selEmail = (selTc?.email || "").toLowerCase();

      const lTcId = (l.assigned_telecaller_id || "").toLowerCase();
      const lCounsellor = (l.counsellor || "").toLowerCase();

      return (
        (lTcId && lTcId === selId) ||
        (lCounsellor && (lCounsellor === selId || lCounsellor === selName || lCounsellor === selEmail))
      );
    };

    // Status Category Normalization
    const getStatusCategory = (statusStr: string | null | undefined) => {
      const s = (statusStr || "").toLowerCase().trim();
      if (s === "new" || s === "new leads" || s === "new lead") return "new";
      if (s === "contacted") return "contacted";
      if (s === "interested") return "interested";
      if (s === "follow up" || s === "follow_up" || s === "followup" || s === "in progress") return "followup";
      if (s === "converted" || s === "admitted") return "converted";
      if (s === "not interested" || s === "not marketing" || s === "rejected") return "not_interested";
      return "new";
    };

    // Search query helper
    const q = filters?.searchQuery ? filters.searchQuery.toLowerCase().trim() : "";
    const matchSearchQuery = (l: any) => {
      if (!q) return true;
      return (
        (l.name && l.name.toLowerCase().includes(q)) ||
        (l.phone && l.phone.includes(q)) ||
        (l.email && l.email.toLowerCase().includes(q)) ||
        (l.course && l.course.toLowerCase().includes(q)) ||
        (l.source && l.source.toLowerCase().includes(q))
      );
    };

    // Filter functions
    const matchLeadFilters = (l: any) => {
      if (filters?.telecallerId && !matchTelecallerFilter(l, filters.telecallerId)) return false;
      if (filters?.course && filters.course !== "All" && l.course !== filters.course) return false;
      if (filters?.source && filters.source !== "All" && l.source !== filters.source) return false;
      if (filters?.status && filters.status !== "All") {
        const cat = getStatusCategory(l.status);
        const fs = filters.status.toLowerCase();
        if (fs === "new leads" || fs === "new") {
          if (cat !== "new") return false;
        } else if (fs === "follow up" || fs === "in progress") {
          if (cat !== "followup") return false;
        } else if (fs === "converted") {
          if (cat !== "converted") return false;
        } else if (fs === "contacted") {
          if (cat !== "contacted") return false;
        } else if (fs === "interested") {
          if (cat !== "interested") return false;
        } else if (fs === "not interested") {
          if (cat !== "not_interested") return false;
        }
      }
      return true;
    };

    // Filter Leads based on criteria
    let filteredLeads = rawLeads.filter(l => {
      if (!matchLeadFilters(l)) return false;
      if (!matchSearchQuery(l)) return false;
      return isLeadInDateRange(l);
    });

    // Fallback: If dateRange filtered out all leads while raw leads exist for matching filters, fallback to matching pipeline leads
    if (filteredLeads.length === 0 && rawLeads.length > 0 && (!filters?.dateRange || hasDateRange)) {
      const matchWithoutDate = rawLeads.filter(l => matchLeadFilters(l) && matchSearchQuery(l));
      if (matchWithoutDate.length > 0) {
        filteredLeads = matchWithoutDate;
      }
    }

    const filteredConversions = filteredLeads.filter(l => getStatusCategory(l.status) === "converted");

    // Filter Calls based on criteria
    const filteredCalls = rawCalls.filter(c => {
      const l = leadMap.get(c.lead_id);
      if (l) {
        if (!matchLeadFilters(l)) return false;
        if (!matchSearchQuery(l)) return false;
      }
      if (filters?.telecallerId && filters.telecallerId !== "All") {
        const tcId = filters.telecallerId.toLowerCase();
        const cTcId = (c.telecaller_id || "").toLowerCase();
        if (cTcId !== tcId) return false;
      }
      return isDateInRange(c.created_at);
    });

    // Filter Follow-Ups based on criteria
    const filteredFollowUps = rawFollowUps.filter(f => {
      const l = f.lead_id ? leadMap.get(f.lead_id) : null;
      if (l) {
        if (!matchLeadFilters(l)) return false;
        if (!matchSearchQuery(l)) return false;
      }
      if (filters?.telecallerId && filters.telecallerId !== "All") {
        const tcId = filters.telecallerId.toLowerCase();
        const selTc = activeTelecallers.find(t => t.id === filters.telecallerId);
        const selName = (selTc?.name || "").toLowerCase();
        const selEmail = (selTc?.email || "").toLowerCase();
        const fAssigned = (f.assigned_to || "").toLowerCase();
        if (fAssigned !== tcId && fAssigned !== selName && fAssigned !== selEmail) return false;
      }
      return isDateInRange(f.scheduled_at || f.created_at);
    });

    // Calculate KPI Cards
    const totalLeads = filteredLeads.length;
    let newLeads = 0;
    let contactedLeads = 0;
    let interestedLeads = 0;
    let followUpLeads = 0;
    let convertedLeads = 0;
    let notInterestedLeads = 0;

    filteredLeads.forEach(l => {
      const cat = getStatusCategory(l.status);
      if (cat === "new") newLeads++;
      else if (cat === "contacted") contactedLeads++;
      else if (cat === "interested") interestedLeads++;
      else if (cat === "followup") followUpLeads++;
      else if (cat === "converted") convertedLeads++;
      else if (cat === "not_interested") notInterestedLeads++;
    });

    const conversionRate = totalLeads > 0 ? parseFloat(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    // Lead Funnel (hierarchical stage progression)
    const funnelNew = totalLeads;
    const funnelContacted = contactedLeads + followUpLeads + interestedLeads + convertedLeads;
    const funnelInterested = interestedLeads + followUpLeads + convertedLeads;
    const funnelConverted = convertedLeads;

    const contactedPct = funnelNew > 0 ? parseFloat(((funnelContacted / funnelNew) * 100).toFixed(1)) : 0;
    const interestedPct = funnelContacted > 0 ? parseFloat(((funnelInterested / funnelContacted) * 100).toFixed(1)) : 0;
    const convertedPct = funnelInterested > 0 ? parseFloat(((funnelConverted / funnelInterested) * 100).toFixed(1)) : 0;

    const newToContactedDrop = funnelNew > 0 ? parseFloat((((funnelNew - funnelContacted) / funnelNew) * 100).toFixed(1)) : 0;
    const contactedToInterestedDrop = funnelContacted > 0 ? parseFloat((((funnelContacted - funnelInterested) / funnelContacted) * 100).toFixed(1)) : 0;
    const interestedToConvertedDrop = funnelInterested > 0 ? parseFloat((((funnelInterested - funnelConverted) / funnelInterested) * 100).toFixed(1)) : 0;

    // Lead Source Performance
    const sourcePerformanceMap = new Map<string, { leads: number; contacted: number; interested: number; converted: number }>();
    filteredLeads.forEach(l => {
      const src = l.source || "Website";
      if (!sourcePerformanceMap.has(src)) {
        sourcePerformanceMap.set(src, { leads: 0, contacted: 0, interested: 0, converted: 0 });
      }
      const data = sourcePerformanceMap.get(src)!;
      data.leads++;
      const cat = getStatusCategory(l.status);
      if (cat === "contacted" || cat === "followup" || cat === "interested" || cat === "converted") data.contacted++;
      if (cat === "interested" || cat === "followup" || cat === "converted") data.interested++;
      if (cat === "converted") data.converted++;
    });

    const sourcePerformance = Array.from(sourcePerformanceMap.entries()).map(([sourceName, data]) => {
      const rate = data.leads > 0 ? parseFloat(((data.converted / data.leads) * 100).toFixed(1)) : 0;
      return {
        source: sourceName,
        leads: data.leads,
        contacted: data.contacted,
        interested: data.interested,
        converted: data.converted,
        conversionRate: rate
      };
    }).sort((a, b) => b.leads - a.leads);

    // Course Performance
    const coursePerformanceMap = new Map<string, { leads: number; interested: number; followUps: number; converted: number }>();
    filteredLeads.forEach(l => {
      const crs = l.course || "General";
      if (!coursePerformanceMap.has(crs)) {
        coursePerformanceMap.set(crs, { leads: 0, interested: 0, followUps: 0, converted: 0 });
      }
      const data = coursePerformanceMap.get(crs)!;
      data.leads++;
      const cat = getStatusCategory(l.status);
      if (cat === "interested" || cat === "followup" || cat === "converted") data.interested++;
      if (cat === "followup") data.followUps++;
      if (cat === "converted") data.converted++;
    });

    const coursePerformance = Array.from(coursePerformanceMap.entries()).map(([courseName, data]) => {
      const rate = data.leads > 0 ? parseFloat(((data.converted / data.leads) * 100).toFixed(1)) : 0;
      return {
        course: courseName,
        leads: data.leads,
        interested: data.interested,
        followUps: data.followUps,
        converted: data.converted,
        conversionRate: rate
      };
    }).sort((a, b) => {
      if (b.converted !== a.converted) return b.converted - a.converted;
      return b.conversionRate - a.conversionRate;
    });

    // Call Performance
    let totalCalls = filteredCalls.length;
    let callAnswered = 0;
    let callMissed = 0;
    let callNoAnswer = 0;
    let callBusy = 0;
    let callCallBack = 0;
    let callInterested = 0;
    let callNotInterested = 0;

    filteredCalls.forEach(c => {
      const o = c.outcome ? c.outcome.toLowerCase().trim() : "";
      if (o === "answered") callAnswered++;
      else if (o === "missed") callMissed++;
      else if (o === "no answer" || o === "ringing / no ans" || o === "ringing") callNoAnswer++;
      else if (o === "busy") callBusy++;
      else if (o === "call back") callCallBack++;
      else if (o === "interested") callInterested++;
      else if (o === "not interested") callNotInterested++;
    });

    // Follow-Up Performance
    const now = new Date();
    let totalFollowUps = filteredFollowUps.length;
    let followUpPending = 0;
    let followUpUpcoming = 0;
    let followUpCompleted = 0;
    let followUpOverdue = 0;

    filteredFollowUps.forEach(f => {
      const sched = f.scheduled_at ? new Date(f.scheduled_at) : null;
      let s = f.status || "Pending";
      if (s === "Pending" && sched && sched < now) {
        s = "Overdue";
      }

      if (s === "Completed") followUpCompleted++;
      else if (s === "Overdue") followUpOverdue++;
      else if (s === "Upcoming") followUpUpcoming++;
      else followUpPending++;
    });

    const followUpCompletionRate = totalFollowUps > 0 ? parseFloat(((followUpCompleted / totalFollowUps) * 100).toFixed(1)) : 0;

    const followUpsByChannelMap = new Map<string, number>();
    filteredFollowUps.forEach(f => {
      const ch = f.type || "Call";
      followUpsByChannelMap.set(ch, (followUpsByChannelMap.get(ch) || 0) + 1);
    });
    const followUpsByChannel = Array.from(followUpsByChannelMap.entries()).map(([channel, count]) => ({
      channel,
      count
    }));

    // Telecaller Performance
    const telecallerPerformance = activeTelecallers.map(tc => {
      const tcId = tc.id.toLowerCase();
      const tcName = (tc.name || "").toLowerCase();
      const tcEmail = (tc.email || "").toLowerCase();

      const tcLeads = rawLeads.filter(l => {
        const lTcId = (l.assigned_telecaller_id || "").toLowerCase();
        const lCounsellor = (l.counsellor || "").toLowerCase();
        return (lTcId && lTcId === tcId) || (lCounsellor && (lCounsellor === tcName || lCounsellor === tcEmail));
      });

      const tcConversions = tcLeads.filter(l => getStatusCategory(l.status) === "converted");
      const tcCalls = rawCalls.filter(c => {
        const cTc = (c.telecaller_id || "").toLowerCase();
        return cTc === tcId || cTc === tcEmail;
      });
      const tcFollowUps = rawFollowUps.filter(f => {
        const fAssigned = (f.assigned_to || "").toLowerCase();
        return fAssigned === tcId || fAssigned === tcName || fAssigned === tcEmail;
      });

      const connectedCount = tcCalls.filter(c => {
        const o = (c.outcome || "").toLowerCase();
        return o === "answered" || o === "interested";
      }).length;

      const interestedCount = tcCalls.filter(c => (c.outcome || "").toLowerCase() === "interested").length;
      const notInterestedCount = tcCalls.filter(c => (c.outcome || "").toLowerCase() === "not interested").length;

      const rate = tcLeads.length > 0 ? parseFloat(((tcConversions.length / tcLeads.length) * 100).toFixed(1)) : 0;

      return {
        id: tc.id,
        name: tc.name || tc.email,
        email: tc.email,
        assignedLeads: tcLeads.length,
        calls: tcCalls.length,
        connectedCalls: connectedCount,
        followUps: tcFollowUps.length,
        interested: interestedCount,
        notInterested: notInterestedCount,
        conversions: tcConversions.length,
        conversionRate: rate
      };
    }).sort((a, b) => b.conversions - a.conversions);

    // Daily Trends
    let trendDays: Date[] = [];
    if (hasDateRange) {
      trendDays = daysInRange(dateFrom!, dateTo!);
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      trendDays = daysInRange(start, end);
    }

    const trends = trendDays.map(d => {
      const dStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const dayLeads = filteredLeads.filter(l => {
        const cDate = new Date(l.created_at);
        return cDate.toDateString() === d.toDateString();
      }).length;

      const dayCalls = filteredCalls.filter(c => {
        const cDate = new Date(c.created_at);
        return cDate.toDateString() === d.toDateString();
      }).length;

      const dayConversions = filteredConversions.filter(l => {
        const cDate = new Date(l.last_contact || l.created_at);
        return cDate.toDateString() === d.toDateString();
      }).length;

      const dayFollowUps = filteredFollowUps.filter(f => {
        const cDate = new Date(f.scheduled_at || f.created_at);
        return cDate.toDateString() === d.toDateString();
      }).length;

      return {
        day: dStr,
        leads: dayLeads,
        calls: dayCalls,
        conversions: dayConversions,
        followUps: dayFollowUps
      };
    });

    // At-Risk / Attention Section
    const overdueList = filteredFollowUps.filter(f => {
      const sched = f.scheduled_at ? new Date(f.scheduled_at) : null;
      return (f.status === "Pending" || f.status === "Overdue") && sched && sched < now;
    }).map(f => {
      const l = f.lead_id ? leadMap.get(f.lead_id) || {} : {};
      const tc = f.assigned_to ? (tcMap.get(f.assigned_to.toLowerCase()) || {}) : {};
      return {
        leadId: f.lead_id || 0,
        leadName: l.name || "Student Lead",
        phone: l.phone || "-",
        telecallerName: tc.name || tc.email || "Unassigned",
        scheduledAt: f.scheduled_at,
        remarks: f.remarks || "No notes"
      };
    }).slice(0, 10);

    const activeLeadIds = new Set<number>();
    rawCalls.forEach(c => activeLeadIds.add(c.lead_id));
    rawComms.forEach(c => activeLeadIds.add(c.lead_id));

    const leadsWithoutActivity = filteredLeads.filter(l => !activeLeadIds.has(l.id)).map(l => {
      const tc = l.assigned_telecaller_id ? (tcMap.get(l.assigned_telecaller_id.toLowerCase()) || {}) : {};
      return {
        leadId: l.id,
        leadName: l.name || "Student Lead",
        phone: l.phone || "-",
        telecallerName: tc.name || tc.email || l.counsellor || "Unassigned",
        createdAt: l.created_at
      };
    }).slice(0, 10);

    const noAnsMap = new Map<number, number>();
    rawCalls.forEach(c => {
      const o = c.outcome ? c.outcome.toLowerCase() : "";
      if (["no answer", "busy", "missed", "ringing / no ans"].includes(o)) {
        noAnsMap.set(c.lead_id, (noAnsMap.get(c.lead_id) || 0) + 1);
      }
    });

    const repeatedNoAnswer = filteredLeads.filter(l => (noAnsMap.get(l.id) || 0) >= 2).map(l => {
      const tc = l.assigned_telecaller_id ? (tcMap.get(l.assigned_telecaller_id.toLowerCase()) || {}) : {};
      return {
        leadId: l.id,
        leadName: l.name || "Student Lead",
        phone: l.phone || "-",
        telecallerName: tc.name || tc.email || l.counsellor || "Unassigned",
        count: noAnsMap.get(l.id)
      };
    }).slice(0, 10);

    const calledLeadIds = new Set<number>();
    rawCalls.forEach(c => calledLeadIds.add(c.lead_id));

    const uncontactedLeads = filteredLeads.filter(l => !calledLeadIds.has(l.id) && getStatusCategory(l.status) === "new").map(l => {
      const tc = l.assigned_telecaller_id ? (tcMap.get(l.assigned_telecaller_id.toLowerCase()) || {}) : {};
      return {
        leadId: l.id,
        leadName: l.name || "Student Lead",
        phone: l.phone || "-",
        telecallerName: tc.name || tc.email || l.counsellor || "Unassigned",
        createdAt: l.created_at
      };
    }).slice(0, 10);

    return {
      success: true,
      kpis: {
        totalLeads,
        newLeads,
        contactedLeads: funnelContacted,
        interestedLeads: funnelInterested,
        followUpLeads,
        convertedLeads,
        notInterestedLeads,
        conversionRate
      },
      funnel: {
        new: funnelNew,
        contacted: funnelContacted,
        interested: funnelInterested,
        converted: funnelConverted,
        notInterested: notInterestedLeads,
        contactedPct,
        interestedPct,
        convertedPct,
        newToContactedDrop,
        contactedToInterestedDrop,
        interestedToConvertedDrop
      },
      sourcePerformance,
      coursePerformance,
      telecallerPerformance,
      callPerformance: {
        total: totalCalls,
        answered: callAnswered,
        missed: callMissed,
        noAnswer: callNoAnswer,
        busy: callBusy,
        callBack: callCallBack,
        interested: callInterested,
        notInterested: callNotInterested
      },
      followUpPerformance: {
        total: totalFollowUps,
        pending: followUpPending,
        upcoming: followUpUpcoming,
        completed: followUpCompleted,
        overdue: followUpOverdue,
        completionRate: followUpCompletionRate,
        channels: followUpsByChannel
      },
      trends,
      attention: {
        overdueFollowUps: overdueList,
        leadsWithoutActivity,
        repeatedNoAnswer,
        uncontactedLeads
      },
      filterOptions: {
        telecallers: activeTelecallers.map(t => ({ id: t.id, name: t.name || t.email })),
        courses: Array.from(coursesSet).sort(),
        sources: Array.from(sourcesSet).sort()
      }
    };
  } catch (err: any) {
    console.error("[getAdmissionManagerReports] Critical exception:", err);
    return {
      success: false,
      error: err.message || "Failed to load reporting data"
    };
  }
}

function daysInRange(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cur <= last) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

export async function getNextTelecallerEmployeeId(): Promise<{ success: boolean; employeeId: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    await getAdmissionManagerOrThrow(supabase);

    const year = new Date().getFullYear();
    const prefix = `TEL-${year}-`;

    const { data: telecallerData } = await supabase
      .from("telecallers")
      .select("employee_id")
      .ilike("employee_id", `${prefix}%`);

    let maxNum = 0;
    if (telecallerData && telecallerData.length > 0) {
      telecallerData.forEach((row: any) => {
        if (row.employee_id && row.employee_id.startsWith(prefix)) {
          const numPart = parseInt(row.employee_id.replace(prefix, ""), 10);
          if (!isNaN(numPart) && numPart > maxNum) {
            maxNum = numPart;
          }
        }
      });
    }

    const nextId = `${prefix}${String(maxNum + 1).padStart(4, "0")}`;
    return { success: true, employeeId: nextId };
  } catch (err: any) {
    const year = new Date().getFullYear();
    return { success: true, employeeId: `TEL-${year}-0001` };
  }
}

export async function createAdmissionManagerTelecaller(payload: {
  name: string;
  phone: string;
  phoneCode?: string;
  email?: string;
  loginEmail: string;
  password: string;
  dob?: string;
  gender?: string;
  address?: string;
  employeeId?: string;
  doj: string;
  monthlyCallTarget?: string | number;
  monthlyConnectTarget?: string | number;
  monthlyLeadTarget?: string | number;
  conversionTarget?: string | number;
  avatar?: string;
  status?: string;
}): Promise<{ success: boolean; error?: string; data?: any }> {
  try {
    const supabaseUser = await createSupabaseServerClient();
    const currentManager = await getAdmissionManagerOrThrow(supabaseUser);

    const {
      name,
      phone,
      phoneCode = "+91",
      email,
      loginEmail,
      password,
      dob,
      gender,
      address,
      doj,
      monthlyCallTarget,
      monthlyConnectTarget,
      monthlyLeadTarget,
      conversionTarget,
      avatar,
      status = "Active"
    } = payload;

    // Validate clean phone (10 digits)
    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length !== 10 || !/^\d{10}$/.test(cleanPhone)) {
      return { success: false, error: "Phone number must be exactly 10 digits." };
    }

    if (!name || !name.trim()) {
      return { success: false, error: "Full Name is required." };
    }

    if (!loginEmail || !loginEmail.trim()) {
      return { success: false, error: "Login Email is required." };
    }
    const cleanLoginEmail = loginEmail.trim().toLowerCase();

    if (!password || password.trim().length < 6) {
      return { success: false, error: "Password must be at least 6 characters long." };
    }

    if (!doj) {
      return { success: false, error: "Date of Joining is required." };
    }

    const supabaseAdmin = createSupabaseServiceRoleClient();

    // Auto-generate employee ID if not present or check collision
    const year = new Date().getFullYear();
    const prefix = `TEL-${year}-`;
    let finalEmpId = payload.employeeId;

    if (!finalEmpId || !finalEmpId.startsWith(prefix)) {
      const { data: existingTCs } = await supabaseAdmin
        .from("telecallers")
        .select("employee_id")
        .ilike("employee_id", `${prefix}%`);

      let maxNum = 0;
      (existingTCs || []).forEach((row: any) => {
        if (row.employee_id && row.employee_id.startsWith(prefix)) {
          const numPart = parseInt(row.employee_id.replace(prefix, ""), 10);
          if (!isNaN(numPart) && numPart > maxNum) {
            maxNum = numPart;
          }
        }
      });
      finalEmpId = `${prefix}${String(maxNum + 1).padStart(4, "0")}`;
    }

    // 1. Check if user already exists in public.users
    const { data: existingProfile } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", cleanLoginEmail)
      .maybeSingle();

    if (existingProfile) {
      return { success: false, error: "A user with this login email already exists." };
    }

    // 2. Check or create Supabase Auth User
    const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find((u) => u.email?.toLowerCase() === cleanLoginEmail);

    let authUserId = "";
    let isNewAuthUser = false;

    if (existingAuthUser) {
      authUserId = existingAuthUser.id;
    } else {
      const { data: newAuthData, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
        email: cleanLoginEmail,
        password: password.trim(),
        email_confirm: true,
        user_metadata: {
          name: name.trim(),
          role: "Telecaller"
        }
      });

      if (createAuthError) {
        return { success: false, error: `Failed to create auth account: ${createAuthError.message}` };
      }
      authUserId = newAuthData.user.id;
      isNewAuthUser = true;
    }

    // 3. Insert into public.users
    const { error: insertUserError } = await supabaseAdmin
      .from("users")
      .insert({
        id: authUserId,
        name: name.trim(),
        email: cleanLoginEmail,
        phone: cleanPhone,
        role: "Telecaller",
        status: status || "Active",
        department: "Admissions",
        last_login: "Never Logged In",
        avatar: avatar || "",
        date_of_joining: doj,
        created_by_id: currentManager.id,
        institute_id: (currentManager as any).institute_id || null
      });

    if (insertUserError) {
      console.error("[createAdmissionManagerTelecaller] Insert users error:", insertUserError);
      if (isNewAuthUser && authUserId) {
        await supabaseAdmin.auth.admin.deleteUser(authUserId);
      }
      return { success: false, error: `Failed to create telecaller user profile: ${insertUserError.message}` };
    }

    // 4. Calculate targets and rates
    const callTargetNum = Number(monthlyCallTarget) || 0;
    const connectTargetNum = Number(monthlyConnectTarget) || 0;
    const leadTargetNum = Number(monthlyLeadTarget) || 0;
    const conversionTargetNum = Number(conversionTarget) || 0;

    const calculatedConnectRate = callTargetNum > 0 
      ? Math.max(0, Math.min(100, Math.round((connectTargetNum / callTargetNum) * 100))) 
      : 0;
    const calculatedConversionRate = Math.max(0, Math.min(100, conversionTargetNum));

    const formattedFullPhone = `${phoneCode} ${cleanPhone}`;

    // 5. Insert into public.telecallers
    const { data: newTcRecord, error: insertTcError } = await supabaseAdmin
      .from("telecallers")
      .insert({
        name: name.trim(),
        phone: formattedFullPhone,
        email: cleanLoginEmail,
        avatar: avatar || `PWD:${password.trim()}`,
        zone: "North Zone",
        team: "Team A",
        calls_this_week: Math.round(callTargetNum / 4) || 0,
        connected_calls: Math.round(connectTargetNum / 4) || 0,
        connected_rate: calculatedConnectRate,
        leads: Math.round(leadTargetNum / 4) || 0,
        conversion_rate: calculatedConversionRate,
        status: status || "Active",
        dob: dob || null,
        gender: gender || null,
        address: address || null,
        doj: doj || null,
        employee_id: finalEmpId,
        designation: "Telecaller"
      })
      .select()
      .single();

    if (insertTcError) {
      console.error("[createAdmissionManagerTelecaller] Insert telecallers error:", insertTcError);
      // Clean up users record and auth
      await supabaseAdmin.from("users").delete().eq("id", authUserId);
      if (isNewAuthUser && authUserId) {
        await supabaseAdmin.auth.admin.deleteUser(authUserId);
      }
      return { success: false, error: `Failed to persist telecaller metadata: ${insertTcError.message}` };
    }

    return {
      success: true,
      data: {
        id: newTcRecord.id,
        userId: authUserId,
        employeeId: finalEmpId,
        name: name.trim(),
        email: cleanLoginEmail
      }
    };
  } catch (err: any) {
    console.error("[createAdmissionManagerTelecaller] Critical error:", err);
    return { success: false, error: err.message || "An unexpected error occurred while creating the telecaller." };
  }
}

