"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getInstitutionOwnerOrThrow } from "@/lib/auth/institutionOwnerAuth";

export interface ToggleAccountHoldInput {
  targetUserId: string;
  hold: boolean;
}

export interface ToggleAccountHoldResult {
  success: boolean;
  message?: string;
  accountStatus?: string;
}

/**
 * Server Action for Institute Owner to place a subordinate user's account on hold or release it.
 *
 * Security & RLS Enforcements:
 * 1. Verified active Institute Owner session.
 * 2. Target user must belong to the same institute_id.
 * 3. Target user MUST NOT be an Institute Owner or Super Admin.
 */
export async function toggleAccountHoldAction(
  input: ToggleAccountHoldInput
): Promise<ToggleAccountHoldResult> {
  try {
    const { targetUserId, hold } = input;
    if (!targetUserId) {
      return { success: false, message: "Target user ID is required." };
    }

    // 1. Verify caller is an active Institute Owner
    const supabaseServer = await createSupabaseServerClient();
    const owner = await getInstitutionOwnerOrThrow(supabaseServer);

    if (!owner.institute_id) {
      return {
        success: false,
        message: "Your Institute Owner account does not have an assigned institute ID.",
      };
    }

    const admin = createSupabaseServiceRoleClient();

    // 2. Fetch target user profile by canonical UUID
    const rawTargetId = targetUserId.replace(/^USR-/, "").trim();
    let targetUser: any = null;
    let fetchErr: any = null;

    const { data: fullTarget, error: initialErr } = await admin
      .from("users")
      .select("id, name, email, role, institute_id, account_status")
      .eq("id", rawTargetId)
      .maybeSingle();

    if (initialErr && (initialErr.code === "42703" || initialErr.message?.includes("account_status"))) {
      const { data: coreTarget, error: coreErr } = await admin
        .from("users")
        .select("id, name, email, role, institute_id")
        .eq("id", rawTargetId)
        .maybeSingle();
      targetUser = coreTarget;
      fetchErr = coreErr;
    } else {
      targetUser = fullTarget;
      fetchErr = initialErr;
    }

    if (fetchErr || !targetUser) {
      console.error("[toggleAccountHoldAction] Target user lookup error:", {
        rawTargetId,
        targetUserId,
        fetchErr
      });
      return {
        success: false,
        message: "Target user profile not found in database.",
      };
    }

    // 3. Security Check: Tenant Isolation
    if (targetUser.institute_id !== owner.institute_id) {
      return {
        success: false,
        message: "Unauthorized: You may only manage users belonging to your institution.",
      };
    }

    // 4. Security Check: Cannot place Institute Owner or Super Admin on hold
    const normTargetRole = (targetUser.role || "").toLowerCase().replace(/[\s_\-]/g, "");
    if (
      normTargetRole.includes("instituteowner") ||
      normTargetRole.includes("institutionowner") ||
      normTargetRole.includes("superadmin")
    ) {
      return {
        success: false,
        message: "Unauthorized: Institute Owner or Super Admin accounts cannot be placed on hold.",
      };
    }

    // 5. Update account_status in public.users
    const newStatus = hold ? "On Hold" : "Active";

    const { error: updateErr } = await admin
      .from("users")
      .update({ account_status: newStatus })
      .eq("id", targetUser.id);

    if (updateErr) {
      console.error("[toggleAccountHoldAction] Update error:", updateErr);
      return {
        success: false,
        message: `Failed to update account hold state: ${updateErr.message}`,
      };
    }

    // 6. Optional Audit Logging
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: owner.name || "Institute Owner",
          module: "Users",
          action: hold ? "Hold Account" : "Release Account",
          action_status: "success",
          details: `${hold ? "Placed account on hold" : "Restored account access"} for user ${targetUser.name} (${targetUser.email})`,
          ip_address: "127.0.0.1",
          log_level: "Warning",
        },
      ]);
    } catch (logErr) {
      console.warn("[toggleAccountHoldAction] Logging notice:", logErr);
    }

    return {
      success: true,
      message: hold ? "Account has been placed on hold." : "Account access has been restored.",
      accountStatus: newStatus,
    };
  } catch (err: any) {
    console.error("[toggleAccountHoldAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected error occurred while toggling account hold.",
    };
  }
}
