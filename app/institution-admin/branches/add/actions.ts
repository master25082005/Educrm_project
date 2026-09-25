"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getInstitutionAdminOrThrow } from "@/lib/auth/institutionAdminAuth";

export interface CreateBranchAndManagerInput {
  name: string;
  code?: string;
  phone?: string;
  address?: string;
  managerName: string;
  managerEmail: string;
  managerPassword: string;
}

export interface CreateBranchAndManagerResult {
  success: boolean;
  message?: string;
  branchId?: string | number;
  managerUserId?: string;
  generatedCode?: string;
}

/**
 * Server Action for Institution Admin to create a new Branch AND its associated Branch Manager account simultaneously.
 * Restricts creation to authenticated, active Institute Admins belonging to a valid institute.
 */
export async function createBranchAndManagerAction(
  input: CreateBranchAndManagerInput
): Promise<CreateBranchAndManagerResult> {
  try {
    // 1. Verify caller is an active Institute Admin
    const supabaseServer = await createSupabaseServerClient();
    const adminUser = await getInstitutionAdminOrThrow(supabaseServer);

    // 2. Validate institute_id of authenticated Institute Admin
    if (!adminUser.institute_id) {
      return {
        success: false,
        message: "Your Institute Admin account does not have an assigned institute ID. Cannot create branch.",
      };
    }

    const adminInstituteId = adminUser.institute_id;

    // 3. Clean and validate inputs
    const cleanBranchName = (input.name || "").trim();
    const cleanBranchPhone = (input.phone || "").replace(/\D/g, "");
    const cleanBranchAddress = (input.address || "").trim();

    if (cleanBranchPhone && cleanBranchPhone.length !== 10) {
      return {
        success: false,
        message: "Phone number must be exactly 10 numeric digits.",
      };
    }

    const cleanManagerName = (input.managerName || "").trim();
    const cleanManagerEmail = (input.managerEmail || "").trim().toLowerCase();
    const cleanManagerPassword = (input.managerPassword || "").trim();

    if (!cleanBranchName) {
      return {
        success: false,
        message: "Campus / Branch Name is required.",
      };
    }

    if (!cleanManagerName) {
      return {
        success: false,
        message: "Branch Manager Name is required.",
      };
    }

    if (!cleanManagerEmail || !cleanManagerEmail.includes("@")) {
      return {
        success: false,
        message: "A valid Branch Manager email address is required.",
      };
    }

    if (!cleanManagerPassword || cleanManagerPassword.length < 6) {
      return {
        success: false,
        message: "Branch Manager password must be at least 6 characters long.",
      };
    }

    // 4. Create Service Role client for privileged administrative operations
    const admin = createSupabaseServiceRoleClient();

    // 5. Ensure Unique Branch Code (handling collisions safely)
    let candidateCode = (input.code || "").trim();
    if (!candidateCode) {
      candidateCode = `BR-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      const { data: existingBranch } = await admin
        .from("branches")
        .select("id")
        .eq("code", candidateCode)
        .maybeSingle();

      if (!existingBranch) {
        isUnique = true;
      } else {
        attempts++;
        candidateCode = `BR-${Math.floor(1000 + Math.random() * 9000)}`;
      }
    }

    const finalBranchCode = candidateCode;

    // 6. Check if Branch Manager email already exists in public.users
    const { data: existingPublicUser } = await admin
      .from("users")
      .select("id, email")
      .ilike("email", cleanManagerEmail)
      .maybeSingle();

    if (existingPublicUser) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    // Check in Supabase Auth users as well
    const { data: usersList, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
    if (listErr) {
      console.warn("[createBranchAndManagerAction] Warning listing Auth users:", listErr.message);
    }
    const existingAuthUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanManagerEmail
    );

    if (existingAuthUser) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    // 7. Create Branch Manager Auth user in Supabase Auth
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: cleanManagerEmail,
      password: cleanManagerPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanManagerName,
        role: "Branch Manager",
        institute_id: adminInstituteId,
      },
    });

    if (authErr || !authData?.user?.id) {
      let errMsg = authErr?.message || "Failed to create authentication account for Branch Manager.";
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

    // 8. Create public.users profile for Branch Manager (id MUST equal authUserId)
    // Account status is set to Active (required for portal access clearance),
    // and last_login is set to "Never" to track that user has not logged in yet.
    const { error: profileErr } = await admin.from("users").upsert(
      {
        id: authUserId,
        name: cleanManagerName,
        email: cleanManagerEmail,
        phone: cleanBranchPhone || null,
        role: "Branch Manager", // Canonical DB role string
        status: "Active",
        account_status: "active",
        campus: cleanBranchName,
        last_login: "Never",
        institute_id: adminInstituteId,
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      console.error("[createBranchAndManagerAction] Profile creation failed. Rolling back Auth user:", profileErr);
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to create Branch Manager profile: ${profileErr.message}`,
      };
    }

    // 9. Create the Branch record in public.branches
    // Branch Manager Email (cleanManagerEmail) is mapped as the branch official email
    const branchRecordPayload = {
      institute_id: adminInstituteId,
      name: cleanBranchName,
      code: finalBranchCode,
      phone: cleanBranchPhone || null,
      email: cleanManagerEmail,
      address: cleanBranchAddress || null,
      status: "Active",
      manager_user_id: authUserId,
      head_name: cleanManagerName,
      contact_person: cleanManagerName,
    };

    const { data: branchData, error: branchErr } = await admin
      .from("branches")
      .insert([branchRecordPayload])
      .select("id")
      .single();

    if (branchErr) {
      console.error("[createBranchAndManagerAction] Branch insertion failed. Rolling back Auth user and profile:", branchErr);
      await admin.from("users").delete().eq("id", authUserId);
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to create branch record: ${branchErr.message}`,
      };
    }

    const createdBranchId = branchData?.id;

    // 10. Write Audit Log
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: adminUser.name || "Institute Admin",
          module: "Branches",
          action: "Created",
          action_status: "success",
          details: `Created branch "${cleanBranchName}" (${finalBranchCode}) and Branch Manager "${cleanManagerName}" (${cleanManagerEmail}) for institute ID ${adminInstituteId}`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (logErr) {
      console.warn("[createBranchAndManagerAction] Audit log warning:", logErr);
    }

    return {
      success: true,
      message: "Branch and Branch Manager created successfully.",
      branchId: createdBranchId,
      managerUserId: authUserId,
      generatedCode: finalBranchCode,
    };
  } catch (err: any) {
    console.error("[createBranchAndManagerAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected error occurred while creating the branch.",
    };
  }
}
