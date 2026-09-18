import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

export async function POST(request: NextRequest) {
  try {
    const supabaseAdmin = createSupabaseServiceRoleClient();
    let currentUser: any = null;

    // 1. Authenticate Requesting User
    try {
      const supabaseUser = await createSupabaseServerClient();
      const { data: { user } } = await supabaseUser.auth.getUser();
      if (user) currentUser = user;
    } catch (e) {
      console.warn("[manage-user-status] Cookie auth check failed, checking Bearer header:", e);
    }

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
        { success: false, code: "UNAUTHORIZED", message: "You must be logged in as a Branch Manager." },
        { status: 401 }
      );
    }

    // 2. Authorize Branch Manager Role Permissions & Institute Scope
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
        { success: false, code: "FORBIDDEN", message: "Only authorized Branch Managers can manage account status." },
        { status: 403 }
      );
    }

    // 3. Parse Payload
    const body = await request.json();
    const { userId, action } = body; // action: "hold" | "delete"

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, code: "VALIDATION_FAILED", message: "User ID and action parameters are required." },
        { status: 400 }
      );
    }

    // 4. Verify target user exists and belongs to the same institute
    const { data: targetUser } = await supabaseAdmin
      .from("users")
      .select("id, name, email, role, institute_id, status")
      .eq("id", userId)
      .maybeSingle();

    if (!targetUser) {
      return NextResponse.json(
        { success: false, code: "NOT_FOUND", message: "Target user profile not found." },
        { status: 404 }
      );
    }

    if (!roleLower.includes("super") && targetUser.institute_id && bmProfile.institute_id && targetUser.institute_id !== bmProfile.institute_id) {
      return NextResponse.json(
        { success: false, code: "FORBIDDEN", message: "You cannot manage users from another institute." },
        { status: 403 }
      );
    }

    if (action === "hold") {
      // Set status to Inactive (Hold)
      const { error: updateError } = await supabaseAdmin
        .from("users")
        .update({ status: "Inactive" })
        .eq("id", userId);

      if (updateError) {
        return NextResponse.json(
          { success: false, code: "UPDATE_FAILED", message: `Failed to hold account: ${updateError.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Account for ${targetUser.name} (${targetUser.role}) has been placed on Hold (Inactive). Historical records preserved.`
      });

    } else if (action === "delete") {
      // Safe Account Deactivation / Soft Delete to preserve foreign key business history
      const { error: deleteProfileError } = await supabaseAdmin
        .from("users")
        .update({ status: "Inactive" })
        .eq("id", userId);

      if (deleteProfileError) {
        return NextResponse.json(
          { success: false, code: "DELETE_FAILED", message: `Failed to deactivate user: ${deleteProfileError.message}` },
          { status: 500 }
        );
      }

      // Also disable auth user if possible
      try {
        await supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: "876000h" });
      } catch (authErr) {
        console.warn("Auth user ban note:", authErr);
      }

      return NextResponse.json({
        success: true,
        message: `Account for ${targetUser.name} (${targetUser.role}) has been safely deactivated. All historical data remains preserved.`
      });
    }

    return NextResponse.json(
      { success: false, code: "INVALID_ACTION", message: "Invalid action specified." },
      { status: 400 }
    );

  } catch (err: any) {
    console.error("[POST /api/branch-manager/manage-user-status] Exception:", err);
    return NextResponse.json(
      { success: false, code: "SERVER_ERROR", message: err?.message || "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
