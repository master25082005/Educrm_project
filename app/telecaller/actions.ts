"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTelecallerOrThrow } from "@/lib/auth/telecallerAuth";
import type { DBUser } from "@/lib/types/database.types";

const ALLOWED_LEAD_STATUSES = [
  "New Leads",
  "Contacted",
  "Interested",
  "Follow up",
  "Converted",
  "Lost",
  "Closed",
];

const ALLOWED_FOLLOWUP_TYPES = ["Call", "WhatsApp", "Email"];
const ALLOWED_FOLLOWUP_STATUSES = ["Pending", "Upcoming", "Completed", "Cancelled", "Overdue"];

/**
 * Resolves the authenticated Telecaller context from server cookies.
 * Throws an error if the user is unauthenticated, inactive, or not a Telecaller.
 */
async function getAuthenticatedTelecaller(): Promise<{ supabase: any; user: DBUser }> {
  const supabase = await createSupabaseServerClient();
  const user = await getTelecallerOrThrow(supabase);
  return { supabase, user };
}

/**
 * 2. Get Telecaller Dashboard Stats
 * Scopes follow-ups and assigned leads to the authenticated telecaller.
 * 
 * Follow Up Count Definition:
 *   - Represents active follow-ups (status in ["Pending", "Upcoming", "Overdue"]) assigned to this telecaller.
 *   - Scoped strictly by the selected dateRange (follow_ups.scheduled_at).
 *   - Differs from Follow Ups page (unscoped + includes synthetic follow-ups for leads in 'Follow up' status)
 *     and Call Queue KPIs (unscoped active follow-ups).
 */
