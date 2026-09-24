"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getSuperAdminOrThrow } from "@/lib/auth/superAdminAuth";

export interface DeleteInstituteResult {
  success: boolean;
  message?: string;
}

/**
 * Server Action for Super Admin to safely delete an Institute.
 * Verifies Super Admin authorization before performing deletion.
 */
export async function deleteInstituteAction(
  instituteId: number | string
): Promise<DeleteInstituteResult> {
  try {
    // 1. Verify caller is an active Super Admin
    const supabaseServer = await createSupabaseServerClient();
    await getSuperAdminOrThrow(supabaseServer);

    const admin = createSupabaseServiceRoleClient();

    // 2. Perform deletion on public.institutes
    const idToDel = typeof instituteId === "string" ? parseInt(instituteId, 10) : instituteId;
    
    // First check if institute exists
    const { data: existing, error: findError } = await admin
      .from("institutes")
      .select("id, name")
      .or(`id.eq.${idToDel || -1},code.eq.${instituteId}`)
      .maybeSingle();

    if (findError) {
      return {
        success: false,
        message: `Failed to find institute: ${findError.message}`,
      };
    }

    if (!existing) {
      return {
        success: false,
        message: "Institute not found.",
      };
    }

    const { error: deleteError } = await admin
      .from("institutes")
      .delete()
      .eq("id", existing.id);

    if (deleteError) {
      return {
        success: false,
        message: `Failed to delete institute: ${deleteError.message}`,
      };
    }

    return {
      success: true,
      message: `Institute "${existing.name}" successfully deleted.`,
    };
  } catch (err: any) {
    console.error("Error in deleteInstituteAction:", err);
    return {
      success: false,
      message: err instanceof Error ? err.message : "Unexpected error occurred during deletion.",
    };
  }
}
