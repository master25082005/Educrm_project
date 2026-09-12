"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getInstitutionOwnerOrThrow } from "@/lib/auth/institutionOwnerAuth";

export interface CreateInstituteAdminInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface CreateInstituteAdminResult {
  success: boolean;
  message?: string;
  userId?: string;
}

/**
 * Server Action for Institute Owner to create a new Institute Admin account.
 * Restricts creation to authenticated, active Institute Owners with a valid institute_id.
 */
export async function createInstituteAdminAction(
  input: CreateInstituteAdminInput
): Promise<CreateInstituteAdminResult> {
  try {
    // 1. Verify caller is an active Institute Owner
    const supabaseServer = await createSupabaseServerClient();
    const owner = await getInstitutionOwnerOrThrow(supabaseServer);

    // 2. Validate institute_id of authenticated Institute Owner
    if (!owner.institute_id) {
      return {
        success: false,
        message: "Your Institute Owner account does not have an assigned institute ID. Cannot create Institute Admin account.",
      };
    }

    const ownerInstituteId = owner.institute_id;

    // 3. Clean and validate inputs
    const cleanName = (input.name || "").trim();
    const cleanEmail = (input.email || "").trim().toLowerCase();
    const cleanPassword = (input.password || "").trim();
    const cleanPhone = (input.phone || "").replace(/\D/g, "");

    if (!cleanName) {
      return {
        success: false,
        message: "Full name is required.",
      };
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return {
        success: false,
        message: "A valid email address is required.",
      };
    }

    if (!cleanPassword || cleanPassword.length < 6) {
      return {
        success: false,
        message: "Password must be at least 6 characters long.",
      };
    }

    if (cleanPhone && (cleanPhone.length < 7 || cleanPhone.length > 15)) {
      return {
        success: false,
        message: "Phone number must be valid digits.",
      };
    }

    // 4. Create Service Role client to handle Auth user creation securely
    const admin = createSupabaseServiceRoleClient();

    // 5. Check if email already exists in public.users
    const { data: existingPublicUser } = await admin
      .from("users")
      .select("id, email")
      .ilike("email", cleanEmail)
      .maybeSingle();

    if (existingPublicUser) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    // Check in Auth users as well
    const { data: usersList, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
    if (listErr) {
      console.warn("[createInstituteAdminAction] Warning listing Auth users:", listErr.message);
    }
    const existingAuthUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (existingAuthUser) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    // 6. Create Auth User in Supabase Auth
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanName,
        role: "Institute Admin",
        phone: cleanPhone,
        institute_id: ownerInstituteId,
      },
    });

    if (authErr || !authData?.user?.id) {
      let errMsg = authErr?.message || "Failed to create authentication account.";
      if (
        errMsg.toLowerCase().includes("already registered") ||
        errMsg.toLowerCase().includes("already exists") ||
        errMsg.toLowerCase().includes("unique constraint")
      ) {
        errMsg = "An account with this email already exists.";
      }
      return {
        success: false,
        message: errMsg,
      };
    }

    const authUserId = authData.user.id;

    // 7. Create public.users profile (id MUST equal authUserId)
    const { error: profileErr } = await admin.from("users").upsert(
      {
        id: authUserId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone || null,
        role: "Institute Admin", // Canonical DB role value
        status: "Active",
        institute_id: ownerInstituteId,
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      // Rollback Auth user creation if profile creation fails
      console.error("[createInstituteAdminAction] Profile creation error. Rolling back Auth user:", profileErr);
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to create Institute Admin profile: ${profileErr.message}`,
      };
    }

    // 8. Verify profile read-back
    const { data: verifyProfile } = await admin
      .from("users")
      .select("id, role, status, institute_id")
      .eq("id", authUserId)
      .maybeSingle();

    if (!verifyProfile) {
      console.error("[createInstituteAdminAction] Profile verification failed. Rolling back Auth user.");
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: "Institute Admin profile creation could not be verified in database.",
      };
    }

    // 9. Optional logging
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: owner.name || "Institute Owner",
          module: "Users",
          action: "Created",
          action_status: "success",
          details: `Created Institute Admin (${cleanName} - ${cleanEmail}) for institute ID ${ownerInstituteId}`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (logErr) {
      console.warn("[createInstituteAdminAction] Logging notice:", logErr);
    }

    return {
      success: true,
      message: "Institute Admin account created successfully.",
      userId: authUserId,
    };
  } catch (err: any) {
    console.error("[createInstituteAdminAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected error occurred while creating the account.",
    };
  }
}