export async function getTelecallerDashboardStats(dateRange?: { from: string; to: string }) {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    // 1. Fetch leads assigned to this telecaller
    const { data: myLeads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, status, created_at, last_contact, counsellor, assigned_telecaller_id")
      .or(`assigned_telecaller_id.eq.${user.id},and(assigned_telecaller_id.is.null,counsellor.eq."${user.name}")`);

    if (leadsErr) throw new Error(`Leads query error: ${leadsErr.message}`);

    const myLeadsList = myLeads || [];
    const hasDateRange = !!(dateRange?.from && dateRange?.to);
    const dateFrom = hasDateRange ? new Date(`${dateRange!.from}T00:00:00.000Z`) : null;
    const dateTo = hasDateRange ? new Date(`${dateRange!.to}T23:59:59.999Z`) : null;

    const isDateInRange = (dateStr: string | null | undefined) => {
      if (!hasDateRange || !dateStr) return true;
      const d = new Date(dateStr);
      return d >= dateFrom! && d <= dateTo!;
    };

    // Filter leads within date range for denominator and status metrics
    const scopedLeads = myLeadsList.filter((l: any) => isDateInRange(l.created_at));
    const totalScopedCount = scopedLeads.length;

    const newLeads = scopedLeads.filter((l: any) => {
      const s = l.status ? l.status.toLowerCase() : "";
      return s === "new leads" || s === "new";
    }).length;

    const contacted = scopedLeads.filter((l: any) => {
      const s = l.status ? l.status.toLowerCase() : "";
      return s === "contacted";
    }).length;

    const interested = scopedLeads.filter((l: any) => {
      const s = l.status ? l.status.toLowerCase() : "";
      return s === "interested";
    }).length;

    // Conversions date filter using the proxy (last_contact with converted status)
    const conversions = myLeadsList.filter((l: any) => {
      const s = l.status ? l.status.toLowerCase() : "";
      if (s !== "converted") return false;
      const conversionDate = l.last_contact || l.created_at;
      return isDateInRange(conversionDate);
    }).length;

    // 2. Active Follow-ups assigned to this telecaller (Pending, Upcoming, Overdue)
    let fuQuery = supabase
      .from("follow_ups")
      .select("id, status, scheduled_at")
      .eq("assigned_to", user.id)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    if (hasDateRange) {
      fuQuery = fuQuery
        .gte("scheduled_at", `${dateRange!.from}T00:00:00.000Z`)
        .lte("scheduled_at", `${dateRange!.to}T23:59:59.999Z`);
    }

    const { data: fuData, error: fuErr } = await fuQuery;
    if (fuErr) throw new Error(`Follow-ups query error: ${fuErr.message}`);
    const followUpsCount = (fuData || []).length;

    // B. Date-scoped/Event Metrics (using dateRange parameter)
    let totalCalls = 0;
    let connectedCalls = 0;
    let weeklyActivity = [
      { day: "Mon", calls: 0 },
      { day: "Tue", calls: 0 },
      { day: "Wed", calls: 0 },
      { day: "Thu", calls: 0 },
      { day: "Fri", calls: 0 },
      { day: "Sat", calls: 0 },
      { day: "Sun", calls: 0 },
    ];
    let outcomes = {
      answeredPct: 0,
      missedPct: 0,
      ringingPct: 0,
      totalCalls: 0,
    };

    const myLeadIds = myLeadsList.map((l: any) => l.id);

    let callQuery = supabase
      .from("calls")
      .select("id, outcome, created_at");

    if (myLeadIds.length > 0) {
      callQuery = callQuery.or(`telecaller_id.eq.${user.id},and(telecaller_id.is.null,lead_id.in.(${myLeadIds.join(",")}))`);
    } else {
      callQuery = callQuery.eq("telecaller_id", user.id);
    }

    if (hasDateRange) {
      callQuery = callQuery
        .gte("created_at", `${dateRange!.from}T00:00:00.000Z`)
        .lte("created_at", `${dateRange!.to}T23:59:59.999Z`);
    }

    const { data: callsData, error: callsErr } = await callQuery;
    if (callsErr) throw new Error(`Calls query error: ${callsErr.message}`);

    if (callsData && callsData.length > 0) {
      totalCalls = callsData.length;
      connectedCalls = callsData.filter((c: any) => {
        const o = c.outcome ? c.outcome.toLowerCase() : "";
        return o === "answered" || o === "interested";
      }).length;
      const missedCalls = callsData.filter((c: any) => {
        const o = c.outcome ? c.outcome.toLowerCase() : "";
        return o === "missed" || o === "no answer" || o === "busy" || o === "not interested";
      }).length;
      const ringingCalls = callsData.filter((c: any) => {
        const o = c.outcome ? c.outcome.toLowerCase() : "";
        return o === "ringing" || o === "ringing / no ans" || o === "call back";
      }).length;

      outcomes = {
        answeredPct: Math.round((connectedCalls / totalCalls) * 100),
        missedPct: Math.round((missedCalls / totalCalls) * 100),
        ringingPct: Math.round((ringingCalls / totalCalls) * 100),
        totalCalls,
      };

      const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dailyCounts: { [key: string]: number } = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
      callsData.forEach((c: any) => {
        const d = new Date(c.created_at);
        const dayName = daysOfWeek[d.getDay()];
        if (dayName in dailyCounts) dailyCounts[dayName]++;
      });

      weeklyActivity = [
        { day: "Mon", calls: dailyCounts.Mon },
        { day: "Tue", calls: dailyCounts.Tue },
        { day: "Wed", calls: dailyCounts.Wed },
        { day: "Thu", calls: dailyCounts.Thu },
        { day: "Fri", calls: dailyCounts.Fri },
        { day: "Sat", calls: dailyCounts.Sat },
        { day: "Sun", calls: dailyCounts.Sun },
      ];
    }

    // C. Lead Conversion Funnel and Rate based on scoped portfolio
    const maxVal = Math.max(totalScopedCount, 1);
    const funnelData = [
      { label: "New Leads", val: newLeads, pct: `${Math.round((newLeads / maxVal) * 100)}%`, color: "bg-[#38BDF8]" },
      { label: "Contacted", val: contacted, pct: `${Math.round((contacted / maxVal) * 100)}%`, color: "bg-[#4F46E5]" },
      { label: "Interested", val: interested, pct: `${Math.round((interested / maxVal) * 100)}%`, color: "bg-amber-500" },
      { label: "Converted", val: conversions, pct: `${Math.round((conversions / maxVal) * 100)}%`, color: "bg-emerald-500" },
    ];

    const conversionRate = totalScopedCount > 0 ? parseFloat(((conversions / totalScopedCount) * 100).toFixed(1)) : 0;

    return {
      success: true,
      stats: {
        totalCalls,
        connectedCalls,
        newLeads,
        followUps: followUpsCount,
        conversions,
        conversionRate,
      },
      weeklyActivity,
      funnelData,
      outcomes,
      isIndividuallyScoped: true,
      telecallerName: user.name,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load dashboard statistics",
    };
  }
}

