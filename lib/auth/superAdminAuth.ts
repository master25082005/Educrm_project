import type { SupabaseClient } from "@supabase/supabase-js";
import { getCurrentUser } from "./serverAuth";
import type { DBUser } from "../types/database.types";

export function isSuperAdmin(user: DBUser): boolean {
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return normRole === "superadmin";
}

/**
 * Server-side helper that resolves and verifies the authenticated Super Admin context.
 *
 * Enforces:
 *   1. Active Supabase Auth session via cookies
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Super Admin"
 */
export async function getSuperAdminOrThrow(supabase: SupabaseClient): Promise<DBUser> {
  const user = await getCurrentUser(supabase);
  if (!user) {
    throw new Error("Unauthorized: User session not found.");
  }

  if (user.status !== "Active") {
    throw new Error(`Unauthorized: Account status is "${user.status}". Only Active accounts may access the Super Admin portal.`);
  }

  if (!isSuperAdmin(user)) {
    throw new Error(`Unauthorized: User role "${user.role}" does not have Super Admin clearance.`);
  }

  return user;
}
