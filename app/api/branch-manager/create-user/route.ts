import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate Requesting Branch Manager Session
    const supabaseUser = await createSupabaseServerClient();
    const { data: { user: currentUser }, error: authError } = await supabaseUser.auth.getUser();

    if (authError || !currentUser) {
      return NextResponse.json(
        { success: false, code: "UNAUTHORIZED", message: "You must be logged in as a Branch Manager." },
        { status: 401 }
      );
    }

    // 2. Authorize Branch Manager Role Permissions & Retrieve Canonical Tenant Info
    const { data: bmProfile, error: profileErr } = await supabaseUser
      .from("users")
      .select("id, role, institute_id, branch_id, status")
      .eq("id", currentUser.id)
      .maybeSingle();

    const isAuthorized =
      bmProfile &&
      bmProfile.status === "Active" &&
      (bmProfile.role === "Branch Manager" || bmProfile.role === "Institute Admin" || bmProfile.role === "Super Admin");

    if (profileErr || !isAuthorized) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "Only Branch Managers are authorized to perform this operation." },
        { status: 403 }
      );
    }

    if (!bmProfile.institute_id && bmProfile.role !== "Super Admin") {
      return NextResponse.json(
        { success: false, code: "MISSING_INSTITUTE", message: "Your Branch Manager account is not associated with an institute." },
        { status: 400 }
      );
    }

    // 3. Parse and Validate Payload
    const body = await request.json();
    const { name, email, phone, address, department, password, role } = body;

    const targetRole = role === "Admission Manager" ? "Admission Manager" : "Trainer";

    const nameClean = (name || "").trim();
    const emailClean = (email || "").trim().toLowerCase();
    const phoneClean = (phone || "").trim();
    const addressClean = (address || "").trim();
    const deptClean = (department || "").trim();
    const passwordClean = (password || "").trim();

    if (!nameClean) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Full Name is required." },
        { status: 400 }
      );
    }

    if (!phoneClean) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Phone Number is required." },
        { status: 400 }
      );
    }

    if (!addressClean) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Address is required." },
        { status: 400 }
      );
    }

    if (!emailClean) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Login Email is required." },
        { status: 400 }
      );
    }

    if (!passwordClean || passwordClean.length < 6) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Password is required and must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createSupabaseServiceRoleClient();

    // 4. Check for Existing Email in public.users & auth.users
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id, email")
      .eq("email", emailClean)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        { success: false, code: "EMAIL_ALREADY_EXISTS", message: "An account with this email address already exists in the system." },
        { status: 400 }
      );
    }

    const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find(u => u.email?.toLowerCase() === emailClean);

    if (existingAuthUser) {
      return NextResponse.json(
        { success: false, code: "EMAIL_ALREADY_EXISTS", message: "A Supabase Auth account with this email address already exists." },
        { status: 400 }
      );
    }

    // 5. Create Real Supabase Auth User
    const targetInstituteId = bmProfile.institute_id;
    const targetBranchId = bmProfile.branch_id || null;

    const { data: newAuthData, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
      email: emailClean,
      password: passwordClean,
      email_confirm: true,
      user_metadata: {
        name: nameClean,
        role: targetRole,
        phone: phoneClean,
        institute_id: targetInstituteId,
        branch_id: targetBranchId
      }
    });

    if (createAuthError || !newAuthData?.user?.id) {
      return NextResponse.json(
        { success: false, code: "AUTH_CREATION_FAILED", message: `Failed to create authentication account: ${createAuthError?.message || "Unknown error"}` },
        { status: 500 }
      );
    }

    const authUserId = newAuthData.user.id;

    // 6. Create Application Profile in public.users
    const profilePayload: Record<string, any> = {
      id: authUserId,
      name: nameClean,
      email: emailClean,
      phone: phoneClean,
      role: targetRole,
      status: "Active",
      institute_id: targetInstituteId,
      branch_id: targetBranchId,
      department: deptClean || "General",
      campus: addressClean,
      created_by_id: currentUser.id,
      last_login: "Never Logged In"
    };

    const { error: insertProfileError } = await supabaseAdmin
      .from("users")
      .insert(profilePayload);

    // 7. Atomic Fallback: Rollback Auth User if public.users insertion fails
    if (insertProfileError) {
      console.error("[BRANCH_MANAGER_CREATE_USER_FAILED] Rolling back Auth user:", insertProfileError);
      await supabaseAdmin.auth.admin.deleteUser(authUserId);

      return NextResponse.json(
        {
          success: false,
          code: "PROFILE_CREATION_FAILED",
          message: `Account authentication created but profile setup failed: ${insertProfileError.message}. Creation rolled back.`
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: authUserId,
        name: nameClean,
        email: emailClean,
        phone: phoneClean,
        role: targetRole,
        institute_id: targetInstituteId,
        branch_id: targetBranchId,
        status: "Active"
      },
      message: `${targetRole} created successfully with real Supabase Auth credentials.`
    });

  } catch (err: any) {
    console.error("[POST /api/branch-manager/create-user] Exception:", err);
    return NextResponse.json(
      { success: false, code: "SERVER_ERROR", message: err?.message || "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