/**
 * 3. Get My Leads
 * Strictly returns leads assigned to the authenticated telecaller.
 */
export async function getMyLeads() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    const { data: leads, error } = await supabase
      .from("leads")
      .select("*")
      .or(`assigned_telecaller_id.eq.${user.id},and(assigned_telecaller_id.is.null,counsellor.eq."${user.name}")`)
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Database error querying leads: ${error.message}`);

    return {
      success: true,
      leads: leads || [],
      telecallerName: user.name,
      telecallerId: user.id,
      isScoped: true,
      ownershipLimitationNotice:
        (leads || []).length === 0
          ? `No leads are currently assigned to counsellor "${user.name}". (Leads table uses text 'counsellor' field).`
          : undefined,
    };
  } catch (err: any) {
    return {
      success: false,
      leads: [],
      error: err.message || "Failed to fetch assigned leads",
    };
  }
}

/**
 * 4. Update Lead Status
 * Enforces ownership: only allows updates if the lead is assigned to the authenticated telecaller.
 */
export async function updateLeadStatus(leadId: string | number, newStatus: string) {
  try {
    if (!leadId) throw new Error("Invalid request: leadId is required.");
    if (!ALLOWED_LEAD_STATUSES.includes(newStatus)) {
      throw new Error(`Invalid status "${newStatus}". Allowed: ${ALLOWED_LEAD_STATUSES.join(", ")}`);
    }

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify ownership
    const { data: lead, error: fetchErr } = await supabase
      .from("leads")
      .select("id, name, counsellor, status, assigned_telecaller_id")
      .eq("id", leadId)
      .maybeSingle();

    if (fetchErr) throw new Error(`Error fetching lead: ${fetchErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.assigned_telecaller_id === user.id ||
      (!lead.assigned_telecaller_id && (lead.counsellor === user.name || lead.counsellor === user.id || lead.counsellor === user.email));

    if (!isOwner) {
      throw new Error(
        `Ownership verification failed: Lead #${leadId} is assigned to "${lead.counsellor || "Unassigned"}", not "${user.name}". You cannot modify another user's leads.`
      );
    }

    const { error: updateErr } = await supabase
      .from("leads")
      .update({ status: newStatus, last_contact: new Date().toISOString() })
      .eq("id", leadId);

    if (updateErr) throw new Error(`Failed to update lead status: ${updateErr.message}`);

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to update lead status",
    };
  }
}

/**
 * 5. Get Follow-Ups
 * Strictly returns follow-up records assigned to the authenticated telecaller.
 * 
 * Follow Up Count / Page List Definition:
 *   - Returns all database follow-up records for the telecaller.
 *   - The Follow Ups page also appends synthetic follow-up records for leads with status = 'Follow up'
 *     that do not have an explicit follow_ups record in the database yet.
 *   - Unscoped (not date-scoped).
 */
export async function getFollowUps() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    const { data: followUps, error } = await supabase
      .from("follow_ups")
      .select(`
        id,
        lead_id,
        scheduled_at,
        type,
        status,
        remarks,
        assigned_to,
        created_at,
        leads!inner (
          id,
          name,
          phone,
          email,
          course,
          source,
          status,
          assigned_telecaller_id,
          counsellor
        )
      `)
      .eq("assigned_to", user.id)
      .order("scheduled_at", { ascending: true });

    if (error) throw new Error(`Database error fetching follow-ups: ${error.message}`);

    return {
      success: true,
      followUps: followUps || [],
      telecallerId: user.id,
      telecallerName: user.name,
      isScoped: true,
    };
  } catch (err: any) {
    return {
      success: false,
      followUps: [],
      error: err.message || "Failed to fetch assigned follow-ups",
    };
  }
}

/**
 * 6. Schedule Follow-Up
 * Populates assigned_to strictly with the authenticated Telecaller's public.users.id.
 */
