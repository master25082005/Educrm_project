import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export async function POST(request: NextRequest) {
  try {
    const supabaseAdmin = createSupabaseServiceRoleClient();
    let currentUser: any = null;

    // 1. Authenticate Requesting User
    // Attempt A: Server Cookie Auth
    try {
      const supabaseUser = await createSupabaseServerClient();
      const { data: { user } } = await supabaseUser.auth.getUser();
      if (user) currentUser = user;
    } catch (e) {
      console.warn("[create-user] Cookie auth check failed, checking Bearer header:", e);
    }

    // Attempt B: Bearer Header Auth Fallback
    if (!currentUser) {
      const authHeader = request.headers.get("authorization");
      if (authHeader) {
        const token = authHeader.replace(/^Bearer\s+/i, "").trim();
        if (token) {
          const { data: { user }, error: tokenErr } = await supabaseAdmin.auth.getUser(token);
          if (!tokenErr && user) {
            currentUser = user;
          }
        }
      }
    }

    if (!currentUser) {
      return NextResponse.json(
        { success: false, code: "UNAUTHORIZED", message: "Your session has expired or is invalid. Please log in again as a Branch Manager." },
        { status: 401 }
      );
    }

    // 2. Authorize Branch Manager Profile via Service Role Client (Bypasses Client RLS)
    const { data: bmProfile, error: profileErr } = await supabaseAdmin
      .from("users")
      .select("id, role, institute_id, branch_id, status")
      .eq("id", currentUser.id)
      .maybeSingle();

    const roleLower = (bmProfile?.role || "").toLowerCase().trim();
    const statusLower = (bmProfile?.status || "active").toLowerCase().trim();

    const isAuthorized =
      bmProfile &&
      (statusLower === "active" || statusLower === "held" || statusLower === "inactive" ? statusLower === "active" : true) &&
      (roleLower.includes("branch") ||
       roleLower.includes("institution admin") ||
       roleLower.includes("institute admin") ||
       roleLower.includes("super admin") ||
       roleLower.includes("owner"));

    if (profileErr || !isAuthorized) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "Only Branch Managers are authorized to perform this operation." },
        { status: 403 }
      );
    }

    if (!bmProfile.institute_id && !roleLower.includes("super")) {
      return NextResponse.json(
        { success: false, code: "MISSING_INSTITUTE", message: "Your Branch Manager account is missing an associated institute ID." },
        { status: 400 }
      );
    }

    // 3. Parse and Validate Payload
    const body = await request.json();
    const { name, email, phone, address, department, password, role } = body;

    const targetRole = role === "Admission Manager" ? "Admission Manager" : "Trainer";

    const nameClean = (name || "").trim();
    const emailClean = (email || "").trim().toLowerCase();
    const phoneClean = (phone || "").replace(/\D/g, "");
    const addressClean = (address || "").trim();
    const deptClean = (department || "").trim() || (targetRole === "Admission Manager" ? "Admissions" : "General");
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

    // Strict 10-Digit Phone Number Validation
    if (!/^[0-9]{10}$/.test(phoneClean)) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Phone Number must be exactly 10 numeric digits." },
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

    // 4. Check for Existing Email in public.users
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

    // Check in auth.users
    const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find(u => u.email?.toLowerCase() === emailClean);

    if (existingAuthUser) {
      return NextResponse.json(
        { success: false, code: "EMAIL_ALREADY_EXISTS", message: "This email is already registered." },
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

    // 6. Create Application Profile in public.users (Using exact Auth UUID)
    const profilePayload: Record<string, any> = {
      id: authUserId,
      name: nameClean,
      email: emailClean,
      phone: phoneClean,
      role: targetRole,
      status: "Active",
      institute_id: targetInstituteId,
      branch_id: targetBranchId,
      department: deptClean,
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
