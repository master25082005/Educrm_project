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
 * 1. Get Authenticated Telecaller Profile
 */
export async function getTelecallerProfile() {
  try {
    const { user } = await getAuthenticatedTelecaller();
    return {
      success: true,
      profile: {
        id: user.id,
        name: user.name || "Telecaller",
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        department: user.department || "Admissions / Telecalling",
        avatar: user.avatar || null,
        status: user.status,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load telecaller profile",
    };
  }
}

/**
 * 2. Get Telecaller Dashboard Stats
 * Scopes follow-ups and assigned leads to the authenticated telecaller.
 * Explicitly marks institutional counts as global when individual telecaller FK is missing.
 */
export async function getTelecallerDashboardStats(dateRange?: { from: string; to: string }) {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    // A. Follow-ups strictly assigned to this telecaller
    const { count: assignedFollowUpsCount, error: fuErr } = await supabase
      .from("follow_ups")
      .select("*", { count: "exact", head: true })
      .eq("assigned_to", user.id)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    if (fuErr) throw new Error(`Follow-ups query error: ${fuErr.message}`);

    // B. Leads assigned to this telecaller (by counsellor name or ID)
    const { data: myLeads, count: myLeadsCount, error: leadsErr } = await supabase
      .from("leads")
      .select("id, status, created_at", { count: "exact" })
      .or(`counsellor.eq."${user.name}",counsellor.eq."${user.id}"`);

    if (leadsErr) throw new Error(`Leads query error: ${leadsErr.message}`);

    const newLeads = myLeads?.filter((l: any) => l.status === "New Leads").length || 0;
    const conversions = myLeads?.filter((l: any) => l.status === "Converted").length || 0;
    const contacted = myLeads?.filter((l: any) => l.status === "Contacted").length || 0;
    const interested = myLeads?.filter((l: any) => l.status === "Interested").length || 0;

    // C. Funnel Data based on assigned leads
    const maxVal = Math.max(newLeads, 1);
    const funnelData = [
      { label: "New Leads", val: newLeads, pct: "100%", color: "bg-[#38BDF8]" },
      { label: "Contacted", val: contacted, pct: `${Math.round((contacted / maxVal) * 100)}%`, color: "bg-[#4F46E5]" },
      { label: "Interested", val: interested, pct: `${Math.round((interested / maxVal) * 100)}%`, color: "bg-amber-500" },
      { label: "Converted", val: conversions, pct: `${Math.round((conversions / maxVal) * 100)}%`, color: "bg-emerald-500" },
    ];

    // D. Calls associated with this telecaller's assigned leads
    const myLeadIds = (myLeads || []).map((l: any) => l.id);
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

    if (myLeadIds.length > 0) {
      let callQuery = supabase
        .from("calls")
        .select("id, outcome, created_at")
        .in("lead_id", myLeadIds);

      if (dateRange?.from && dateRange?.to) {
        callQuery = callQuery
          .gte("created_at", `${dateRange.from}T00:00:00.000Z`)
          .lte("created_at", `${dateRange.to}T23:59:59.999Z`);
      }

      const { data: callsData } = await callQuery;
      if (callsData && callsData.length > 0) {
        totalCalls = callsData.length;
        connectedCalls = callsData.filter((c: any) => c.outcome === "Answered").length;
        const missedCalls = callsData.filter((c: any) => c.outcome === "Missed" || c.outcome === "No Answer").length;
        const ringingCalls = callsData.filter((c: any) => c.outcome === "Ringing").length;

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
    }

    const conversionRate = totalCalls > 0 ? parseFloat(((conversions / totalCalls) * 100).toFixed(1)) : 0;

    return {
      success: true,
      stats: {
        totalCalls,
        connectedCalls,
        newLeads,
        followUps: assignedFollowUpsCount || 0,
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
      .or(`counsellor.eq."${user.name}",counsellor.eq."${user.id}"`)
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
      .select("id, name, counsellor, status")
      .eq("id", leadId)
      .maybeSingle();

    if (fetchErr) throw new Error(`Error fetching lead: ${fetchErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.counsellor === user.name ||
      lead.counsellor === user.id ||
      lead.counsellor === user.email;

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
        leads (
          id,
          name,
          phone,
          email,
          course,
          source,
          status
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
      .select("id, name, counsellor, phone, course, source, email")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw new Error(`Error verifying lead: ${leadErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.counsellor === user.name ||
      lead.counsellor === user.id ||
      lead.counsellor === user.email;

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
 * Returns active call queue items for leads assigned to this telecaller.
 */
export async function getCallQueue() {
  try {
    const { supabase, user } = await getAuthenticatedTelecaller();

    // Fetch leads assigned to this telecaller
    const { data: myLeads, error: leadsErr } = await supabase
      .from("leads")
      .select("id, name, phone, course, status, created_at")
      .or(`counsellor.eq."${user.name}",counsellor.eq."${user.id}"`);

    if (leadsErr) throw new Error(`Error fetching leads for call queue: ${leadsErr.message}`);

    const myLeadIds = (myLeads || []).map((l: any) => l.id);

    if (myLeadIds.length === 0) {
      return {
        success: true,
        calls: [],
        telecallerName: user.name,
        isScoped: true,
      };
    }

    const { data: calls, error: callsErr } = await supabase
      .from("calls")
      .select(`
        id,
        type,
        outcome,
        duration,
        created_at,
        lead_id,
        leads (
          name,
          phone,
          course,
          status
        )
      `)
      .in("lead_id", myLeadIds)
      .order("created_at", { ascending: false });

    if (callsErr) throw new Error(`Error querying calls queue: ${callsErr.message}`);

    return {
      success: true,
      calls: calls || [],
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

    // Verify ownership of the follow up
    const { data: followUp, error: fetchErr } = await supabase
      .from("follow_ups")
      .select("id, assigned_to")
      .eq("id", input.followUpId)
      .maybeSingle();

    if (fetchErr) throw new Error(`Error fetching follow up: ${fetchErr.message}`);
    if (!followUp) throw new Error("Follow up record not found.");

    // Enforce ownership: only allow updates to follow ups assigned to this telecaller
    if (followUp.assigned_to !== user.id) {
      throw new Error("Unauthorized: You do not own this follow up log.");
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
      .select("id, counsellor")
      .eq("id", input.leadId)
      .maybeSingle();

    if (leadErr) throw new Error(`Error verifying lead: ${leadErr.message}`);
    if (!lead) throw new Error("Lead not found.");

    const isOwner =
      lead.counsellor === user.name ||
      lead.counsellor === user.id ||
      lead.counsellor === user.email;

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