export async function scheduleFollowUp(input: {
  leadId: string | number;
  scheduledAt: string;
  type: string;
  remarks?: string;
}) {
  try {
    if (!input.leadId) throw new Error("Invalid request: leadId is required.");
    if (!input.scheduledAt || isNaN(Date.parse(input.scheduledAt))) {
      throw new Error("Invalid request: valid scheduledAt date is required.");
    }
    if (!ALLOWED_FOLLOWUP_TYPES.includes(input.type)) {
      throw new Error(`Invalid type "${input.type}". Allowed: ${ALLOWED_FOLLOWUP_TYPES.join(", ")}`);
    }

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify lead exists and ownership
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, name, counsellor, assigned_telecaller_id, phone, course, source, email")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw new Error(`Error verifying lead: ${leadErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.assigned_telecaller_id === user.id ||
      (!lead.assigned_telecaller_id && (lead.counsellor === user.name || lead.counsellor === user.id || lead.counsellor === user.email));

    if (!isOwner) {
      throw new Error(
        `Ownership verification failed: Lead #${input.leadId} is assigned to "${lead.counsellor || "Unassigned"}", not "${user.name}".`
      );
    }

    // Insert follow_up with assigned_to = user.id
    const { data: insertedFollowUp, error: insertErr } = await supabase
      .from("follow_ups")
      .insert({
        lead_id: input.leadId,
        scheduled_at: input.scheduledAt,
        type: input.type,
        status: "Pending",
        remarks: (input.remarks || `Scheduled follow-up by ${user.name}`).substring(0, 500),
        assigned_to: user.id, // Strictly authenticated Telecaller UUID
      })
      .select()
      .single();

    if (insertErr) throw new Error(`Failed to schedule follow-up: ${insertErr.message}`);

    // Update lead status to 'Follow up'
    await supabase
      .from("leads")
      .update({ status: "Follow up", last_contact: new Date().toISOString() })
      .eq("id", input.leadId);

    return {
      success: true,
      followUp: insertedFollowUp,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to schedule follow-up",
    };
  }
}

/**
 * 7. Get Call Queue
 * Returns active lead queue items assigned to this telecaller.
 * 
 * Callback Scheduled KPI Definition:
 *   - Represents all active follow-ups (Pending, Upcoming, Overdue) assigned to this telecaller.
 *   - Unscoped (not date-scoped).
 */
export async function getCallQueue() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    // Fetch active leads assigned to this telecaller (exclude terminal statuses 'Converted' and 'Not interested')
    const { data: myLeads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, name, phone, email, course, status, created_at, counsellor, assigned_telecaller_id")
      .or(`assigned_telecaller_id.eq.${user.id},and(assigned_telecaller_id.is.null,counsellor.eq."${user.name}")`)
      .not("status", "in", '("Converted","Not interested")');

    if (leadsErr) throw new Error(`Error fetching leads for call queue: ${leadsErr.message}`);

    const myLeadIds = (myLeads || []).map((l: any) => l.id);

    if (myLeadIds.length === 0) {
      return {
        success: true,
        calls: [],
        kpis: {
          queueLeadsCount: 0,
          contactedCount: 0,
          callbackScheduledCount: 0,
          ringingNoAnsCount: 0,
        },
        telecallerName: user.name,
        isScoped: true,
      };
    }

    // Fetch call history records for these lead IDs to associate last call info and count
    const { data: callsData, error: callsErr } = await supabase
      .from("calls")
      .select("id, lead_id, type, outcome, duration, created_at")
      .in("lead_id", myLeadIds)
      .order("created_at", { ascending: false });

    if (callsErr) throw new Error(`Error querying calls for queue: ${callsErr.message}`);

    // Map each lead to a queue item representing the lead + its last call info
    const queueItems = (myLeads || []).map((lead: any) => {
      const leadCalls = (callsData || []).filter((c: any) => c.lead_id === lead.id);
      const lastCall = leadCalls[0] || null;

      // Status mapping: Answered, Missed, Ringing, New
      let callStatus = "New";
      if (lastCall) {
        if (lastCall.outcome === "Answered") {
          callStatus = "Answered";
        } else if (["Missed", "No Answer", "Busy", "Not Interested"].includes(lastCall.outcome)) {
          callStatus = "Missed";
        } else {
          callStatus = "Ringing";
        }
      }

      return {
        id: `queue-${lead.id}`, // Row id
        leadId: lead.id,
        name: lead.name,
        phone: lead.phone || "-",
        email: lead.email || "",
        course: lead.course || "-",
        leadStatus: lead.status,
        type: lastCall ? lastCall.type : "-",
        duration: lastCall ? lastCall.duration : "-",
        disposition: lastCall ? lastCall.outcome : "No Call",
        status: callStatus,
        time: lastCall
          ? new Date(lastCall.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })
          : "-",
        callCount: leadCalls.length,
      };
    });

    // Calculate database-driven KPIs:
    // 1. Queue Leads: Number of eligible leads/calls currently requiring action.
    const queueLeadsCount = myLeadIds.length;

    // 2. Contacted: Number of connected/answered calls for the current Telecaller.
    const { count: contactedCount, error: contactedErr } = await supabase
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("telecaller_id", user.id)
      .in("outcome", ["Answered", "Interested"]);

    if (contactedErr) throw contactedErr;

    // 3. Callback Scheduled: Number of active callbacks/follow-ups belonging to the current Telecaller.
    const { count: callbackScheduledCount, error: callbackErr } = await supabase
      .from("follow_ups")
      .select("id", { count: "exact", head: true })
      .eq("assigned_to", user.id)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    if (callbackErr) throw callbackErr;

    // 4. Ringing / No Ans: Number of relevant no-answer/ringing call outcomes for the current Telecaller.
    const { count: ringingNoAnsCount, error: ringingErr } = await supabase
      .from("calls")
      .select("id", { count: "exact", head: true })
      .eq("telecaller_id", user.id)
      .in("outcome", ["Ringing", "No Answer", "Busy", "Ringing / No Ans"]);

    if (ringingErr) throw ringingErr;

    return {
      success: true,
      calls: queueItems,
      kpis: {
        queueLeadsCount,
        contactedCount: contactedCount || 0,
        callbackScheduledCount: callbackScheduledCount || 0,
        ringingNoAnsCount: ringingNoAnsCount || 0,
      },
      telecallerName: user.name,
      isScoped: true,
    };
  } catch (err: any) {
    return {
      success: false,
      calls: [],
      error: err.message || "Failed to load call queue",
    };
  }
}

