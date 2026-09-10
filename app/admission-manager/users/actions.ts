"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getAdmissionManagerOrThrow } from "@/lib/auth/admissionManagerAuth";

export interface CreateTelecallerInput {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  dateOfJoining?: string; // YYYY-MM-DD
  avatarUrl?: string;
}

export interface CreateTelecallerResult {
  success: boolean;
  message?: string;
  userId?: string;
  calculatedStatus?: string;
}

/**
 * Calculates account status based on Date of Joining.
 * - joiningDate <= today (local calendar date) => "Active"
 * - joiningDate > today (local calendar date) => "Inactive"
 */
function calculateStatusFromJoiningDate(joiningDateStr?: string): "Active" | "Inactive" {
  if (!joiningDateStr) return "Active";

  const cleanDate = joiningDateStr.split("T")[0];
  const [year, month, day] = cleanDate.split("-").map(Number);
  if (!year || !month || !day) return "Active";

  const joiningDate = new Date(year, month - 1, day);
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (joiningDate > todayStart) {
    return "Inactive";
  }
  return "Active";
}

/**
 * Server Action for Admission Manager to create a Telecaller user account.
 *
 * Enforces:
 *   1. Caller is an active Admission Manager
 *   2. Fixed role: Telecaller
 *   3. Status auto-calculated from Date of Joining (joiningDate <= today => Active, > today => Inactive)
 *   4. Duplicate email check in auth.users
 *   5. Synchronized auth.users.id === public.users.id
 *   6. Sync to public.telecallers
 */
