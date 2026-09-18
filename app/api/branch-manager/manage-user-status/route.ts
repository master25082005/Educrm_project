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

    // 2. Authorize Branch Manager Role Permissions & Institute Scope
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

    const supabaseAdmin = createSupabaseServiceRoleClient();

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

    if (bmProfile.role !== "Super Admin" && targetUser.institute_id !== bmProfile.institute_id) {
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