/**
 * 8. Update Follow-Up Action
 * Enforces ownership: only allow updates to follow ups assigned to this telecaller.
 */
export async function updateFollowUpAction(input: {
  followUpId: string | number;
  scheduledAt: string;
  type: string;
  status: string;
  remarks: string;
  history: any[];
}) {
  try {
    if (!input.followUpId) throw new Error("Invalid request: followUpId is required.");
    if (!ALLOWED_FOLLOWUP_STATUSES.includes(input.status)) {
      throw new Error(`Invalid status "${input.status}"`);
    }

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify ownership of the follow up using the related lead's assigned_telecaller_id
    const { data: followUp, error: fetchErr } = await supabase
      .from("follow_ups")
      .select(`
        id,
        leads (
          id,
          assigned_telecaller_id,
          counsellor
        )
      `)
      .eq("id", input.followUpId)
      .maybeSingle();

    if (fetchErr) throw new Error(`Error fetching follow up: ${fetchErr.message}`);
    if (!followUp) throw new Error("Follow up record not found.");

    const leadObj = Array.isArray(followUp.leads) ? followUp.leads[0] : followUp.leads;
    if (!leadObj) {
      throw new Error("Unauthorized: Related lead not found.");
    }

    const isOwner =
      leadObj.assigned_telecaller_id === user.id ||
      (!leadObj.assigned_telecaller_id && leadObj.counsellor === user.name);

    if (!isOwner) {
      throw new Error("Unauthorized: You do not own this follow up log's assigned lead.");
    }

    const { error: updateErr } = await supabase
      .from("follow_ups")
      .update({
        scheduled_at: input.scheduledAt,
        type: input.type,
        status: input.status,
        remarks: input.remarks,
        history: input.history,
      })
      .eq("id", input.followUpId);

    if (updateErr) throw new Error(`Failed to update follow up: ${updateErr.message}`);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update follow up" };
  }
}

/**
 * 9. Convert Lead Action
 * Enforces ownership: only allow conversion for leads assigned to this telecaller.
 */