export async function createTelecallerUserAction(
  input: CreateTelecallerInput
): Promise<CreateTelecallerResult> {
  try {
    // 1. Verify caller is authorized as Admission Manager
    const supabaseServer = await createSupabaseServerClient();
    const amUser = await getAdmissionManagerOrThrow(supabaseServer);

    const admin = createSupabaseServiceRoleClient();

    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPassword = input.password?.trim();
    const cleanPhone = input.phone?.trim() || null;
    const dateOfJoining = input.dateOfJoining?.trim() || new Date().toISOString().split("T")[0];

    if (!cleanName || !cleanEmail || !cleanPassword) {
      return {
        success: false,
        message: "Missing required fields: Name, Email, or Password.",
      };
    }

    if (cleanPassword.length < 6) {
      return {
        success: false,
        message: "Password must be at least 6 characters long.",
      };
    }

    // 2. Check duplicate email in auth.users
    const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 1000 });
    const existingAuthUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (existingAuthUser) {
      return {
        success: false,
        message: `An account with email "${cleanEmail}" already exists in Supabase Auth. Please use a different email.`,
      };
    }

    // 3. Calculate status automatically from Date of Joining
    const calculatedStatus = calculateStatusFromJoiningDate(dateOfJoining);

    // 4. Create Auth user in auth.users
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanName,
        role: "Telecaller",
        phone: cleanPhone,
      },
    });

    if (authErr || !authData?.user?.id) {
      return {
        success: false,
        message: `Failed to create Telecaller Auth account: ${authErr?.message || "Auth error"}`,
      };
    }

    const authUserId = authData.user.id;

    // 5. Create public.users profile (id MUST equal authUserId)
    const { error: profileErr } = await admin.from("users").upsert(
      {
        id: authUserId, // EXACT MATCH
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: "Telecaller", // Canonical DB role
        status: calculatedStatus,
        date_of_joining: dateOfJoining,
        department: "Admissions",
        campus: "Main Campus",
        avatar: input.avatarUrl || null,
        created_by_id: amUser.id,
        reporting_to_id: amUser.id,
        institute_id: amUser.institute_id || null,
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      // Rollback Auth user
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to create application profile for Telecaller: ${profileErr.message}`,
      };
    }

    // 6. Sync to public.telecallers table
    const { error: telErr } = await admin.from("telecallers").insert({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      status: calculatedStatus,
      avatar: input.avatarUrl || null,
      doj: dateOfJoining,
    });

    if (telErr) {
      console.warn("[createTelecallerUserAction] Sync to public.telecallers warning:", telErr.message);
      // Non-fatal if table schema differs, profile in public.users is already established.
    }

    // 7. Verify profile read-back
    const { data: verifyProfile } = await admin
      .from("users")
      .select("id, role, status")
      .eq("id", authUserId)
      .maybeSingle();

    if (!verifyProfile) {
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: "Telecaller profile creation could not be verified in database.",
      };
    }

    // 8. Log action
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: amUser.name || "Admission Manager",
          module: "Users",
          action: "Created Telecaller",
          action_status: "success",
          details: `Created Telecaller ${cleanName} (${cleanEmail}) with status ${calculatedStatus}`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (e) {
      console.warn("[createTelecallerUserAction] Logging notice:", e);
    }

    return {
      success: true,
      message: `Telecaller account ${cleanName} created successfully (Status: ${calculatedStatus})!`,
      userId: authUserId,
      calculatedStatus,
    };
  } catch (err: any) {
    console.error("[createTelecallerUserAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected server error occurred.",
    };
  }
}

export interface UpdateTelecallerInput {
  userId: string;
  name: string;
  phone?: string;
  status: "Active" | "Inactive";
  avatarUrl?: string;
  newPassword?: string;
}

export interface UpdateTelecallerResult {
  success: boolean;
  message?: string;
}

/**
 * Server Action for Admission Manager to update an existing Telecaller profile.
 *
 * Enforces:
 *   1. Caller is an active Admission Manager
 *   2. Target user must exist and have role === "Telecaller"
 *   3. Allowed updates ONLY: name, phone, status (Active/Inactive), avatar, optional password.
 *   4. Email, Role, Date of Joining, Department, Campus, Permissions are IMMUTABLE.
 */
export async function updateTelecallerUserAction(
  input: UpdateTelecallerInput
): Promise<UpdateTelecallerResult> {
  try {
    // 1. Verify caller is authorized as Admission Manager
    const supabaseServer = await createSupabaseServerClient();
    const amUser = await getAdmissionManagerOrThrow(supabaseServer);

    const admin = createSupabaseServiceRoleClient();

    const cleanUserId = input.userId?.trim();
    const cleanName = input.name?.trim();
    const cleanPhone = input.phone?.trim() || null;
    const cleanStatus = input.status === "Active" ? "Active" : "Inactive";
    const cleanPassword = input.newPassword?.trim();

    if (!cleanUserId || !cleanName) {
      return {
        success: false,
        message: "Missing required user ID or name.",
      };
    }

    // 2. Fetch existing user and verify role === "Telecaller"
    const { data: existingUser, error: fetchErr } = await admin
      .from("users")
      .select("id, role, email")
      .eq("id", cleanUserId)
      .maybeSingle();

    if (fetchErr || !existingUser) {
      return {
        success: false,
        message: "Target user not found.",
      };
    }

    if (existingUser.role !== "Telecaller") {
      return {
        success: false,
        message: "Unauthorized: Only Telecaller accounts can be edited from this portal.",
      };
    }

    // 3. Update Auth user if new password provided
    if (cleanPassword) {
      if (cleanPassword.length < 6) {
        return {
          success: false,
          message: "New password must be at least 6 characters long.",
        };
      }
      const { error: pwdErr } = await admin.auth.admin.updateUserById(cleanUserId, {
        password: cleanPassword,
        user_metadata: { name: cleanName, role: "Telecaller", phone: cleanPhone },
      });
      if (pwdErr) {
        return {
          success: false,
          message: `Failed to update password: ${pwdErr.message}`,
        };
      }
    } else {
      // Sync metadata in Auth
      await admin.auth.admin.updateUserById(cleanUserId, {
        user_metadata: { name: cleanName, role: "Telecaller", phone: cleanPhone },
      });
    }

    // 4. Update public.users record (allowed fields ONLY: name, phone, status, avatar)
    // NEVER update role, email, date_of_joining, created_by_id, department, campus, permissions!
    const updatePayload: Record<string, any> = {
      name: cleanName,
      phone: cleanPhone,
      status: cleanStatus,
    };
    if (input.avatarUrl !== undefined) {
      updatePayload.avatar = input.avatarUrl;
    }

    const { error: updateErr } = await admin
      .from("users")
      .update(updatePayload)
      .eq("id", cleanUserId)
      .eq("role", "Telecaller");

    if (updateErr) {
      return {
        success: false,
        message: `Failed to update Telecaller profile: ${updateErr.message}`,
      };
    }

    // 5. Sync to public.telecallers if present
    if (existingUser.email) {
      const telecallerPayload: Record<string, any> = {
        name: cleanName,
        phone: cleanPhone,
        status: cleanStatus,
      };
      if (input.avatarUrl !== undefined) {
        telecallerPayload.avatar = input.avatarUrl;
      }
      await admin
        .from("telecallers")
        .update(telecallerPayload)
        .eq("email", existingUser.email);
    }

    // 6. Log action
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: amUser.name || "Admission Manager",
          module: "Users",
          action: "Updated Telecaller",
          action_status: "success",
          details: `Updated Telecaller ${cleanName} (ID: ${cleanUserId}, Status: ${cleanStatus})`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (e) {
      console.warn("[updateTelecallerUserAction] Logging notice:", e);
    }

    return {
      success: true,
      message: `Telecaller ${cleanName} updated successfully!`,
    };
  } catch (err: any) {
    console.error("[updateTelecallerUserAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected server error occurred.",
    };
  }
}

