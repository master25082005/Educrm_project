import type { SupabaseClient } from "@supabase/supabase-js";
import { getCurrentUser } from "./serverAuth";
import type { DBUser } from "../types/database.types";

export function isTelecaller(user: DBUser): boolean {
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return normRole === "telecaller";
}

/**
 * Server-side helper that resolves and verifies the authenticated Telecaller context.
 *
 * Enforces:
 *   1. Active Supabase Auth session
 *   2. Matching public.users record where id = authUser.id
 *   3. status === "Active"
 *   4. role === "Telecaller"
 */
export async function getTelecallerOrThrow(supabase: SupabaseClient): Promise<DBUser> {
  const user = await getCurrentUser(supabase);
  if (!user) {
    throw new Error("Unauthorized: User session not found.");
  }

  if (user.status !== "Active") {
    throw new Error(`Unauthorized: Telecaller account status is "${user.status}". Only Active accounts may access the portal.`);
  }

  if (!isTelecaller(user)) {
    throw new Error(`Unauthorized: User role "${user.role}" does not have telecaller clearance.`);
  }

  return user;
}