export async function convertLeadAction(input: {
  followUpId?: string | number;
  leadId: string | number;
}) {
  try {
    if (!input.leadId) throw new Error("Invalid request: leadId is required.");

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify lead existence and ownership
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, counsellor, assigned_telecaller_id")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw new Error(`Error verifying lead: ${leadErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.assigned_telecaller_id === user.id ||
      (!lead.assigned_telecaller_id && (lead.counsellor === user.name || lead.counsellor === user.id || lead.counsellor === user.email));

    if (!isOwner) {
      throw new Error(
        `Ownership verification failed: Lead #${input.leadId} is assigned to "${lead.counsellor || "Unassigned"}", not "${user.name}".`
      );
    }

    // Update follow_up to Completed if followUpId provided
    if (input.followUpId && !String(input.followUpId).startsWith("lead-fu-")) {
      await supabase
        .from("follow_ups")
        .update({ status: "Completed" })
        .eq("id", input.followUpId);
    }

    // Update lead status to Converted
    const { error: updateErr } = await supabase
      .from("leads")
      .update({ status: "Converted", last_contact: new Date().toISOString() })
      .eq("id", input.leadId);

    if (updateErr) throw new Error(`Failed to convert lead: ${updateErr.message}`);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to convert lead" };
  }
}

/**
 * 10. Get Call History
 * Returns all call records made by the authenticated telecaller (or associated with their leads for legacy records).
 */
export async function getCallHistory() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    // Fetch leads assigned to this telecaller to support legacy calls with no telecaller_id
    const { data: myLeads, error: leadsErr } = await supabase
      .from("leads")
      .select("id")
      .eq("assigned_telecaller_id", user.id);

    if (leadsErr) throw new Error(`Database error querying leads: ${leadsErr.message}`);

    const myLeadIds = (myLeads || []).map((l: any) => l.id);

    let query = supabase
      .from("calls")
      .select(`
        id,
        type,
        outcome,
        duration,
        notes,
        created_at,
        lead_id,
        leads (
          name,
          phone,
          course,
          status
        )
      `)
      .order("created_at", { ascending: false });

    if (myLeadIds.length > 0) {
      query = query.or(`telecaller_id.eq.${user.id},and(telecaller_id.is.null,lead_id.in.(${myLeadIds.join(",")}))`);
    } else {
      query = query.eq("telecaller_id", user.id);
    }

    const { data: calls, error: callsErr } = await query;
    if (callsErr) throw new Error(`Database error querying calls history: ${callsErr.message}`);

    // Parse duration helper for stats
    const parseDuration = (dur: string): number => {
      if (!dur || dur === "-") return 0;
      const parts = dur.split(":");
      if (parts.length === 2) {
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      }
      return 0;
    };

    const totalCallsCount = (calls || []).length;
    const interestedCount = (calls || []).filter(
      (c: any) => c.outcome === "Interested" || c.outcome === "Answered"
    ).length;
    const notInterestedCount = (calls || []).filter(
      (c: any) =>
        c.outcome === "Not Interested" ||
        c.outcome === "Not interested" ||
        c.outcome === "No Answer" ||
        c.outcome === "Missed" ||
        c.outcome === "Busy"
    ).length;

    const totalSeconds = (calls || []).reduce((acc: number, c: any) => acc + parseDuration(c.duration), 0);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    const totalDurationStr = `${m}m ${s}s`;

    return {
      success: true,
      calls: calls || [],
      kpis: {
        totalCallsCount,
        interestedCount,
        notInterestedCount,
        totalDurationStr,
      },
      telecallerName: user.name,
      isScoped: true,
    };
  } catch (err: any) {
    return {
      success: false,
      calls: [],
      error: err.message || "Failed to fetch call history",
    };
  }
}

/**
 * 11. Log Call
 * Authenticates, verifies lead ownership, inserts a call record, updates lead status, and optionally schedules a follow-up.
 */
