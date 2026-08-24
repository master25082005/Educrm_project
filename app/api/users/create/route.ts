import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate Requesting Admin Session
    const supabaseUser = await createSupabaseServerClient();
    const { data: { user: currentUser }, error: authError } = await supabaseUser.auth.getUser();
    
    if (authError || !currentUser) {
      return NextResponse.json(
        { success: false, code: "UNAUTHORIZED", message: "You must be logged in to create users." },
        { status: 401 }
      );
    }

    // 2. Authorize Admin Role Permissions
    const { data: adminProfile, error: profileErr } = await supabaseUser
      .from("users")
      .select("role")
      .eq("id", currentUser.id)
      .maybeSingle();

    const allowedRoles = ["Super Admin", "Admission Manager", "Institute Owner", "Institute Admin", "Branch Manager"];
    if (profileErr || !adminProfile || !allowedRoles.includes(adminProfile.role)) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "You do not have permission to create system users." },
        { status: 403 }
      );
    }

    // 3. Parse and Validate Request Payload
    const body = await request.json();
    const {
      name,
      email,
      phone,
      role,
      department,
      status,
      dateOfJoining,
      campus,
      accessLevel,
      programAccess,
      reportingTo,
      password,
      avatar,
      avatarPath
    } = body;

    // Normalize email
    if (!email || !email.trim()) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Email Address is required." },
        { status: 400 }
      );
    }
    const emailClean = email.trim().toLowerCase();
    
    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Full Name is required." },
        { status: 400 }
      );
    }
    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Phone Number is required." },
        { status: 400 }
      );
    }
    if (!dateOfJoining) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Date of Joining is required." },
        { status: 400 }
      );
    }
    if (!role) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "Role is required." },
        { status: 400 }
      );
    }

    // 4. Check If Profile Already Exists in application 'users' table
    const supabaseAdmin = createSupabaseServiceRoleClient();
    const { data: existingProfile } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", emailClean)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        {
          success: false,
          code: "EMAIL_ALREADY_EXISTS",
          message: "This email address is already associated with an existing user."
        },
        { status: 400 }
      );
    }

    // Validate selected reporting manager
    let resolvedReportingToId: string | null = null;
    if (reportingTo && reportingTo.trim()) {
      const { data: managerCheck } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("id", reportingTo.trim())
        .maybeSingle();

      if (!managerCheck) {
        return NextResponse.json(
          {
            success: false,
            code: "INVALID_REPORTING_MANAGER",
            message: "Selected reporting manager does not exist. Please select a valid reporting manager."
          },
          { status: 400 }
        );
      }
      resolvedReportingToId = managerCheck.id;
    }

    // 5. Check If Auth User Already Exists in Supabase Auth
    const { data: listData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    if (listError) {
      return NextResponse.json(
        { success: false, code: "INTERNAL_ERROR", message: `Failed to list auth accounts: ${listError.message}` },
        { status: 500 }
      );
    }
    const existingAuthUser = listData?.users?.find(u => u.email?.toLowerCase() === emailClean);

    let userId = "";
    let isNewAuthUser = false;

    if (existingAuthUser) {
      // Reuse existing auth account UID
      userId = existingAuthUser.id;
    } else {
      // Create new Auth account
      const pwdClean = password ? password.trim() : "TemporaryPassword123!";
      const { data: newAuthData, error: createAuthError } = await supabaseAdmin.auth.admin.createUser({
        email: emailClean,
        password: pwdClean,
        email_confirm: true,
        user_metadata: {
          name: name.trim(),
          role: role
        }
      });

      if (createAuthError) {
        return NextResponse.json(
          { success: false, code: "AUTH_FAILED", message: `Failed to register auth account: ${createAuthError.message}` },
          { status: 500 }
        );
      }
      userId = newAuthData.user.id;
      isNewAuthUser = true;
    }

    // 6. Insert Into public.users Table
    const { error: insertProfileError } = await supabaseAdmin
      .from("users")
      .insert({
        id: userId,
        name: name.trim(),
        email: emailClean,
        phone: phone.trim(),
        role,
        department: department || "General",
        status: status || "Active",
        last_login: "Never Logged In",
        avatar: avatar || "",
        date_of_joining: dateOfJoining,
        created_by_id: currentUser.id,
        reporting_to_id: resolvedReportingToId,
        campus: campus || "Main Campus",
        access_level: accessLevel || "Custom Access",
        program_access: programAccess || "All Programs"
      });

    if (insertProfileError) {
      console.error("[DATABASE_FAILED] Failed to insert profile:", insertProfileError);
      // Rollback: delete newly created auth account if user profile creation failed
      if (isNewAuthUser && userId) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
      }
      // Rollback: remove orphaned storage file if one was uploaded
      if (avatarPath && typeof avatarPath === "string" && avatarPath.trim()) {
        await supabaseAdmin.storage.from("trainer-profile-images").remove([avatarPath]);
        console.log("[ROLLBACK] Deleted orphaned avatar from storage:", avatarPath);
      }
      let clientMsg = "Unable to create the user profile. Please check the entered details and try again.";
      if (insertProfileError.message.includes("users_reporting_to_id_fkey")) {
        clientMsg = "Please select a valid reporting manager.";
      } else if (insertProfileError.message.includes("value too long for type character varying")) {
        clientMsg = "One of the fields contains a value that is too long. Please shorten your input.";
      }
      return NextResponse.json(
        { 
          success: false, 
          code: "DATABASE_FAILED", 
          message: clientMsg
        },
        { status: 500 }
      );
    }

    // 7. Sync Syncable Roles (Student / Telecaller)
    if (role === "Student") {
      const studentId = `ENR-2025-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error: studentError } = await supabaseAdmin.from("students").insert({
        name: name.trim(),
        username: studentId,
        course: "General Program",
        batch: "Default Batch",
        status: status || "Active",
        phone: phone.trim(),
        email: emailClean,
        avatar_url: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
        admission_date: new Date().toLocaleDateString("en-GB")
      });

      if (studentError) {
        console.error("[SYNC_FAILED] Failed to create sync student profile:", studentError);
        // Rollback profile & auth
        await supabaseAdmin.from("users").delete().eq("id", userId);
        if (isNewAuthUser && userId) {
          await supabaseAdmin.auth.admin.deleteUser(userId);
        }
        return NextResponse.json(
          { 
            success: false, 
            code: "SYNC_FAILED", 
            message: `Failed to create sync profile for Student: ${studentError.message}`, 
            details: studentError.details
          },
          { status: 500 }
        );
      }
    }

    if (role === "Telecaller") {
      const { error: telecallerError } = await supabaseAdmin.from("telecallers").insert({
        name: name.trim(),
        email: emailClean,
        phone: phone.trim(),
        status: status || "Active",
        avatar: avatar || null
      });

      if (telecallerError) {
        console.error("[SYNC_FAILED] Failed to create sync telecaller profile:", telecallerError);
        // Rollback profile & auth
        await supabaseAdmin.from("users").delete().eq("id", userId);
        if (isNewAuthUser && userId) {
          await supabaseAdmin.auth.admin.deleteUser(userId);
        }
        return NextResponse.json(
          { 
            success: false, 
            code: "SYNC_FAILED", 
            message: `Failed to create sync profile for Telecaller: ${telecallerError.message}`, 
            details: telecallerError.details
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        userId,
        name: name.trim(),
        email: emailClean
      }
    });

  } catch (err: any) {
    console.error("[POST /api/users/create] Error:", err);
    return NextResponse.json(
      { success: false, code: "INTERNAL_SERVER_ERROR", message: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
