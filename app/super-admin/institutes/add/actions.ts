"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getSuperAdminOrThrow } from "@/lib/auth/superAdminAuth";

export interface CreateInstituteInput {
  name: string;
  code: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword?: string;
  plan: string;
  status?: string;
  phone?: string;
  website?: string;
  address?: string;
  country?: string;
  state?: string;
  city?: string;
  pincode?: string;
  effectiveDate?: string;
  studentCapacity?: number;
  userCapacity?: number;
  logoUrl?: string;
}

export interface CreateInstituteResult {
  success: boolean;
  message?: string;
  instituteId?: number;
  ownerUserId?: string;
}

/**
 * Server Action for Super Admin to create a new Institute and its corresponding Institute Owner account.
 */
export async function createInstituteWithOwnerAction(
  input: CreateInstituteInput
): Promise<CreateInstituteResult> {
  try {
    // 1. Verify caller is an active Super Admin
    const supabaseServer = await createSupabaseServerClient();
    await getSuperAdminOrThrow(supabaseServer);

    const admin = createSupabaseServiceRoleClient();

    const cleanName = input.name.trim();
    const cleanCode = input.code.trim();
    const cleanOwnerName = input.ownerName.trim();
    const cleanOwnerEmail = input.ownerEmail.trim().toLowerCase();
    const cleanPassword = input.ownerPassword?.trim();
    const cleanPhone = input.phone ? input.phone.replace(/\D/g, "") : "";
    const cleanPincode = input.pincode ? input.pincode.replace(/\D/g, "") : "";

    if (!cleanName || !cleanCode || !cleanOwnerName || !cleanOwnerEmail || !cleanPassword) {
      return {
        success: false,
        message: "Missing required fields: Institute Name, Institute Code, Owner Name, Owner Email, or Temporary Password.",
      };
    }

    if (!cleanPhone || cleanPhone.length !== 10) {
      return {
        success: false,
        message: "Phone number must be exactly 10 digits.",
      };
    }

    if (!cleanPincode || cleanPincode.length !== 6) {
      return {
        success: false,
        message: "Pincode must be exactly 6 digits.",
      };
    }

    if (cleanPassword.length < 6) {
      return {
        success: false,
        message: "Temporary password must be at least 6 characters long.",
      };
    }

    const studentCap = input.studentCapacity && [50, 150, 250].includes(Number(input.studentCapacity))
      ? Number(input.studentCapacity)
      : 50;

    const userCap = input.userCapacity && [5, 15, 20].includes(Number(input.userCapacity))
      ? Number(input.userCapacity)
      : 5;

    // 2. Check code uniqueness in public.institutes
    const { data: existingCode } = await admin
      .from("institutes")
      .select("id")
      .eq("code", cleanCode)
      .maybeSingle();

    if (existingCode) {
      return {
        success: false,
        message: `Institute code "${cleanCode}" is already in use. Please choose a different code.`,
      };
    }

    // 3. Check email uniqueness in auth.users
    const { data: usersList, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
    if (listErr) {
      console.warn("[createInstituteWithOwnerAction] Failed to list Auth users:", listErr.message);
    }
    const existingAuthUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanOwnerEmail
    );

    if (existingAuthUser) {
      return {
        success: false,
        message: `An account with email "${cleanOwnerEmail}" already exists in Supabase Auth. Please use a different email address for the Institute Owner.`,
      };
    }

    // Automatic status determination based on activation / effective date
    const todayStr = new Date().toISOString().split("T")[0];
    const effectiveDateStr = input.effectiveDate?.trim() || todayStr;
    const computedStatus = effectiveDateStr <= todayStr ? "Active" : "Inactive";

    // Step A: Insert into public.institutes with dedicated structured columns
    const { data: instData, error: instErr } = await admin
      .from("institutes")
      .insert([
        {
          name: cleanName,
          code: cleanCode,
          contact_person: cleanOwnerName,
          plan_name: input.plan || "Standard",
          status: computedStatus,
          email: cleanOwnerEmail,
          phone: cleanPhone,
          address: input.address?.trim() || null,
          website: input.website?.trim() || null,
          country: input.country?.trim() || null,
          state: input.state?.trim() || null,
          city: input.city?.trim() || null,
          pincode: cleanPincode,
          effective_date: effectiveDateStr,
          student_capacity: studentCap,
          user_capacity: userCap,
          logo_url: input.logoUrl || null,
        },
      ])
      .select()
      .single();

    if (instErr || !instData) {
      return {
        success: false,
        message: `Failed to create institute record: ${instErr?.message || "Unknown database error"}`,
      };
    }

    const createdInstituteId = instData.id;

    // Step B: Create Auth User in auth.users
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: cleanOwnerEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanOwnerName,
        role: "Institute Owner",
        phone: cleanPhone,
      },
    });

    if (authErr || !authData?.user?.id) {
      // Rollback Step A
      await admin.from("institutes").delete().eq("id", createdInstituteId);
      return {
        success: false,
        message: `Failed to create Auth account for Institute Owner: ${authErr?.message || "Auth error"}`,
      };
    }

    const authUserId = authData.user.id;

    // Step C: Create public.users profile (id MUST equal authUserId)
    const { error: profileErr } = await admin.from("users").upsert(
      {
        id: authUserId,
        name: cleanOwnerName,
        email: cleanOwnerEmail,
        phone: cleanPhone,
        role: "Institute Owner", // Canonical DB role value
        status: "Active",
        institute_id: createdInstituteId,
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      // Rollback Step B & Step A
      await admin.auth.admin.deleteUser(authUserId);
      await admin.from("institutes").delete().eq("id", createdInstituteId);
      return {
        success: false,
        message: `Failed to create application profile for Institute Owner: ${profileErr.message}`,
      };
    }

    // Step D: Verify profile read-back
    const { data: verifyProfile } = await admin
      .from("users")
      .select("id, role, status")
      .eq("id", authUserId)
      .maybeSingle();

    if (!verifyProfile) {
      // Rollback Step B & Step A
      await admin.auth.admin.deleteUser(authUserId);
      await admin.from("institutes").delete().eq("id", createdInstituteId);
      return {
        success: false,
        message: "Institute Owner profile creation could not be verified in database.",
      };
    }

    // Step E: Log action
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: "Super Admin",
          module: "Institutes",
          action: "Created",
          action_status: "success",
          details: `Created institute ${cleanName} (${cleanCode}) and Institute Owner account (${cleanOwnerEmail})`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (e) {
      console.warn("[createInstituteWithOwnerAction] Logging notice:", e);
    }

    return {
      success: true,
      message: "Institute and Institute Owner account created successfully!",
      instituteId: createdInstituteId,
      ownerUserId: authUserId,
    };
  } catch (err: any) {
    console.error("[createInstituteWithOwnerAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected server error occurred.",
    };
  }
}