export async function logCallAction(input: {
  leadId: number;
  type: "Outgoing" | "Incoming";
  outcome: string; // disposition
  duration: string; // e.g. "00:15"
  notes?: string;
  followUp?: {
    scheduledAt: string;
    type: string;
    remarks?: string;
  };
}) {
  try {
    if (!input.leadId) throw new Error("Lead ID is required.");
    if (!input.type || !["Outgoing", "Incoming"].includes(input.type)) {
      throw new Error(`Invalid call type: ${input.type}`);
    }
    if (!input.outcome) throw new Error("Disposition outcome is required.");

    const { supabase, user } = await getAuthenticatedTelecaller();

    // 1. Fetch the lead and verify ownership
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, status, assigned_telecaller_id")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw new Error(`Database error verifying lead: ${leadErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    if (lead.assigned_telecaller_id !== user.id) {
      throw new Error("Unauthorized: You do not own this lead.");
    }

    // 2. Insert call record into public.calls
    const { data: callRecord, error: callErr } = await supabase
      .from("calls")
      .insert({
        lead_id: input.leadId,
        type: input.type,
        outcome: input.outcome,
        duration: input.duration,
        notes: input.notes || "",
        telecaller_id: user.id,
      })
      .select()
      .single();

    if (callErr) throw new Error(`Database error logging call: ${callErr.message}`);

    // 3. Determine and update lead status
    let nextStatus = lead.status;
    if (input.outcome === "Answered") {
      nextStatus = "Contacted";
    } else if (input.outcome === "Interested") {
      nextStatus = "Interested";
    } else if (input.outcome === "Not Interested") {
      nextStatus = "Not interested";
    } else if (input.outcome === "Call Back") {
      nextStatus = "Follow up";
    }

    // Update lead status and last contact time
    const { error: updateLeadErr } = await supabase
      .from("leads")
      .update({
        status: nextStatus,
        last_contact: new Date().toISOString(),
      })
      .eq("id", input.leadId);

    if (updateLeadErr) throw new Error(`Database error updating lead status: ${updateLeadErr.message}`);

    // 4. Handle follow-up creation if requested (for "Call Back")
    if (input.followUp) {
      const { error: followUpErr } = await supabase
        .from("follow_ups")
        .insert({
          lead_id: input.leadId,
          scheduled_at: input.followUp.scheduledAt,
          type: input.followUp.type || "Call",
          status: "Pending",
          remarks: input.followUp.remarks || `Scheduled follow-up after call callback.`,
          assigned_to: user.id, // Strictly assigned to this telecaller
        });

      if (followUpErr) throw new Error(`Database error scheduling follow-up: ${followUpErr.message}`);
    }

    return {
      success: true,
      call: callRecord,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to log call",
    };
  }
}

/**
 * 12. Get Leads For Communication
 * Returns all active leads assigned to the authenticated telecaller.
 */
export async function getLeadsForCommunication() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    const { data: leads, error } = await supabase
      .from("leads")
      .select("id, name, phone, email, course, status")
      .eq("assigned_telecaller_id", user.id)
      .not("status", "in", '("Converted","Not interested")')
      .order("name", { ascending: true });

    if (error) throw error;

    return {
      success: true,
      leads: leads || [],
    };
  } catch (err: any) {
    return {
      success: false,
      leads: [],
      error: err.message || "Failed to load leads list",
    };
  }
}

/**
 * 13. Get Lead Communication History
 * Returns combined chronological history of calls and communications.
 */
export async function getLeadCommunicationHistory(leadId: number) {
  try {
    if (!leadId) throw new Error("Lead ID is required.");

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify lead existence and ownership
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, assigned_telecaller_id")
      .eq("id", leadId)
      .maybeSingle();

    if (leadErr) throw leadErr;
    if (!lead) throw new Error("Lead not found.");
    if (lead.assigned_telecaller_id !== user.id) {
      throw new Error("Unauthorized: You do not own this lead.");
    }

    // Fetch calls (with users join for telecaller name)
    const { data: calls, error: callsErr } = await supabase
      .from("calls")
      .select(`
        id,
        type,
        outcome,
        notes,
        created_at,
        telecaller_id,
        users:telecaller_id ( name )
      `)
      .eq("lead_id", leadId);

    if (callsErr) throw callsErr;

    // Fetch communications (with users join for telecaller name)
    const { data: comms, error: commsErr } = await supabase
      .from("communications")
      .select(`
        id,
        channel,
        direction,
        message,
        created_at,
        telecaller_id,
        users:telecaller_id ( name )
      `)
      .eq("lead_id", leadId);

    if (commsErr) throw commsErr;

    // Transform calls to timeline items
    const callItems = (calls || []).map((c: any) => {
      const u = Array.isArray(c.users) ? c.users[0] : c.users;
      return {
        id: `call-${c.id}`,
        created_at: c.created_at,
        channel: "Call",
        direction: c.type || "Outgoing",
        outcome: c.outcome || "Answered",
        message: c.notes || "",
        actorName: u?.name || "Telecaller",
      };
    });

    // Transform communications to timeline items
    const commItems = (comms || []).map((c: any) => {
      const u = Array.isArray(c.users) ? c.users[0] : c.users;
      return {
        id: `comm-${c.id}`,
        created_at: c.created_at,
        channel: c.channel || "Message",
        direction: c.direction || "Outgoing",
        outcome: null,
        message: c.message || "",
        actorName: u?.name || "Telecaller",
      };
    });

    // Merge and sort newest first
    const timeline = [...callItems, ...commItems].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return {
      success: true,
      history: timeline,
    };
  } catch (err: any) {
    return {
      success: false,
      history: [],
      error: err.message || "Failed to load lead communication history",
    };
  }
}

/**
 * 14. Log Lead Communication Action
 * Authenticates, verifies lead ownership, inserts a communication log, and optionally schedules a follow-up.
 */
export async function logCommunicationAction(input: {
  leadId: number;
  channel: string;
  direction: string;
  message: string;
  followUp?: {
    scheduledAt: string;
    type: string;
    remarks?: string;
  };
}) {
  try {
    if (!input.leadId) throw new Error("Lead ID is required.");
    if (!input.channel) throw new Error("Channel is required.");
    if (!input.direction) throw new Error("Direction is required.");

    const { supabase, user } = await getAuthenticatedTelecaller();

    // Verify lead existence and ownership
    const { data: lead, error: leadErr } = await supabase
      .from("leads")
      .select("id, status, assigned_telecaller_id")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw leadErr;
    if (!lead) throw new Error("Lead not found.");
    if (lead.assigned_telecaller_id !== user.id) {
      throw new Error("Unauthorized: You do not own this lead.");
    }

    // Insert communication log into public.communications
    const { data: commRecord, error: commErr } = await supabase
      .from("communications")
      .insert({
        lead_id: input.leadId,
        telecaller_id: user.id,
        channel: input.channel,
        direction: input.direction,
        message: input.message || "",
      })
      .select()
      .single();

    if (commErr) throw commErr;

    // Handle follow-up creation if requested
    if (input.followUp) {
      const { error: followUpErr } = await supabase
        .from("follow_ups")
        .insert({
          lead_id: input.leadId,
          scheduled_at: input.followUp.scheduledAt,
          type: input.followUp.type || "Call",
          status: "Pending",
          remarks: input.followUp.remarks || `Scheduled follow-up after ${input.channel} communication.`,
          assigned_to: user.id, // Strictly assigned to this telecaller
        });

      if (followUpErr) throw followUpErr;

      // Update lead status to 'Follow up' and last contact date
      const { error: updateLeadErr } = await supabase
        .from("leads")
        .update({
          status: "Follow up",
          last_contact: new Date().toISOString(),
        })
        .eq("id", input.leadId);

      if (updateLeadErr) throw updateLeadErr;
    } else {
      // Update last contact date
      await supabase
        .from("leads")
        .update({
          last_contact: new Date().toISOString(),
        })
        .eq("id", input.leadId);
    }

    return {
      success: true,
      communication: commRecord,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to log communication",
    };
  }
}

/**
 * 12. Import Leads Action
 * Parses and inserts array of lead records from CSV file directly into Supabase 'leads' table
 * assigned strictly to the authenticated telecaller.
 */
export async function importLeadsAction(leadsData: Array<{ name: string; phone?: string; email?: string; course?: string; source?: string }>) {
  try {
    if (!Array.isArray(leadsData) || leadsData.length === 0) {
      throw new Error("No valid lead data provided for import.");
    }

    const { supabase, user } = await getAuthenticatedTelecaller();

    const recordsToInsert = leadsData.map(item => ({
      name: item.name || "Imported Lead",
      phone: item.phone || "",
      email: item.email || null,
      course: item.course || "General Inquiry",
      source: item.source || "CSV Import",
      status: "New Leads",
      assigned_telecaller_id: user.id,
      counsellor: user.name,
      created_at: new Date().toISOString(),
    }));

    const { data: inserted, error } = await supabase
      .from("leads")
      .insert(recordsToInsert)
      .select();

    if (error) throw new Error(`Database error importing leads: ${error.message}`);

    return {
      success: true,
      count: inserted?.length || 0,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to import leads",
    };
  }
}
